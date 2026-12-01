import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, Check, Crown, Mail, MessageSquareText, Users, Video } from "lucide-react";

import { BackToBooking } from "@/components/back-to-booking";
import { CopyrightBar } from "@/components/copyright-bar";
import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import { GCASH } from "@/lib/booking/gcash";

export const metadata: Metadata = {
  title: "About Booking — JAZA Media",
  description: "Why book a call with JAZA Media, and the difference between the Sales team call and the CEO strategy session.",
};

const COMPARE = [
  { label: "Who you talk to", sales: "Our Sales team", ceo: "Our CEO, one-on-one" },
  { label: "Cost", sales: "Free (complimentary)", ceo: `${GCASH.amount}, paid via GCash` },
  { label: "Length", sales: "30 minutes", ceo: "Strategy session" },
  { label: "Before the call", sales: "Answer 5 quick questions", ceo: "Pay, upload your receipt and reference number" },
  { label: "Scheduling", sales: "Pick any open time", ceo: "Priority scheduling" },
  { label: "Best for", sales: "Exploring our services and options", ceo: "Owners who want direct strategic advice" },
];

const STEPS = [
  { Icon: MessageSquareText, title: "Choose your session", body: "Sales team or CEO. Answer the questions, or secure your CEO slot via GCash." },
  { Icon: CalendarDays, title: "Pick a time", body: "Choose an open slot on the live calendar." },
  { Icon: Video, title: "Meet on Google Meet", body: "Your invite and meeting link arrive by email." },
];

export default function AboutBookingPage() {
  return (
    <div className="flex min-h-svh flex-col">
      <Navbar hideActions />
      <main className="flex-1 bg-[#f6f3ee] bg-[url(/images/book-bg.webp)] bg-[length:100%_auto] bg-top bg-no-repeat px-4 py-10 text-ink md:py-14">
        <div className="mx-auto max-w-6xl rounded-[28px] border border-black/[0.06] bg-[#f7f4ef]/95 p-6 shadow-[0_40px_90px_-40px_rgba(0,0,0,0.35)] backdrop-blur-sm md:p-10">
          <BackToBooking className="inline-flex cursor-pointer items-center gap-2 text-[10px] font-semibold tracking-[0.2em] text-black/55 uppercase hover:text-ink" />

          <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-12">
            {/* Left: why + two options */}
            <div>
              <p className="text-[10px] font-bold tracking-[0.3em] uppercase">About this booking</p>
              <h1 className="mt-2 font-display text-[32px] leading-[1.1] font-bold tracking-tight md:text-[40px]">
                One place to <span className="bg-gold px-2">talk to us.</span>
              </h1>
              <p className="mt-3 text-[14px] leading-relaxed text-black/65">
                JAZA Media helps businesses with marketing, advertising and business scaling. This site is where you book a
                meeting with us, so we can understand your business, answer your questions and show you how we can help you grow.
              </p>

              <h2 className="mt-8 font-display text-[22px] font-bold">Why are there two options?</h2>
              <p className="mt-1 text-[13px] leading-relaxed text-black/60">
                Not everyone needs the same kind of meeting. Pick the one that fits where you are right now.
              </p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="rounded-[16px] border border-black/[0.06] bg-white p-5">
                  <div className="flex items-center gap-3">
                    <span className="grid size-9 place-items-center rounded-full bg-black/[0.05] text-black/50"><Users className="size-4" /></span>
                    <h3 className="font-display text-[19px] font-bold">Sales Team</h3>
                  </div>
                  <p className="mt-3 text-[12.5px] leading-relaxed text-black/60">
                    A free first conversation. You answer five quick questions so our team comes prepared with options that fit you.
                  </p>
                </div>
                <div className="rounded-[16px] bg-[#141414] p-5 text-white shadow-[0_30px_60px_-35px_rgba(0,0,0,0.7)] ring-1 ring-gold/40">
                  <div className="flex items-center gap-3">
                    <span className="grid size-9 place-items-center rounded-full bg-gold text-ink"><Crown className="size-4" fill="currentColor" /></span>
                    <h3 className="font-display text-[19px] font-bold">CEO</h3>
                  </div>
                  <p className="mt-3 text-[12.5px] leading-relaxed text-white/70">
                    A paid one-on-one strategy session with our CEO. Direct access and priority scheduling for hands-on advice.
                  </p>
                </div>
              </div>
            </div>

            {/* Right: difference table */}
            <div>
              <h2 className="font-display text-[22px] font-bold">What&rsquo;s the difference?</h2>
              <div className="mt-4 overflow-hidden rounded-[14px] border border-black/[0.08] bg-white">
                <div className="grid grid-cols-[0.8fr_1fr_1fr] bg-ink text-[10px] font-bold tracking-[0.18em] text-white uppercase">
                  <span className="px-3 py-2.5" />
                  <span className="px-3 py-2.5">Sales Team</span>
                  <span className="px-3 py-2.5 text-gold">CEO</span>
                </div>
                {COMPARE.map((r) => (
                  <div key={r.label} className="grid grid-cols-[0.8fr_1fr_1fr] border-t border-black/[0.06] text-[12.5px]">
                    <span className="px-3 py-2.5 font-semibold">{r.label}</span>
                    <span className="flex gap-2 px-3 py-2.5 text-black/70"><Check className="mt-0.5 size-3.5 shrink-0 text-black/35" />{r.sales}</span>
                    <span className="flex gap-2 bg-gold/[0.08] px-3 py-2.5 text-black/85"><Check className="mt-0.5 size-3.5 shrink-0 text-gold-deep" />{r.ceo}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* How it works + CTA in one row */}
          <div className="mt-10 border-t border-black/[0.07] pt-8">
            <h2 className="font-display text-[22px] font-bold">How it works</h2>
            <div className="mt-4 grid items-stretch gap-4 md:grid-cols-3 lg:grid-cols-[1fr_1fr_1fr_auto]">
              {STEPS.map(({ Icon, title, body }, i) => (
                <div key={title} className="flex gap-3 rounded-[14px] border border-black/[0.06] bg-white p-4">
                  <Icon className="size-6 shrink-0 text-gold-deep" strokeWidth={1.5} />
                  <div>
                    <p className="text-[14px] font-semibold">
                      <span className="mr-1.5 text-black/30">0{i + 1}</span>
                      {title}
                    </p>
                    <p className="mt-1 text-[12px] leading-relaxed text-black/60">{body}</p>
                  </div>
                </div>
              ))}
              <Link
                href="/book-a-call"
                className="inline-flex items-center justify-center gap-2 self-center rounded-full bg-ink px-7 py-3.5 text-[11px] font-bold tracking-[0.22em] text-white uppercase transition hover:bg-black md:col-span-3 md:justify-self-center lg:col-span-1"
              >
                Book now <ArrowUpRight className="size-4" />
              </Link>
            </div>
            <p className="mt-4 flex items-start gap-2 text-[12px] text-black/55">
              <Mail className="mt-0.5 size-4 shrink-0 text-gold-deep" />
              CEO payments are checked before the session. If a Sales team call isn&rsquo;t the right fit yet, we&rsquo;ll email you
              ideas and next steps instead.
            </p>
          </div>
        </div>
      </main>
      <Footer />
      <CopyrightBar />
    </div>
  );
}
