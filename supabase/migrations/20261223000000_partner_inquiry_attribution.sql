-- Which ad brought each enquiry in (lib/attribution), so it can be traced to
-- the ad and reported back to Google, Meta or TikTok from the CRM.
ALTER TABLE public.partner_inquiries
  ADD COLUMN IF NOT EXISTS ad_platform text
    CHECK (ad_platform IS NULL OR ad_platform IN ('meta', 'google', 'tiktok')),
  ADD COLUMN IF NOT EXISTS ad_click_id text,
  ADD COLUMN IF NOT EXISTS ad_id text,
  ADD COLUMN IF NOT EXISTS utm_source text,
  ADD COLUMN IF NOT EXISTS utm_medium text,
  ADD COLUMN IF NOT EXISTS utm_campaign text,
  ADD COLUMN IF NOT EXISTS landing_page text;

CREATE INDEX IF NOT EXISTS idx_partner_inquiries_ad_platform
  ON public.partner_inquiries (ad_platform) WHERE ad_platform IS NOT NULL;
