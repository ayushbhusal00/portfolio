import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import LostImage from "@/public/404.svg";
import HeroGradient from "@/components/site/hero-gradient";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <main id='main'>
      <HeroGradient tall={false} />
      <div className='mx-auto flex max-w-md flex-col items-center px-6 py-40 text-center'>
        <Image alt='' className='w-1/2' src={LostImage} />
        <h1 className='mt-6 text-3xl font-medium tracking-tight'>
          Page not found
        </h1>
        <p className='mt-4 text-text-subtle'>
          This page doesn&apos;t exist or has moved.
        </p>
        <Link
          href='/#work'
          className='mt-8 rounded-full bg-text-base px-5 py-2.5 text-sm font-medium text-bg-base'
        >
          See selected work
        </Link>
      </div>
    </main>
  );
}
