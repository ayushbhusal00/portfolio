"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import type { StaticImageData } from "next/image";
import ScrubVideo from "@/components/site/scrub-video";
import RelatedList from "@/components/site/related-list";
import PasswordProtection from "@/components/password-protection";
import { verifyToken, getToken } from "@/lib/jwt";

type PlaygroundSection = {
  heading?: string;
  content?: string;
  bullets?: string[];
};

type Project = {
  title: string;
  tagline?: string;
  overview: string;
  heroImage?: string | StaticImageData;
  gallery?: (string | StaticImageData)[];
  sections: PlaygroundSection[];
  videoUrl?: string;
  websiteLink?: string;
  duration?: string;
  readTime?: string | number;
  category?: string;
  year?: string;
  isPasswordProtected?: boolean;
};

export type RelatedProject = {
  title: string;
  summary?: string;
  href: string;
  image?: string | null;
  category?: string | null;
  year?: string | null;
};

/**
 * CMS playground post, laid out like the static essays (docs-before-pixels,
 * devasura): back link, eyebrow, sentence-case title, framed media, numbered
 * sections, then related posts as rows like the homepage list.
 */
export default function PlaygroundClient({
  project,
  relatedProjects,
}: {
  project: Project;
  relatedProjects: RelatedProject[];
}) {
  const [isAuthenticated, setIsAuthenticated] = useState(!project.isPasswordProtected);
  const [isCheckingAuth, setIsCheckingAuth] = useState(Boolean(project.isPasswordProtected));

  useEffect(() => {
    if (!project.isPasswordProtected) return;
    (async () => {
      const token = getToken();
      if (token && (await verifyToken(token))) setIsAuthenticated(true);
      setIsCheckingAuth(false);
    })();
  }, [project.isPasswordProtected]);

  const sections = useMemo(
    () => project.sections.filter((s) => s.heading || s.content || s.bullets?.length),
    [project.sections],
  );
  const gallery = project.gallery ?? [];
  // Gallery images go one per section; any left over close the post as a grid.
  const extra = gallery.slice(sections.length);

  if (project.isPasswordProtected && !isAuthenticated) {
    if (isCheckingAuth) return <div className='min-h-[60vh]' aria-busy='true' />;
    return <PasswordProtection projectTitle={project.title} onAuthenticated={() => setIsAuthenticated(true)} />;
  }

  const meta = [project.category, project.year, project.duration, project.readTime ? `${String(project.readTime).replace(/\s*min(ute)?s?(\s*read)?\s*$/i, "")} min read` : null].filter(
    Boolean,
  ) as string[];

  return (
    <article className='mx-auto max-w-[1200px] px-5 pb-32 md:px-8'>
      <div className='flex items-center justify-between gap-4 pt-10'>
        <Link href='/#playground' className='eyebrow inline-flex items-center gap-2 hover:text-text-base'>
          ← Playground
        </Link>
        {project.websiteLink && (
          <a
            href={project.websiteLink}
            target='_blank'
            rel='noopener noreferrer'
            className='eyebrow inline-flex items-center gap-1.5 hover:text-text-base'
          >
            Live site <ArrowUpRight size={13} />
          </a>
        )}
      </div>

      <header className='mx-auto max-w-[760px] pt-14 md:pt-20'>
        {meta.length > 0 && (
          <p className='eyebrow flex flex-wrap gap-x-3'>
            {meta.map((m, i) => (
              <span key={m} className='flex gap-3'>
                {i > 0 && <span aria-hidden>·</span>}
                {m}
              </span>
            ))}
          </p>
        )}
        <h1 className='mt-6 text-balance text-[40px] font-medium leading-[1.02] tracking-[-0.04em] text-text-base md:text-[60px]'>
          {project.title}
        </h1>
        {(project.tagline || project.overview) && (
          <p className='mt-6 text-pretty text-[20px] leading-relaxed text-text-subtle md:text-[22px]'>
            {project.tagline || project.overview}
          </p>
        )}
      </header>

      {project.heroImage && (
        <div className='relative mx-auto mt-14 aspect-video max-w-[1080px] overflow-hidden rounded-3xl border border-border-base bg-bg-subtle'>
          <Image
            src={project.heroImage}
            alt={project.title}
            fill
            priority
            sizes='(min-width: 1100px) 1080px, 100vw'
            className='object-cover'
          />
        </div>
      )}

      <div className='mx-auto max-w-[760px]'>
        {project.tagline && project.overview && project.overview !== project.tagline && (
          <p className='mt-14 text-pretty text-[18px] leading-[1.7] text-text-subtle'>{project.overview}</p>
        )}

        {/* The work in motion comes first: it is the point of most of these posts. */}
        {project.videoUrl && (
          <figure className='my-14 md:-mx-24 lg:-mx-40'>
            <ScrubVideo
              url={project.videoUrl}
              title={`${project.title} video`}
              className='rounded-2xl border border-border-base'
            />
          </figure>
        )}

        {sections.map((sec, i) => {
          const img = gallery[i];
          return (
            <section key={i}>
              {sec.heading && (
                <h2 className='mt-24 border-t border-border-base pt-10 text-[30px] font-medium leading-tight tracking-[-0.025em] text-text-base md:text-[38px]'>
                  <span className='eyebrow mb-3 block'>{String(i + 1).padStart(2, "0")}</span>
                  {sec.heading}
                </h2>
              )}
              {sec.content && (
                <p className='mt-5 whitespace-pre-line text-pretty text-[18px] leading-[1.7] text-text-subtle'>{sec.content}</p>
              )}
              {sec.bullets && sec.bullets.length > 0 && (
                <ul className='mt-5 flex flex-col gap-2.5'>
                  {sec.bullets.map((b) => (
                    <li key={b} className='flex gap-3 text-[17px] leading-[1.65] text-text-subtle'>
                      <span aria-hidden className='mt-[13px] h-px w-3 shrink-0 bg-text-subtle' />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}
              {img && (
                <figure className='my-12 md:-mx-24 lg:-mx-40'>
                  <div className='relative aspect-video overflow-hidden rounded-2xl border border-border-base bg-bg-subtle'>
                    <Image
                      src={img}
                      alt={sec.heading ? `${project.title}: ${sec.heading}` : project.title}
                      fill
                      sizes='(min-width: 1100px) 1080px, 100vw'
                      className='object-cover'
                    />
                  </div>
                </figure>
              )}
            </section>
          );
        })}

        {extra.length > 0 && (
          <div className='my-12 grid gap-3 sm:grid-cols-2 md:-mx-24 lg:-mx-40'>
            {extra.map((img, i) => (
              <div key={i} className='relative aspect-video overflow-hidden rounded-2xl border border-border-base bg-bg-subtle'>
                <Image src={img} alt={`${project.title}, image ${i + 1}`} fill sizes='(min-width: 1100px) 530px, 50vw' className='object-cover' />
              </div>
            ))}
          </div>
        )}
      </div>

      <RelatedList
        heading='More from the playground'
        items={relatedProjects.map((p) => ({
          title: p.title,
          href: p.href,
          summary: p.summary,
          image: p.image,
          meta: [p.year, p.category],
        }))}
      />
    </article>
  );
}
