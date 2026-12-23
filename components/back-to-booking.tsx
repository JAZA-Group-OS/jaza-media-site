"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

export function BackToBooking({ className }: { className?: string }) {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => {
        const cameFromSite = document.referrer && new URL(document.referrer).origin === location.origin;
        if (cameFromSite && history.length > 1) router.back();
        else router.push("/book-a-call");
      }}
      className={className}
    >
      <ArrowLeft className="size-4" /> Back to booking
    </button>
  );
}
