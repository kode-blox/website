import Link from 'next/link';
import Image from 'next/image';
import { buttonVariants } from 'fumadocs-ui/components/ui/button';
import { getSiteProfile } from '@/lib/profiles';

export default function HomePage() {
  const { name, startPage, architecturePage } = getSiteProfile();

  return (
    <div className="flex flex-col justify-center text-center flex-1">
      <Image src="/images/logo.svg" alt="" width={64} height={64} unoptimized className="mx-auto mb-4" />
      <h1 className="text-2xl font-bold mb-4">{name}</h1>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href={startPage} className={buttonVariants({ variant: 'primary', className: 'h-10 px-4' })}>
          Get started
        </Link>
        <Link href={architecturePage} className={buttonVariants({ variant: 'outline', className: 'h-10 px-4' })}>
          Understand the system
        </Link>
      </div>
    </div>
  );
}
