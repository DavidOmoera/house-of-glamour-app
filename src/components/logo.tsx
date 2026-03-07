
import Link from 'next/link';
import Image from 'next/image';
import { cn } from '@/lib/utils';

export default function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("flex items-center", className)}>
      <div className="relative w-16 h-16" aria-label="House of Glamour Logo">
        <Image
          src="https://instagram.fiba2-1.fna.fbcdn.net/v/t51.2885-19/16124334_1202210299875666_5605207010208382976_a.jpg?efg=eyJ2ZW5jb2RlX3RhZyI6InByb2ZpbGVfcGljLmRqYW5nby4xMDgwLmMyIn0&_nc_ht=instagram.fiba2-1.fna.fbcdn.net&_nc_cat=106&_nc_oc=Q6cZ2QHiVPKgwCo9-XWiANiMq7FMERUKROo7-aNe8vYoJ9g9sKolSP2fuovqPETzm3REWLg&_nc_ohc=mACQDZu5J5YQ7kNvwFSpdDz&_nc_gid=75DfRV57H-3_vpk0f2ZRRg&edm=AP4sbd4BAAAA&ccb=7-5&oh=00_Afz06l9kDq5IgPPdDsBwmi94zjbU3zXY9Tf6LcYORx549A&oe=69B1E71F&_nc_sid=7a9f4b"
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
