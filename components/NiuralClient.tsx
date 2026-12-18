"use client";

import ScrubVideo from "@/components/site/scrub-video";
import RelatedList, { type RelatedItem } from "@/components/site/related-list";
import Image from "next/image";
import Link from "next/link";
import React, { ReactNode, useEffect, useMemo, useState } from "react";

import PasswordProtection from "@/components/password-protection";
import ArticleSkeleton from "@/components/site/article-skeleton";
import { verifyToken, getToken } from "@/lib/jwt";
import { CaseStudy } from "@/lib/data";


/* ---------------- Main Component ---------------- */

type Props = {
  project: Omit<CaseStudy, "RenderComponent">;
  children?: ReactNode;
  relatedProjects?: RelatedItem[];
};

export default function NiuralClient({
  project,
  children,
  relatedProjects = [],
}: Props) {
  const token = typeof window !== "undefined" ? getToken() : null;
  const [tokenValid, setTokenValid] = useState<boolean | null>(
    project.isPasswordProtected ? (token ? null : false) : true,
  );

  useEffect(() => {
    if (!project.isPasswordProtected || !token) return;
    let mounted = true;
    verifyToken(token).then((valid) => {
      if (mounted) setTokenValid(valid);
    });
    return () => {
      mounted = false;
    };
  }, [project.isPasswordProtected, token]);

  const isAuthenticated = !project.isPasswordProtected || tokenValid === true;
  const isCheckingAuth = project.isPasswordProtected && tokenValid === null;

  const readingTime = useMemo(() => {
    const words =
      project.overview.split(" ").length +
      project.sections.reduce(
        (acc, s) => acc + (s.content?.split(" ").length || 0),
        0,
      );
    return Math.max(3, Math.round(words / 200));
  }, [project]);

  if (project.isPasswordProtected && !isAuthenticated) {
    if (isCheckingAuth)
      return (
        <ArticleSkeleton label='Checking access…' />
      );
    return (
      <PasswordProtection
        projectTitle={project.title}
        onAuthenticated={() => setTokenValid(true)}
      />
    );
  }

  const meta = [
    project.category,
    project.date ? String(new Date(project.date).getFullYear()) : null,
    `${String(project.readTime || readingTime).replace(/\s*min(ute)?s?(\s*read)?\s*$/i, "")} min read`,
  ].filter(Boolean) as string[];
  const hero =
    typeof project.heroImage === "string"
      ? project.heroImage
      : ((project.heroImage as any)?.url ?? (project as any).thumbnail?.url);

  if (children) return <main>{children}</main>;

  return (
    <article className='mx-auto max-w-[1200px] px-5 pb-32 md:px-8'>
      <div className='pt-10'>
        <Link href='/#work' className='eyebrow inline-flex items-center gap-2 hover:text-text-base'>
          ← Work
        </Link>
      </div>

      <header className='mx-auto max-w-[760px] pt-14 md:pt-20'>
        <p className='eyebrow flex flex-wrap gap-x-3'>
          {meta.map((m, i) => (
            <span key={m} className='flex gap-3'>
              {i > 0 && <span aria-hidden>·</span>}
              {m}
            </span>
          ))}
        </p>
        <h1 className='mt-6 text-balance text-[40px] font-medium leading-[1.02] tracking-[-0.04em] text-text-base md:text-[60px]'>
          {project.title}
        </h1>
        {(project.tagline || project.overview) && (
          <p className='mt-6 text-pretty text-[20px] leading-relaxed text-text-subtle md:text-[22px]'>
            {project.tagline || project.overview}
          </p>
        )}
      </header>

      <div className='mx-auto mt-14 max-w-[1080px]'>
        {project.videoUrl ? (
          <ScrubVideo url={project.videoUrl} title={`${project.title} video`} className='rounded-3xl border border-border-base' />
        ) : (
          hero && (
            <div className='relative aspect-video overflow-hidden rounded-3xl border border-border-base bg-bg-subtle'>
              <Image src={hero} alt={project.title} fill priority sizes='(min-width: 1100px) 1080px, 100vw' className='object-cover' />
            </div>
          )
        )}
      </div>

      <div className='mx-auto max-w-[760px]'>
        {project.tagline && project.overview && project.overview !== project.tagline && (
          <p className='mt-14 text-pretty text-[18px] leading-[1.7] text-text-subtle'>{project.overview}</p>
        )}

        {project.sections.map((section, index) => {
          const img = project.gallery?.[index];
          const src = typeof img === "string" ? img : (img as any)?.url;
          if (!section.heading && !section.content && !section.bullets?.length && !src) return null;
          return (
            <section key={index}>
              {section.heading && (
                <h2 className='mt-24 border-t border-border-base pt-10 text-[30px] font-medium leading-tight tracking-[-0.025em] text-text-base md:text-[38px]'>
                  <span className='eyebrow mb-3 block'>{String(index + 1).padStart(2, "0")}</span>
                  {section.heading.replace(/^\d+\.\s*/, "")}
                </h2>
              )}
              {section.content && (
                <p className='mt-5 whitespace-pre-line text-pretty text-[18px] leading-[1.7] text-text-subtle'>{section.content}</p>
              )}
              {section.bullets && section.bullets.length > 0 && (
                <ul className='mt-5 flex flex-col gap-2.5'>
                  {section.bullets.map((b, i) => (
                    <li key={i} className='flex gap-3 text-[17px] leading-[1.65] text-text-subtle'>
                      <span aria-hidden className='mt-[13px] h-px w-3 shrink-0 bg-text-subtle' />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}
              {src && (
                <figure className='my-12 md:-mx-24 lg:-mx-40'>
                  <div className='relative aspect-video overflow-hidden rounded-2xl border border-border-base bg-bg-subtle'>
                    <Image
                      src={src}
                      alt={section.heading ? `${project.title}: ${section.heading}` : project.title}
                      fill
                      sizes='(min-width: 1100px) 1080px, 100vw'
                      className='object-contain'
                    />
                  </div>
                </figure>
              )}
            </section>
          );
        })}
      </div>

      <RelatedList heading='More case studies' items={relatedProjects} />
    </article>
  );
}
