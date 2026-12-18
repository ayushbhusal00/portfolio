import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SITE } from "@/lib/site";
import { getWork } from "@/lib/cms";
import RelatedList from "@/components/site/related-list";

const SLUG = "docs-before-pixels";
const IMG = `/playground/${SLUG}`;
const TITLE = "Docs before pixels: how I stopped getting AI slop";
const DESCRIPTION =
  "AI design looks generic when it has nothing to follow. Writing the intent, the tokens and the patterns down first let skills generate Agency Height and Renegade One screens that look intended, in Figma and in Next.js.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `/projects/${SLUG}` },
  openGraph: {
    type: "article",
    url: `/projects/${SLUG}`,
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: `${IMG}/hero-v2.png`, width: 2400, height: 1500 }],
  },
};

/** Static essay: no CMS fetch. */
export const dynamic = "force-static";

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
        <figcaption className='mt-3 text-[14px] leading-relaxed text-text-subtle'>
          {caption}
        </figcaption>
      )}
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
  return (
    <p className='mt-5 text-pretty text-[18px] leading-[1.7] text-text-subtle'>
      {children}
    </p>
  );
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

export default async function DocsBeforePixelsPage() {
  // The icon post is the companion piece, so it leads; then the other case studies.
  const related = [
    {
      title: "Teaching Claude to draw icons like an illustrator",
      href: "/playground/ai-icon-skills",
      summary:
        "How Claude skills built from real guidelines produced two consistent icon families for the Renegade One mobile app.",
      image: "/playground/ai-icon-skills/hero.png",
      meta: ["AI", "Icons"],
    },
    ...(await getWork())
      .filter((w) => w.slug !== SLUG)
      .slice(0, 2)
      .map((w) => ({
        title: w.title,
        href: w.href,
        summary: w.summary,
        image: typeof w.image === "string" ? w.image : (w.image?.src ?? null),
        meta: [w.eyebrow, w.tags[0]],
        locked: w.isPasswordProtected,
      })),
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: TITLE,
    description: DESCRIPTION,
    url: `${SITE.url}/projects/${SLUG}`,
    image: `${SITE.url}${IMG}/hero-v2.png`,
    author: { "@type": "Person", name: SITE.name, url: SITE.url },
    datePublished: "2026-12-18",
  };

  return (
    <>
      <script
        type='application/ld+json'
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <article className='mx-auto max-w-[1200px] px-5 pb-32 md:px-8'>
        <div className='pt-10'>
          <Link
            href='/#work'
            className='eyebrow inline-flex items-center gap-2 hover:text-text-base'
          >
            ← Work
          </Link>
        </div>

        <header className='mx-auto max-w-[760px] pt-14 md:pt-20'>
          <p className='eyebrow flex flex-wrap gap-x-3'>
            <span>AI · Design systems</span>
            <span aria-hidden>·</span>
            <span>Dec 2026</span>
            <span aria-hidden>·</span>
            <span>4 min read</span>
          </p>
          <h1 className='mt-6 text-balance text-[40px] font-medium leading-[1.02] tracking-[-0.04em] text-text-base md:text-[60px]'>
            {TITLE}
          </h1>
          <p className='mt-6 text-pretty text-[20px] leading-relaxed text-text-subtle md:text-[22px]'>
            AI slop is what you get when the model has to guess. I stopped letting it guess. Before
            a single screen, I wrote down what the product is for and how its UI behaves, then turned
            that into skills. Now Agency Height and Renegade One screens come out looking intended.
          </p>
        </header>

        <div className='mx-auto mt-14 max-w-[1080px] overflow-hidden rounded-3xl border border-border-base bg-bg-subtle'>
          <Image
            src={`${IMG}/hero-v2.png`}
            alt='Four columns on brick backgrounds in each app colour: the Agency Height sales board and public profile, the Renegade One help page, and the Renegade One phone quote screen'
            width={2400}
            height={1500}
            priority
            sizes='(min-width: 1100px) 1080px, 100vw'
            className='h-auto w-full'
          />
        </div>

        <div className='mx-auto max-w-[760px]'>
          <H2 n='01'>Slop is a missing spec</H2>
          <P>
            Ask for &ldquo;a settings page&rdquo; and the model fills every gap with an average of the
            internet: gradients, emoji, a new card style per section. Nothing is wrong on its own.
            Nothing belongs together either.
          </P>
          <Figure
            src='slop-vs-spec-v3.png'
            w={2400}
            h={1500}
            wide
            alt='Left: a generic settings page with gradients, emoji and four different card and button styles. Right: the Agency Height public profile built from the design system.'
            caption='Left: a typical prompt-only result, recreated for this post. Right: the Agency Height public profile, generated with the doc and the skill loaded.'
          />

          <H2 n='02'>I started with words, not screens</H2>
          <P>
            The first file in the Agency Height prototype was not a component. It was{" "}
            <B>DESIGN.md</B>: who the users are (agents, many over 50), what the app must feel like
            (calm, dense like Linear, nothing hidden), and the hard rules. Then the system was taught
            in layers, each its own skill.
          </P>
          <Figure
            src='stack-v3.png'
            w={2400}
            h={1500}
            wide
            alt='Diagram: the intent docs feed one design-system skill (tokens, type, colour roles, components, patterns), which outputs to Figma and a Next.js prototype'
            caption='Tokens, type and colour are separate skills. The design-system skill loads only the layer a task needs.'
          />
          <div className='mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4'>
            <Stat n='2,580' label='lines of design docs in the Agency Height repo' />
            <Stat n='25' label='UI components, reused, never redrawn' />
            <Stat n='169' label='commits of prototype, all from the same rules' />
            <Stat n='55' label='Renegade One web screens from one kit' />
          </div>

          <H2 n='03'>Patterns, not pages</H2>
          <P>
            A pattern is a decision you make once. Write it down and every new screen inherits it.
            These are the ones I would show anyone: three from Agency Height, three from Renegade
            One.
          </P>
          <Figure
            src='pattern-auth-v3.png'
            w={2400}
            h={1500}
            wide
            alt='Agency Height sign-in: Google and Apple buttons, OR, email and password, one Sign in button, beside a product panel'
            caption='Sign in: socials, OR, fields, one primary button. The panel sells the product while you type.'
          />
          <Figure
            src='pattern-profile-v3.png'
            w={2400}
            h={1500}
            wide
            alt='Agency Height public profile: cover, photo, name and agency, three stats, then personal info and contact fields'
            caption='Public profile: what clients and carriers see, edited in the same layout they see it in.'
          />
          <Figure
            src='pattern-pipeline-v3.png'
            w={2400}
            h={1500}
            wide
            alt='Two columns: the Agency Height sales board, and the customer record listing five opportunities'
            caption='Pipeline to record: the sales board shows work in motion; a card opens the customer and every opportunity on it.'
          />
          <Figure
            src='pattern-help-v3.png'
            w={2400}
            h={1500}
            wide
            alt='Two columns: the Renegade One help page with choices such as I had an accident, and the Start a claim form'
            caption='Getting help: pick what happened in plain words, then one short form with what happens next beside it.'
          />
          <Figure
            src='pattern-quote-v3.png'
            w={2400}
            h={1500}
            wide
            alt='Renegade One Get a quote on web with coverage tiles and a details form, and the same request on a phone'
            caption='Request a quote: pick one or more lines; anything already on file is reused.'
          />
          <Figure
            src='pattern-form-v3.png'
            w={2400}
            h={1500}
            wide
            alt='Renegade One onboarding form, step 1 of 6: what are we covering, then your details in two columns'
            caption='Forms: labels above fields, two columns that fold to one, and a step count instead of a percentage.'
          />

          <H2 n='04'>Tokens let it change its mind</H2>
          <P>
            Because nothing is hard-coded, the agent can re-skin the app from Settings. One primary
            colour becomes a full ramp. The font and the sidebar follow.
          </P>
          <Figure
            src='theme-v3.png'
            w={2400}
            h={1500}
            wide
            alt='The same customer list in four themes: Agency Height, Aubergine, Ocean and Sand'
          />
          <Figure
            src='mobile-v3.png'
            w={2400}
            h={1500}
            wide
            alt='Four Renegade One phone screens: home, get a quote, policies and protect'
            caption='Renegade One on a phone, from the same docs: one primary button per screen and a tab bar.'
          />

          <H2 n='05'>From Figma to a clickable Next.js prototype</H2>
          <P>
            The same skills drive both tools. In Figma they build frames from the real library. In
            Next.js they build routes from the real tokens, so I can click through states, hand
            engineers something that works, and screenshot it for review the same day.
          </P>
          <Figure
            src='loop-v3.png'
            w={2400}
            h={1500}
            wide
            alt='A four-step loop: write the intent, generate from the skill, click and screenshot, write back what you learned'
          />

          <H2 n='06'>If you design under sprint pressure</H2>
          <P>
            UI is rarely the hardest part of a feature, but it is the part everyone sees. The goal is
            to keep it good without spending the sprint on pixels.
          </P>
          <List
            items={[
              <><B>Write the intent first.</B> One page on who it is for and how it should feel.</>,
              <><B>Name things once.</B> Tokens, type styles, components. Never a raw hex.</>,
              <><B>Document patterns, not screens.</B> Auth, list, detail, settings, empty.</>,
              <><B>Split skills by layer.</B> Foundations, components, patterns, then one skill that loads them.</>,
              <><B>Prototype in code.</B> Interactions settle arguments faster than mockups.</>,
              <><B>Write back every fix.</B> A correction that is not in the doc will happen again.</>,
            ]}
          />
          <P>
            The docs do the pixel work. I spend the time on the hard feature.
          </P>
        </div>

        <RelatedList heading='Related' items={related} />
      </article>
    </>
  );
}
