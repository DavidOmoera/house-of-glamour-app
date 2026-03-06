'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { MapPin } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

interface LocationData {
  city: string;
  country_name: string;
  country_code: string;
  error?: boolean;
  reason?: string;
}

export default function LocationDisplay() {
  const [location, setLocation] = useState<LocationData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchLocation = async () => {
      try {
        const response = await fetch('https://ipapi.co/json/');
        if (!response.ok) {
          throw new Error('Network response was not ok');
        }
        const data: LocationData = await response.json();
        if (data.error) {
          throw new Error(data.reason);
        }
        setLocation(data);
      } catch (error) {
        console.error('Failed to fetch location:', error);
        // Set location to null to hide the component on error
        setLocation(null);
      } finally {
        setIsLoading(false);
      }
    };

    fetchLocation();
  }, []); // Empty dependency array ensures this runs once on mount

  if (isLoading) {
    return <Skeleton className="h-6 w-24 rounded-md hidden md:block" />;
  }

  if (!location) {
    // Don't render anything if location fetching failed or returned no data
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
    </div>
  );
}
