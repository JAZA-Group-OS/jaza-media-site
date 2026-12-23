'use client';

import { useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { captureAttribution } from '@/lib/attribution';

/** Remembers the ad click ID from the address on any page (see lib/attribution). */
export default function AttributionCapture() {
  const pathname = usePathname();
  const params = useSearchParams();
  useEffect(() => {
    captureAttribution();
  }, [pathname, params]);
  return null;
}
