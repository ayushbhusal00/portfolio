import HeroGradient from "@/components/site/hero-gradient";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div id='main'>
      <HeroGradient tall={false} />
      {children}
    </div>
  );
}
