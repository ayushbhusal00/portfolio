"use client";

import { useEffect, useRef } from "react";
import type { WorkItem } from "@/lib/cms";
import WorkCard from "./work-card";

const HEADER = 72;
const STEP = 18; // px each pinned card sits below the one before
// The card's lg height cap, min(600px, 100vh - 150px), plus its 32px padding.
const CARD_H = "min(632px, 100vh - 118px)";

/**
 * Work cards that pin near the middle of the viewport and stack: each next
 * card slides over the last, and the covered card eases back (scale + dim)
 * so you can see how far through the stack you are. Below lg it is a list.
 */
export default function WorkStack({ items }: { items: WorkItem[] }) {
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    // Only the card rows: the trailing spacer has no card inside.
    const lis = [...list.querySelectorAll<HTMLElement>(":scope > li[data-card]")];
    const cards = lis.map((li) => li.firstElementChild as HTMLElement);
    const lg = window.matchMedia("(min-width: 1024px)");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;

    const update = () => {
      raf = 0;
      cards.forEach((card, i) => {
        const next = lis[i + 1];
        if (!lg.matches || still.matches || !next) {
          card.style.transform = "";
          card.style.filter = "";
          return;
        }
        // 0 when the next card is a full card-height away, 1 when it is on top.
        const a = lis[i].getBoundingClientRect();
        const b = next.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, 1 - (b.top - a.top) / a.height));
        card.style.transform = `scale(${1 - p * 0.06})`;
        card.style.filter = `brightness(${1 - p * 0.12})`;
      });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    lg.addEventListener("change", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      lg.removeEventListener("change", onScroll);
    };
  }, []);

  const mid = (items.length - 1) / 2;

  return (
    <ul ref={listRef} className='mt-12 flex flex-col gap-6 lg:gap-[18vh]'>
      {items.map((item, i) => (
        <li
          key={item.slug}
          data-card
          className='lg:sticky'
          style={{
            // Centre the card in the space under the header, then fan the
            // stack around that centre so the last card is not pushed low.
            top: `max(${HEADER + 12 + i * STEP}px, calc(${HEADER}px + (100vh - ${HEADER}px - ${CARD_H}) / 2 + ${Math.round((i - mid) * STEP)}px))`,
          }}
        >
          <div className='origin-top will-change-transform'>
            <WorkCard item={item} index={i} />
          </div>
        </li>
      ))}
      {/* Spacer = the last card's dwell: it stays pinned for a while instead of
          leaving the moment it lands. (Padding would not work: sticky stops at
          the list's content edge.) */}
      <li aria-hidden className='hidden h-[40vh] lg:block' />
    </ul>
  );
}
