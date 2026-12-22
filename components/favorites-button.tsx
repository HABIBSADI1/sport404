"use client";

import Script from "next/script";
import { StarIcon } from "lucide-react";
import { site } from "@/lib/site";
import { t } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type FavoritesApi = { init: (o: { label?: string }) => void; addPreferredSource: () => void };
declare global {
  interface Window {
    PREFERRED_SOURCE?: ((api: FavoritesApi) => void)[];
  }
}

let api: FavoritesApi | null = null;

/**
 * Google "Add to favorites" (developers.google.com/search/docs/appearance/favorites), advanced JS mode.
 * Our own button instead of the auto-rendered one, so it works after client-side navigation;
 * until Google's library has loaded, the link falls back to the official deeplink.
 */
export function FavoritesButton({ className }: { className?: string }) {
  const host = new URL(site.url).host;
  return (
    <>
      <Script
        id="google-favorites"
        src="https://news.google.com/swg/js/v1/publisher.js"
        strategy="lazyOnload"
        preferred-sources-control="manual"
        onReady={() => {
          if (api) return; // footer and article both mount this; init once
          (window.PREFERRED_SOURCE = window.PREFERRED_SOURCE || []).push((p) => {
            p.init({ label: "source" });
            api = p;
          });
        }}
      />
      <a
        href={`https://www.google.com/preferences/favorites?q=${host}`}
        target="_blank"
        rel="noopener"
        onClick={(e) => {
          if (!api) return;
          e.preventDefault();
          api.addPreferredSource();
        }}
        className={cn(
          "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium hover:bg-muted",
          className,
        )}
      >
        <StarIcon className="size-4" aria-hidden />
        {t("Add to favorites on Google")}
      </a>
    </>
  );
}
