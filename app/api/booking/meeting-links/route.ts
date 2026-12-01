import { NextResponse } from 'next/server';
import { z } from 'zod';

import { isAdminRequest } from '@/lib/booking/admin-auth';
import { db } from '@/lib/booking/core';
import { getMeetingLinks, PLATFORMS } from '@/lib/booking/meeting-links';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// GET → admin: every link with its URL. Public: only the platforms a client can pick (no URLs).
export async function GET() {
  if (await isAdminRequest()) return NextResponse.json({ links: await getMeetingLinks() });
  const links = await getMeetingLinks(true);
  return NextResponse.json({ links: links.map(({ platform, label }) => ({ platform, label })) });
}

const Put = z.object({
  links: z
    .array(
      z.object({
        platform: z.enum(PLATFORMS),
        label: z.string().trim().min(1).max(40),
        url: z.union([z.literal(''), z.string().trim().url('Enter a full link starting with https://').max(500)]),
        active: z.boolean(),
      }),
    )
    .max(PLATFORMS.length),
});

// PUT { links } → admin saves the company meeting links.
export async function PUT(request: Request) {
  if (!(await isAdminRequest())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const parsed = Put.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Bad request' }, { status: 400 });
  const rows = parsed.data.links.map((l) => ({ ...l, active: l.active && l.url !== '', updated_at: new Date().toISOString() }));
  const { error } = await db().from('meeting_links').upsert(rows, { onConflict: 'platform' });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ links: await getMeetingLinks() });
}
