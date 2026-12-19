import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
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

const SLUG = "angelswing";
const IMG = `/playground/${SLUG}`;
const TITLE = "Angelswing Responders: a drone on scene before the fire truck";
const DESCRIPTION =
  "A Drone as First Responder console I designed in Figma and built in the browser: a dispatcher sends a docked drone to an incident in three clicks, watches its live feed beside a 3D city, shares the stream with responders and recalls it to close the call.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `/playground/${SLUG}` },
  openGraph: {
    type: "article",
    url: `/playground/${SLUG}`,
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: `${IMG}/onscene.webp`, width: 2880, height: 1800 }],
  },
};

/** Static case study: no CMS fetch. */
export const dynamic = "force-static";

function Figure({
  src,
  alt,
  caption,
  wide = false,
}: {
  src: string;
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
          width={2880}
          height={1800}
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

/** Two screens side by side, each with a step label. */
function Pair({
  a,
  b,
  caption,
}: {
  a: { src: string; tag: string; alt: string };
  b: { src: string; tag: string; alt: string };
  caption: string;
}) {
  return (
    <figure className='my-12 md:-mx-24 lg:-mx-40'>
      <div className='grid gap-3 sm:grid-cols-2'>
        {[a, b].map((s) => (
          <div key={s.src} className='relative overflow-hidden rounded-2xl border border-border-base bg-bg-subtle'>
            <Image
              src={`${IMG}/${s.src}`}
              alt={s.alt}
              width={2880}
              height={1800}
              sizes='(min-width: 1100px) 530px, 50vw'
              className='h-auto w-full'
            />
            <span className='absolute left-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-[12px] font-medium text-white backdrop-blur'>
              {s.tag}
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

export default async function AngelswingPage() {
  const related = (await getPlayground()).filter((p) => p.slug !== SLUG).slice(0, 3).map(toRelated);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: TITLE,
    description: DESCRIPTION,
    url: `${SITE.url}/playground/${SLUG}`,
    image: `${SITE.url}${IMG}/onscene.webp`,
    author: { "@type": "Person", name: SITE.name, url: SITE.url },
    datePublished: "2026-12-19",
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
            <span>Product · 3D · Public safety</span>
            <span aria-hidden>·</span>
            <span>2026</span>
            <span aria-hidden>·</span>
            <span>5 min read</span>
          </p>
          <h1 className='mt-6 text-balance text-[40px] font-medium leading-[1.02] tracking-[-0.04em] text-text-base md:text-[60px]'>
            {TITLE}
          </h1>
          <p className='mt-6 text-pretty text-[20px] leading-relaxed text-text-subtle md:text-[22px]'>
            In Drone as First Responder programs, a drone docked on a rooftop reaches a 911 call
            before the first patrol car or fire engine. The dispatcher sending it is under pressure,
            juggling several calls at once. I designed the console for that moment in Figma, then
            built it as a working prototype over a live 3D city, so the flow could be felt, not
            just looked at.
          </p>
        </header>

        <figure className='mx-auto mt-14 max-w-[1080px]'>
          <div className='overflow-hidden rounded-3xl border border-border-base bg-black'>
            <LazyVideo
              src={`${IMG}/demo.mp4`}
              poster={`${IMG}/demo.webp`}
              label='Demo: the four main screens, then a fire report on the map. The dispatcher clicks Send Drone, picks the closest docked drone and flies it. The split view shows the drone feed beside the map, the drone orbits the fire, the live link is shared by QR code, ground units arrive, and the drone is recalled to its dock.'
              controls
              className='aspect-[16/10] w-full'
            />
          </div>
          <figcaption className='mt-3 text-[14px] leading-relaxed text-text-subtle'>
            Recorded from the prototype: the four main screens, then one fire call from alert to
            drone back on its dock. Flight stretches are sped up and marked.
          </figcaption>
        </figure>

        <div className='mx-auto max-w-[760px]'>
          <H2 n='01'>Every screen answers one question</H2>
          <P>
            A dispatcher in a command centre is never doing one thing. Calls arrive while a drone is
            already in the air, and a ground crew is asking for an update. So every screen in the
            console had to answer &ldquo;what is this, and what do I do next?&rdquo; without a
            second look.
          </P>
          <List
            items={[
              <><B>Map first.</B> The console opens on the 3D city with docks, drones and open calls as pins. There is no landing page between the operator and the action.</>,
              <><B>Two ways in.</B> Send a drone straight from the alert, or open the call&rsquo;s details first and pick a drone from there. Both end in the same place.</>,
              <><B>Map and drone view side by side.</B> Other DFR products treat the map as a thumbnail. Here the drone feed and the 3D map share the screen, so position and picture are read together.</>,
            ]}
          />

          <H2 n='02'>From alert to drone in the air in three clicks</H2>
          <P>
            A new report raises a signal alert on the map, with a timer bar that runs down. One
            click on <B>Send Drone</B> greys out the city and lights up the drones that can go. The
            closest one is labelled with its distance in minutes. Pick it, press{" "}
            <B>Fly Drone to Location</B>, and the drone takes off.
          </P>
        </div>

        <div className='mx-auto max-w-[760px]'>
          <Pair
            a={{
              src: "alert.webp",
              tag: "1 · Signal alert",
              alt: "A fire report on the 3D map: a blue beacon over the burning building and a Signal alert card with View Details and Send Drone buttons",
            }}
            b={{
              src: "choose.webp",
              tag: "2 · Choose a drone",
              alt: "The map in greyscale with docked drones highlighted, the closest one labelled, and a yellow banner asking to select drones near the critical location",
            }}
            caption='Send Drone drains the colour from the map so only what matters stands out: available drones, the closest one and how far away it is.'
          />

          <H2 n='03'>On scene: one feed, many hands</H2>
          <P>
            The moment the drone lifts off, the console splits: the live feed on the left, the map
            on the right. The flight card shows time and distance left and how far the drone is
            ahead of the first ground unit. On arrival it circles the incident and the feed gets a
            heads-up display built for this job.
          </P>
          <List
            items={[
              <><B>Labels on the video.</B> The target, other open calls, responding units with their ETA, nearby docks and street names are drawn over the feed, so the picture explains itself.</>,
              <><B>Flight controls without a pilot&rsquo;s licence.</B> Orbit or hold, tilt the camera, switch on a spotlight, or click anywhere on the map or feed to send the drone there.</>,
              <><B>Share the live link.</B> A QR code and a copy button hand the stream to the officer or incident commander who asked for it. The link stays active for 24 hours.</>,
              <><B>Recall closes the loop.</B> Return to Dock asks for confirmation. When the last drone lands, the call closes and its flight is logged.</>,
            ]}
          />
          <Figure
            src='onscene.webp'
            wide
            alt='Split view on scene: the drone feed looking down at a building fire with speed and altitude tapes, labels for the incident and nearby streets, and the 3D map with the drone orbiting the beacon'
            caption='Split view on scene. Feed on the left with speed and altitude tapes and street labels; the drone circling the beacon on the map on the right.'
          />
        </div>

        <div className='mx-auto max-w-[760px]'>
          <Pair
            a={{
              src: "video.webp",
              tag: "Video layout",
              alt: "The full-width drone feed over the fire, with the incident label, street names, telemetry and the Return to Dock button",
            }}
            b={{
              src: "share.webp",
              tag: "Share Live Link",
              alt: "The Share Live Link card with a QR code, a note that the link stays active for 24 hours, and a Copy Stream Link button",
            }}
            caption='Map, Split and Video layouts are one click apart. The QR in the LIVE chip opens the share card.'
          />

          <H2 n='04'>A city that never waits for you</H2>
          <P>
            A static mock-up cannot show what a busy shift feels like, so the prototype runs a
            living city. Reports arrive on their own, every 18 to 32 seconds, up to six open at
            once: structure fires, vehicle fires, collisions, stolen vehicles, armed robberies and
            people down. Each one plays out as a scene.
          </P>
          <List
            items={[
              <><B>Scenes, not pins.</B> Civilians flee or stay with the casualty, fires grow and are knocked down, and the call log fills in as it happens.</>,
              <><B>Ground units with real routes.</B> Fire engines, patrol cars and ambulances leave the nearest station, drive the street grid and show their ETA on the map and in the call details.</>,
              <><B>The drone usually wins.</B> Ground units take 75 to 140 seconds to respond, so the console can show the drone&rsquo;s lead in plain numbers.</>,
              <><B>Airspace is real too.</B> Simulated crewed aircraft raise proximity alerts, and restricted zones refuse a fly-to point.</>,
            ]}
          />
          <Figure
            src='units.webp'
            wide
            alt='Split view with the drone over the fire while a fire engine and a police car arrive, their callsigns and ETAs shown as pins on the map'
            caption='Ground units arriving while the drone holds over the fire. Callsign pins hand over to 3D vehicles for the last stretch.'
          />

          <H2 n='05'>Beyond the live map</H2>
          <P>
            The live console is one tab of a programme. I researched how Skydio, Flock and
            DroneSense run DFR in practice and added the pages a programme manager needs: proof
            that drones get there first, a record of every flight, and something to show the public.
          </P>
          <List
            items={[
              <><B>Dashboard.</B> Calls, flights, drone-first rate, time to scene and fleet readiness over 7, 14 or 30 days.</>,
              <><B>Projects.</B> The Angelswing digital twins the map is built on, each one a click from opening in Responders.</>,
              <><B>Reports.</B> An automatic flight log, a mission report per flight with timeline, flight path and evidence with chain of custody, and a redacted transparency log for the community.</>,
            ]}
          />
        </div>

        <div className='mx-auto max-w-[760px]'>
          <Pair
            a={{
              src: "dashboard.webp",
              tag: "Dashboard",
              alt: "Dashboard with KPI tiles for calls, drone flights, drone-first rate, time to scene, flight hours and calls resolved without patrol, a flights-per-day chart, live operations and fleet readiness",
            }}
            b={{
              src: "mission.webp",
              tag: "Mission report",
              alt: "Mission report FL-0066 for the flight in the video: summary tiles, a time-ordered timeline, the flight path over the site map, evidence and chain of custody",
            }}
            caption='The programme view. Every flight is logged on its own: this mission report is the flight from the video, with its path, timeline and evidence.'
          />

          <H2 n='06'>How it&rsquo;s built</H2>
          <P>
            The prototype is a Next.js app with React Three Fiber for the 3D and Tailwind for the
            interface. Every colour comes from the design-system tokens, and the logo, icons and
            drone photo are the 47 assets exported from the Figma file.
          </P>
          <div className='mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4'>
            <Stat n='3' label='clicks from alert to drone in the air' />
            <Stat n='4' label='views drawn from one canvas: map, feed, minimap, thermal' />
            <Stat n='~50' label='draw calls for a 7×7 grid of city tiles' />
            <Stat n='6' label='kinds of incident raised on a live loop' />
          </div>
          <List
            items={[
              <><B>One canvas, four cameras.</B> The map, the drone feed, the minimap and the thermal view are viewports of a single WebGL canvas. Pins and labels are HTML, positioned every frame from the 3D scene.</>,
              <><B>A city that repeats cheaply.</B> One city tile of 1,052 meshes is merged into one mesh per material and instanced across the grid, with every other tile turned so the repeat is hard to spot.</>,
              <><B>Simulation with no DOM.</B> Drones, incidents, units and the event loop live in plain TypeScript that never touches the page. The interface reads it through a small store.</>,
              <><B>A clock you can stop.</B> The simulation can be paused and stepped from the console. That is how the video above was recorded: one frame at a time, so it plays back smoothly whatever the machine.</>,
            ]}
          />

          <H2 n='07'>What I took from it</H2>
          <P>
            Building the flow, not just drawing it, settled arguments a static file never could. How
            long should the alert wait? Does the map need to grey out? Is three clicks too many when
            a building is on fire? With reports arriving on their own and a drone that really has
            to fly there, the answers showed up within a minute of use.
          </P>
        </div>

        <RelatedList heading='More from the playground' items={related} />
      </article>
    </>
  );
}
