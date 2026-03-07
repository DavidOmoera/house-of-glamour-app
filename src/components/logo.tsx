import Link from 'next/link';
import Image from 'next/image';
import { cn } from '@/lib/utils';

export default function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("flex items-center", className)} aria-label="House of Glamour Logo">
        <Image
          src="https://i.imgur.com/83a33oM.png"
          alt="House of Glamour Logo"
          width={96}
          height={56}
          className="object-contain"
          priority
          unoptimized
        />
    </Link>
  );
}
