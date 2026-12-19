import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { getPlayground, getWork } from "@/lib/cms";
import { about, experience } from "@/lib/profile";
import { SITE } from "@/lib/site";
import HeroGradient from "@/components/site/hero-gradient";
import SectionHeader from "@/components/site/section-header";
import WorkStack from "@/components/site/work-stack";
import Showreel from "@/components/site/showreel";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

// Static HTML, rebuilt at most hourly (and on demand when the CMS changes).
export const revalidate = 3600;

export default async function HomePage() {
  const [work, playground] = await Promise.all([getWork(), getPlayground()]);

  return (
    <main id='main'>
      <HeroGradient />

      {/* Hero */}
      <section className='mx-auto max-w-[1200px] px-5 pb-16 pt-20 md:px-8 md:pb-20 md:pt-32'>
        <p className='eyebrow flex flex-wrap gap-x-3 gap-y-1'>
          <span className='text-text-base'>{SITE.name}</span>
          <span aria-hidden>·</span>
          <span>{SITE.role}</span>
          <span aria-hidden>·</span>
          <span>{SITE.location}</span>
        </p>
        <h1 className='mt-8 max-w-[15ch] text-balance text-[48px] font-medium leading-[0.98] tracking-[-0.045em] text-text-base sm:text-[64px] md:text-[88px]'>
          Designing products that make complex work{" "}
          <span className='text-accent'>feel effortless</span>.
        </h1>
        <p className='mt-8 max-w-[62ch] text-pretty text-[19px] leading-relaxed text-text-subtle md:text-[22px]'>
          Product Design Manager with 7+ years across insurance, fintech,
          payroll SaaS and healthcare. I take products from research to design systems
          to the frontend code that ships them, for teams in the US, Australia
          and Asia.
        </p>
        <div className='mt-10 flex flex-wrap items-center gap-6'>
          <Link
            href='#work'
            className='group inline-flex items-center gap-3 rounded-md border border-text-base/80 bg-bg-base/60 px-6 py-3.5 text-[16px] font-medium text-text-base backdrop-blur transition-colors hover:bg-text-base hover:text-bg-base'
          >
            Selected work
            <ArrowRight
              size={16}
              className='transition-transform group-hover:translate-x-1'
            />
          </Link>
          <Link
            href='#contact'
            className='text-[16px] text-text-subtle underline-offset-4 hover:text-text-base hover:underline'
          >
            Let&apos;s talk
          </Link>
        </div>
      </section>

      <Showreel />

      {/* Work */}
      <section
        id='work'
        aria-label='Selected work'
        className='mx-auto max-w-[1200px] scroll-mt-24 px-5 md:px-8'
      >
        <SectionHeader
          title='Selected work'
          intro='Case studies from payroll, healthcare and sports products, written as the decisions that shaped them.'
        />
        <WorkStack items={work} />
      </section>

      {/* Experience */}
      <section
        id='experience'
        aria-label='Experience'
        className='mx-auto max-w-[1200px] scroll-mt-24 px-5 pt-24 md:px-8 md:pt-32'
      >
        <SectionHeader
          title='Experience'
          intro='Seven years moving from web and multimedia design into product design for insurance and global SaaS.'
        />
        <ol className='mt-12 border-t border-border-base'>
          {experience.map((job) => (
            <li
              key={job.company}
              className='grid gap-4 border-b border-border-base py-8 md:grid-cols-[200px_minmax(0,1fr)] md:gap-10'
            >
              <p className='eyebrow pt-1.5'>{job.period}</p>
              <div>
                <h3 className='text-[22px] font-medium tracking-tight text-text-base'>
                  {job.role}
                  <span className='text-text-subtle'> · {job.company}</span>
                </h3>
                <p className='mt-2 max-w-[65ch] text-[17px] leading-relaxed text-text-subtle'>
                  {job.summary}
                </p>
                <ul className='mt-4 flex flex-col gap-1.5'>
                  {job.points.map((p) => (
                    <li
                      key={p}
                      className='flex gap-3 text-[16px] leading-relaxed text-text-subtle'
                    >
                      <span
                        aria-hidden
                        className='mt-[11px] h-px w-3 shrink-0 bg-text-subtle'
                      />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* About */}
      <section
        id='about'
        aria-label='About'
        className='mx-auto max-w-[1200px] scroll-mt-24 px-5 pt-24 md:px-8 md:pt-32'
      >
        <SectionHeader title='About' />
        <div className='mt-12 grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]'>
          <div>
            <p className='text-balance text-[28px] font-medium leading-tight tracking-[-0.02em] text-text-base md:text-[36px]'>
              {about.statement}
            </p>
            <div className='relative mt-10 aspect-[4/5] max-w-sm overflow-hidden rounded-2xl bg-bg-subtle'>
              <Image
                src='/Portrait.png'
                alt={`${SITE.name}, product designer in Kathmandu`}
                fill
                sizes='(min-width: 1024px) 384px, 90vw'
                className='object-cover'
              />
            </div>
          </div>
          <div>
            {about.bio.map((p) => (
              <p
                key={p.slice(0, 20)}
                className='mb-5 text-[18px] leading-relaxed text-text-subtle'
              >
                {p}
              </p>
            ))}
            <dl className='mt-10 grid gap-x-8 gap-y-6 sm:grid-cols-2'>
              {about.focus.map((f) => (
                <div key={f.title} className='border-t border-border-base pt-4'>
                  <dt className='text-[17px] font-medium text-text-base'>
                    {f.title}
                  </dt>
                  <dd className='mt-1 text-[15px] leading-relaxed text-text-subtle'>
                    {f.text}
                  </dd>
                </div>
              ))}
            </dl>
            <div className='mt-12 grid gap-6 sm:grid-cols-2'>
              {about.skills.map((g) => (
                <div key={g.group}>
                  <p className='eyebrow'>{g.group}</p>
                  <ul className='mt-3 flex flex-wrap gap-2'>
                    {g.items.map((s) => (
                      <li
                        key={s}
                        className='rounded-full border border-border-base px-3 py-1 text-[14px] text-text-base'
                      >
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Playground */}
      <section
        id='playground'
        aria-label='Playground'
        className='mx-auto max-w-[1200px] scroll-mt-24 px-5 pt-24 md:px-8 md:pt-32'
      >
        <SectionHeader
          title='Playground'
          intro='Side projects in motion, 3D and real-time web: where I try ideas before they are useful.'
        />
        <ul className='mt-12 border-t border-border-base'>
          {playground.map((p) => (
            <li key={p.slug}>
              <Link
                href={p.href}
                className='group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-6 border-b border-border-base py-7 md:grid-cols-[120px_minmax(0,1fr)_96px_auto] md:gap-8'
              >
                <span className='eyebrow hidden md:block'>
                  {p.year}
                  {p.category && (
                    <span className='mt-1 block'>{p.category}</span>
                  )}
                </span>
                <span>
                  <span className='block text-[22px] font-medium leading-snug tracking-tight text-text-base md:text-[24px]'>
                    {p.title}
                  </span>
                  {p.summary && (
                    <span className='mt-2 block max-w-[70ch] text-[16px] leading-relaxed text-text-subtle'>
                      {p.summary}
                    </span>
                  )}
                </span>
                {p.image ? (
                  <span className='relative hidden aspect-[4/3] w-24 overflow-hidden rounded-lg bg-bg-subtle md:block'>
                    <Image
                      src={p.image}
                      alt=''
                      fill
                      sizes='96px'
                      className='object-cover grayscale transition duration-500 group-hover:scale-105 group-hover:grayscale-0'
                    />
                  </span>
                ) : (
                  <span className='hidden md:block' />
                )}
                <FloatArrow />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}

/** Arrow that floats in from the left on row hover. */
function FloatArrow({ external = false }: { external?: boolean }) {
  const Icon = external ? ArrowUpRight : ArrowRight;
  return (
    <span
      aria-hidden
      className='grid h-10 w-10 place-items-center self-center rounded-full bg-accent text-white transition-all duration-300 ease-out md:-translate-x-3 md:opacity-0 md:group-hover:translate-x-0 md:group-hover:opacity-100 md:group-focus-visible:translate-x-0 md:group-focus-visible:opacity-100'
    >
      <Icon size={17} />
    </span>
  );
}
