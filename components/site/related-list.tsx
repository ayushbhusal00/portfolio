import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Lock } from "lucide-react";

export type RelatedItem = {
  title: string;
  href: string;
  summary?: string | null;
  image?: string | null;
  /** Small lines shown in the left column, e.g. year and category. */
  meta?: (string | null | undefined)[];
  locked?: boolean;
};

/**
 * "More from…" rows at the end of an article: same anatomy as the homepage
 * lists (eyebrow column, sentence-case title, summary, thumbnail, accent arrow).
 */
export default function RelatedList({ heading, items }: { heading: string; items: RelatedItem[] }) {
  if (!items.length) return null;
  return (
    <section aria-labelledby='related' className='mx-auto mt-32 max-w-[1080px]'>
      <h2 id='related' className='text-[30px] font-medium leading-tight tracking-[-0.025em] text-text-base md:text-[38px]'>
        {heading}
      </h2>
      <ul className='mt-10 border-t border-border-base'>
        {items.map((p) => {
          const meta = (p.meta ?? []).filter(Boolean) as string[];
          return (
            <li key={p.href}>
              <Link
                href={p.href}
                className='group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-6 border-b border-border-base py-7 md:grid-cols-[120px_minmax(0,1fr)_96px_auto] md:gap-8'
              >
                <span className='eyebrow hidden md:block'>
                  {meta.map((m) => (
                    <span key={m} className='block [&+&]:mt-1'>
                      {m}
                    </span>
                  ))}
                </span>
                <span>
                  <span className='flex items-center gap-2 text-[22px] font-medium leading-snug tracking-tight text-text-base md:text-[24px]'>
                    {p.title}
                    {p.locked && <Lock size={15} className='shrink-0 text-text-subtle' aria-label='Password protected' />}
                  </span>
                  {p.summary && (
                    <span className='mt-2 block max-w-[70ch] text-[16px] leading-relaxed text-text-subtle'>{p.summary}</span>
                  )}
                </span>
                {p.image ? (
                  <span className='relative hidden aspect-[4/3] w-24 overflow-hidden rounded-lg border border-border-base bg-bg-subtle md:block'>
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
                <span
                  aria-hidden
                  className='grid h-10 w-10 place-items-center self-center rounded-full bg-accent text-white transition-all duration-300 ease-out md:-translate-x-3 md:opacity-0 md:group-hover:translate-x-0 md:group-hover:opacity-100'
                >
                  <ArrowRight size={17} />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
