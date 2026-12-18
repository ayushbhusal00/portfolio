import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { cache } from "react";
import configPromise from "@payload-config";
import { getPayload } from "payload";
import PlaygroundClient from "@/components/playground-client";
import { getPlayground } from "@/lib/cms";
import { SITE } from "@/lib/site";

type Params = {
  id: string;
};

// Pre-render every playground page; refresh hourly or on CMS change.
export const revalidate = 3600;

export async function generateStaticParams() {
  try {
    const payload = await getPayload({ config: configPromise });
    const { docs } = await payload.find({ collection: "playground", depth: 0, limit: 100 });
    return docs.map((d: any) => ({ id: d.slug }));
  } catch {
    return [];
  }
}

/** Finds by slug, falling back to the legacy numeric URL (/playground/{n}). */
const findPlayground = cache(async (id: string) => {
  const payload = await getPayload({ config: configPromise });
  const bySlug = await payload.find({
    collection: "playground",
    where: { slug: { equals: id } },
    depth: 2,
    limit: 1,
  });
  if (bySlug.docs[0]) return bySlug.docs[0] as any;
  if (Number.isNaN(Number(id))) return null;
  const byUrl = await payload.find({
    collection: "playground",
    where: { url: { equals: `/playground/${id}` } },
    depth: 2,
    limit: 1,
  });
  return (byUrl.docs[0] as any) ?? null;
});

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { id } = await params;
  const doc = await findPlayground(id);
  if (!doc) return { title: "Not found", robots: { index: false } };
  const description = doc.tagline ?? doc.overview ?? SITE.description;
  const image =
    typeof doc.thumbnail === "object" && doc.thumbnail?.url
      ? doc.thumbnail.url
      : undefined;
  return {
    title: doc.title,
    description: `Side project by ${SITE.name}, ${SITE.role.toLowerCase()} in ${SITE.location}. ${description}`,
    alternates: { canonical: `/playground/${doc.slug}` },
    openGraph: {
      type: "article",
      url: `/playground/${doc.slug}`,
      title: doc.title,
      description,
      ...(image ? { images: [{ url: image }] } : {}),
    },
  };
}

export default async function PlaygroundPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { id } = await params;

  const doc = await findPlayground(id);
  if (!doc) notFound();

  // Legacy numeric URLs move to the slug URL.
  if (id !== doc.slug) permanentRedirect(`/playground/${doc.slug}`);

  const galleryImages =
    Array.isArray(doc.gallery) && doc.gallery.length > 0
      ? doc.gallery
          .map((g: any) =>
            g?.image && typeof g.image === "object" ? g.image.url : null,
          )
          .filter((url: string | null): url is string => Boolean(url))
      : [];

  const sections =
    Array.isArray(doc.sections) && doc.sections.length > 0
      ? doc.sections.map((s: any) => ({
          heading: s.heading ?? undefined,
          content: s.content ?? undefined,
          videoUrl: s.videoUrl ?? undefined,
          bullets: Array.isArray(s.bullets)
            ? s.bullets
                .map((b: any) => (typeof b?.item === "string" ? b.item : null))
                .filter((v: string | null): v is string => Boolean(v))
            : undefined,
        }))
      : [];

  const project = {
    slug: doc.slug,
    title: doc.title,
    tagline: doc.tagline ?? undefined,
    overview: doc.overview ?? "",
    heroImage:
      typeof doc.thumbnail === "object" && doc.thumbnail !== null
        ? doc.thumbnail.url
        : undefined,
    gallery: galleryImages,
    sections,
    duration: doc.duration ?? undefined,
    readTime:
      typeof doc.readTime === "number" ? Number(doc.readTime) : undefined,
    videoUrl: doc.videoUrl ?? undefined,
    websiteLink: doc.websiteLink ?? undefined,
    thumbnail:
      typeof doc.thumbnail === "object" && doc.thumbnail !== null
        ? doc.thumbnail.url
        : undefined,
    isPasswordProtected: Boolean(doc.isPasswordProtected),
    category: doc.category ?? undefined,
    year: doc.date ? String(new Date(doc.date).getFullYear()) : undefined,
    url: `/playground/${doc.slug}`,
  };

  // Same list as the homepage (static posts + CMS, replaced entries hidden).
  const relatedProjects = (await getPlayground())
    .filter((p) => p.slug !== doc.slug)
    .slice(0, 3)
    .map((p) => ({ title: p.title, summary: p.summary, href: p.href, image: p.image, category: p.category, year: p.year }));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: doc.title,
    description: doc.tagline ?? doc.overview,
    url: `${SITE.url}/playground/${doc.slug}`,
    image: project.thumbnail ? new URL(project.thumbnail, SITE.url).href : undefined,
    creator: { "@type": "Person", name: SITE.name, url: SITE.url },
    dateCreated: doc.date,
    dateModified: doc.updatedAt,
    genre: doc.category,
  };

  return (
    <>
      <script
        type='application/ld+json'
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PlaygroundClient project={project} relatedProjects={relatedProjects} />
    </>
  );
}
