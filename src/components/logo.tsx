'use client';

import Link from 'next/link';
import { cn } from '@/lib/utils';

export default function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("flex items-center", className)} aria-label="House of Glamour Logo">
        <img
          src="https://i.imgur.com/6EgRYll.png"
          alt="House of Glamour Logo"
          className="object-contain w-[120px] h-[120px]"
        />
    </Link>
  );
}
