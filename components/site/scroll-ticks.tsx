"use client";

import { useEffect, useRef, useState } from "react";
import { SECTIONS } from "@/lib/site";

const TICKS = 36;

/** Right-edge scroll ruler: short ticks for progress, long ticks where sections start.
 *  Ticks already scrolled past turn accent, so the ruler shows what is done. */
export default function ScrollTicks() {
  const [active, setActive] = useState(0);
  const [marks, setMarks] = useState<number[]>([]);
  const raf = useRef(0);

  useEffect(() => {
    const measure = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max <= 0) return setMarks([]);
      setMarks(
        SECTIONS.map((s) => document.getElementById(s.id))
          .filter((el): el is HTMLElement => Boolean(el))
          .map((el) => {
            const top = el.getBoundingClientRect().top + window.scrollY - 80;
            return Math.round(Math.min(1, Math.max(0, top / max)) * (TICKS - 1));
          }),
      );
    };
    const update = () => {
      raf.current = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? window.scrollY / max : 0;
      setActive(Math.round(p * (TICKS - 1)));
    };
    const onScroll = () => {
      if (!raf.current) raf.current = requestAnimationFrame(update);
    };
    const onResize = () => {
      measure();
      onScroll();
    };
    measure();
    update();
    const ro = new ResizeObserver(onResize);
    ro.observe(document.body);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf.current);
    };
  }, []);

  const jump = (i: number) => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo({ top: (i / (TICKS - 1)) * max, behavior: "smooth" });
  };

  return (
    <div
      aria-hidden
      className='pointer-events-none fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-[7px] xl:flex'
    >
      {Array.from({ length: TICKS }, (_, i) => {
        const isActive = i === active;
        const isMark = marks.includes(i);
        const isDone = i < active; // already scrolled past
        return (
          <button
            key={i}
            tabIndex={-1}
            onClick={() => jump(i)}
            className={`pointer-events-auto h-px transition-all duration-300 ${
              isActive
                ? "w-14 bg-text-base"
                : isMark
                  ? isDone
                    ? "w-10 bg-accent"
                    : "w-10 bg-text-subtle"
                  : isDone
                    ? "w-6 bg-accent/45 hover:w-8 hover:bg-accent"
                    : "w-6 bg-border-base hover:w-8 hover:bg-text-subtle"
            }`}
          />
        );
      })}
    </div>
  );
}
