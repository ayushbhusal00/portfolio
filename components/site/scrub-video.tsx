"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

/**
 * Autoplaying, muted, looping video whose only control is scrubbing: drag
 * across the frame (left edge = start, right edge = end) or use the arrow keys.
 * Works with Vimeo, YouTube and plain video files. For embeds, an overlay takes
 * every pointer event, so the player's own bar, menus and share sheet never
 * appear. It plays only while on screen.
 */

type Source =
  | { kind: "vimeo"; id: string; hash?: string }
  | { kind: "youtube"; id: string }
  | { kind: "file"; url: string };

function parse(url: string): Source {
  const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/);
  if (yt) return { kind: "youtube", id: yt[1] };
  const vm = url.match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/([\da-f]+))?/);
  if (vm) return { kind: "vimeo", id: vm[1], hash: vm[2] ?? new URL(url).searchParams.get("h") ?? undefined };
  return { kind: "file", url };
}

const VIMEO = "https://player.vimeo.com";
const YOUTUBE = "https://www.youtube.com";

function embedSrc(s: Source) {
  if (s.kind === "vimeo")
    return (
      `${VIMEO}/video/${s.id}?${s.hash ? `h=${s.hash}&` : ""}` +
      "autoplay=1&muted=1&loop=1&autopause=0&playsinline=1&controls=0" +
      "&quality=auto&keyboard=0&pip=0&title=0&byline=0&portrait=0&dnt=1"
    );
  if (s.kind === "youtube")
    return (
      `${YOUTUBE}/embed/${s.id}?autoplay=1&mute=1&loop=1&playlist=${s.id}` +
      "&controls=0&disablekb=1&fs=0&iv_load_policy=3&modestbranding=1&rel=0&playsinline=1&enablejsapi=1"
    );
  return "";
}

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export default function ScrubVideo({
  url,
  title,
  poster,
  className = "",
}: {
  url: string;
  title: string;
  /** Optional still shown behind the player until it paints. */
  poster?: string;
  className?: string;
}) {
  const source = useMemo(() => parse(url), [url]);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const duration = useRef(0);
  const scrubbingRef = useRef(false);
  const visibleRef = useRef(true);
  const pendingSeek = useRef<number | null>(null);
  const seekTimer = useRef<number | null>(null);
  const [progress, setProgress] = useState(0); // 0..1
  const [dur, setDur] = useState(0);
  const [ready, setReady] = useState(source.kind === "file");
  const [scrubbing, setScrubbing] = useState(false);
  const [hinted, setHinted] = useState(false);

  // ------------------------------------------------------------ commands
  const post = useCallback(
    (msg: object) => {
      const origin = source.kind === "vimeo" ? VIMEO : YOUTUBE;
      frameRef.current?.contentWindow?.postMessage(JSON.stringify(msg), origin);
    },
    [source.kind],
  );
  const cmd = useMemo(() => {
    if (source.kind === "vimeo")
      return {
        play: () => post({ method: "play" }),
        pause: () => post({ method: "pause" }),
        seek: (t: number) => post({ method: "setCurrentTime", value: t }),
      };
    if (source.kind === "youtube") {
      const yt = (func: string, args: unknown[] = []) => post({ event: "command", func, args, id: 1, channel: "widget" });
      return {
        play: () => yt("playVideo"),
        pause: () => yt("pauseVideo"),
        seek: (t: number) => yt("seekTo", [t, true]),
      };
    }
    return {
      play: () => void videoRef.current?.play().catch(() => {}),
      pause: () => videoRef.current?.pause(),
      seek: (t: number) => {
        if (videoRef.current) videoRef.current.currentTime = t;
      },
    };
  }, [source.kind, post]);

  const onTime = useCallback((seconds: number, total: number) => {
    if (total > 0) {
      duration.current = total;
      setDur(total);
      if (!scrubbingRef.current) setProgress(seconds / total);
    }
  }, []);

  // ------------------------------------------------------------ embed messages
  useEffect(() => {
    if (source.kind === "file") return;
    const origin = source.kind === "vimeo" ? VIMEO : YOUTUBE;
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== origin || e.source !== frameRef.current?.contentWindow) return;
      let d: any; // message shapes differ per provider
      try {
        d = typeof e.data === "string" ? JSON.parse(e.data) : e.data;
      } catch {
        return;
      }
      if (source.kind === "vimeo") {
        if (d.event === "ready") {
          setReady(true);
          // The player's postMessage API names this event "playProgress"
          // (the JS SDK calls it "timeupdate"); listen for both.
          post({ method: "addEventListener", value: "playProgress" });
          post({ method: "addEventListener", value: "timeupdate" });
          post({ method: "getDuration" });
        } else if ((d.event === "playProgress" || d.event === "timeupdate") && d.data) {
          onTime(d.data.seconds, d.data.duration);
        } else if (d.method === "getDuration" && typeof d.value === "number") {
          setReady(true);
          onTime(0, d.value);
        }
      } else {
        if (d.event === "onReady" || d.event === "initialDelivery") setReady(true);
        const info = d.info;
        if (info && typeof info.currentTime === "number") onTime(info.currentTime, info.duration ?? duration.current);
      }
    };
    window.addEventListener("message", onMessage);
    // A server-rendered iframe can finish loading (and send its one "ready")
    // before React hydrates and listens. Keep subscribing until it answers.
    let tries = 0;
    const hello = window.setInterval(() => {
      if (duration.current > 0 || ++tries > 20) return window.clearInterval(hello);
      if (source.kind === "vimeo") {
        post({ method: "addEventListener", value: "playProgress" });
        post({ method: "getDuration" });
      } else post({ event: "listening", id: 1, channel: "widget" });
    }, 500);
    return () => {
      window.removeEventListener("message", onMessage);
      window.clearInterval(hello);
    };
  }, [source.kind, post, onTime]);

  // YouTube talks only after it is told someone is listening.
  const onFrameLoad = () => {
    if (source.kind === "youtube") post({ event: "listening", id: 1, channel: "widget" });
  };

  // ------------------------------------------------------------ play only on screen
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        visibleRef.current = e.isIntersecting;
        if (scrubbingRef.current) return;
        if (e.isIntersecting) cmd.play();
        else cmd.pause();
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [cmd, ready]);

  // ------------------------------------------------------------ scrubbing
  // Seeking on every pointermove floods the player, so coalesce to ~12/s.
  const seek = useCallback(
    (p: number) => {
      pendingSeek.current = p;
      if (seekTimer.current !== null) return;
      seekTimer.current = window.setTimeout(() => {
        seekTimer.current = null;
        if (pendingSeek.current !== null && duration.current > 0) cmd.seek(pendingSeek.current * duration.current * 0.999);
      }, 80);
    },
    [cmd],
  );

  const pointAt = (x: number) => {
    const r = stageRef.current!.getBoundingClientRect();
    return Math.min(1, Math.max(0, (x - r.left) / r.width));
  };
  const onDown = (e: React.PointerEvent) => {
    // Keep carousels and other drag handlers from also taking this gesture.
    e.stopPropagation();
    if (!ready || duration.current <= 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    scrubbingRef.current = true;
    setScrubbing(true);
    setHinted(true);
    cmd.pause();
    const p = pointAt(e.clientX);
    setProgress(p);
    seek(p);
  };
  const onMove = (e: React.PointerEvent) => {
    if (!scrubbingRef.current) return;
    e.stopPropagation();
    const p = pointAt(e.clientX);
    setProgress(p);
    seek(p);
  };
  const onUp = () => {
    if (!scrubbingRef.current) return;
    scrubbingRef.current = false;
    setScrubbing(false);
    if (visibleRef.current) cmd.play();
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (!ready || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
    e.preventDefault();
    const p = Math.min(1, Math.max(0, progress + (e.key === "ArrowRight" ? 0.05 : -0.05)));
    setProgress(p);
    seek(p);
  };

  const t = progress * dur;

  return (
    <div
      ref={stageRef}
      className={`group/scrub relative aspect-video select-none overflow-hidden bg-black ${className}`}
    >
      {poster && <Image src={poster} alt='' fill sizes='(min-width: 1200px) 1136px, 92vw' className='object-cover' />}

      {source.kind === "file" ? (
        <video
          ref={videoRef}
          src={source.url}
          aria-label={title}
          autoPlay
          muted
          loop
          playsInline
          preload='metadata'
          onTimeUpdate={(e) => onTime(e.currentTarget.currentTime, e.currentTarget.duration)}
          onLoadedMetadata={(e) => onTime(0, e.currentTarget.duration)}
          className='pointer-events-none absolute inset-0 h-full w-full object-cover'
        />
      ) : (
        <iframe
          ref={frameRef}
          src={embedSrc(source)}
          title={title}
          allow='autoplay; fullscreen'
          tabIndex={-1}
          onLoad={onFrameLoad}
          className='pointer-events-none absolute inset-0 h-full w-full'
        />
      )}

      {/* Scrub surface: covers the player, so it never gets input. */}
      <div
        role='slider'
        tabIndex={0}
        aria-label={`${title}: drag across the video to scrub`}
        aria-valuemin={0}
        aria-valuemax={Math.round(dur)}
        aria-valuenow={Math.round(t)}
        aria-valuetext={fmt(t)}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onKeyDown={onKey}
        className={`absolute inset-0 touch-pan-y outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent ${
          scrubbing ? "cursor-grabbing" : "cursor-grab"
        }`}
      />

      {/* Cue: says what the drag does until someone has tried it. */}
      <div
        aria-hidden
        className={`pointer-events-none absolute bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-2.5 whitespace-nowrap rounded-full bg-black/55 px-4 py-2 text-[13px] font-medium text-white backdrop-blur-md transition-opacity duration-300 ${
          scrubbing ? "opacity-100" : hinted ? "opacity-0 group-hover/scrub:opacity-100" : "opacity-100"
        }`}
      >
        {scrubbing ? (
          <span className='tabular-nums'>
            {fmt(t)} / {fmt(dur)}
          </span>
        ) : (
          <>
            <span className='reel-hint-hand flex items-center gap-1'>
              <span>←</span>
              <span className='h-1.5 w-1.5 rounded-full bg-white' />
              <span>→</span>
            </span>
            Drag across to scrub
          </>
        )}
      </div>

      {/* Timeline */}
      <div
        aria-hidden
        className={`pointer-events-none absolute inset-x-0 bottom-0 bg-white/20 transition-[height] duration-200 ${
          scrubbing ? "h-1.5" : "h-1 group-hover/scrub:h-1.5"
        }`}
      >
        <div className='h-full bg-accent' style={{ width: `${progress * 100}%` }} />
      </div>
    </div>
  );
}
