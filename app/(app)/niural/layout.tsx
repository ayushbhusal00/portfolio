import type { Metadata } from "next";
import HeroGradient from "@/components/site/hero-gradient";

export const metadata: Metadata = {
  title: "Niural: designing a power platform for global payroll",
  description:
    "Case study by Ayush Bhusal: designing Niural's global payroll, payments and compliance platform and its design system, as Niural grew to a $31M+ valuation.",
  alternates: { canonical: "/niural" },
  openGraph: { url: "/niural", type: "article" },
};

export default function NiuralLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div id='main'>
      <HeroGradient tall={false} />
      {children}
    </div>
  );
}
