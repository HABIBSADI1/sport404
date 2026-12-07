import { ogImage, ogSize } from "@/lib/og";
import { site } from "@/lib/site";

export const alt = `${site.name}: ${site.tagline}`;
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return ogImage({
    kicker: "Unusual sports, explained",
    title: site.tagline,
    subtitle: "Rules, history and where to play",
  });
}

export const dynamic = "force-static";
