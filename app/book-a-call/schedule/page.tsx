import type { Metadata } from "next";
import { Clock, ShieldX } from "lucide-react";

import { CopyrightBar } from "@/components/copyright-bar";
import { Navbar } from "@/components/navbar";
import { ScheduleWithPlatform } from "@/components/book-a-call/schedule-with-platform";
import { db } from "@/lib/booking/core";

export const metadata: Metadata = {
  title: "Pick your time — JAZA Media",
  robots: { index: false },
};
export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type Lead = { id: string; full_name: string; email: string; phone: string | null; tier: string; payment_status: string | null; booking_id: string | null };

// CEO session scheduling link, emailed once an admin confirms the GCash payment.
export default async function SchedulePage({ searchParams }: { searchParams: Promise<{ lead?: string }> }) {
  const { lead: id } = await searchParams;
  let lead: Lead | null = null;
  if (id && UUID.test(id)) {
    const { data } = await db()
      .from("booking_leads")
      .select("id,full_name,email,phone,tier,payment_status,booking_id")
      .eq("id", id)
      .maybeSingle();
    lead = data as Lead | null;
  }

  let body: React.ReactNode;
  if (!lead || lead.tier !== "ceo") {
    body = <Notice Icon={ShieldX} title="This link isn't valid" text="Check the link in your email, or reply to it and we'll help." />;
  } else if (lead.booking_id) {
    body = <Notice Icon={Clock} title="You already booked your session" text="Check your email for the Google Meet link, or use it to reschedule." />;
  } else if (lead.payment_status !== "confirmed") {
    body = (
      <Notice
        Icon={Clock}
        title={lead.payment_status === "rejected" ? "We couldn't confirm your payment" : "Your payment is still being checked"}
        text={
          lead.payment_status === "rejected"
            ? "Please reply to our email with a clear screenshot of your GCash receipt."
            : "We'll email you as soon as it's confirmed. You can pick your time then."
        }
      />
    );
  } else {
    body = (
      <div>
        <div className="text-center">
          <p className="text-[11px] font-semibold tracking-[0.3em] text-gold-deep uppercase">Payment confirmed</p>
          <h1 className="mt-3 font-display text-3xl font-bold md:text-4xl">Book your session with our CEO</h1>
          <p className="mx-auto mt-3 max-w-lg text-[16px] text-black/60">Choose Google Meet or Zoom, then pick a time. The meeting link goes straight to your inbox.</p>
        </div>
        <div className="mt-10">
          <ScheduleWithPlatform leadId={lead.id} prefill={{ fullName: lead.full_name, email: lead.email, phone: lead.phone ?? "" }} />
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-svh flex-col">
      <Navbar hideActions />
      <main className="flex-1 bg-[#f6f3ee] px-4 py-10 text-ink md:py-14">
        <div className="mx-auto max-w-5xl">{body}</div>
      </main>
      <CopyrightBar />
    </div>
  );
}

function Notice({ Icon, title, text }: { Icon: typeof Clock; title: string; text: string }) {
  return (
    <div className="mx-auto max-w-xl rounded-3xl border border-black/5 bg-white p-8 text-center shadow-[0_30px_60px_-30px_rgba(0,0,0,0.25)] md:p-12">
      <span className="mx-auto grid size-14 place-items-center rounded-full bg-gold/15 text-gold-deep">
        <Icon className="size-7" strokeWidth={1.75} />
      </span>
      <h1 className="mt-5 font-display text-3xl font-bold">{title}</h1>
      <p className="mt-3 text-[16px] leading-relaxed text-black/60">{text}</p>
    </div>
  );
}
