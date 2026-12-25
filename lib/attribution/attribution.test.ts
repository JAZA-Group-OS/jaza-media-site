import { describe, it, expect } from 'vitest';
import { fromUrl, readAttribution, STORAGE_KEY, MAX_AGE_MS } from './index';

const memory = () => {
  const m = new Map<string, string>();
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
  } as unknown as Storage;
};

describe('fromUrl', () => {
  it('reads each platform click ID', () => {
    expect(fromUrl('https://jazamedia.com/?gclid=G1')).toMatchObject({ platform: 'google', clickId: 'G1' });
    expect(fromUrl('https://jazamedia.com/?gbraid=B1')).toMatchObject({ platform: 'google', clickId: 'gbraid:B1' });
    expect(fromUrl('https://jazamedia.com/?ttclid=T1')).toMatchObject({ platform: 'tiktok', clickId: 'T1' });
    expect(fromUrl('https://jazamedia.com/meta-ads?fbclid=F1&utm_campaign=dec')).toMatchObject({
      platform: 'meta', clickId: 'F1', utmCampaign: 'dec', landingPage: '/meta-ads',
    });
  });
  it('uses utm_source when there is no click ID', () => {
    expect(fromUrl('https://jazamedia.com/?utm_source=youtube&utm_medium=video')).toMatchObject({ platform: 'google', utmMedium: 'video' });
  });
  it('ignores visits that did not come from an ad', () => {
    expect(fromUrl('https://jazamedia.com/about-us')).toBeNull();
    expect(fromUrl('not a url')).toBeNull();
  });
  it('caps very long values', () => {
    expect(fromUrl(`https://jazamedia.com/?gclid=${'x'.repeat(500)}`)!.clickId!.length).toBe(200);
  });
});

describe('readAttribution', () => {
  it('forgets details older than 90 days', () => {
    const s = memory();
    s.setItem(STORAGE_KEY, JSON.stringify({ platform: 'google', clickId: 'G1', capturedAt: 1 }));
    expect(readAttribution(s, 1 + MAX_AGE_MS + 1)).toBeUndefined();
    expect(s.getItem(STORAGE_KEY)).toBeNull();
  });
  it('returns recent details', () => {
    const s = memory();
    s.setItem(STORAGE_KEY, JSON.stringify({ platform: 'meta', clickId: 'F1', capturedAt: 100 }));
    expect(readAttribution(s, 200)).toMatchObject({ clickId: 'F1' });
  });
});
