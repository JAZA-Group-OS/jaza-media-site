import { NextResponse, after } from 'next/server';
import { forwardToCrm } from '@/lib/partner/forward-to-crm';
import { PartnerInquirySchema } from '@/lib/validations/partner-inquiry';
import { qualify } from '@/lib/partner/qualify';
import { createAdminClient } from '@/lib/supabase/admin';
import { getClientIp, rateLimit } from '@/lib/rate-limit';
import {
  corsHeaders,
  handlePreflight,
  rejectDisallowedOrigin,
} from '@/lib/cors';
import type { Answers } from '@/lib/partner/questions';
import type { PartnerInquiryInsert } from '@/lib/types/database';

export const runtime = 'nodejs';

// 5 inquiries per IP per 10 minutes. Tune up/down based on observed abuse.
const RATE_LIMIT = { windowMs: 10 * 60 * 1000, max: 5 };

export async function OPTIONS(request: Request) {
  return handlePreflight(request) ?? new Response(null, { status: 204 });
}

export async function POST(request: Request) {
  const originReject = rejectDisallowedOrigin(request);
  if (originReject) return originReject;
  const cors = corsHeaders(request.headers.get('origin'));

  const ip = getClientIp(request);
  const limit = await rateLimit(`partner:${ip}`, RATE_LIMIT);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Too many requests. Please try again later.' },
      {
        status: 429,
        headers: {
          ...cors,
          'Retry-After': String(Math.ceil(limit.resetMs / 1000)),
          'X-RateLimit-Remaining': '0',
        },
      },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400, headers: cors });
  }

  const parsed = PartnerInquirySchema.safeParse(body);
  if (!parsed.success) {
    // Don't echo the user's input back in the error response.
    return NextResponse.json(
      {
        error: 'Invalid input',
        issues: parsed.error.issues.map((i) => ({ path: i.path, message: i.message })),
      },
      { status: 400, headers: cors },
    );
  }

  const data = parsed.data;
  const outcome = qualify(data as Answers);

  const inquiryRow: PartnerInquiryInsert = {
    full_name: data.fullName,
    email: data.email,
    phone: data.phone,
    location: data.location ?? null,
    business_type: data.businessType ?? null,
    business_description: data.description ?? null,
    help_type: data.helpType ?? null,
    monthly_revenue: data.monthlyRevenue ?? null,
    willing_to_invest: data.willingToInvest ?? null,
    budget: data.budget ?? null,
    challenge: data.challenge ?? null,
    timeline: data.timeline ?? null,
    outcome,
    source: 'marketing_site',
    ad_platform: data.attribution?.platform ?? null,
    ad_click_id: data.attribution?.clickId ?? null,
    ad_id: data.attribution?.adId ?? null,
    utm_source: data.attribution?.utmSource ?? null,
    utm_medium: data.attribution?.utmMedium ?? null,
    utm_campaign: data.attribution?.utmCampaign ?? null,
    landing_page: data.attribution?.landingPage ?? null,
  };

  try {
    const supabase = createAdminClient();
    const table = supabase.from('partner_inquiries') as unknown as {
      insert: (row: PartnerInquiryInsert) => Promise<{ error: Error | null }>;
    };
    let { error } = await table.insert(inquiryRow);
    if (error && /'(ad_|utm_|landing_page)/.test(error.message)) {
      // The attribution migration has not been run on this database yet:
      // keep the enquiry, drop the ad details here (they still go to the CRM).
      console.error('[api/partner] attribution columns missing; saved without them');
      ({ error } = await table.insert(withoutAttribution(inquiryRow)));
    }

    if (error) {
      // Log only the error code/message — never the full row (PII).
      console.error('[api/partner] insert failed:', (error as { code?: string }).code, error.message);
      return NextResponse.json({ error: 'Failed to save inquiry' }, { status: 500, headers: cors });
    }

    after(() => forwardToCrm(data, outcome));
    return NextResponse.json({ success: true, outcome }, { headers: cors });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'unknown';
    console.error('[api/partner] unexpected error:', message);
    return NextResponse.json({ error: 'Server error' }, { status: 500, headers: cors });
  }
}

const ATTRIBUTION_COLUMNS = ['ad_platform', 'ad_click_id', 'ad_id', 'utm_source', 'utm_medium', 'utm_campaign', 'landing_page'] as const;

function withoutAttribution(row: PartnerInquiryInsert): PartnerInquiryInsert {
  const rest = { ...row };
  for (const c of ATTRIBUTION_COLUMNS) delete rest[c];
  return rest;
}
