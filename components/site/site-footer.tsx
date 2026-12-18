import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SITE } from "@/lib/site";
import ContactForm from "./contact-form";
import KathmanduDash from "./kathmandu-dash";

/** Contact section + footer. Shared by the home page and every inner page. */
export default function SiteFooter() {
  return (
    <section
      id='contact'
      aria-labelledby='contact-title'
      className='mx-auto max-w-[1200px] scroll-mt-24 px-5 pb-10 pt-24 md:px-8 md:pt-32'
    >
      <div className='border-t border-border-base pt-12 md:pt-16'>
        <div className='grid gap-16 lg:grid-cols-2'>
          <div>
            <h2
              id='contact-title'
              className='text-[44px] font-medium leading-[1.02] tracking-[-0.035em] text-text-base md:text-[72px]'
            >
              Let&apos;s build something{" "}
              <span className='text-accent'>clear</span>.
            </h2>
            <p className='mt-6 max-w-md text-[19px] leading-relaxed text-text-subtle'>
              Open to product design roles and projects across Asia and
              remote. The quickest way to reach me is email.
            </p>
            <ul className='mt-10 flex flex-col border-t border-border-base'>
              {[
                { label: SITE.email, href: `mailto:${SITE.email}` },
                { label: "LinkedIn", href: SITE.linkedin },
                { label: "GitHub", href: SITE.github },
              ].map((l) => (
                <li key={l.href} className='border-b border-border-base'>
                  <a
                    href={l.href}
                    target={l.href.startsWith("mailto") ? undefined : "_blank"}
                    rel='noopener noreferrer'
                    className='group flex items-center justify-between py-4 text-[18px] text-text-base'
                  >
                    {l.label}
                    <ArrowUpRight
                      size={18}
                      className='text-text-subtle transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent'
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <ContactForm />
        </div>
      </div>

      <div className='mt-24 border-t border-border-base pt-10'>
        <p className='eyebrow mb-5'>Take a break · Kathmandu Dash</p>
        <KathmanduDash />
      </div>

      <footer className='mt-16 flex flex-col justify-between gap-4 border-t border-border-base pt-8 text-sm text-text-subtle md:flex-row'>
        <p>
          © {new Date().getFullYear()} {SITE.name} · {SITE.role},{" "}
          {SITE.location}
        </p>
        <nav aria-label='Footer' className='flex gap-6'>
          <Link href='/#work' className='hover:text-text-base'>
            Work
          </Link>
          <Link href='/#playground' className='hover:text-text-base'>
            Playground
          </Link>
          <a href='/llms.txt' className='hover:text-text-base'>
            llms.txt
          </a>
        </nav>
      </footer>
    </section>
  );
}
