-- Book with CEO: GCash payment screenshot (private bucket) saved on the lead.
ALTER TABLE public.booking_leads ADD COLUMN IF NOT EXISTS payment_proof text;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('payment-proofs', 'payment-proofs', false, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO NOTHING;
