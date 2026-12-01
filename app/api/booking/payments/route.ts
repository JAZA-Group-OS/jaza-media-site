import { NextResponse } from 'next/server';
import { z } from 'zod';

import { isAdminRequest } from '@/lib/booking/admin-auth';
import { db } from '@/lib/booking/core';
import { emailCeoPaymentConfirmed, emailCeoPaymentRejected } from '@/lib/booking/email';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const deny = () => NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
const COLS = 'id,full_name,email,phone,company,payment_ref,payment_proof,payment_status,payment_reviewed_at,booking_id,created_at';

// GET → CEO payments (pending first, then the last 30 days), with short-lived receipt links.
export async function GET() {
  if (!(await isAdminRequest())) return deny();
  const since = new Date(Date.now() - 30 * 86400_000).toISOString();
  const { data, error } = await db()
    .from('booking_leads')
    .select(COLS)
    .eq('tier', 'ceo')
    .or(`payment_status.eq.pending,created_at.gte.${since}`)
    .order('created_at', { ascending: false })
    .limit(100);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  const rows = await Promise.all(
    (data ?? []).map(async (r: { payment_proof: string | null }) => {
      if (!r.payment_proof) return { ...r, proof_url: null };
      const signed = await db().storage.from('payment-proofs').createSignedUrl(r.payment_proof, 3600);
      return { ...r, proof_url: signed.data?.signedUrl ?? null };
    }),
  );
  return NextResponse.json({ payments: rows });
}

const Action = z.object({ id: z.string().uuid(), action: z.enum(['confirm', 'reject']) });

// POST { id, action } → confirm (emails the scheduling link) or reject the payment.
export async function POST(request: Request) {
  if (!(await isAdminRequest())) return deny();
  const parsed = Action.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Bad request' }, { status: 400 });
  const { id, action } = parsed.data;
  const status = action === 'confirm' ? 'confirmed' : 'rejected';
  const { data, error } = await db()
    .from('booking_leads')
    .update({ payment_status: status, payment_reviewed_at: new Date().toISOString() })
    .eq('id', id)
    .eq('tier', 'ceo')
    .select('id,full_name,email,phone,company,payment_ref')
    .single();
  if (error || !data) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const sent = await (action === 'confirm' ? emailCeoPaymentConfirmed(data) : emailCeoPaymentRejected(data)).then(
    (ok) => ok,
    (e: unknown) => {
      console.error('[api/booking/payments] email failed', e instanceof Error ? e.message : e);
      return false;
    },
  );
  return NextResponse.json({ ok: true, status, emailed: sent });
}
