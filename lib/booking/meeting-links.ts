import 'server-only';

import { db } from './core';

export const PLATFORMS = ['google_meet', 'zoom', 'other'] as const;
export type Platform = (typeof PLATFORMS)[number];
export type MeetingLink = { platform: Platform; label: string; url: string; active: boolean };

/** All meeting links (admin), or only the ones clients can pick. */
export async function getMeetingLinks(activeOnly = false): Promise<MeetingLink[]> {
  let q = db().from('meeting_links').select('platform,label,url,active');
  if (activeOnly) q = q.eq('active', true).neq('url', '');
  const { data, error } = await q;
  if (error) {
    console.error('[meeting-links]', error.message);
    return [];
  }
  const rows = (data ?? []) as MeetingLink[];
  return rows.sort((a, b) => PLATFORMS.indexOf(a.platform) - PLATFORMS.indexOf(b.platform));
}

export async function linkFor(platform: string | null | undefined): Promise<MeetingLink | null> {
  if (!platform) return null;
  return (await getMeetingLinks(true)).find((l) => l.platform === platform) ?? null;
}
