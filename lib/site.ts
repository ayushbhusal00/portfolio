export const SITE = {
  url: "https://www.ayushbhusal.com.np",
  name: "Ayush Bhusal",
  role: "Product Design Manager",
  location: "Kathmandu, Nepal",
  title: "Ayush Bhusal — Product Design Manager in Kathmandu, Nepal",
  description:
    "Ayush Bhusal is a Product Design Manager based in Kathmandu, Nepal, designing enterprise SaaS, insurance, fintech and payroll products across Asia, Australia and the US. Product design, design systems, UX research, motion and frontend.",
  email: "ayushbhusal00@gmail.com",
  linkedin: "https://www.linkedin.com/in/ayush-bhusal-331143119/",
  github: "https://github.com/ayushbhusal00",
  showreel: "https://vimeo.com/1183236358",
  keywords: [
    "Ayush Bhusal",
    "product designer Nepal",
    "product designer Kathmandu",
    "senior product designer Asia",
    "UX designer Nepal",
    "UI UX designer Kathmandu",
    "product design manager",
    "SaaS product designer",
    "fintech product designer",
    "design systems",
    "product design portfolio",
  ],
} as const;

/** Sections of the one-page home, in order. Used by the nav and scroll ticks. */
export const SECTIONS = [
  { id: "work", label: "Work" },
  { id: "experience", label: "Experience" },
  { id: "about", label: "About" },
  { id: "playground", label: "Playground" },
  { id: "contact", label: "Contact" },
] as const;

export type SectionId = (typeof SECTIONS)[number]["id"];
