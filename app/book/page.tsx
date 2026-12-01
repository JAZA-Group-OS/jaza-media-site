import type { Metadata } from "next";
import { ArrowDown, ArrowRight, CalendarCheck, Crown, MessageSquareText, Plus, Sparkles, Video } from "lucide-react";

import { BookACallFlow } from "@/components/book-a-call/book-a-call-flow";

export const metadata: Metadata = {
  title: "Book a Call — JAZA Media",
  description: "Talk to the JAZA Media team or book a one-on-one strategy session with our CEO.",
};

const STEPS = [
  { Icon: MessageSquareText, title: "Tell us about you", body: "Five quick questions, or secure a CEO session via GCash." },
  { Icon: CalendarCheck, title: "Pick a time", body: "Live calendar. Choose the slot that works for you." },
  { Icon: Video, title: "Meet on Google Meet", body: "The invite lands in your inbox right away." },
];

const FAQ = [
  { q: "Is the sales call free?", a: "Yes. The 30-minute call with our Sales team is complimentary." },
  { q: "What happens in a CEO session?", a: "A one-on-one strategy session with our CEO on your business, growth plan and next moves." },
  { q: "How do I pay for a CEO session?", a: "Scan the GCash QR, upload your receipt and enter the reference number. Every payment is verified before your session." },
  { q: "Can I reschedule?", a: "Yes. Reply to your confirmation email and we will find a new time." },
];

// book.<domain> — standalone booking landing page (yellow / black / white).
export default function BookLanding() {
  return (
    <div className="min-h-svh bg-white font-sans text-black">
      {/* Top bar */}
      <header className="sticky top-0 z-40 border-b-2 border-black bg-[#ffca26]">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 md:px-6">
          <a href="#top" className="flex items-baseline gap-2 leading-none">
            <span className="font-heading text-[22px] font-black tracking-tight">JAZA</span>
            <span className="text-[10px] font-bold tracking-[0.3em]">MEDIA</span>
          </a>
          <a
            href="#book"
            className="inline-flex items-center gap-2 rounded-full bg-black px-5 py-2.5 text-[12px] font-bold tracking-[0.12em] text-white uppercase transition hover:bg-white hover:text-black"
          >
            Book now <ArrowRight className="size-4" />
          </a>
        </div>
      </header>

      {/* Hero */}
      <section id="top" className="relative overflow-hidden bg-[#ffca26]">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 pt-14 pb-20 md:grid-cols-[1.3fr_1fr] md:px-6 md:pt-20 md:pb-28">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border-2 border-black bg-white px-3 py-1 text-[11px] font-bold tracking-[0.18em] uppercase">
              <Sparkles className="size-3.5" /> Now booking
            </span>
            <h1 className="mt-6 font-heading text-[44px] leading-[0.95] font-black tracking-tight uppercase sm:text-[64px] md:text-[84px]">
              Let&rsquo;s grow
              <br />
              your <span className="bg-black px-2 text-[#ffca26]">business</span>
            </h1>
            <p className="mt-6 max-w-md text-[17px] leading-relaxed text-black/75">
              Book a call with the team behind a ₱150m+ portfolio. Pick who you want to talk to, choose a time, done.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#book"
                className="inline-flex items-center gap-2 rounded-full bg-black px-7 py-4 text-[13px] font-bold tracking-[0.12em] text-white uppercase shadow-[4px_4px_0_0_#fff] transition hover:-translate-y-0.5"
              >
                Book your call <ArrowDown className="size-4" />
              </a>
              <a
                href="#how"
                className="inline-flex items-center gap-2 rounded-full border-2 border-black bg-white px-7 py-4 text-[13px] font-bold tracking-[0.12em] uppercase transition hover:bg-black hover:text-white"
              >
                How it works
              </a>
            </div>
          </div>

          <div className="relative hidden md:block">
            <div className="absolute top-2 right-0 w-[88%] rotate-2 rounded-3xl border-2 border-black bg-black p-7 text-white shadow-[10px_10px_0_0_#fff]">
              <Crown className="size-7 text-[#ffca26]" />
              <p className="mt-4 font-heading text-2xl font-extrabold">CEO Strategy Session</p>
              <p className="mt-2 text-sm text-white/65">One-on-one. Priority scheduling.</p>
            </div>
            <div className="absolute top-44 left-0 w-[80%] -rotate-3 rounded-3xl border-2 border-black bg-white p-7 shadow-[10px_10px_0_0_#000]">
              <p className="text-[11px] font-bold tracking-[0.2em] uppercase">Sales team · 30 min</p>
              <p className="mt-3 font-heading text-2xl font-extrabold">Free discovery call</p>
              <p className="mt-2 text-sm text-black/60">Tailored to your goals.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Ticker */}
      <div className="overflow-hidden border-y-2 border-black bg-black py-3 text-[#ffca26]">
        <p className="text-center font-heading text-[13px] font-extrabold tracking-[0.3em] whitespace-nowrap uppercase">
          Marketing ✦ Advertising ✦ Business scaling ✦ Built by operators ✦ For operators
        </p>
      </div>

      {/* How it works */}
      <section id="how" className="scroll-mt-16 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-20 md:px-6">
          <h2 className="font-heading text-4xl font-black tracking-tight uppercase md:text-5xl">How it works</h2>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {STEPS.map(({ Icon, title, body }, i) => (
              <div key={title} className="rounded-3xl border-2 border-black p-7 shadow-[6px_6px_0_0_#ffca26]">
                <div className="flex items-center justify-between">
                  <span className="grid size-12 place-items-center rounded-full bg-[#ffca26]">
                    <Icon className="size-5" />
                  </span>
                  <span className="font-heading text-5xl font-black text-black/10">0{i + 1}</span>
                </div>
                <h3 className="mt-6 font-heading text-xl font-extrabold">{title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-black/65">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Booking flow */}
      <section id="book" className="scroll-mt-16 bg-black py-20">
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <p className="text-center text-[12px] font-bold tracking-[0.3em] text-[#ffca26] uppercase">Step 1</p>
          <h2 className="mt-3 text-center font-heading text-4xl font-black tracking-tight text-white uppercase md:text-5xl">
            Book your call
          </h2>
          <div className="mt-10 rounded-[32px] border-2 border-[#ffca26] bg-white px-4 py-10 md:px-10 md:py-14">
            <BookACallFlow />
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-white">
        <div className="mx-auto max-w-3xl px-4 py-20 md:px-6">
          <h2 className="font-heading text-4xl font-black tracking-tight uppercase md:text-5xl">Questions</h2>
          <div className="mt-8 divide-y-2 divide-black border-y-2 border-black">
            {FAQ.map(({ q, a }) => (
              <details key={q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-heading text-lg font-bold">
                  {q}
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#ffca26] transition group-open:rotate-45">
                    <Plus className="size-4" />
                  </span>
                </summary>
                <p className="mt-3 text-[15px] leading-relaxed text-black/65">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="border-t-2 border-black bg-[#ffca26]">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-4 py-16 text-center md:px-6">
          <h2 className="font-heading text-4xl font-black tracking-tight uppercase md:text-6xl">Ready when you are.</h2>
          <a
            href="#book"
            className="inline-flex items-center gap-2 rounded-full bg-black px-8 py-4 text-[13px] font-bold tracking-[0.12em] text-white uppercase transition hover:-translate-y-0.5"
          >
            Book your call <ArrowRight className="size-4" />
          </a>
        </div>
      </section>

      <footer className="bg-black text-white/60">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-6 text-[13px] md:flex-row md:px-6">
          <span>
            <span className="font-heading font-black text-white">JAZA</span> <span className="text-[#ffca26]">MEDIA</span> © {new Date().getFullYear()}
          </span>
          <div className="flex gap-5">
            <a href="https://www.jazamedia.com/privacy" className="hover:text-[#ffca26]">Privacy</a>
            <a href="https://www.jazamedia.com/terms" className="hover:text-[#ffca26]">Terms</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
