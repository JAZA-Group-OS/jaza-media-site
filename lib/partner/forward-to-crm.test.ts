import { describe, it, expect, vi, afterEach } from 'vitest';
import { forwardToCrm } from './forward-to-crm';

const lead = { fullName: 'Sample Person', email: 'sample@example.com', phone: '0900 000 0000',
  attribution: { platform: 'google' as const, clickId: 'TEST-gclid' } };

afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

describe('forwardToCrm', () => {
  it('does nothing until the CRM URL and secret are set', async () => {
    const fetchMock = vi.fn(); vi.stubGlobal('fetch', fetchMock);
    await forwardToCrm(lead, 'qualified');
    expect(fetchMock).not.toHaveBeenCalled();
  });
  it('sends the enquiry, its ad click ID and the secret header', async () => {
    vi.stubEnv('CRM_LEAD_INTAKE_URL', 'https://crm.example/functions/v1/web-lead');
    vi.stubEnv('CRM_LEAD_INTAKE_SECRET', 's3cret');
    const fetchMock = vi.fn(() => Promise.resolve(new Response('{}', { status: 200 }))); vi.stubGlobal('fetch', fetchMock);
    await forwardToCrm(lead, 'qualified');
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://crm.example/functions/v1/web-lead');
    expect((init.headers as Record<string, string>)['x-intake-secret']).toBe('s3cret');
    expect(JSON.parse(init.body as string)).toMatchObject({ outcome: 'qualified', attribution: { clickId: 'TEST-gclid' } });
  });
  it('never throws when the CRM is down', async () => {
    vi.stubEnv('CRM_LEAD_INTAKE_URL', 'https://crm.example'); vi.stubEnv('CRM_LEAD_INTAKE_SECRET', 'x');
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('down'))));
    vi.spyOn(console, 'error').mockImplementation(() => {});
    await expect(forwardToCrm(lead, 'qualified')).resolves.toBeUndefined();
  });
});
