import { unstable_cache } from "next/cache";
import configPromise from "@payload-config";
import { getPayload } from "payload";
import NiuralThumbnail from "@/public/niural-ai-thumbnail.png";
import { workMeta, workOrder } from "@/lib/profile";

export type ImageSrc = string | { src: string; width: number; height: number; blurDataURL?: string };

export type WorkItem = {
  slug: string;
  href: string;
  eyebrow: string;
  title: string;
  summary: string;
  whatChanged?: string;
  decisions: string[];
  tags: string[];
  image: ImageSrc | null;
  isPasswordProtected: boolean;
  updatedAt?: string;
};

export type PlaygroundItem = {
  slug: string;
  href: string;
  title: string;
  summary: string;
  category: string | null;
  year: string | null;
  image: string | null;
  updatedAt?: string;
};

const mediaUrl = (m: unknown): string | null =>
  m && typeof m === "object" && "url" in m && typeof (m as any).url === "string"
    ? (m as any).url
    : null;

const NIURAL: WorkItem = {
  slug: "niural-global-payroll",
  href: "/niural",
  eyebrow: workMeta["niural-global-payroll"].eyebrow,
  title: workMeta["niural-global-payroll"].title!,
  summary: workMeta["niural-global-payroll"].summary!,
  whatChanged: workMeta["niural-global-payroll"].whatChanged,
  decisions: workMeta["niural-global-payroll"].decisions,
  tags: workMeta["niural-global-payroll"].tags,
  image: NiuralThumbnail,
  isPasswordProtected: true,
};

/** Hand-built case study that lives in the repo, not the CMS. */
const DOCS_BEFORE_PIXELS: WorkItem = {
  slug: "docs-before-pixels",
  href: "/projects/docs-before-pixels",
  eyebrow: "Agency Height · Renegade One",
  title: "Docs before pixels: how I stopped getting AI slop",
  summary:
    "Writing intent, tokens and patterns down first so AI skills generate Agency Height and Renegade One screens that look intended.",
  whatChanged:
    "Screens from Figma and Next.js now come out on-system the first time, so sprint time goes to the feature, not the pixels.",
  decisions: [
    "I wrote the intent down before any screen",
    "I split tokens, type and colour into separate skills",
    "I documented patterns, not one-off screens",
  ],
  tags: ["AI", "Design systems", "Prototyping"],
  image: "/playground/docs-before-pixels/hero-v2.png",
  isPasswordProtected: false,
};

/** Case studies: Niural (hand-built page) plus Payload `project` docs. Cached, revalidated hourly and on CMS change. */
export const getWork = unstable_cache(
  async (): Promise<WorkItem[]> => {
    let docs: any[] = [];
    try {
      const payload = await getPayload({ config: configPromise });
      docs = (await payload.find({ collection: "project", depth: 1, limit: 50 })).docs;
    } catch (err) {
      console.error("[cms] getWork failed", err);
    }
    const items: WorkItem[] = docs
      .filter((d) => d.slug !== "niural-global-payroll" && d.slug !== "niural")
      .map((d) => {
        const meta = workMeta[d.slug];
        return {
          slug: d.slug,
          href: `/projects/${d.slug}`,
          eyebrow: meta?.eyebrow ?? d.category ?? "Case study",
          title: meta?.title ?? d.title,
          summary: meta?.summary ?? d.tagline ?? d.overview ?? "",
          whatChanged: meta?.whatChanged,
          decisions: meta?.decisions ?? [],
          tags: meta?.tags ?? (d.category ? [d.category] : []),
          image: mediaUrl(d.thumbnail) ?? mediaUrl(d.heroImage),
          isPasswordProtected: Boolean(d.isPasswordProtected),
          updatedAt: d.updatedAt,
        };
      });
    const all = [NIURAL, DOCS_BEFORE_PIXELS, ...items.filter((d) => d.slug !== DOCS_BEFORE_PIXELS.slug)];
    const rank = (s: string) => {
      const i = workOrder.indexOf(s);
      return i === -1 ? 999 : i;
    };
    return all.sort((a, b) => rank(a.slug) - rank(b.slug));
  },
  ["cms-work-v4"],
  { revalidate: 3600, tags: ["cms", "project"] },
);

/** Hand-built playground posts that live in the repo, not the CMS. */
const STATIC_PLAYGROUND: PlaygroundItem[] = [
  {
    slug: "angelswing",
    href: "/playground/angelswing",
    title: "Angelswing Responders: a drone on scene before the fire truck",
    summary:
      "A Drone as First Responder console, designed in Figma and built over a live 3D city: send a docked drone in three clicks, watch its feed beside the map, share it and recall it.",
    category: "Product",
    year: "2026",
    image: "/playground/angelswing/onscene.webp",
  },
  {
    slug: "devasura",
    href: "/playground/devasura",
    title: "Devasura: a Dota-style multiplayer game in a browser tab",
    summary:
      "A three-lane hero battler with animated 3D heroes and live multiplayer, designed in Figma and built to run smoothly in the browser.",
    category: "Game",
    year: "2026",
    image: "/playground/devasura/d1-home.webp",
  },
];

/**
 * Posts with a page but not listed on the playground: the icon post is the
 * companion to the Docs before pixels case study and is linked from there.
 */
export const UNLISTED_PLAYGROUND: PlaygroundItem[] = [
  {
    slug: "ai-icon-skills",
    href: "/playground/ai-icon-skills",
    title: "Teaching Claude to draw icons like an illustrator",
    summary:
      "How Claude skills built from real guidelines produced two consistent icon families for the Renegade One mobile app.",
    category: "AI",
    year: "2026",
    image: "/playground/ai-icon-skills/hero.png",
  },
];

/** CMS entries replaced by a static page (kept in Payload, hidden here; redirects in next.config). */
const REPLACED = new Set(["gunfight", "gun-fight"]);
const isReplaced = (d: { slug?: string; title?: string }) =>
  REPLACED.has(String(d.slug ?? "").toLowerCase()) || /gun\s*fight/i.test(d.title ?? "");

/** Side projects: static posts first, then the Payload `playground` collection, newest first. */
export const getPlayground = unstable_cache(
  async (): Promise<PlaygroundItem[]> => {
    try {
      const payload = await getPayload({ config: configPromise });
      const { docs } = await payload.find({
        collection: "playground",
        depth: 1,
        limit: 50,
        sort: "-date",
      });
      const fromCms: PlaygroundItem[] = docs.map((d: any) => ({
        slug: d.slug,
        href: `/playground/${d.slug}`,
        title: d.title,
        summary: d.tagline ?? d.overview ?? "",
        category: d.category ?? null,
        year: d.date ? String(new Date(d.date).getFullYear()) : null,
        image: mediaUrl(d.thumbnail),
        updatedAt: d.updatedAt,
      }));
      return [...STATIC_PLAYGROUND, ...fromCms.filter((d) => !isReplaced(d) && !STATIC_PLAYGROUND.some((x) => x.slug === d.slug))];
    } catch (err) {
      console.error("[cms] getPlayground failed", err);
      return STATIC_PLAYGROUND;
    }
  },
  ["cms-playground-v3"],
  { revalidate: 3600, tags: ["cms", "playground"] },
);
