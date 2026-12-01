'use client';

import { Check, Loader2, Video } from 'lucide-react';
import { useEffect, useState } from 'react';

import { BookingCalendar } from '@/components/partner/booking-calendar';
import type { BookingPrefill } from '@/lib/partner/booking-prefill';

type Option = { platform: string; label: string };

const HINT: Record<string, string> = {
  google_meet: 'Join from your browser or the Meet app',
  zoom: 'Join from the Zoom app or your browser',
  other: 'Our company meeting room',
};

// Confirmed CEO client: choose Google Meet / Zoom first, then pick a date and time.
export function ScheduleWithPlatform({ leadId, prefill }: { leadId: string; prefill: BookingPrefill }) {
  const [options, setOptions] = useState<Option[] | null>(null);
  const [platform, setPlatform] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    fetch('/api/booking/meeting-links', { cache: 'no-store' })
      .then((r) => r.json())
      .then((j) => {
        if (!alive) return;
        const list: Option[] = j.links ?? [];
        setOptions(list);
        if (list.length === 1) setPlatform(list[0].platform);
      })
      .catch(() => alive && setOptions([]));
    return () => {
      alive = false;
    };
  }, []);

  if (!options) {
    return (
      <div className="grid place-items-center py-16">
        <Loader2 className="size-6 animate-spin text-gold-deep" />
      </div>
    );
  }

  return (
    <div>
      {options.length > 0 ? (
        <div className="mx-auto max-w-2xl">
          <p className="text-center text-[11px] font-semibold tracking-[0.3em] text-black/50 uppercase">Step 1 · Choose how to meet</p>
          <div className={`mt-4 grid gap-3 ${options.length > 1 ? 'sm:grid-cols-2' : ''} ${options.length > 2 ? 'md:grid-cols-3' : ''}`}>
            {options.map((o) => {
              const on = platform === o.platform;
              return (
                <button
                  key={o.platform}
                  type="button"
                  onClick={() => setPlatform(o.platform)}
                  aria-pressed={on}
                  className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition ${
                    on ? 'border-gold bg-gold/10 shadow-[0_10px_30px_-15px_rgba(201,151,26,0.6)]' : 'border-black/10 bg-white hover:border-black/25'
                  }`}
                >
                  <span className={`grid size-10 shrink-0 place-items-center rounded-full ${on ? 'bg-gold text-ink' : 'bg-black/[0.05] text-black/55'}`}>
                    {on ? <Check className="size-5" strokeWidth={2.5} /> : <Video className="size-5" />}
                  </span>
                  <span>
                    <span className="block text-[15px] font-semibold text-ink">{o.label}</span>
                    <span className="block text-[12.5px] text-black/55">{HINT[o.platform] ?? ''}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {options.length === 0 || platform ? (
        <div className="booking-light mt-10">
          {options.length > 0 ? (
            <p className="mb-4 text-center text-[11px] font-semibold tracking-[0.3em] text-black/50 uppercase">Step 2 · Pick a date and time</p>
          ) : null}
          <BookingCalendar key={platform ?? 'none'} mode="book" leadId={leadId} prefill={prefill} platform={platform} />
        </div>
      ) : (
        <p className="mt-8 text-center text-[14px] text-black/50">Choose Google Meet or Zoom to see available times.</p>
      )}
    </div>
  );
}
