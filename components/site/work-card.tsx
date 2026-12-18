"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, Lock } from "lucide-react";
import type { WorkItem } from "@/lib/cms";
import { getToken, verifyToken } from "@/lib/jwt";

/** Whether this browser already unlocked protected case studies. */
function useUnlocked(isProtected: boolean) {
  const [unlocked, setUnlocked] = useState(!isProtected);
  useEffect(() => {
    if (!isProtected) return;
    const token = getToken();
    if (token) verifyToken(token).then(setUnlocked);
  }, [isProtected]);
  return unlocked;
}

export default function WorkCard({
  item,
  index,
}: {
  item: WorkItem;
  index: number;
}) {
  const unlocked = useUnlocked(item.isPasswordProtected);
  const panelRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLSpanElement>(null);
  const flip = index % 2 === 1;

  // The floating arrow follows the pointer without re-rendering.
  const onMove = (e: React.PointerEvent) => {
    const panel = panelRef.current;
    const cursor = cursorRef.current;
    if (!panel || !cursor || e.pointerType !== "mouse") return;
    const r = panel.getBoundingClientRect();
    cursor.style.setProperty("--x", `${e.clientX - r.left}px`);
    cursor.style.setProperty("--y", `${e.clientY - r.top}px`);
  };

  return (
    <Link
      href={item.href}
      className='group block rounded-[28px] border border-border-base bg-bg-base p-3 shadow-[0_1px_2px_rgba(16,16,24,0.04)] transition-shadow duration-500 hover:shadow-[0_24px_60px_-30px_rgba(40,30,90,0.25)] md:p-4'
    >
      <article className='grid items-stretch gap-6 lg:h-[min(600px,calc(100vh-150px))] lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-10'>
        {/* Text */}
        <div
          className={`flex min-h-0 flex-col p-4 md:p-7 ${flip ? "lg:order-2" : ""}`}
        >
          <p className='eyebrow flex items-center gap-2'>
            {item.eyebrow}
            {item.isPasswordProtected && !unlocked && (
              <span className='inline-flex items-center gap-1 rounded-full border border-border-base px-2 py-0.5 normal-case tracking-normal'>
                <Lock size={11} /> Protected
              </span>
            )}
          </p>
          <h3 className='mt-4 text-balance text-[30px] font-medium leading-[1.08] tracking-[-0.03em] text-text-base md:text-[34px]'>
            {item.title}
          </h3>
          {item.summary && (
            <p className='mt-4 max-w-[46ch] text-[17px] leading-relaxed text-text-subtle'>
              {item.summary}
            </p>
          )}
          {item.whatChanged && (
            <p className='mt-4 max-w-[50ch] text-[16px] leading-relaxed text-text-subtle'>
              <span className='eyebrow mr-2 !text-accent'>What changed</span>
              {item.whatChanged}
            </p>
          )}

          {item.decisions.length > 0 && (
            <div className='mt-6 hidden xl:block'>
              <p className='eyebrow'>Decisions</p>
              <ul className='mt-3 border-t border-border-base'>
                {item.decisions.slice(0, 2).map((d) => (
                  <li
                    key={d}
                    className='truncate border-b border-border-base py-2.5 text-[15px] text-text-base'
                  >
                    {d}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className='mt-auto pt-6'>
            <span className='inline-flex items-center gap-3 text-[17px] font-medium text-text-base'>
              Read the case study
              <span className='grid h-9 w-9 place-items-center rounded-full bg-accent text-white transition-transform duration-300 group-hover:translate-x-1'>
                <ArrowRight size={16} />
              </span>
            </span>
            {item.tags.length > 0 && (
              <ul className='mt-5 flex flex-wrap gap-x-5 gap-y-2'>
                {item.tags.map((t) => (
                  <li key={t} className='eyebrow'>
                    {t}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Image panel */}
        <div
          ref={panelRef}
          onPointerMove={onMove}
          className={`work-panel relative flex min-h-[280px] items-center justify-center overflow-hidden rounded-[22px] p-5 md:min-h-[420px] md:p-10 lg:min-h-0 ${
            flip ? "lg:order-1" : ""
          }`}
        >
          {item.image && (
            <div className='relative w-full overflow-hidden rounded-xl border border-black/5 bg-white shadow-[0_30px_60px_-30px_rgba(30,20,70,0.35)] transition-transform duration-700 ease-out group-hover:scale-[1.015] dark:border-white/10 dark:bg-neutral-900'>
              <div className='flex items-center gap-1.5 border-b border-black/5 px-3 py-2.5 dark:border-white/10'>
                <span className='h-2 w-2 rounded-full bg-black/15 dark:bg-white/20' />
                <span className='h-2 w-2 rounded-full bg-black/15 dark:bg-white/20' />
                <span className='h-2 w-2 rounded-full bg-black/15 dark:bg-white/20' />
                <span className='mx-auto h-3 w-2/5 rounded-full bg-black/[0.06] dark:bg-white/10' />
              </div>
              <div className='relative aspect-[16/10]'>
                <Image
                  src={item.image}
                  alt={`${item.title}: product screens`}
                  fill
                  sizes='(min-width: 1440px) 720px, (min-width: 1024px) 52vw, 92vw'
                  quality={80}
                  className={`object-cover object-top transition-[filter] duration-500 ${
                    item.isPasswordProtected && !unlocked ? "blur-md" : ""
                  }`}
                />
              </div>
            </div>
          )}

          {/* Floating arrow: follows the pointer, scales in on hover */}
          <span
            ref={cursorRef}
            aria-hidden
            className='work-cursor pointer-events-none absolute hidden h-24 w-24 place-items-center rounded-full border border-white/40 bg-white/25 text-text-base shadow-lg backdrop-blur-md md:grid'
          >
            <ArrowUpRight size={26} strokeWidth={1.5} />
          </span>
        </div>
      </article>
    </Link>
  );
}
