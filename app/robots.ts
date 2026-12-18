import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

// Search and AI crawlers are welcome; only the CMS admin and API are off-limits.
const AI_BOTS = [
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
  "Applebot",
  "Applebot-Extended",
  "Bingbot",
  "DuckAssistBot",
  "meta-externalagent",
  "MistralAI-User",
  "CCBot",
];

export default function robots(): MetadataRoute.Robots {
  const disallow = ["/admin", "/api/"];
  const allow = ["/", "/api/media/"];
  return {
    rules: [
      { userAgent: "*", allow, disallow },
      { userAgent: AI_BOTS, allow, disallow },
    ],
    sitemap: `${SITE.url}/sitemap.xml`,
    host: SITE.url,
  };
}
