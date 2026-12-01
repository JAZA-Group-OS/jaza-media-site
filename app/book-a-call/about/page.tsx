import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, CalendarDays, Check, Crown, Mail, MessageSquareText, Users, Video } from "lucide-react";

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
      <main className="flex-1 bg-[#f6f3ee] px-4 py-12 text-ink md:py-16">
        <div className="mx-auto max-w-5xl">
          <Link href="/book-a-call" className="inline-flex items-center gap-2 text-[12px] font-semibold tracking-[0.2em] text-black/55 uppercase hover:text-ink">
            <ArrowLeft className="size-4" /> Back to booking
          </Link>

          {/* Why */}
          <p className="mt-10 text-[12px] font-semibold tracking-[0.35em] uppercase">About this booking</p>
          <h1 className="mt-3 max-w-3xl font-display text-[40px] leading-[1.05] font-bold tracking-tight md:text-[56px]">
            One place to <span className="bg-gold px-2">talk to us.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-[18px] leading-relaxed text-black/65">
            JAZA Media helps businesses with marketing, advertising and business scaling. This site is where you book a meeting
            with us, so we can understand your business, answer your questions and show you how we can help you grow.
          </p>

          {/* Why two boxes */}
          <h2 className="mt-16 font-display text-[32px] font-bold">Why are there two options?</h2>
          <p className="mt-3 max-w-2xl text-[16px] leading-relaxed text-black/65">
            Not everyone needs the same kind of meeting. Pick the one that fits where you are right now.
          </p>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <div className="rounded-[24px] border border-black/[0.06] bg-white p-8 shadow-[0_30px_60px_-35px_rgba(0,0,0,0.25)]">
              <span className="grid size-12 place-items-center rounded-full bg-gold/20 text-gold-deep"><Users className="size-5" /></span>
              <h3 className="mt-5 font-display text-[26px] font-bold">Sales Team</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-black/60">
                A free first conversation. You answer five quick questions about your business, so our team comes prepared
                with answers and options that fit you.
              </p>
            </div>
            <div className="rounded-[24px] bg-[#141414] p-8 text-white shadow-[0_40px_80px_-40px_rgba(0,0,0,0.7)]">
              <span className="grid size-12 place-items-center rounded-full bg-gold/15 text-gold"><Crown className="size-5" /></span>
              <h3 className="mt-5 font-display text-[26px] font-bold">CEO</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-white/70">
                A paid one-on-one strategy session with our CEO. Direct access and priority scheduling for owners who want
                hands-on advice on their growth.
              </p>
            </div>
          </div>

          {/* Difference table */}
          <h2 className="mt-16 font-display text-[32px] font-bold">What&rsquo;s the difference?</h2>
          <div className="mt-6 overflow-hidden rounded-[20px] border border-black/[0.08] bg-white">
            <div className="grid grid-cols-[1fr_1fr_1fr] bg-ink text-[12px] font-semibold tracking-[0.18em] text-white uppercase">
              <span className="p-4" />
              <span className="p-4">Sales Team</span>
              <span className="p-4 text-gold">CEO</span>
            </div>
            {COMPARE.map((r) => (
              <div key={r.label} className="grid grid-cols-[1fr_1fr_1fr] border-t border-black/[0.06] text-[14px] md:text-[15px]">
                <span className="p-4 font-semibold">{r.label}</span>
                <span className="flex gap-2 p-4 text-black/70"><Check className="mt-0.5 size-4 shrink-0 text-gold-deep" />{r.sales}</span>
                <span className="flex gap-2 bg-gold/[0.07] p-4 text-black/80"><Check className="mt-0.5 size-4 shrink-0 text-gold-deep" />{r.ceo}</span>
              </div>
            ))}
          </div>

          {/* How it works */}
          <h2 className="mt-16 font-display text-[32px] font-bold">How it works</h2>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {STEPS.map(({ Icon, title, body }, i) => (
              <div key={title} className="rounded-[20px] border border-black/[0.06] bg-white p-6">
                <div className="flex items-center justify-between">
                  <Icon className="size-7 text-gold-deep" strokeWidth={1.5} />
                  <span className="font-display text-3xl font-bold text-black/10">0{i + 1}</span>
                </div>
                <p className="mt-4 text-[17px] font-semibold">{title}</p>
                <p className="mt-1 text-[14px] leading-relaxed text-black/60">{body}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 flex items-start gap-2 text-[14px] text-black/55">
            <Mail className="mt-0.5 size-4 shrink-0 text-gold-deep" />
            CEO payments are checked before the session. If a Sales team call isn&rsquo;t the right fit yet, we&rsquo;ll email you
            ideas and next steps instead.
          </p>

          <div className="mt-14 flex justify-center">
            <Link
              href="/book-a-call"
              className="inline-flex items-center gap-3 rounded-full bg-ink px-8 py-4 text-[13px] font-bold tracking-[0.22em] text-white uppercase transition hover:bg-black"
            >
              Book now <ArrowUpRight className="size-5" />
            </Link>
          </div>
        </div>
      </main>
      <Footer />
      <CopyrightBar />
    </div>
  );
}
