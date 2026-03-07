
import Link from 'next/link';
import Image from 'next/image';
import { cn } from '@/lib/utils';

export default function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("flex items-center", className)}>
      <div className="relative w-16 h-16" aria-label="House of Glamour Logo">
        <Image
          src="https://instagram.fiba2-1.fna.fbcdn.net/v/t51.2885-19/16124334_1202210299875666_5605207010208382976_a.jpg"
          alt="House of Glamour Logo"
          fill
          className="object-cover rounded-full"
          priority
          unoptimized
        />
      </div>
    </Link>
  );
}
