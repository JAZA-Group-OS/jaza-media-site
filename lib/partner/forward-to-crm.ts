import type { PartnerInquiryPayload } from '@/lib/validations/partner-inquiry';

/**
 * Send a website enquiry to the JAZA CRM, where it becomes a lead in JAZA
 * Media (jaza-group: supabase/functions/web-lead). The site and the CRM use
 * different Supabase projects, so without this an enquiry never reached Leads,
 * and its ad click ID could never be reported back to the ad platform.
 *
 * Best effort: the enquiry is already saved here. A failure is logged (codes
 * only, never the person's details) and does not affect the visitor.
 *
 * Env: CRM_LEAD_INTAKE_URL (the web-lead function URL) and
 * CRM_LEAD_INTAKE_SECRET (same value as WEB_LEAD_SECRET in the CRM).
 * With either missing it does nothing.
 */
export async function forwardToCrm(data: PartnerInquiryPayload, outcome: string): Promise<void> {
  const url = process.env.CRM_LEAD_INTAKE_URL;
  const secret = process.env.CRM_LEAD_INTAKE_SECRET;
  if (!url || !secret) return;
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-intake-secret': secret },
      body: JSON.stringify({ ...data, outcome }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error('[crm-forward] CRM refused the lead:', res.status);
  } catch (err) {
    console.error('[crm-forward] could not reach the CRM:', err instanceof Error ? err.name : 'unknown');
  }
}
