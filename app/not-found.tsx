import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { buttonVariants } from 'fumadocs-ui/components/ui/button';
import { HomeLayout } from 'fumadocs-ui/layouts/home';
import { baseOptions } from '@/lib/layout.shared';
import { getSiteProfile } from '@/lib/profiles';

export const metadata: Metadata = {
  title: 'Page not found',
};

export default function NotFound() {
  const { name, startPage, architecturePage } = getSiteProfile();
  const options = baseOptions();
  const links = [
    { href: startPage, label: 'Get started' },
    { href: architecturePage, label: 'Understand the system' },
  ];

  return (
    <div className="flex min-h-dvh flex-col">
      <HomeLayout {...options} nav={{ ...options.nav, transparentMode: 'top' }}>
        <div className="mx-auto grid w-full max-w-4xl flex-1 content-center gap-8 px-6 py-8 md:grid-cols-[3fr_2fr] md:items-center md:gap-12">
          <div>
            <p className="text-3xl font-bold leading-none text-[color:color-mix(in_srgb,var(--color-fd-primary)_85%,var(--color-fd-foreground))]">
              404
            </p>
            <h1 className="mt-3 text-4xl font-bold tracking-tight md:text-5xl">Page not found</h1>
            <p className="mt-3 text-fd-foreground/70">The page may have moved, or the link may be out of date.</p>
            <Link href="/" className={buttonVariants({ variant: 'secondary', className: 'mt-6 min-h-11 gap-2 px-4' })}>
              <ArrowLeft aria-hidden="true" className="size-4" />
              Back to homepage
            </Link>
          </div>

          <section aria-labelledby="recovery-links">
            <h2 id="recovery-links" className="mb-2 text-lg font-semibold">
              Explore the docs
            </h2>
            <ul className="divide-y border-y">
              {links.map(({ href, label }) => {
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      className="flex min-h-11 items-center justify-between gap-4 py-2 text-sm hover:underline"
                    >
                      {label}
                      <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-fd-muted-foreground" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      </HomeLayout>
      <footer className="border-t px-6 py-4 text-center text-sm text-fd-foreground/70">{name}</footer>
    </div>
  );
}
