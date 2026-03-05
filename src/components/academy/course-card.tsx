
import Image from 'next/image';
import Link from 'next/link';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { type Course } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { cn } from '@/lib/utils';
import { Clock, Calendar, Tag, BookOpen } from 'lucide-react';

interface CourseCardProps {
  course: Course;
}

const statusColors: Record<Course['enrollmentStatus'], string> = {
  open: 'bg-green-500 text-green-50',
  closed: 'bg-red-500 text-red-50',
  full: 'bg-yellow-500 text-yellow-50',
};

export default function CourseCard({ course }: CourseCardProps) {
  const image = PlaceHolderImages.find((img) => img.id === course.imageId);
  const isEnrollable = course.enrollmentStatus === 'open';

  return (
    <Card className="flex flex-col h-full overflow-hidden transition-all duration-300 hover:shadow-2xl hover:-translate-y-1">
      <CardHeader className="p-0 border-b relative">
        <div className="block aspect-video relative">
          {image && (
            <Image
              src={image.imageUrl}
              alt={course.name}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              data-ai-hint={image.imageHint}
            />
          )}
           <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        </div>
         <Badge className={cn("absolute top-4 right-4 capitalize", statusColors[course.enrollmentStatus])}>
            {course.enrollmentStatus}
        </Badge>
      </CardHeader>
      <CardContent className="p-6 flex-grow">
        <h3 className="text-xl font-bold !font-headline mb-2">{course.name}</h3>
        <p className="text-muted-foreground text-sm mb-4">{course.description}</p>
        <div className="text-sm text-muted-foreground space-y-2">
            <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-secondary" />
                <span>Starts: {course.startDate.toDate().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
            </div>
             <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-secondary" />
                <span>Duration: {course.duration}</span>
            </div>
             <div className="flex items-center gap-2">
                <Tag className="w-4 h-4 text-secondary" />
                <span className="font-semibold text-foreground">£{course.price.toLocaleString()}</span>
            </div>
        </div>
      </CardContent>
      <CardFooter className="p-6 pt-0">
        <Button asChild className="w-full" disabled={!isEnrollable}>
          {/* In a real app, this would link to a course detail or enrollment page */}
          <Link href="#">
            {isEnrollable ? 'Enroll Now' : 'Enrollment Closed'}
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
