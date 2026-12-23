'use client';

import { CalendarCheck, Check, Clock, Crown, Inbox, Loader2, Search, X, XCircle, type LucideIcon } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';

type Status = 'pending' | 'confirmed' | 'rejected';
type Payment = {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  company: string | null;
  payment_ref: string | null;
  payment_status: Status | null;
  payment_reviewed_at: string | null;
  booking_id: string | null;
  created_at: string;
  proof_url: string | null;
};
type Filter = 'all' | Status;

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'pending', label: 'Awaiting review' },
  { id: 'confirmed', label: 'Confirmed' },
  { id: 'rejected', label: 'Rejected' },
  { id: 'all', label: 'All' },
];

const COLS = 'lg:grid-cols-[minmax(0,2.2fr)_minmax(0,1.2fr)_minmax(0,1fr)_72px_minmax(0,1.1fr)_minmax(0,1.3fr)]';

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleString('en-PH', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });

// Premium Clients: check each GCash receipt, then confirm (client is emailed the scheduling link) or reject.
export default function CeoPayments() {
  const [rows, setRows] = useState<Payment[] | null>(null);
  const [filter, setFilter] = useState<Filter>('pending');
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<Payment | null>(null);

  const load = useCallback(async () => {
    const res = await fetch('/api/booking/payments', { cache: 'no-store' });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) return setError(json.error ?? 'Could not load payments.');
    setRows(json.payments);
  }, []);

  useEffect(() => {
    // Defer so the fetch's state updates never run synchronously in the effect.
    void Promise.resolve().then(load);
  }, [load]);

  async function act(p: Payment, action: 'confirm' | 'reject') {
    if (action === 'reject' && !window.confirm(`Reject the payment from ${p.full_name}? They will be emailed.`)) return;
    setBusy(p.id);
    setError(null);
    const res = await fetch('/api/booking/payments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: p.id, action }),
    });
    const json = await res.json().catch(() => ({}));
    setBusy(null);
    setPreview(null);
    if (!res.ok) return setError(json.error ?? 'Something went wrong.');
    if (!json.emailed) setError(`Saved, but the email to ${p.full_name} could not be sent. Contact them directly.`);
    void load();
  }

  const counts = useMemo(() => {
    const r = rows ?? [];
    return {
      all: r.length,
      pending: r.filter((x) => x.payment_status === 'pending').length,
      confirmed: r.filter((x) => x.payment_status === 'confirmed').length,
      rejected: r.filter((x) => x.payment_status === 'rejected').length,
      booked: r.filter((x) => x.payment_status === 'confirmed' && x.booking_id).length,
    };
  }, [rows]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (rows ?? []).filter(
      (r) =>
        (filter === 'all' || r.payment_status === filter) &&
        (!q || [r.full_name, r.email, r.phone, r.company, r.payment_ref].some((v) => v?.toLowerCase().includes(q))),
    );
  }, [rows, filter, query]);

  if (!rows && !error) {
    return (
      <div className="grid place-items-center rounded-2xl bg-adm-surface py-20">
        <Loader2 className="size-6 animate-spin text-adm-muted" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* summary */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi icon={Clock} label="Awaiting review" value={counts.pending} hint="Check the receipt, then confirm" accent={counts.pending > 0} />
        <Kpi icon={Check} label="Confirmed" value={counts.confirmed} hint="Scheduling link sent" />
        <Kpi icon={CalendarCheck} label="Session booked" value={counts.booked} hint={`${counts.confirmed - counts.booked} still to pick a time`} />
        <Kpi icon={XCircle} label="Rejected" value={counts.rejected} hint="Asked for a new receipt" />
      </div>

      {error && <p className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">{error}</p>}

      {/* toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl bg-adm-surface p-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1 overflow-x-auto rounded-xl bg-adm-raised p-1">
          {FILTERS.map(({ id, label }) => {
            const active = filter === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setFilter(id)}
                className={`flex shrink-0 items-center gap-2 rounded-lg px-3.5 py-2 text-[12.5px] font-medium transition ${
                  active ? 'bg-adm-surface text-adm-text shadow-sm' : 'text-adm-muted hover:text-adm-text'
                }`}
              >
                {label}
                <span className={`rounded-md px-1.5 py-0.5 text-[10.5px] font-semibold ${active ? 'bg-adm-accent text-[#141414]' : 'bg-adm-hover text-adm-muted'}`}>
                  {counts[id]}
                </span>
              </button>
            );
          })}
        </div>
        <label className="relative flex items-center sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 size-4 text-adm-faint" />
          <span className="sr-only">Search payments</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, email or reference"
            className="h-10 w-full rounded-xl border border-adm-line bg-adm-bg pr-3 pl-10 text-[13px] text-adm-text placeholder:text-adm-faint focus:border-adm-accent focus:outline-none"
          />
        </label>
      </div>

      {/* table */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl bg-adm-surface px-6 py-14 text-center">
          <span className="grid size-12 place-items-center rounded-2xl bg-adm-raised">
            {filter === 'pending' && !query ? <Crown className="size-5 text-adm-accent-ink" /> : <Inbox className="size-5 text-adm-muted" />}
          </span>
          <p className="mt-4 font-medium text-adm-text">
            {query ? 'No payments match your search' : filter === 'pending' ? 'All caught up' : 'No payments here yet'}
          </p>
          <p className="mt-1 max-w-sm text-[13px] text-adm-subtle">
            {filter === 'pending' && !query
              ? 'New GCash payments for CEO sessions appear here for you to check.'
              : 'Clients who book a CEO session through Book a Call appear here.'}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl bg-adm-surface">
          <div className={`hidden items-center gap-4 border-b border-adm-line px-5 py-3 text-[11px] font-medium tracking-wide text-adm-faint uppercase lg:grid ${COLS}`}>
            <span>Client</span>
            <span>GCash reference</span>
            <span>Submitted</span>
            <span>Receipt</span>
            <span>Status</span>
            <span className="text-right">Action</span>
          </div>
          <ul className="divide-y divide-adm-line">
            {filtered.map((r) => (
              <li key={r.id} className={`grid grid-cols-1 items-center gap-3 px-4 py-4 sm:px-5 lg:gap-4 ${COLS}`}>
                <div className="min-w-0">
                  <p className="truncate text-[14px] font-semibold text-adm-text">{r.full_name}</p>
                  <p className="truncate text-[12.5px] text-adm-muted">
                    {r.email}
                    {r.phone ? ` · ${r.phone}` : ''}
                  </p>
                  {r.company ? <p className="truncate text-[12px] text-adm-subtle">{r.company}</p> : null}
                </div>
                <div className="font-mono text-[13px] tracking-wide text-adm-text">{r.payment_ref ?? '—'}</div>
                <div className="text-[12.5px] text-adm-muted">{fmtDate(r.created_at)}</div>
                <div>
                  {r.proof_url ? (
                    <button type="button" onClick={() => setPreview(r)} className="block overflow-hidden rounded-lg border border-adm-line transition hover:border-adm-accent" title="View receipt">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={r.proof_url} alt={`Receipt from ${r.full_name}`} className="h-14 w-11 object-cover" />
                    </button>
                  ) : (
                    <span className="text-[12px] text-adm-subtle">None</span>
                  )}
                </div>
                <div>
                  <StatusPill p={r} />
                </div>
                <div className="flex gap-2 lg:justify-end">
                  {r.payment_status === 'pending' ? (
                    <Actions p={r} busy={busy === r.id} onAct={act} />
                  ) : r.payment_reviewed_at ? (
                    <span className="text-[12px] text-adm-subtle">Reviewed {fmtDate(r.payment_reviewed_at)}</span>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* receipt preview */}
      {preview ? (
        <div role="dialog" aria-modal="true" aria-label="Receipt" className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4 backdrop-blur-sm" onClick={() => setPreview(null)}>
          <div className="w-full max-w-md rounded-2xl bg-adm-surface p-5" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 flex items-start justify-between gap-3">
              <div>
                <p className="text-[14px] font-semibold text-adm-text">{preview.full_name}</p>
                <p className="text-[12.5px] text-adm-muted">
                  Ref <span className="font-mono text-adm-text">{preview.payment_ref ?? '—'}</span> · {fmtDate(preview.created_at)}
                </p>
              </div>
              <button type="button" onClick={() => setPreview(null)} aria-label="Close" className="grid size-8 place-items-center rounded-lg text-adm-muted hover:bg-adm-raised hover:text-adm-text">
                <X className="size-4" />
              </button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={preview.proof_url ?? ''} alt="GCash receipt" className="max-h-[65vh] w-full rounded-xl object-contain" />
            {preview.payment_status === 'pending' ? (
              <div className="mt-4 flex justify-end gap-2">
                <Actions p={preview} busy={busy === preview.id} onAct={act} />
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function Actions({ p, busy, onAct }: { p: Payment; busy: boolean; onAct: (p: Payment, a: 'confirm' | 'reject') => void }) {
  return (
    <>
      <button
        type="button"
        disabled={busy}
        onClick={() => onAct(p, 'reject')}
        className="inline-flex items-center gap-1.5 rounded-lg border border-adm-line px-3 py-2 text-[12.5px] font-medium text-adm-muted transition hover:text-adm-text disabled:opacity-60"
      >
        <X className="size-4" /> Reject
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={() => onAct(p, 'confirm')}
        className="inline-flex items-center gap-1.5 rounded-lg bg-adm-accent px-3 py-2 text-[12.5px] font-semibold text-[#141414] transition hover:brightness-105 disabled:opacity-60"
      >
        {busy ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />} Confirm payment
      </button>
    </>
  );
}

function StatusPill({ p }: { p: Payment }) {
  const [label, tone] =
    p.payment_status === 'pending'
      ? ['Awaiting review', 'bg-amber-500/15 text-amber-400']
      : p.payment_status === 'confirmed'
        ? p.booking_id
          ? ['Session booked', 'bg-emerald-500/15 text-emerald-400']
          : ['Confirmed · not booked', 'bg-sky-500/15 text-sky-400']
        : p.payment_status === 'rejected'
          ? ['Rejected', 'bg-red-500/15 text-red-400']
          : ['No status', 'bg-adm-hover text-adm-muted'];
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11.5px] font-medium ${tone}`}>{label}</span>;
}

function Kpi({ icon: Icon, label, value, hint, accent }: { icon: LucideIcon; label: string; value: ReactNode; hint: string; accent?: boolean }) {
  return (
    <div className="rounded-2xl bg-adm-raised px-4 py-3.5 sm:px-5 sm:py-4">
      <p className="truncate text-[12.5px] font-medium text-adm-text-2">{label}</p>
      <div className="mt-2 flex items-center justify-between gap-3">
        <span className={`grid size-9 place-items-center rounded-xl ${accent ? 'bg-adm-accent text-[#141414]' : 'bg-adm-surface text-adm-accent-ink'}`}>
          <Icon className="size-[18px]" strokeWidth={1.8} />
        </span>
        <span className="text-[26px] leading-none font-semibold tracking-tight text-adm-text">{value}</span>
      </div>
      <p className="mt-2 truncate text-[11px] text-adm-subtle">{hint}</p>
    </div>
  );
}

