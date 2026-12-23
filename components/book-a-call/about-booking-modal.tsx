"use client";

import { X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { AboutBookingContent } from "@/components/book-a-call/about-booking-content";

// Standalone page body: "Book now" goes to the booking page.
export function AboutBookingPageBody() {
  const router = useRouter();
  return <AboutBookingContent onBook={() => router.push("/book-a-call")} />;
}

// "About Us" in the booking header: opens the about content as a popup.
export function AboutBookingModal() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  function book() {
    setOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="relative inline-block cursor-pointer px-4 py-2 text-[19px] font-medium text-white/85 transition-colors hover:text-gold"
      >
        About Us
      </button>
      {open ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="About this booking"
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/55 px-4 py-6 backdrop-blur-sm md:items-center md:py-10"
          onClick={() => setOpen(false)}
        >
          <div
            className="relative w-full max-w-6xl rounded-[28px] border border-black/[0.06] bg-[#f7f4ef] p-6 text-ink shadow-[0_40px_90px_-30px_rgba(0,0,0,0.6)] md:p-10"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close"
              className="absolute top-4 right-4 grid size-9 cursor-pointer place-items-center rounded-full border border-black/10 bg-white text-black/60 transition hover:text-black"
            >
              <X className="size-4" />
            </button>
            <AboutBookingContent onBook={book} />
          </div>
        </div>
      ) : null}
    </>
  );
}
