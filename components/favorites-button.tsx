"use client";

import Script from "next/script";
import { sendGAEvent } from "@next/third-parties/google";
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
function FavoritesLink({ placement, className }: { placement: string; className?: string }) {
  return (
    <>
      <Script
        id="google-favorites"
        src="https://news.google.com/swg/js/v1/publisher.js"
        strategy="lazyOnload"
        preferred-sources-control="manual"
        onReady={() => {
          if (api) return; // several instances per page; init once
          (window.PREFERRED_SOURCE = window.PREFERRED_SOURCE || []).push((p) => {
            p.init({ label: "source" });
            api = p;
          });
        }}
      />
      <a
        href={`https://www.google.com/preferences/favorites?q=${new URL(site.url).host}`}
        target="_blank"
        rel="noopener"
        data-placement={placement}
        onClick={(e) => {
          if (window.dataLayer) sendGAEvent("event", "favorites_click", { placement });
          if (!api) return;
          e.preventDefault();
          api.addPreferredSource();
        }}
        className={cn("inline-flex items-center gap-1.5", className)}
      >
        <StarIcon className="size-4 shrink-0" aria-hidden />
        {t("Add to favorites on Google")}
      </a>
    </>
  );
}

/** Small link for the article byline, visible above the fold. */
export function FavoritesInline() {
  return <FavoritesLink placement="byline" className="font-medium text-white underline-offset-4 hover:underline" />;
}

/** Card after the main text, where a reader has just finished the guide. */
export function FavoritesCard({ className }: { className?: string }) {
  return (
    <aside className={cn("not-prose flex flex-col gap-4 rounded-2xl border bg-card p-6 sm:flex-row sm:items-center", className)}>
      <div className="flex-1">
        <p className="font-display text-lg font-semibold">{t("Want more unusual sports in your Google results?")}</p>
        <p className="mt-1 text-sm text-muted-foreground">
          {t("Add {0} to your Google favorites and our guides are more likely to show up for you in Search and AI Mode.", site.name)}
        </p>
      </div>
      <FavoritesLink
        placement="article-end"
        className="justify-center rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
      />
    </aside>
  );
}
