'use client';

import { Check, Link2, Loader2, Video } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';

type Link = { platform: 'google_meet' | 'zoom' | 'other'; label: string; url: string; active: boolean };

const HINT: Record<Link['platform'], string> = {
  google_meet: 'e.g. https://meet.google.com/abc-defg-hij',
  zoom: 'e.g. https://us02web.zoom.us/j/1234567890?pwd=…',
  other: 'Any other meeting room link (Teams, Webex, …)',
};

// Admin → Meeting Links: the company links clients choose from when they book a CEO session.
export default function MeetingLinksManager() {
  const [links, setLinks] = useState<Link[] | null>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const load = useCallback(async () => {
    const res = await fetch('/api/booking/meeting-links', { cache: 'no-store' });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) return setMsg({ ok: false, text: json.error ?? 'Could not load links.' });
    setLinks(json.links);
  }, []);

  useEffect(() => {
    // Defer so the fetch's state updates never run synchronously in the effect.
    void Promise.resolve().then(load);
  }, [load]);

  const edit = (platform: Link['platform'], patch: Partial<Link>) =>
    setLinks((ls) => ls?.map((l) => (l.platform === platform ? { ...l, ...patch } : l)) ?? null);

  async function save() {
    if (!links) return;
    setSaving(true);
    setMsg(null);
    const res = await fetch('/api/booking/meeting-links', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ links: links.map((l) => ({ ...l, url: l.url.trim() })) }),
    });
    const json = await res.json().catch(() => ({}));
    setSaving(false);
    if (!res.ok) return setMsg({ ok: false, text: json.error ?? 'Could not save.' });
    setLinks(json.links);
    setMsg({ ok: true, text: 'Saved. Clients will see the turned-on links when they book.' });
  }

  if (!links) {
    return (
      <div className="grid place-items-center rounded-2xl bg-adm-surface py-20">
        {msg ? <p className="text-sm text-red-300">{msg.text}</p> : <Loader2 className="size-6 animate-spin text-adm-muted" />}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-adm-surface p-5 sm:p-6">
        <h2 className="flex items-center gap-2 text-[15px] font-semibold text-adm-text">
          <Link2 className="size-5 text-adm-accent-ink" /> Company meeting links
        </h2>
        <p className="mt-1 text-[13px] text-adm-subtle">
          After you confirm a payment, the client chooses one of the turned-on links and picks a time. That link is sent to
          both the client and the host as the meeting link.
        </p>

        <ul className="mt-5 divide-y divide-adm-line overflow-hidden rounded-xl border border-adm-line">
          {links.map((l) => (
            <li key={l.platform} className="grid gap-3 p-4 sm:grid-cols-[180px_minmax(0,1fr)_auto] sm:items-center">
              <div className="flex items-center gap-3">
                <span className="grid size-9 place-items-center rounded-xl bg-adm-raised text-adm-accent-ink">
                  <Video className="size-[18px]" />
                </span>
                {l.platform === 'other' ? (
                  <input
                    value={l.label}
                    onChange={(e) => edit(l.platform, { label: e.target.value })}
                    aria-label="Name for the other link"
                    className="h-9 w-full rounded-lg border border-adm-line bg-adm-bg px-2.5 text-[13px] font-semibold text-adm-text focus:border-adm-accent focus:outline-none"
                  />
                ) : (
                  <span className="text-[14px] font-semibold text-adm-text">{l.label}</span>
                )}
              </div>
              <input
                type="url"
                value={l.url}
                onChange={(e) => edit(l.platform, { url: e.target.value })}
                placeholder={HINT[l.platform]}
                aria-label={`${l.label} link`}
                className="h-10 w-full rounded-xl border border-adm-line bg-adm-bg px-3 text-[13px] text-adm-text placeholder:text-adm-faint focus:border-adm-accent focus:outline-none"
              />
              <label className="flex cursor-pointer items-center gap-2 text-[12.5px] text-adm-muted">
                <input
                  type="checkbox"
                  checked={l.active}
                  onChange={(e) => edit(l.platform, { active: e.target.checked })}
                  className="size-4 accent-[#ffca26]"
                />
                Show to clients
              </label>
            </li>
          ))}
        </ul>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          {msg ? <p className={`text-[13px] ${msg.ok ? 'text-emerald-400' : 'text-red-300'}`}>{msg.text}</p> : <span />}
          <button
            type="button"
            onClick={save}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-adm-accent px-4 py-2.5 text-[13px] font-semibold text-[#141414] disabled:opacity-60"
          >
            {saving ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />} Save links
          </button>
        </div>
      </div>
    </div>
  );
}
