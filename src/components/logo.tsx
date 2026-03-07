import Link from 'next/link';
import Image from 'next/image';
import { cn } from '@/lib/utils';

export default function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("flex items-center", className)} aria-label="House of Glamour Logo">
        <Image
          src="https://i.imgur.com/r5za9P8.jpeg"
          alt="House of Glamour Logo"
          width={56}
          height={56}
          className="object-contain"
          priority
          unoptimized
        />
    </Link>
  );
}
