'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { useUser } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { deleteCreation } from '@/app/actions/creations';
import { SavedCreation } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ImageIcon, Trash2, Edit, Loader2 } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

interface SavedCreationCardProps {
    creation: SavedCreation;
}

export default function SavedCreationCard({ creation }: SavedCreationCardProps) {
    const { user } = useUser();
    const { toast } = useToast();
    const [isDeleting, setIsDeleting] = useState(false);

    const handleDelete = async () => {
        if (!user) return;
        setIsDeleting(true);
        const result = await deleteCreation(user.uid, creation.id);
        if (result.success) {
            toast({ title: 'Creation deleted' });
        } else {
            toast({ title: 'Error', description: result.message, variant: 'destructive' });
        }
        setIsDeleting(false);
    };

    const editUrl = `/style-assistant?occasion=${encodeURIComponent(creation.originalPrompt.occasion)}&stylePreferences=${encodeURIComponent(creation.originalPrompt.stylePreferences)}`;

    return (
        <Card className="flex flex-col">
            {creation.recommendation.images && creation.recommendation.images.length > 0 ? (
                <Carousel className="w-full relative">
                    <CarouselContent>
                        {creation.recommendation.images.map((imgSrc, i) => (
                            <CarouselItem key={i}>
                                <div className="aspect-square relative overflow-hidden rounded-t-lg">
                                    <Image
                                        src={imgSrc}
                                        alt={`${creation.recommendation.outfitName} image ${i + 1}`}
                                        fill
                                        className="object-cover"
                                        sizes="(max-width: 768px) 100vw, 50vw"
                                    />
                                </div>
                            </CarouselItem>
                        ))}
                    </CarouselContent>
                    <CarouselPrevious className="absolute left-4" />
                    <CarouselNext className="absolute right-4" />
                </Carousel>
            ) : (
                <div className="aspect-square bg-muted flex items-center justify-center flex-col gap-2 text-muted-foreground rounded-t-lg">
                    <ImageIcon className="w-12 h-12" />
                    <p>No Image</p>
                </div>
            )}
            <CardHeader>
                <CardTitle>{creation.recommendation.outfitName}</CardTitle>
                <CardDescription>
                    Prompt: "{creation.originalPrompt.occasion}" with a "{creation.originalPrompt.stylePreferences}" style.
                </CardDescription>
            </CardHeader>
            <CardContent className="flex-grow">
                <p className="text-sm text-muted-foreground">{creation.recommendation.description}</p>
                <div className="flex flex-wrap gap-2 mt-4">
                    {creation.recommendation.collectionTags.map((tag, i) => (
                        <Badge key={i} variant="secondary">{tag}</Badge>
                    ))}
                </div>
            </CardContent>
            <CardFooter className="gap-2">
                <Button asChild variant="outline">
                    <Link href={editUrl}>
                        <Edit className="mr-2 h-4 w-4" /> Edit & Regenerate
                    </Link>
                </Button>
                <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button variant="destructive" disabled={isDeleting}>
                            {isDeleting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Trash2 className="mr-2 h-4 w-4" />}
                            Delete
                        </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete your saved creation.
                        </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDelete}>Continue</AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </CardFooter>
        </Card>
    )
}
