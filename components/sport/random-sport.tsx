"use client";

import { useRouter } from "next/navigation";
import { ShuffleIcon } from "lucide-react";
import { t } from "@/lib/i18n";
import { Button } from "@/components/ui/button";

/** Sends the reader to a random sport page. The slug list is small, so it is passed in as props. */
export function RandomSportButton({
  slugs,
  variant = "outline",
}: {
  slugs: string[];
  variant?: "outline" | "ghost" | "default";
}) {
  const router = useRouter();
  return (
    <Button
      type="button"
      variant={variant}
      size="lg"
      onClick={() => router.push(`/sports/${slugs[Math.floor(Math.random() * slugs.length)]}`)}
    >
      <ShuffleIcon aria-hidden /> {t("Surprise me")}
    </Button>
  );
}
