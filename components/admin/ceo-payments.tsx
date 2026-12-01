'use client';

import { Check, Loader2, Receipt, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';

type Payment = {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  company: string | null;
  payment_ref: string | null;
  payment_status: 'pending' | 'confirmed' | 'rejected' | null;
  booking_id: string | null;
  created_at: string;
  proof_url: string | null;
};

const CARD = 'rounded-xl border border-adm-line bg-adm-surface p-5 sm:p-6';

// Book with CEO: check each GCash receipt, then confirm (client gets the scheduling link) or reject.
export default function CeoPayments() {
  const [rows, setRows] = useState<Payment[] | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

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

  async function act(id: string, action: 'confirm' | 'reject') {
    if (action === 'reject' && !window.confirm('Reject this payment? The client will be emailed.')) return;
    setBusy(id);
    setError(null);
    const res = await fetch('/api/booking/payments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, action }),
    });
    const json = await res.json().catch(() => ({}));
    setBusy(null);
    if (!res.ok) return setError(json.error ?? 'Something went wrong.');
    if (!json.emailed) setError('Saved, but the email to the client could not be sent. Contact them directly.');
    void load();
  }

  const pending = rows?.filter((r) => r.payment_status === 'pending') ?? [];

  return (
    <section className={CARD}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-[15px] font-semibold text-adm-text">
          <Receipt className="size-5 text-adm-accent-ink" /> CEO payments
          {pending.length ? <span className="rounded-full bg-adm-accent-ink px-2 py-0.5 text-[11px] font-bold text-black">{pending.length} to check</span> : null}
        </h2>
        <span className="text-[13px] text-adm-subtle">Clients can pick a time only after you confirm.</span>
      </div>
      {error && <p className="mb-3 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">{error}</p>}
      {!rows ? (
        <Loader2 className="size-5 animate-spin text-adm-muted" />
      ) : rows.length === 0 ? (
        <p className="text-sm text-adm-muted">No CEO payments yet.</p>
      ) : (
        <ul className="divide-y divide-adm-line">
          {rows.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center gap-4 py-3">
              {r.proof_url ? (
                <a href={r.proof_url} target="_blank" rel="noreferrer" className="shrink-0" title="Open receipt">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={r.proof_url} alt="GCash receipt" className="h-16 w-12 rounded-md border border-adm-line object-cover" />
                </a>
              ) : (
                <span className="grid h-16 w-12 shrink-0 place-items-center rounded-md border border-adm-line text-[10px] text-adm-subtle">No image</span>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-adm-text">
                  {r.full_name}
                  {r.company ? <span className="font-normal text-adm-muted"> · {r.company}</span> : null}
                </p>
                <p className="truncate text-[13px] text-adm-muted">
                  {r.email}
                  {r.phone ? ` · ${r.phone}` : ''}
                </p>
                <p className="text-[13px] text-adm-muted">
                  Ref <span className="font-mono text-adm-text">{r.payment_ref ?? '—'}</span> · {new Date(r.created_at).toLocaleString()}
                </p>
              </div>
              {r.payment_status === 'pending' ? (
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={busy === r.id}
                    onClick={() => act(r.id, 'confirm')}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-adm-accent-ink px-3 py-2 text-[13px] font-semibold text-black disabled:opacity-60"
                  >
                    {busy === r.id ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />} Confirm paid
                  </button>
                  <button
                    type="button"
                    disabled={busy === r.id}
                    onClick={() => act(r.id, 'reject')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-adm-line px-3 py-2 text-[13px] text-adm-muted hover:text-adm-text disabled:opacity-60"
                  >
                    <X className="size-4" /> Reject
                  </button>
                </div>
              ) : (
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-medium ${
                    r.payment_status === 'confirmed' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-red-500/15 text-red-400'
                  }`}
                >
                  {r.payment_status === 'confirmed' ? (r.booking_id ? 'Paid · booked' : 'Paid · waiting for client to book') : r.payment_status === 'rejected' ? 'Rejected' : 'Legacy'}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
