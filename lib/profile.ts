/**
 * Plain, dependency-free profile content for the one-page home.
 * Kept separate from lib/data.ts so the home bundle stays small.
 */

export type WorkMeta = {
  eyebrow: string;
  title?: string;
  summary?: string;
  whatChanged: string;
  decisions: string[];
  tags: string[];
};

/** Editorial details for each case study, keyed by CMS slug. */
export const workMeta: Record<string, WorkMeta> = {
  "niural-global-payroll": {
    eyebrow: "Niural",
    title: "Niural: designing a power platform for global payroll",
    summary:
      "A global workforce platform for enterprise payroll, compliance and vendor payments.",
    whatChanged:
      "Raised the bar for payroll software as Niural grew to a $31M+ valuation in three years.",
    decisions: [
      "I separated payroll, payments and compliance into clear workflows",
      "I kept interaction patterns predictable across every module",
      "I built a design system that scales with the product",
    ],
    tags: ["Fintech", "Enterprise SaaS", "Design systems"],
  },
  "weplay-community-sports": {
    eyebrow: "WePlay Nepal",
    whatChanged:
      "Moved the product from one-off court booking to a community that brings players back.",
    decisions: [
      "I cut booking down to a single page",
      "I put nearby venues on an interactive map",
      "I added Invite & Join matchmaking with split payments",
    ],
    tags: ["UX research", "Mobile", "Branding"],
  },
  "lifecorpus-healthcare-trust": {
    eyebrow: "LifeCorpus SA",
    whatChanged:
      "Gave a healthcare support team a site they can grow without extra development.",
    decisions: [
      "I built the hierarchy around diverse, sensitive user needs",
      "I used accessible patterns aligned with healthcare usability",
      "I designed components for CMS-driven content",
    ],
    tags: ["Healthcare", "Design systems", "Web"],
  },
};

/** Order of case studies on the home page; unknown slugs go last. */
export const workOrder = [
  "docs-before-pixels",
  "niural-global-payroll",
  "weplay-community-sports",
  "lifecorpus-healthcare-trust",
];

export const experience = [
  {
    role: "Senior Product Designer",
    company: "Niural Inc.",
    period: "2022 — Now",
    summary:
      "Design of Niural's global payroll and workforce platform, web app and marketing site.",
    points: [
      "Integrated Web3 and fiat payments into the payroll flows",
      "Maintained the design system across product and marketing",
      "Ran user testing and integrated Zendesk support into the product",
    ],
  },
  {
    role: "Web Designer",
    company: "Infinity Digital Agency",
    period: "2021 — 2022",
    summary:
      "User-centred web interfaces for clients including LifeCorpus and Antidote.",
    points: [
      "Delivered feature plans with client teams",
      "Set up a scalable design system in Storybook",
    ],
  },
  {
    role: "Web Designer",
    company: "The Vesper House",
    period: "2020 — 2021",
    summary: "E-commerce platform for Vesper Fine Wine.",
    points: [
      "Integrated payment APIs and analytics",
      "Grew sales by 70% and engagement by 25%",
    ],
  },
  {
    role: "Multimedia Designer",
    company: "Prime International",
    period: "2019 — 2020",
    summary: "Product mockups, packaging and multimedia for a manufacturer.",
    points: [
      "Built detailed 3D product mockups in 3ds Max",
      "Introduced a new design framework for packaging design",
    ],
  },
  {
    role: "Associate Web Designer",
    company: "OHO Digital Ventures",
    period: "2018 — 2019",
    summary: "Web assets, illustration, UX flows and frontend code.",
    points: ["Led two web design projects", "Contributed to user research"],
  },
];

export const about = {
  statement:
    "I bridge the gap between aesthetic design and technical excellence.",
  bio: [
    "I'm a Senior Product Designer in Kathmandu, Nepal, with 8+ years of designing products for teams in the US, Australia and Asia. Most of my work lives in complex domains like payroll, payments, healthcare and booking, where clarity matters more than decoration.",
    "I work at the intersection of UX design and frontend engineering. I take products from research and flows through to design systems and the code that ships them, and I keep motion and 3D close by for the moments that need them.",
  ],
  focus: [
    {
      title: "Product design",
      text: "End-to-end flows for enterprise SaaS and fintech.",
    },
    {
      title: "Design systems",
      text: "Tokens, components and patterns that scale.",
    },
    {
      title: "Research",
      text: "Interviews, probes and journey maps that shape decisions.",
    },
    {
      title: "Motion & frontend",
      text: "Prototypes and production UI in React and Three.js.",
    },
  ],
  skills: [
    {
      group: "Product design",
      items: ["UX research", "Information architecture", "Prototyping", "Usability testing"],
    },
    {
      group: "Systems",
      items: ["Design systems", "Design tokens", "Storybook", "Accessibility"],
    },
    {
      group: "Frontend",
      items: ["React", "Next.js", "Three.js", "Payload CMS"],
    },
    {
      group: "Tools",
      items: ["Figma", "After Effects", "Blender", "Illustrator"],
    },
  ],
};

export const recognition = [
  {
    year: "2025",
    title: "Niural Series A",
    text: "Niural stood out as a global competitor in payroll, securing a Series A round of $31M+.",
    href: "/niural",
  },
  {
    year: "2021",
    title: "138% spike in Warrp sign-ups",
    text: "Warrp reached a top-100 App Store category ranking after the TVC campaign.",
    href: "/playground/ad-design",
  },
  {
    year: "2020",
    title: "New packaging design framework",
    text: "Introduced a 3D-led design framework to packaging at Prime International.",
    href: "/playground/visual-design",
  },
];
