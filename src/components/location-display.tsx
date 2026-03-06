'use client';

import Image from 'next/image';
import { useCurrency } from '@/firebase';
import { Skeleton } from '@/components/ui/skeleton';

export default function LocationDisplay() {
  const { location, isLoading, currency } = useCurrency();

  if (isLoading) {
    return <Skeleton className="h-6 w-28 rounded-md hidden md:block" />;
  }

  if (!location) {
    return null;
  }

  return (
    <div className="hidden md:flex items-center gap-2 text-sm text-muted-foreground">
      <Image
        src={`https://flagcdn.com/${location.country_code.toLowerCase()}.svg`}
        alt={`${location.country_name} flag`}
        width={18}
        height={12}
        className="h-auto rounded-sm"
      />
      <span>{location.city}</span>
      <span className='font-semibold'>{currency}</span>
    </div>
  );
}
