import { getAllSports, getSport } from "@/lib/content";
import { ogImage, ogSize } from "@/lib/og";
import { categories, regions } from "@/lib/taxonomy";

export const alt = "Sport guide";
export const size = ogSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return getAllSports().map((s) => ({ slug: s.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const sport = getSport((await params).slug);
  if (!sport) return ogImage({ kicker: "Unusual sports", title: "Sport not found" });
  return ogImage({
    kicker: `${categories[sport.category].label} · ${regions[sport.region].label}`,
    title: `What is ${sport.title}?`,
    subtitle: "Rules, history & how to play",
  });
}

export const dynamic = "force-static";
