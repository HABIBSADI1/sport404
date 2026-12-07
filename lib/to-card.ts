import type { CardSport } from "@/components/sport/sport-card";
import type { Sport } from "./content";
import { photoFor } from "./images";

/** Server-only: attaches the sport's own photo (if any) to the props the card components need. */
export const toCard = ({
  slug,
  title,
  tagline,
  category,
  region,
  difficulty,
  imageAlt,
  readingMinutes,
  aliases,
}: Sport): CardSport => ({
  slug,
  title,
  tagline,
  category,
  region,
  difficulty,
  imageAlt,
  readingMinutes,
  aliases,
  photo: photoFor(slug),
});
