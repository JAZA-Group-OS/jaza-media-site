-- Book with CEO: admin must confirm the GCash payment before the client can pick a time.
ALTER TABLE public.booking_leads ADD COLUMN IF NOT EXISTS payment_status text
  CHECK (payment_status IN ('pending', 'confirmed', 'rejected'));
ALTER TABLE public.booking_leads ADD COLUMN IF NOT EXISTS payment_reviewed_at timestamptz;
CREATE INDEX IF NOT EXISTS idx_booking_leads_payment_pending ON public.booking_leads (created_at DESC) WHERE payment_status = 'pending';
