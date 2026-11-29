import Link from 'next/link';
import Image from 'next/image';
import { getSiteProfile } from '@/lib/profiles';

export default function HomePage() {
  const { name, startPage } = getSiteProfile();

  return (
    <div className="flex flex-col justify-center text-center flex-1">
      <Image src="/images/logo.svg" alt="" width={64} height={64} unoptimized className="mx-auto mb-4" />
      <h1 className="text-2xl font-bold mb-4">{name}</h1>
      <Link href={startPage} className="font-medium underline">
        Browse the documentation
      </Link>
    </div>
  );
}
