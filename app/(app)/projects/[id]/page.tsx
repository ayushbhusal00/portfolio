import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { cache } from "react";
import configPromise from "@payload-config";
import { getPayload } from "payload";
import NiuralClient from "@/components/NiuralClient";
import { getWork } from "@/lib/cms";
import { workMeta } from "@/lib/profile";
import { SITE } from "@/lib/site";

type Props = {
  params: Promise<{ id: string }>;
};

// Pre-render every case study; refresh hourly or on CMS change.
export const revalidate = 3600;

export async function generateStaticParams() {
  try {
    const payload = await getPayload({ config: configPromise });
    const { docs } = await payload.find({ collection: "project", depth: 0, limit: 100 });
    return docs.map((d: any) => ({ id: d.slug }));
  } catch {
    return [];
  }
}

/** Finds a project by slug (canonical) or by its Mongo id (legacy links). */
const findProject = cache(async (id: string) => {
  const payload = await getPayload({ config: configPromise });
  const bySlug = await payload.find({
    collection: "project",
    where: { slug: { equals: id } },
    depth: 2,
    limit: 1,
  });
  if (bySlug.docs[0]) return bySlug.docs[0] as any;
  try {
    return (await payload.findByID({ collection: "project", id, depth: 2 })) as any;
  } catch {
    return null;
  }
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  if (id === "0") return {};
  const doc = await findProject(id);
  if (!doc) return { title: "Case study not found", robots: { index: false } };
  const title = workMeta[doc.slug]?.title ?? doc.title;
  const description =
    workMeta[doc.slug]?.summary ?? doc.tagline ?? doc.overview ?? SITE.description;
  const image =
    (typeof doc.heroImage === "object" && doc.heroImage?.url) ||
    (typeof doc.thumbnail === "object" && doc.thumbnail?.url) ||
    undefined;
  return {
    title,
    description: `Case study by ${SITE.name}, ${SITE.role.toLowerCase()} in ${SITE.location}. ${description}`,
    alternates: { canonical: `/projects/${doc.slug}` },
    openGraph: {
      type: "article",
      url: `/projects/${doc.slug}`,
      title,
      description,
      ...(image ? { images: [{ url: image }] } : {}),
    },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { id } = await params;

  // Niural has its own route at /niural; redirect for canonical URL
  if (id === "0") {
    permanentRedirect("/niural");
  }

  const doc = await findProject(id);
  if (!doc) notFound();

  // Old id-based URLs move to the slug URL.
  if (id !== doc.slug) permanentRedirect(`/projects/${doc.slug}`);


  // Gallery
  const gallery =
    Array.isArray(doc.gallery) && doc.gallery.length > 0
      ? doc.gallery
          .map((g: any) =>
            g?.image && typeof g.image === "object" ? g.image.url : null,
          )
          .filter((u: string | null): u is string => Boolean(u))
      : [];

  // Sections
  const sections =
    Array.isArray(doc.sections) && doc.sections.length > 0
      ? doc.sections.map((s: any) => ({
          heading: s.heading ?? undefined,
          content: s.content ?? undefined,
          bullets: Array.isArray(s.bullets)
            ? s.bullets
                .map((b: any) => (typeof b?.item === "string" ? b.item : null))
                .filter((v: string | null): v is string => Boolean(v))
            : undefined,
        }))
      : [];

  // Related: the same case-study list as the homepage.
  const relatedProjects = (await getWork())
    .filter((w) => w.slug !== doc.slug)
    .slice(0, 3)
    .map((w) => ({
      title: w.title,
      href: w.href,
      summary: w.summary,
      image: typeof w.image === "string" ? w.image : (w.image?.src ?? null),
      meta: [w.eyebrow, w.tags[0]],
      locked: w.isPasswordProtected,
    }));

  // Final project object
  const project = {
    id: doc.id,
    slug: doc.slug,
    title: workMeta[doc.slug]?.title ?? doc.title,
    tagline: doc.tagline ?? undefined,
    overview: doc.overview ?? "",
    date: doc.date ?? "",
    category: doc.category ?? undefined,
    role: doc.role ?? undefined,
    duration: doc.duration ?? undefined,
    readTime: doc.readTime ?? undefined,
    url: `/projects/${doc.slug}`,
    heroImage:
      typeof doc.heroImage === "object" && doc.heroImage !== null
        ? doc.heroImage.url
        : doc.thumbnail?.url,
    thumbnail:
      typeof doc.thumbnail === "object" && doc.thumbnail !== null
        ? doc.thumbnail
        : doc.heroImage,
    gallery,
    sections,
    videoUrl: doc.videoUrl ?? undefined,
    isPasswordProtected: Boolean(doc.isPasswordProtected),
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.title,
    headline: project.title,
    description: project.tagline ?? project.overview,
    url: `${SITE.url}/projects/${doc.slug}`,
    image: project.heroImage ? new URL(project.heroImage, SITE.url).href : undefined,
    author: { "@id": `${SITE.url}/#person` },
    creator: { "@type": "Person", name: SITE.name, url: SITE.url },
    dateModified: doc.updatedAt,
    genre: project.category,
  };

  return (
    <>
      <script
        type='application/ld+json'
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <NiuralClient project={project} relatedProjects={relatedProjects} />
    </>
  );
}
