"use client";

import { useEffect } from "react";
import { cn } from "@/lib/utils";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

const client = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;

/** Reserved heights prevent layout shift (CLS) when an ad fills in. */
const heights = {
  "in-article": "min-h-[280px]",
  rectangle: "min-h-[250px]",
  leaderboard: "min-h-[90px]",
} as const;

type Props = { slot: string; format?: keyof typeof heights; className?: string };

/**
 * AdSense placement. Renders nothing in production until NEXT_PUBLIC_ADSENSE_CLIENT is set,
 * and a labelled placeholder in development so layouts can be checked.
 */
export function AdSlot({ slot, format = "in-article", className }: Props) {
  useEffect(() => {
    if (!client) return;
    try {
      (window.adsbygoogle ||= []).push({});
    } catch {
      // Ad blockers throw here; the reserved space simply stays empty.
    }
  }, []);

  if (!client) {
    if (process.env.NODE_ENV !== "development") return null;
    return (
      <div
        className={cn(
          "grid place-items-center rounded-xl border border-dashed text-xs tracking-widest text-muted-foreground uppercase",
          heights[format],
          className,
        )}
      >
        Ad slot · {format}
      </div>
    );
  }

  return (
    <aside aria-label="Advertisement" className={cn("overflow-hidden", heights[format], className)}>
      <ins
        className="adsbygoogle block"
        data-ad-client={client}
        data-ad-slot={slot}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
}
