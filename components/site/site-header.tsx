"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Linkedin, Menu, Moon, Sun, X } from "lucide-react";
import { SECTIONS, SITE, type SectionId } from "@/lib/site";
import { useTheme } from "@/context/theme-context";

const useIsoLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

/** Which nav item a non-home route belongs to. */
function sectionForPath(pathname: string): SectionId | null {
  if (pathname.startsWith("/projects") || pathname.startsWith("/niural"))
    return "work";
  if (pathname.startsWith("/playground")) return "playground";
  return null;
}

/** Scroll-spy: the section whose top has most recently passed the upper third of the viewport. */
function useActiveSection(enabled: boolean) {
  const [active, setActive] = useState<SectionId | null>(null);

  useEffect(() => {
    if (!enabled) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const line = window.innerHeight * 0.35;
      let current: SectionId | null = null;
      for (const s of SECTIONS) {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top <= line) current = s.id;
      }
      // Bottom of page: last section wins even if it is short.
      if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 4
      ) {
        current = SECTIONS[SECTIONS.length - 1].id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [enabled]);

  return active;
}

export default function SiteHeader() {
  const pathname = usePathname() ?? "/";
  const isHome = pathname === "/";
  const spied = useActiveSection(isHome);
  const active = isHome ? spied : sectionForPath(pathname);
  const activeIndex = SECTIONS.findIndex((s) => s.id === active);
  const { theme, toggleTheme } = useTheme();

  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu when the route changes (adjust state during render, not in an effect).
  const [menuPath, setMenuPath] = useState(pathname);
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setMenuOpen(false);
  }

  // Sliding pill behind the active nav item.
  const navRef = useRef<HTMLUListElement>(null);
  const [pill, setPill] = useState<{ x: number; w: number } | null>(null);
  useIsoLayoutEffect(() => {
    const measure = () => {
      const el = navRef.current?.querySelector<HTMLElement>(
        `[data-section="${active}"]`,
      );
      setPill(el ? { x: el.offsetLeft, w: el.offsetWidth } : null);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [active]);

  const hrefFor = (id: string) => (isHome ? `#${id}` : `/#${id}`);

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-[background-color,backdrop-filter,box-shadow] duration-300 ${
        scrolled || menuOpen
          ? "bg-bg-base/70 backdrop-blur-xl shadow-[0_1px_0_var(--border-base)]"
          : "bg-transparent"
      }`}
    >
      <div className='mx-auto flex h-[72px] max-w-[1440px] items-center justify-between gap-4 px-5 md:px-8'>
        <Link
          href='/'
          aria-label={`${SITE.name}, home`}
          className='flex items-center gap-2.5 text-[17px] font-medium tracking-tight text-text-base'
        >
          <Image
            src='/emoji.svg'
            alt=''
            width={22}
            height={22}
            priority
            className='h-[22px] w-[22px] dark:invert'
          />
          {SITE.name}
        </Link>

        <div className='flex items-center gap-2'>
          <nav aria-label='Primary' className='hidden lg:block'>
            <ul
              ref={navRef}
              className='relative flex items-center rounded-full border border-border-base bg-bg-subtle/70 p-1 backdrop-blur'
            >
              {pill && (
                <span
                  aria-hidden
                  className='absolute top-1 bottom-1 rounded-full bg-bg-base shadow-[0_1px_2px_rgba(0,0,0,0.08),0_0_0_1px_rgba(0,0,0,0.04)] transition-[transform,width] duration-300 ease-out dark:bg-white/10'
                  style={{ left: 0, width: pill.w, transform: `translateX(${pill.x}px)` }}
                />
              )}
              {SECTIONS.map((s, i) => (
                <li key={s.id}>
                  <Link
                    href={hrefFor(s.id)}
                    data-section={s.id}
                    aria-current={active === s.id ? "true" : undefined}
                    className={`relative z-10 block rounded-full px-4 py-2 text-[14px] transition-colors ${
                      active === s.id
                        ? "text-text-base"
                        : "text-text-subtle hover:text-text-base"
                    }`}
                  >
                    {s.label}
                    {/* Sections already scrolled past get a small accent dot. */}
                    {isHome && i < activeIndex && (
                      <span
                        aria-hidden
                        className='absolute bottom-[3px] left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-accent'
                      />
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className='flex items-center rounded-full border border-border-base bg-bg-subtle/70 p-1 backdrop-blur'>
            <button
              type='button'
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              className='grid h-9 w-9 place-items-center rounded-full text-text-subtle transition-colors hover:bg-bg-base hover:text-text-base'
            >
              {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <a
              href={SITE.linkedin}
              target='_blank'
              rel='noopener noreferrer'
              aria-label='LinkedIn'
              className='grid h-9 w-9 place-items-center rounded-full text-[#0a66c2] transition-colors hover:bg-bg-base dark:text-[#5aa6ff]'
            >
              <Linkedin size={17} />
            </a>
          </div>

          <Link
            href={hrefFor("contact")}
            className='hidden rounded-full bg-accent px-5 py-2.5 text-[14px] font-medium text-white shadow-[0_6px_20px_-6px_var(--brand)] transition-transform hover:-translate-y-px sm:block'
          >
            Let&apos;s talk
          </Link>

          <button
            type='button'
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-controls='mobile-nav'
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            className='grid h-11 w-11 place-items-center rounded-full border border-border-base bg-bg-subtle/70 text-text-base lg:hidden'
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id='mobile-nav'
          aria-label='Mobile'
          className='border-t border-border-base px-5 pb-6 pt-2 lg:hidden'
        >
          <ul className='flex flex-col'>
            {SECTIONS.map((s, i) => (
              <li key={s.id}>
                <Link
                  href={hrefFor(s.id)}
                  onClick={() => setMenuOpen(false)}
                  className={`flex items-baseline gap-4 border-b border-border-base py-4 text-2xl tracking-tight ${
                    active === s.id ? "text-text-base" : "text-text-subtle"
                  }`}
                >
                  <span className='font-mono text-xs text-text-subtle'>
                    0{i + 1}
                  </span>
                  {s.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
