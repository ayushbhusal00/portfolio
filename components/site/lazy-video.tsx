"use client";

import { useEffect, useRef } from "react";

/**
 * Muted looping clip that only downloads and plays while it is on screen,
 * so a page with many clips does not pull them all at once.
 */
export default function LazyVideo({
  src,
  poster,
  label,
  className = "",
  controls = false,
}: {
  src: string;
  poster?: string;
  label: string;
  className?: string;
  /** Show the native player controls (for longer demo videos). */
  controls?: boolean;
}) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (!v.src) v.src = src;
          v.play().catch(() => {});
        } else {
          v.pause();
        }
      },
      { rootMargin: "200px" }
    );
    io.observe(v);
    return () => io.disconnect();
  }, [src]);

  return (
    <video
      ref={ref}
      poster={poster}
      aria-label={label}
      muted
      loop
      controls={controls}
      playsInline
      preload='none'
      className={className}
    />
  );
}
