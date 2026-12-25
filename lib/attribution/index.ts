/**
 * Which ad brought a visitor here, so a lead from this site can be reported
 * back to that ad platform when it turns into a client.
 *
 * Ad links add a click ID to the address: gclid / gbraid / wbraid (Google
 * Search and YouTube), fbclid (Meta), ttclid (TikTok). It is only in the URL
 * of the first page, and people often browse a few pages before they fill in
 * the form, so it is kept in localStorage for 90 days. The latest ad click
 * wins. Nothing is stored for visitors who did not arrive from an ad link.
 */

export type AdPlatform = 'meta' | 'google' | 'tiktok';

export interface Attribution {
  platform?: AdPlatform;
  /** Google's gbraid / wbraid are stored as "gbraid:…" / "wbraid:…" so the CRM can tell them from a gclid. */
  clickId?: string;
  adId?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  landingPage?: string;
  capturedAt?: number;
}

export const STORAGE_KEY = 'jaza:attribution';
export const MAX_AGE_MS = 90 * 24 * 60 * 60 * 1000;

const cap = (v: string | null, max = 200) => (v ? v.trim().slice(0, max) : '');

/** Read the ad details from a page address. Null when it was not an ad click. */
export function fromUrl(href: string, now = Date.now()): Attribution | null {
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return null;
  }
  const q = url.searchParams;
  let platform: AdPlatform | undefined;
  let clickId = '';
  if (q.get('gclid')) { platform = 'google'; clickId = cap(q.get('gclid')); }
  else if (q.get('gbraid')) { platform = 'google'; clickId = `gbraid:${cap(q.get('gbraid'))}`; }
  else if (q.get('wbraid')) { platform = 'google'; clickId = `wbraid:${cap(q.get('wbraid'))}`; }
  else if (q.get('ttclid')) { platform = 'tiktok'; clickId = cap(q.get('ttclid')); }
  else if (q.get('fbclid')) { platform = 'meta'; clickId = cap(q.get('fbclid')); }

  const utmSource = cap(q.get('utm_source'), 100);
  if (!platform && utmSource) platform = platformFromUtm(utmSource);
  if (!platform && !clickId) return null;

  const out: Attribution = { platform, capturedAt: now, landingPage: cap(url.pathname, 300) };
  if (clickId) out.clickId = clickId;
  const adId = cap(q.get('ad_id') ?? q.get('utm_content'), 100);
  if (adId) out.adId = adId;
  if (utmSource) out.utmSource = utmSource;
  const medium = cap(q.get('utm_medium'), 100);
  if (medium) out.utmMedium = medium;
  const campaign = cap(q.get('utm_campaign'), 100);
  if (campaign) out.utmCampaign = campaign;
  return out;
}

function platformFromUtm(source: string): AdPlatform | undefined {
  const s = source.toLowerCase();
  if (/facebook|instagram|^fb$|^ig$|meta|messenger/.test(s)) return 'meta';
  if (/google|youtube|^yt$/.test(s)) return 'google';
  if (/tiktok/.test(s)) return 'tiktok';
  return undefined;
}

/** Save the ad details of this page, if any. Call on every page view. */
export function captureAttribution(href = window.location.href, storage: Storage = window.localStorage) {
  const a = fromUrl(href);
  if (!a) return;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(a));
  } catch {
    // Private mode or storage full: the lead still sends, just without the ad.
  }
}

/** The stored ad details, unless they are older than 90 days. */
export function readAttribution(storage: Storage = window.localStorage, now = Date.now()): Attribution | undefined {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return undefined;
    const a = JSON.parse(raw) as Attribution;
    if (!a.capturedAt || now - a.capturedAt > MAX_AGE_MS) {
      storage.removeItem(STORAGE_KEY);
      return undefined;
    }
    return a;
  } catch {
    return undefined;
  }
}
