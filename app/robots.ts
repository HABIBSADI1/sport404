import type { MetadataRoute } from "next";
import { absoluteUrl, site } from "@/lib/site";

/** AI search and answer-engine crawlers we explicitly welcome (GEO). Remove any you want to block. */
const aiCrawlers = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "anthropic-ai",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "GoogleOther",
  "Applebot",
  "Applebot-Extended",
  "Bingbot",
  "DuckAssistBot",
  "Amazonbot",
  "meta-externalagent",
  "MistralAI-User",
  "YouBot",
  "cohere-ai",
  "CCBot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/search"] },
      // A bot with its own group ignores "*", so the /search block is repeated here.
      { userAgent: aiCrawlers, allow: "/", disallow: ["/search"] },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
    host: site.url,
  };
}

export const dynamic = "force-static";
