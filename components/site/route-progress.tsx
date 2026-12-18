"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef } from "react";

/**
 * A thin bar along the top of the window that starts the moment an internal
 * link is clicked and finishes when the new route renders, so a slow page
 * never looks like a dead link. Driven through a ref: no React re-renders.
 */
function Bar() {
  const pathname = usePathname();
  const search = useSearchParams();
  const wrapRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const width = useRef(0);
  const timer = useRef<number | null>(null);

  const paint = (w: number, visible: boolean) => {
    width.current = w;
    if (barRef.current) barRef.current.style.width = `${w}%`;
    if (wrapRef.current) wrapRef.current.style.opacity = visible ? "1" : "0";
    // Busy cursor while the next page loads (styled in globals.css).
    document.documentElement.classList.toggle("is-navigating", visible && w < 100);
  };
  const stopCreep = () => {
    if (timer.current) window.clearInterval(timer.current);
    timer.current = null;
  };

  // Finish when the route actually changes.
  useEffect(() => {
    stopCreep();
    if (width.current === 0) return;
    paint(100, true);
    const t = window.setTimeout(() => paint(0, false), 260);
    return () => window.clearTimeout(t);
  }, [pathname, search]);

  // Start on any same-origin link click that leads somewhere new.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const href = a.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname && url.search === location.search) return; // same page, maybe a hash jump
      stopCreep();
      paint(8, true);
      // Creep toward 90% and wait there for the route to land.
      timer.current = window.setInterval(() => {
        if (width.current < 90) paint(width.current + (90 - width.current) * 0.08, true);
      }, 120);
    };
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      stopCreep();
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      aria-hidden
      style={{ opacity: 0 }}
      className='pointer-events-none fixed inset-x-0 top-0 z-[100] h-[3px] transition-opacity duration-200'
    >
      <div
        ref={barRef}
        style={{ width: 0 }}
        className='h-full bg-accent shadow-[0_0_10px_rgba(91,76,255,0.6)] transition-[width] duration-200 ease-out'
      />
    </div>
  );
}

export default function RouteProgress() {
  // useSearchParams needs a Suspense boundary on statically rendered pages.
  return (
    <Suspense fallback={null}>
      <Bar />
    </Suspense>
  );
}
