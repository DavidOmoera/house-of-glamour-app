import Link from 'next/link';
import { Diamond } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2 text-xl font-bold font-headline", className)}>
      <Diamond className="w-5 h-5 text-secondary" />
      <span>House Of Glamour</span>
    </Link>
  );
}
