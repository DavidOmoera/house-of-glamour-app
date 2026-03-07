
import Link from 'next/link';
import Image from 'next/image';
import { cn } from '@/lib/utils';

export default function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("flex items-center", className)}>
      <div className="relative w-24 h-14" aria-label="House of Glamour Logo">
        <Image
          src="/logo.jpg"
          alt="House of Glamour Logo"
          fill
          className="object-contain"
          priority
        />
      </div>
    </Link>
  );
}
