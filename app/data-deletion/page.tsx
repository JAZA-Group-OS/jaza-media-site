import type { Metadata } from "next";
import Link from "next/link";

import { AnnouncementBanner } from "@/components/announcement-banner";
import { CopyrightBar } from "@/components/copyright-bar";
import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";

/*
 * Meta requires every app to publish a "Data Deletion Instructions URL"
 * (App settings → Basic). This is that page, and it also covers data from
 * Google and TikTok and from our own website forms.
 */

export const metadata: Metadata = {
  title: "Data Deletion — JAZA Media",
  description:
    "How to ask JAZA Media to delete the data our app and website hold about you, including data from Facebook, Instagram, Google and TikTok.",
};

const LAST_UPDATED = "December 23, 2026";
const CONTACT_EMAIL = "admin@jazamedia.com";

export default function DataDeletionPage() {
  return (
    <>
      <AnnouncementBanner />
      <Navbar />
      <main className="bg-white py-16 md:py-24">
        <div className="mx-auto max-w-3xl px-4 font-heading">
          <h1 className="font-display text-3xl text-brand-black md:text-4xl">
            Data Deletion Instructions
          </h1>
          <p className="mt-2 text-sm text-text-muted">Last updated: {LAST_UPDATED}</p>

          <div className="legal-copy mt-8 max-w-none text-base leading-relaxed text-brand-black">
            <p>
              You can ask JAZA Media to delete the personal data our app and
              website hold about you at any time. This includes data we received
              through Facebook, Instagram, Google Ads or TikTok (for example a
              lead form you filled in, or a message you sent to a Page we
              manage), and anything you sent us through this website.
            </p>

            <h2>1. Remove our app from your Facebook account (optional)</h2>
            <p>
              If you connected a Facebook account or Page to the JAZA Media app,
              you can stop it from receiving any new data:
            </p>
            <ol>
              <li>
                On Facebook, open <strong>Settings &amp; privacy</strong> &rarr;{" "}
                <strong>Settings</strong>.
              </li>
              <li>
                Go to <strong>Business integrations</strong> (or{" "}
                <strong>Apps and websites</strong>).
              </li>
              <li>
                Find <strong>JAZA Media</strong>, select it and click{" "}
                <strong>Remove</strong>.
              </li>
            </ol>
            <p>
              This stops new access. To delete what we already hold, also send
              us a request (step 2).
            </p>

            <h2>2. Send us a deletion request</h2>
            <p>
              Email{" "}
              <a
                href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Data deletion request")}`}
              >
                {CONTACT_EMAIL}
              </a>{" "}
              with the subject <strong>&ldquo;Data deletion request&rdquo;</strong>{" "}
              and include:
            </p>
            <ul>
              <li>Your full name</li>
              <li>The email address and/or phone number you used with us</li>
              <li>
                Where you interacted with us, if you know (for example the
                Facebook Page, lead form, ad or this website)
              </li>
            </ul>
            <p>
              We only use these details to find and delete your records. We may
              ask you to confirm the request from the same email or phone, so
              nobody else can delete your data or learn what we hold.
            </p>

            <h2>3. What happens next</h2>
            <ul>
              <li>
                We confirm we received your request within <strong>7 days</strong>.
              </li>
              <li>
                We delete your personal data from our app, customer records and
                website within <strong>30 days</strong>, and send you a
                confirmation with a reference number.
              </li>
              <li>
                If we reported a lead outcome to an ad platform, that data was
                sent hashed (one-way encrypted). We stop any further reports
                about you. To remove data held by the platform itself, use its
                own tools (for example Facebook&rsquo;s{" "}
                <strong>Off-Facebook activity</strong> settings).
              </li>
            </ul>

            <h2>What we may keep</h2>
            <p>
              We may keep a small amount of information when the law requires
              it, for example invoices and tax records, or to resolve a dispute.
              It is kept only as long as needed for that purpose and is not
              used for anything else.
            </p>

            <h2>Questions</h2>
            <p>
              See our <Link href="/privacy">Privacy Policy</Link>, or email{" "}
              <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. In the
              Philippines you may also contact the National Privacy Commission
              (privacy.gov.ph).
            </p>
          </div>
        </div>
      </main>
      <Footer />
      <CopyrightBar />
    </>
  );
}
