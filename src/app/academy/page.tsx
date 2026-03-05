
'use client';

import { useCollection, useFirestore, useMemoFirebase, type WithId } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { type Course } from '@/lib/types';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { GraduationCap } from 'lucide-react';
import CourseCard from '@/components/academy/course-card';
import { Skeleton } from '@/components/ui/skeleton';

function CourseCardSkeleton() {
  return (
    <div className="flex flex-col space-y-3">
      <Skeleton className="h-[225px] w-full rounded-xl" />
      <div className="space-y-2">
        <Skeleton className="h-4 w-[250px]" />
        <Skeleton className="h-4 w-[200px]" />
      </div>
    </div>
  );
}

export default function AcademyPage() {
  const heroImage = PlaceHolderImages.find((img) => img.id === 'academy-hero');
  const firestore = useFirestore();
  const coursesQuery = useMemoFirebase(
    () => query(collection(firestore, 'courses'), orderBy('startDate', 'asc')),
    [firestore]
  );
  const { data: courses, isLoading } = useCollection<WithId<Course>>(coursesQuery);

  return (
    <>
      <section className="relative h-[50vh] w-full">
        {heroImage && (
          <Image
            src={heroImage.imageUrl}
            alt={heroImage.description}
            fill
            className="object-cover"
            priority
            data-ai-hint={heroImage.imageHint}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background/70 to-transparent" />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-primary-foreground p-8">
           <GraduationCap className="h-16 w-16 mb-4 text-secondary drop-shadow-lg" />
          <h1 className="text-4xl md:text-6xl font-bold tracking-tighter !font-headline mb-4 drop-shadow-lg">
            House Of Glamour Academy
          </h1>
          <p className="max-w-2xl text-lg md:text-xl drop-shadow-md">
            From passion to profession. Master the art of fashion with our expert-led courses.
          </p>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-2">Our Courses</h2>
            <p className="text-muted-foreground text-lg">Enroll today and start your journey in the world of high fashion.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {isLoading ? (
              Array.from({ length: 3 }).map((_, i) => <CourseCardSkeleton key={i} />)
            ) : courses && courses.length > 0 ? (
              courses.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))
            ) : (
              <div className="col-span-full text-center py-16 border-2 border-dashed rounded-lg">
                <GraduationCap className="mx-auto h-16 w-16 text-muted-foreground/50 mb-4" />
                <h2 className="text-2xl font-semibold mb-2">Curriculum in Development</h2>
                <p className="text-muted-foreground">New courses are being designed by our experts. Check back soon!</p>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
