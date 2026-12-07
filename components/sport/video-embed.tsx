"use client";

import { useState } from "react";
import { PlayIcon, VideoIcon } from "lucide-react";

/**
 * Click-to-load YouTube facade: no iframe or third-party JS until the user asks for it,
 * which keeps LCP/TBT clean. Without an id it renders a placeholder.
 */
export function VideoEmbed({ id, title }: { id?: string; title: string }) {
  const [active, setActive] = useState(false);

  if (!id) {
    return (
      <div className="grid aspect-video place-items-center rounded-2xl border border-dashed bg-muted/50 text-center">
        <div className="space-y-2 px-6">
          <VideoIcon className="mx-auto size-8 text-muted-foreground" aria-hidden />
          <p className="text-sm text-muted-foreground">A video introduction to {title} is coming soon.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative aspect-video overflow-hidden rounded-2xl bg-black">
      {active ? (
        <iframe
          className="absolute inset-0 size-full"
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
          title={`${title} explained (video)`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <button
          type="button"
          onClick={() => setActive(true)}
          className="group absolute inset-0 size-full"
          aria-label={`Play video: ${title} explained`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- remote thumbnail, lazy and sized */}
          <img
            src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
            alt=""
            loading="lazy"
            width={480}
            height={360}
            className="size-full object-cover opacity-80 transition-opacity group-hover:opacity-100"
          />
          <span className="absolute inset-0 m-auto grid size-16 place-items-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform group-hover:scale-110">
            <PlayIcon className="size-7 translate-x-0.5" aria-hidden />
          </span>
        </button>
      )}
    </div>
  );
}
