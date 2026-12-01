import type { Metadata } from "next";

import { BackToBooking } from "@/components/back-to-booking";
import { AboutBookingPageBody } from "@/components/book-a-call/about-booking-modal";
import { CopyrightBar } from "@/components/copyright-bar";
import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";

export const metadata: Metadata = {
  title: "About Booking — JAZA Media",
  description: "Why book a call with JAZA Media, and the difference between the Sales team call and the CEO strategy session.",
};

export default function AboutBookingPage() {
  return (
    <div className="flex min-h-svh flex-col">
      <Navbar hideActions />
      <main className="flex-1 bg-[#f6f3ee] bg-[url(/images/book-bg.webp)] bg-[length:100%_auto] bg-top bg-no-repeat px-4 py-10 text-ink md:py-14">
        <div className="mx-auto max-w-6xl rounded-[28px] border border-black/[0.06] bg-[#f7f4ef]/95 p-6 shadow-[0_40px_90px_-40px_rgba(0,0,0,0.35)] backdrop-blur-sm md:p-10">
          <BackToBooking className="inline-flex cursor-pointer items-center gap-2 text-[10px] font-semibold tracking-[0.2em] text-black/55 uppercase hover:text-ink" />
          <AboutBookingPageBody />
        </div>
      </main>
      <Footer />
      <CopyrightBar />
    </div>
  );
}
