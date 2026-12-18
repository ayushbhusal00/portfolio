import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SITE } from "@/lib/site";
import LazyVideo from "@/components/site/lazy-video";
import RelatedList from "@/components/site/related-list";
import { getPlayground, type PlaygroundItem } from "@/lib/cms";

const toRelated = (p: PlaygroundItem) => ({
  title: p.title,
  href: p.href,
  summary: p.summary,
  image: p.image,
  meta: [p.year, p.category],
});


const SLUG = "devasura";
const IMG = `/playground/${SLUG}`;
const LIVE = "https://asura-vs-deva-client.vercel.app";
const TITLE = "Devasura: a Dota-style multiplayer game in a browser tab";
const DESCRIPTION =
  "Asura vs Deva is a three-lane hero battler I designed and built for the browser: Figma wireframes, a game HUD borrowed from Dota and League of Legends, animated 3D heroes, and real-time multiplayer that never freezes the tab.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `/playground/${SLUG}` },
  openGraph: {
    type: "article",
    url: `/playground/${SLUG}`,
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: `${IMG}/d1-home.webp`, width: 2400, height: 1366 }],
  },
};

/** Static case study: no CMS fetch. */
export const dynamic = "force-static";

const HEROES = [
  { id: "kaaga", name: "Kaaga", title: "Blade of the Blue Wind", role: "Duelist · Deva" },
  { id: "daakini", name: "Daakini", title: "The Shrieking One", role: "Blink assassin · Asura" },
  { id: "bhairav", name: "Bhairav", title: "The Black Knight", role: "Strength brawler · Deva" },
  { id: "vaayu", name: "Vaayu", title: "Ranger of the High Passes", role: "Agile sniper · Deva" },
  { id: "lakshya", name: "Lakshya", title: "The Long Barrel", role: "Marksman · Asura" },
  { id: "bir", name: "Bir", title: "Blade of the Old Wall", role: "Shielded duelist · Deva" },
];

function Figure({
  src,
  w,
  h,
  alt,
  caption,
  wide = false,
}: {
  src: string;
  w: number;
  h: number;
  alt: string;
  caption?: string;
  wide?: boolean;
}) {
  return (
    <figure className={`my-12 ${wide ? "md:-mx-24 lg:-mx-40" : ""}`}>
      <div className='overflow-hidden rounded-2xl border border-border-base bg-bg-subtle'>
        <Image
          src={`${IMG}/${src}`}
          alt={alt}
          width={w}
          height={h}
          sizes={wide ? "(min-width: 1100px) 1080px, 100vw" : "(min-width: 800px) 760px, 100vw"}
          className='h-auto w-full'
        />
      </div>
      {caption && (
        <figcaption className='mt-3 text-[14px] leading-relaxed text-text-subtle'>{caption}</figcaption>
      )}
    </figure>
  );
}

/** Two screens side by side; by default the wireframe and what shipped. */
function Pair({
  a,
  b,
  label,
  caption,
  tags = ["Figma wireframe", "Shipped"],
}: {
  a: string;
  b: string;
  label: string;
  caption: string;
  tags?: [string, string];
}) {
  return (
    <figure className='my-12 md:-mx-24 lg:-mx-40'>
      <div className='grid gap-3 sm:grid-cols-2'>
        {[
          [a, tags[0]],
          [b, tags[1]],
        ].map(([src, tag]) => (
          <div key={src} className='relative overflow-hidden rounded-2xl border border-border-base bg-bg-subtle'>
            <Image
              src={`${IMG}/${src}`}
              alt={`${label}: ${tag.toLowerCase()}`}
              width={1920}
              height={1080}
              sizes='(min-width: 1100px) 530px, 50vw'
              className='aspect-video h-auto w-full object-cover'
            />
            <span className='absolute left-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-[12px] font-medium text-white backdrop-blur'>
              {tag}
            </span>
          </div>
        ))}
      </div>
      <figcaption className='mt-3 text-[14px] leading-relaxed text-text-subtle'>{caption}</figcaption>
    </figure>
  );
}

function H2({ n, children }: { n: string; children: React.ReactNode }) {
  return (
    <h2 className='mt-24 border-t border-border-base pt-10 text-[30px] font-medium leading-tight tracking-[-0.025em] text-text-base md:text-[38px]'>
      <span className='eyebrow mb-3 block'>{n}</span>
      {children}
    </h2>
  );
}

function P({ children }: { children: React.ReactNode }) {
  return <p className='mt-5 text-pretty text-[18px] leading-[1.7] text-text-subtle'>{children}</p>;
}

function List({ items }: { items: React.ReactNode[] }) {
  return (
    <ul className='mt-5 flex flex-col gap-2.5'>
      {items.map((it, i) => (
        <li key={i} className='flex gap-3 text-[17px] leading-[1.65] text-text-subtle'>
          <span aria-hidden className='mt-[13px] h-px w-3 shrink-0 bg-text-subtle' />
          <span>{it}</span>
        </li>
      ))}
    </ul>
  );
}

const B = ({ children }: { children: React.ReactNode }) => (
  <strong className='font-medium text-text-base'>{children}</strong>
);

function Stat({ n, label }: { n: string; label: string }) {
  return (
    <div className='rounded-2xl border border-border-base p-5'>
      <p className='text-[34px] font-medium leading-none tracking-[-0.03em] text-text-base'>{n}</p>
      <p className='mt-2 text-[14px] leading-snug text-text-subtle'>{label}</p>
    </div>
  );
}

function PlayLink() {
  return (
    <a
      href={LIVE}
      target='_blank'
      rel='noopener noreferrer'
      className='group inline-flex items-center gap-3 rounded-md border border-text-base/80 px-6 py-3.5 text-[16px] font-medium text-text-base transition-colors hover:bg-text-base hover:text-bg-base'
    >
      Play it in your browser
      <ArrowUpRight size={16} className='transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5' />
    </a>
  );
}

export default async function DevasuraPage() {
  const related = (await getPlayground()).filter((p) => p.slug !== "devasura").slice(0, 3).map(toRelated);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: TITLE,
    description: DESCRIPTION,
    url: `${SITE.url}/playground/${SLUG}`,
    image: `${SITE.url}${IMG}/d1-home.webp`,
    author: { "@type": "Person", name: SITE.name, url: SITE.url },
    datePublished: "2026-12-18",
  };

  return (
    <>
      <script type='application/ld+json' dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <article className='mx-auto max-w-[1200px] px-5 pb-32 md:px-8'>
        <div className='pt-10'>
          <Link href='/#playground' className='eyebrow inline-flex items-center gap-2 hover:text-text-base'>
            ← Playground
          </Link>
        </div>

        <header className='mx-auto max-w-[760px] pt-14 md:pt-20'>
          <p className='eyebrow flex flex-wrap gap-x-3'>
            <span>Game · 3D · Multiplayer</span>
            <span aria-hidden>·</span>
            <span>2026</span>
            <span aria-hidden>·</span>
            <span>5 min read</span>
          </p>
          <h1 className='mt-6 text-balance text-[40px] font-medium leading-[1.02] tracking-[-0.04em] text-text-base md:text-[60px]'>
            {TITLE}
          </h1>
          <p className='mt-6 text-pretty text-[20px] leading-relaxed text-text-subtle md:text-[22px]'>
            I wanted to know how far a browser can go. Devasura is a hero battler in the spirit of
            Dota and League of Legends: Devas against Asuras on a three-lane map, animated 3D heroes,
            fog of war and live multiplayer, with no install. The answer turned out to be: much
            further than I expected.
          </p>
          <div className='mt-8'>
            <PlayLink />
          </div>
        </header>

        <div className='mx-auto mt-14 max-w-[1080px] overflow-hidden rounded-3xl border border-border-base bg-bg-subtle'>
          <Image
            src={`${IMG}/d1-home.webp`}
            alt='Devasura home screen: the player card top left, a side rail of icons, an animated archer hero in front of a stone statue, and Heroes, Watch and Play buttons'
            width={2400}
            height={1366}
            priority
            sizes='(min-width: 1100px) 1080px, 100vw'
            className='h-auto w-full'
          />
        </div>

        <div className='mx-auto max-w-[760px]'>
          <H2 n='01'>Heroes in motion</H2>
          <P>
            Every hero is a rigged 3D model with its own set of clips: an intro, idles, a cast for
            each of the four skills, blinks and a victory pose. Each loop below is recorded straight
            from the game&rsquo;s hero viewer, with the hero turned to face the camera.
          </P>
        </div>

        <div className='mx-auto mt-10 grid max-w-[1080px] grid-cols-2 gap-3 md:grid-cols-3'>
          {HEROES.map((h) => (
            <figure key={h.id} className='overflow-hidden rounded-2xl border border-border-base bg-[#1d4f9e]'>
              <LazyVideo
                src={`${IMG}/clips/${h.id}.mp4`}
                poster={`${IMG}/clips/${h.id}.webp`}
                label={`${h.name}, ${h.title}, animated and facing the camera`}
                className='aspect-square w-full object-cover'
              />
              <figcaption className='border-t border-white/10 bg-bg-base px-4 py-3'>
                <span className='block text-[15px] font-medium text-text-base'>{h.title}</span>
                <span className='eyebrow mt-1 block'>{h.role}</span>
              </figcaption>
            </figure>
          ))}
        </div>

        <div className='mx-auto max-w-[760px]'>
          <H2 n='02'>Borrowing the grammar of Dota and League</H2>
          <P>
            Players who know MOBAs already know where to look, so I kept that grammar and changed
            the story. Devas and Asuras from Nepali and Hindu myth replace the usual fantasy cast,
            but the screen reads the way a Dota or League player expects.
          </P>
          <List
            items={[
              <><B>Three lanes and a jungle.</B> A 160×160 bay map with 12 jungle camps, shrines, secret shops, two towers a lane and a guarded core.</>,
              <><B>The HUD where muscle memory puts it.</B> Minimap top left, score and clock top centre, hero portrait, health, mana and Q W E R bottom centre.</>,
              <><B>Roles you can read at a glance.</B> Brawler, duelist, sniper, marksman, assassin. Each has a silhouette and a weapon you recognise from across the map.</>,
              <><B>Fog of war and bots.</B> You only see what your side sees, and bots fill 1v1 and 2v2 so a match never waits.</>,
            ]}
          />

          <Figure
            src='hud.webp'
            w={1920}
            h={1080}
            wide
            alt='In a match: minimap top left, score and clock top centre, quick chat, ping, shop and pause on the right, and Kaaga with health, mana and four skills at the bottom, next to a Deva tower'
            caption='Kaaga at level 10 in the demo room, by a Deva tower. Everything a MOBA player looks for is where they expect it.'
          />

          <H2 n='03'>From wireframe to screen</H2>
          <P>
            The out-of-match screens started as Figma wireframes: a lobby with mode cards, a hero
            roster, settings and a Watch list. The shipped versions kept each layout and gave it
            the game&rsquo;s chunky, toy-like art direction.
          </P>
        </div>

        <div className='mx-auto max-w-[760px]'>
          <Pair
            a='f-heroes.webp'
            b='d2-heroes.webp'
            label='Hero roster'
            caption='Roster: portrait cards with a side flag and a health bar, Deva and Asura filters, and a locked slot that teases the next hero.'
          />
          <Figure
            src='d3-detail.webp'
            w={2400}
            h={1365}
            wide
            alt='Bhairav hero detail page: the 3D model facing the camera mid-ultimate on the left, and on the right his name, stats, four skill icons, the Crimson Strength description and his story'
            caption='Hero detail: the model plays its intro in a live 3D viewer. Tap a skill and he performs it, so you learn a hero before you pick him.'
          />
          <Pair
            a='f-settings.webp'
            b='f-watch.webp'
            label='Settings and Watch'
            tags={["Settings · wireframe", "Watch · wireframe"]}
            caption='Both from the Figma file. Settings is one modal with graphics presets, so lower-end laptops can opt down. Watch lists live and recent matches as team-against-team rows.'
          />

          <H2 n='04'>Icons and HUD art</H2>
          <P>
            The interface art is a small, consistent kit: hero heads for the HUD, map tiles for
            mode select, and game icons for chests, cards, medals and actions. One outline weight
            and one lighting direction keep them reading as one family.
          </P>
          <Figure
            src='hud-icons.webp'
            w={2235}
            h={630}
            wide
            alt='Seven round hero head icons used in the HUD'
            caption='Hero heads for the HUD, the scoreboard and the minimap.'
          />
          <Figure
            src='maps.webp'
            w={1892}
            h={1470}
            wide
            alt='Five map tiles: forest, desert, lava, ice and swamp'
            caption='Map tiles for selection: forest, desert, lava, ice and swamp.'
          />
          <Figure
            src='icons.webp'
            w={2089}
            h={1572}
            wide
            alt='Game icons: card packs, a target, a guild shield, a scroll, a skull, chests, a gem, a trophy, gates, enemy heads, flags, medals and small action icons'
            caption='Everything else: rewards, guild, quests, medals, side flags and the small action set.'
          />

          <H2 n='05'>Keeping a browser tab at 60 fps</H2>
          <P>
            The hard part was never drawing a hero. It was drawing a whole match, every frame,
            while the network talks, on an ordinary laptop. Assets were built small from the
            start, and every system had a cheaper version.
          </P>
          <div className='mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4'>
            <Stat n='115k → 38k' label='triangles in the low graphics tier' />
            <Stat n='103 → 78' label='meshes after merging each rig into one draw' />
            <Stat n='42 → 17' label='textures loaded for a match' />
            <Stat n='0' label='frames over 48 ms in 90 s of play' />
          </div>
          <List
            items={[
              <><B>Instanced, chunked scenery.</B> Trees, rocks and walls are instanced in 16-unit chunks, so off-screen chunks cost nothing.</>,
              <><B>One draw per hero.</B> Each rig is merged into a single mesh on a single skeleton.</>,
              <><B>A cheap tier that still looks right.</B> The low preset swaps to simpler shading. The ink outline costs two depth reads, not a second render.</>,
              <><B>Animate only what you can see.</B> Units off screen update their animation at a quarter of the rate.</>,
            ]}
          />
          <P>
            A 90-second CPU profile of a match came back about 90% idle. That headroom is what
            lets the same tab also run the network.
          </P>

          <H2 n='06'>Multiplayer that never freezes the screen</H2>
          <P>
            Matches run on a Colyseus server that owns the truth and sends updates 20 times a
            second. The client never waits on it to draw.
          </P>
          <List
            items={[
              <><B>Server-authoritative.</B> Movement, damage and cooldowns are decided on the server, so nobody can cheat by editing the page.</>,
              <><B>Two speeds of state.</B> Positions for every frame live in a plain mutable map the renderer reads directly. Only what the HUD shows goes through React state, so updates never trigger a re-render storm.</>,
              <><B>Smooth between updates.</B> The renderer interpolates between server updates, so 20 updates a second still look like 60 frames.</>,
              <><B>Built to drop and return.</B> A lost connection reconnects into the same match, and profiles and results persist in Convex.</>,
            ]}
          />

          <H2 n='07'>What I took from it</H2>
          <P>
            Browsers can carry a high-intensity game if you design for the budget from day one: a
            small asset kit, cheaper versions of every system, and a strict line between what the
            renderer needs and what the interface needs. The design work and the performance work
            turned out to be the same work.
          </P>
          <div className='mt-8'>
            <PlayLink />
          </div>
        </div>

        <RelatedList heading='More from the playground' items={related} />
      </article>
    </>
  );
}
