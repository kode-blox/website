import { Inter } from 'next/font/google';
import type { Metadata } from 'next';
import { Provider } from '@/components/provider';
import { getSiteProfile, siteId } from '@/lib/profiles';
import '@/app/global.css';

const inter = Inter({
  subsets: ['latin'],
});

const { name, description, url } = getSiteProfile();

export const metadata: Metadata = {
  metadataBase: new URL(url),
  title: { default: name, template: `%s | ${name}` },
  description,
  icons: { icon: '/images/favicon.svg' },
};

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={inter.className} data-site={siteId()} suppressHydrationWarning>
      <body className="flex flex-col min-h-screen">
        <Provider>{children}</Provider>
      </body>
    </html>
  );
}
