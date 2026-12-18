import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SITE } from "@/lib/site";
import RelatedList from "@/components/site/related-list";
import { getWork } from "@/lib/cms";

const SLUG = "ai-icon-skills";
const IMG = `/playground/${SLUG}`;
const TITLE = "Teaching Claude to draw icons like an illustrator";
const DESCRIPTION =
  "A one-line prompt gives rough, unusable icons. Skills built from real guidelines gave Renegade One two consistent icon families: hand-inked spot icons and precise line icons.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `/playground/${SLUG}` },
  openGraph: {
    type: "article",
    url: `/playground/${SLUG}`,
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: `${IMG}/hero.png`, width: 2400, height: 1360 }],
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

export default async function AiIconSkillsPage() {
  // The Docs before pixels case study is this post's companion, so it leads.
  const related = (await getWork()).slice(0, 3).map((w) => ({
    title: w.title,
    href: w.href,
    summary: w.summary,
    image: typeof w.image === "string" ? w.image : (w.image?.src ?? null),
    meta: [w.eyebrow, w.tags[0]],
    locked: w.isPasswordProtected,
  }));
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: TITLE,
    description: DESCRIPTION,
    url: `${SITE.url}/playground/${SLUG}`,
    image: `${SITE.url}${IMG}/hero.png`,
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
            href='/projects/docs-before-pixels'
            className='eyebrow inline-flex items-center gap-2 hover:text-text-base'
          >
            ← Docs before pixels
          </Link>
        </div>

        {/* Header */}
        <header className='mx-auto max-w-[760px] pt-14 md:pt-20'>
          <p className='eyebrow flex flex-wrap gap-x-3'>
            <span>AI · Design systems</span>
            <span aria-hidden>·</span>
            <span>Dec 2026</span>
            <span aria-hidden>·</span>
            <span>3 min read</span>
          </p>
          <h1 className='mt-6 text-balance text-[40px] font-medium leading-[1.02] tracking-[-0.04em] text-text-base md:text-[60px]'>
            {TITLE}
          </h1>
          <p className='mt-6 text-pretty text-[20px] leading-relaxed text-text-subtle md:text-[22px]'>
            Ask an AI for an icon and you get clip art. Give it a skill with real guidelines
            and it draws like a seasoned illustrator. Two icon families for the Renegade One
            mobile app, built this way.
          </p>
        </header>

        <div className='mx-auto mt-14 max-w-[1080px] overflow-hidden rounded-3xl border border-border-base bg-bg-subtle'>
          <Image
            src={`${IMG}/hero.png`}
            alt='Three Renegade One screens: policy cards, the quote picker and Protect, surrounded by hand-inked spot icons'
            width={2400}
            height={1360}
            priority
            sizes='(min-width: 1100px) 1080px, 100vw'
            className='h-auto w-full'
          />
        </div>

        <div className='mx-auto max-w-[760px]'>
          <H2 n='01'>A prompt is not a brief</H2>
          <P>
            A bare prompt has no palette, no grid and no idea what the icon next to it looks
            like. A skill gives the model the rules a seasoned illustrator works from.
          </P>
          <Figure
            src='prompt-vs-skill.png'
            w={2400}
            h={1240}
            wide
            alt='Left: a generic gradient house icon from a bare prompt. Right: the Renegade One home and flood spot icons drawn with the skill.'
            caption='Left: a typical bare-prompt result, recreated for this post. Right: the same ask with the skill loaded.'
          />

          <H2 n='02'>Two skills, two families</H2>
          <div className='mt-8 grid gap-3 sm:grid-cols-2'>
            {[
              ["renegade-one-spot-icons", "Hand-inked, washed in brand colour. For anything that must explain itself at 40 px and up."],
              ["renegade-one-line-icons", "24 grid, 1.5 stroke. For navigation, Menu rows and buttons."],
            ].map(([a, t]) => (
              <div key={a} className='rounded-2xl border border-border-base p-5'>
                <p className='font-mono text-[13px] text-accent'>{a}</p>
                <p className='mt-2 text-[15px] leading-relaxed text-text-subtle'>{t}</p>
              </div>
            ))}
          </div>

          <H2 n='03'>Spot icons</H2>
          <Figure
            src='rules-spot.png'
            w={2400}
            h={1720}
            wide
            alt='Spot icon guidelines: object plus badge, colour roles, anatomy with callouts, and a close-up of ink and wash'
            caption='The guidelines as a board: object + badge, colour with a job, the same anatomy every time, wash on colour only.'
          />
          <Figure
            src='sheet-spot-policy.png'
            w={2400}
            h={1792}
            wide
            alt='Grid of 28 Renegade One policy and product spot icons'
          />
          <Figure
            src='sheet-spot-system.png'
            w={2400}
            h={1792}
            wide
            alt='Grid of 28 Renegade One system spot icons'
            caption='56 spot icons. A new one is a single line: an existing object plus a badge.'
          />

          <H2 n='04'>Line icons</H2>
          <Figure
            src='rules-line.png'
            w={2400}
            h={1580}
            wide
            alt='Line icon guidelines: optical shapes, stroke weight beside a label, grid construction with reused parts, default and selected navigation states'
            caption='Optical shapes, a weight chosen beside the label, a half-unit grid, and one drawing for both states.'
          />
          <Figure
            src='sheet-line.png'
            w={2400}
            h={1380}
            wide
            alt='Grid of 32 Renegade One line icons and 8 gold-filled selected states'
          />

          <H2 n='05'>In the product</H2>
          <Figure
            src='quote-picker.png'
            w={2400}
            h={1560}
            wide
            alt='The Get a quote screen twice: all icons grey, then Auto, Home and Flood picked and in colour'
            caption='Get a quote: icons stay grey until picked.'
          />
          <Figure
            src='screens-in-use.png'
            w={2400}
            h={1520}
            wide
            alt='Four Renegade One screens: Your Policies, Protect, Menu and Home'
            caption='Spot icons where a product must be recognised; line icons where you navigate or act.'
          />

          <H2 n='06'>What made the difference</H2>
          <List
            items={[
              <><B>Numbers, not adjectives.</B> &ldquo;3.6 px ink, 56 px badge&rdquo; repeats. &ldquo;Playful&rdquo; does not.</>,
              <><B>Colour with a job.</B> Gold is money, green is covered.</>,
              <><B>A loop that looks.</B> Every skill renders a contact sheet and checks it.</>,
              <><B>Settings, not redraws.</B> A new brand is a new settings table.</>,
            ]}
          />
          <P>Prompting got us a house. The skill got us a system.</P>
        </div>

        <RelatedList heading='Related' items={related} />
      </article>
    </>
  );
}
