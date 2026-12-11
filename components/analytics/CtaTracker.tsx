"use client";

import { useEffect } from "react";
import { ctaLocation, ctaTarget, trackEvent } from "@/lib/analytics/events";

/**
 * Sends `cta_click` when a visitor follows any link to the demo or contact page,
 * or an email or phone link, wherever it sits, so no button needs its own
 * handler. GA4 adds the page it happened on. Renders nothing.
 */
export function CtaTracker() {
  useEffect(() => {
    function onClick(event: MouseEvent) {
      const link = (event.target as Element | null)?.closest?.("a[href]");
      if (!link) return;

      const target = ctaTarget(link.getAttribute("href") ?? "", window.location.origin);
      if (!target) return;

      trackEvent("cta_click", { cta_target: target, cta_location: ctaLocation(link) });
    }

    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  return null;
}
