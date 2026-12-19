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
    role: "Product Design Manager",
    company: "Renegade Insurance",
    period: "Jun 2026 — Now",
    summary:
      "Lead product design for Agency Height, Renegade's agency platform, across sales, CRM, quoting and service.",
    points: [
      "Restructured the platform's IA around six product pillars, unifying leads into a single Accounts record",
      "Design Lead on the Referral Partners Salesforce app: 12 P0 desktop and mobile screens in a 3-sprint build",
      "Redesigned core sales flows: pipeline board, quick create, submissions, client intakes and lead claiming",
      "Designing Wholesale Desk, a new underwriter platform, and AI-assisted document verification for the admin portal",
      "Own the Agency Height and SLDS 2 design systems in Figma across the web app, customer portal and mobile app",
    ],
  },
  {
    role: "Product Designer",
    company: "Niural Inc.",
    period: "Nov 2022 — May 2026",
    summary:
      "Led design across Niural's core fintech products, from 0→1 launches to scaling for enterprise users.",
    points: [
      "Owned end-to-end design for Payroll (US & Global), EOR, Contractor Management, Integrations, Reports, Benefits and Timesheets",
      "Simplified complex payroll, compliance and payments workflows into clear, usable experiences",
      "Built and maintained a scalable design system that sped up design–engineering collaboration",
      "Partnered with product and engineering to define UX strategy and execution",
    ],
  },
  {
    role: "UI/UX Designer",
    company: "Infinity Digital Agency",
    period: "Oct 2021 — Apr 2022",
    summary:
      "Responsive web and mobile experiences for client projects including LifeCorpus.",
    points: [
      "Created wireframes, UI designs and prototypes for fast delivery and clear handoffs",
      "Established reusable design guidelines across projects",
      "Worked directly with developers and stakeholders to align design with business goals",
    ],
  },
  {
    role: "Web Designer and Developer",
    company: "The Vesper House",
    period: "Mar 2020 — Apr 2021",
    summary: "Designed and launched an e-commerce platform for Vesper Fine Wine.",
    points: [
      "Drove 70% sales growth and 25% higher engagement",
      "Built a modular design system for consistent branding across digital platforms",
    ],
  },
  {
    role: "Product Designer",
    company: "Prime International",
    period: "Apr 2019 — Feb 2020",
    summary: "Wireframes, prototypes and 3D/CAD models for a manufacturer.",
    points: [
      "Supported usability improvements and design documentation",
      "Collaborated with senior designers on early-stage product concepts",
    ],
  },
];

export const about = {
  statement:
    "I bridge the gap between aesthetic design and technical excellence.",
  bio: [
    "I'm a Product Design Manager in Kathmandu, Nepal, with 7+ years of designing products for teams in the US, Australia and Asia. Most of my work lives in complex domains like insurance, payroll, payments and healthcare, where clarity matters more than decoration.",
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
