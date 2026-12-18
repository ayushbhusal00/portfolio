"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Play, RotateCcw, Volume2, VolumeX } from "lucide-react";
import type { GameHandle, GameInfo, GameState } from "./engine";

const MUTE_KEY = "kd-muted";
type Phase = "placeholder" | "loading" | "error" | GameState;

function isEditable(el: EventTarget | null) {
  if (!(el instanceof HTMLElement)) return false;
  return el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT", "BUTTON"].includes(el.tagName);
}

/** Keycap graphic used in the hints. */
function Key({ children, animate = false }: { children: React.ReactNode; animate?: boolean }) {
  return (
    <kbd
      className={`kd-key inline-flex h-8 min-w-[72px] items-center justify-center rounded-md border border-[#2b1a12]/80 bg-[#fbf7ee] px-3 font-mono text-[12px] font-semibold uppercase tracking-[0.12em] text-[#2b1a12] shadow-[0_3px_0_#2b1a12] ${
        animate ? "kd-press" : ""
      }`}
    >
      {children}
    </kbd>
  );
}

/**
 * Kathmandu Dash: a bronze statue skates past a carved white-stone arcade.
 * Renders a light placeholder first; the engine loads only when the game
 * nears the viewport or the visitor presses Play.
 */
export default function KathmanduDash({ className = "" }: { className?: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<GameHandle | null>(null);
  const loadingRef = useRef<Promise<GameHandle | null> | null>(null);
  const [phase, setPhase] = useState<Phase>("placeholder");
  const [info, setInfo] = useState<GameInfo>({ score: 0, best: 0, newBest: false });
  const [muted, setMuted] = useState(false);
  const [announce, setAnnounce] = useState("");
  const [progress, setProgress] = useState(0); // 0..1 while the art downloads
  const ready = phase !== "placeholder" && phase !== "loading" && phase !== "error"; // engine is up

  useEffect(() => {
    try {
      setMuted(localStorage.getItem(MUTE_KEY) === "1");
    } catch {}
  }, []);

  const load = useCallback(() => {
    if (loadingRef.current) return loadingRef.current;
    setPhase((p) => (p === "placeholder" || p === "error" ? "loading" : p));
    loadingRef.current = (async () => {
      const canvas = canvasRef.current;
      if (!canvas) return null;
      try {
        const { createGame } = await import("./engine");
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const game = await createGame(canvas, {
          reducedMotion,
          muted: localStorage.getItem(MUTE_KEY) === "1",
          onProgress: (n, total) => setProgress(n / total),
          onState: (state, i) => {
            setPhase(state);
            setInfo(i);
            if (state === "over")
              setAnnounce(`Game over. Score ${i.score}. Best ${i.best}${i.newBest ? ", a new best" : ""}.`);
            else if (state === "playing") setAnnounce("Run started. Press Space or tap to jump.");
          },
        });
        gameRef.current = game;
        return game;
      } catch (err) {
        console.error("[kathmandu-dash] failed to load", err);
        loadingRef.current = null;
        setPhase("error");
        return null;
      }
    })();
    return loadingRef.current;
  }, []);

  // Preload when the game is about to scroll into view.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          void load();
          io.disconnect();
        }
      },
      { rootMargin: "400px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [load]);

  // The idle dance animates only while the game is in view.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el || !ready) return;
    const io = new IntersectionObserver(([e]) => gameRef.current?.setOnScreen(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, [ready]);

  useEffect(() => () => gameRef.current?.destroy(), []);

  const play = useCallback(async () => {
    const game = gameRef.current ?? (await load());
    wrapRef.current?.focus({ preventScroll: true });
    game?.play();
  }, [load]);

  // Space / ArrowUp: captured only while the game has focus or a run is live.
  useEffect(() => {
    const isKey = (e: KeyboardEvent) => e.code === "Space" || e.key === " " || e.key === "ArrowUp";
    const owns = (e: KeyboardEvent) => {
      const game = gameRef.current;
      if (!game || !isKey(e) || isEditable(e.target)) return false;
      const focused = !!wrapRef.current && wrapRef.current.contains(document.activeElement);
      const state = game.getState();
      return focused || state === "playing";
    };
    const down = (e: KeyboardEvent) => {
      if (!owns(e)) return;
      e.preventDefault();
      if (!e.repeat) gameRef.current!.press();
    };
    const up = (e: KeyboardEvent) => {
      if (owns(e)) gameRef.current!.release();
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

  const onPointerDown = (e: React.PointerEvent) => {
    const game = gameRef.current;
    if (!game || game.getState() === "idle") return;
    if ((e.target as HTMLElement).closest("button")) return;
    e.preventDefault();
    wrapRef.current?.focus({ preventScroll: true });
    game.press();
  };
  const onPointerUp = () => gameRef.current?.release();

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    gameRef.current?.setMuted(next);
    try {
      localStorage.setItem(MUTE_KEY, next ? "1" : "0");
    } catch {}
  };

  const showStart = phase === "placeholder" || phase === "idle";

  return (
    <div className={className}>
      <style>{`
        @keyframes kd-press { 0%, 55%, 100% { transform: translateY(0); box-shadow: 0 3px 0 #2b1a12; } 70%, 85% { transform: translateY(3px); box-shadow: 0 0 0 #2b1a12; } }
        @keyframes kd-bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-3px); } }
        .kd-press { animation: kd-press 1.1s ease-in-out infinite; }
        .kd-bob { animation: kd-bob 1.6s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .kd-press, .kd-bob { animation: none; } }
      `}</style>
      <div
        ref={wrapRef}
        tabIndex={0}
        role='group'
        aria-roledescription='mini-game'
        aria-label='Kathmandu Dash. A bronze statue skates past a carved stone arcade. Press Space or tap to jump.'
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className='group/kd relative aspect-[3/1] w-full touch-manipulation select-none overflow-hidden rounded-[22px] border border-border-base bg-bg-subtle outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg-base'
      >
        {/* Placeholder sky until the engine paints */}
        <div
          aria-hidden
          className='absolute inset-0'
          style={{ background: "linear-gradient(#e9e2d4 0%, #e9e2d4 81.8%, #ebe5d9 81.8%)" }}
        />
        <canvas
          ref={canvasRef}
          role='img'
          aria-label='Kathmandu Dash game scene: a four-armed bronze statue on a skateboard rolling past carved white-stone arches'
          // An opaque canvas is black until the engine paints, so keep it
          // hidden (the placeholder shows through) until the art has loaded.
          className={`absolute inset-0 h-full w-full transition-opacity duration-300 ${ready ? "opacity-100" : "opacity-0"}`}
        />

        {/* Mute toggle */}
        {ready && (
          <button
            type='button'
            onClick={toggleMute}
            aria-label={muted ? "Unmute game sound" : "Mute game sound"}
            aria-pressed={muted}
            className='absolute left-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full bg-[#fbf7ee]/85 text-[#2b1a12] shadow-sm transition hover:bg-[#fbf7ee]'
          >
            {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>
        )}

        {/* Idle: Play */}
        {showStart && (
          <div className='absolute inset-0 flex items-center justify-center'>
            <button
              type='button'
              onClick={play}
              className='inline-flex items-center gap-2.5 rounded-full bg-[#111] px-6 py-3 text-[16px] font-medium text-white shadow-[0_10px_30px_-10px_rgba(0,0,0,0.6)] ring-1 ring-white/10 transition-transform hover:-translate-y-px'
            >
              <Play size={15} fill='currentColor' />
              Play
            </button>
          </div>
        )}

        {/* Downloading the art: a progress pill */}
        {phase === "loading" && (
          <div className='absolute inset-0 flex items-center justify-center'>
            <div
              role='progressbar'
              aria-label='Loading the game'
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(progress * 100)}
              className='flex w-[220px] flex-col gap-2.5 rounded-2xl bg-[#fbf7ee]/90 px-5 py-4 text-[#2b1a12] shadow-lg'
            >
              <p className='flex items-center justify-between text-[14px] font-medium'>
                Loading the game
                <span className='font-mono text-[12px] tabular-nums opacity-70'>{Math.round(progress * 100)}%</span>
              </p>
              <div className='h-1.5 overflow-hidden rounded-full bg-[#2b1a12]/10'>
                <div
                  className='h-full rounded-full bg-[#b07a2e] transition-[width] duration-300'
                  style={{ width: `${Math.max(6, progress * 100)}%` }}
                />
              </div>
            </div>
          </div>
        )}

        {/* A download failed: say so and offer a retry */}
        {phase === "error" && (
          <div className='absolute inset-0 flex items-center justify-center'>
            <div className='flex flex-col items-center gap-3 rounded-2xl bg-[#fbf7ee]/90 px-5 py-4 text-center text-[#2b1a12] shadow-lg'>
              <p className='text-[14px] font-medium'>The game couldn&apos;t load.</p>
              <button
                type='button'
                onClick={play}
                className='inline-flex items-center gap-2 rounded-full bg-[#111] px-5 py-2.5 text-[14px] font-medium text-white'
              >
                <RotateCcw size={14} /> Try again
              </button>
            </div>
          </div>
        )}

        {/* Intro: how to jump */}
        {phase === "intro" && (
          <div className='pointer-events-none absolute inset-0 flex items-center justify-center'>
            <div className='kd-bob flex flex-col items-center gap-2 rounded-2xl bg-[#fbf7ee]/90 px-5 py-4 text-center text-[#2b1a12] shadow-lg'>
              <p className='flex flex-wrap items-center justify-center gap-2 text-[14px] font-medium sm:text-[15px]'>
                Press <Key animate>Space</Key> or tap to jump
              </p>
              <p className='font-mono text-[11px] uppercase tracking-[0.14em] opacity-70'>First jump starts the run</p>
            </div>
          </div>
        )}

        {/* Paused */}
        {phase === "paused" && (
          <div className='pointer-events-none absolute inset-0 flex items-center justify-center bg-[#2b2218]/20'>
            <p className='flex items-center gap-2 rounded-2xl bg-[#fbf7ee]/90 px-5 py-3 text-[14px] font-medium text-[#2b1a12]'>
              Paused. Press <Key>Space</Key> or tap to resume
            </p>
          </div>
        )}

        {/* Game over */}
        {phase === "over" && (
          <div className='absolute inset-0 flex items-center justify-center bg-[#2b2218]/20 p-4'>
            <div className='flex flex-col items-center gap-2 rounded-2xl bg-[#fbf7ee]/95 px-5 py-4 text-center text-[#2b1a12] shadow-lg sm:px-7'>
              <p className='font-mono text-[11px] uppercase tracking-[0.16em] opacity-70'>
                {info.newBest ? "New best!" : "Game over"}
              </p>
              <p className='text-[18px] font-medium tracking-tight sm:text-[22px]'>
                {info.score} <span className='opacity-60'>· best {info.best}</span>
              </p>
              <p className='hidden items-center gap-2 text-[13px] sm:flex'>
                Press <Key animate>Space</Key> or tap to play again
              </p>
              <button
                type='button'
                onClick={() => {
                  wrapRef.current?.focus({ preventScroll: true });
                  gameRef.current?.press();
                }}
                className='inline-flex items-center gap-2 rounded-full bg-[#111] px-4 py-2 text-[13px] font-medium text-white sm:hidden'
              >
                <RotateCcw size={14} /> Play again
              </button>
            </div>
          </div>
        )}
      </div>
      <p className='mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-text-subtle'>
        <span className='eyebrow'>Controls</span>
        <span>Space, ↑, click or tap to jump. Hold for a higher jump.</span>
      </p>
      <p className='sr-only' aria-live='polite'>
        {announce}
      </p>
    </div>
  );
}
