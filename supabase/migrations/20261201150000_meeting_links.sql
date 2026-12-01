-- Company meeting links (set in Admin → Meeting Links). Clients pick one when booking;
-- the chosen link is used by both the client and the host.
CREATE TABLE IF NOT EXISTS public.meeting_links (
  platform text PRIMARY KEY CHECK (platform IN ('google_meet', 'zoom', 'other')),
  label text NOT NULL,
  url text NOT NULL DEFAULT '',
  active boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.meeting_links ENABLE ROW LEVEL SECURITY;
INSERT INTO public.meeting_links (platform, label) VALUES
  ('google_meet', 'Google Meet'), ('zoom', 'Zoom'), ('other', 'Other')
ON CONFLICT (platform) DO NOTHING;

ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS platform text;
