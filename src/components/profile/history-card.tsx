'use client';

import { useState, useMemo, KeyboardEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useUser } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { updateHistoryItem, deleteHistoryItem } from '@/app/actions/creations';
import { AiHistory } from '@/lib/types';
import { PersonalizedOutfitRecommendationsInput, PersonalizedOutfitRecommendationsOutput } from '@/ai/flows/personalized-outfit-recommendations-flow';
import { BespokeDesignAssistantInput, BespokeDesignAssistantOutput } from '@/ai/flows/bespoke-design-assistant';

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { ImageIcon, Trash2, Edit, Loader2, Pin, PinOff, Check, Pencil } from 'lucide-react';

interface HistoryCardProps {
    historyItem: AiHistory;
}

export default function HistoryCard({ historyItem }: HistoryCardProps) {
    const { user } = useUser();
    const { toast } = useToast();
    const [isDeleting, setIsDeleting] = useState(false);
    const [isUpdating, setIsUpdating] = useState(false);
    const [isEditingTitle, setIsEditingTitle] = useState(false);
    const [newTitle, setNewTitle] = useState(historyItem.title);

    const { images, promptText, regenerateUrl, assistantTypeLabel } = useMemo(() => {
        let images: string[] = [];
        let promptText = '';
        let regenerateUrl = '/style-assistant';
        let assistantTypeLabel = 'Doam AI';

        if (historyItem.assistant === 'doam' && historyItem.output) {
            const output = historyItem.output as PersonalizedOutfitRecommendationsOutput;
            images = output.recommendations.flatMap(r => r.images || []);
            const prompt = historyItem.prompt as PersonalizedOutfitRecommendationsInput;
            promptText = `"${prompt.occasion}" with a "${prompt.stylePreferences}" style.`;
            regenerateUrl = `/style-assistant?occasion=${encodeURIComponent(prompt.occasion)}&stylePreferences=${encodeURIComponent(prompt.stylePreferences)}`;
        } else if (historyItem.assistant === 'bespoke' && historyItem.output) {
            assistantTypeLabel = 'Bespoke AI';
            const prompt = historyItem.prompt as BespokeDesignAssistantInput;
            promptText = `Bespoke vision for: "${prompt.occasion}"`;
            regenerateUrl = `/bespoke-assistant?userDescription=${encodeURIComponent(prompt.userDescription)}&preferredStyle=${encodeURIComponent(prompt.preferredStyle)}&occasion=${encodeURIComponent(prompt.occasion)}`;
        }
        return { images, promptText, regenerateUrl, assistantTypeLabel };
    }, [historyItem]);

    const handleUpdate = async (updateData: { title?: string; isPinned?: boolean }) => {
        if (!user) return;
        setIsUpdating(true);
        const result = await updateHistoryItem({
            userId: user.uid,
            historyId: historyItem.id,
            ...updateData
        });
        if (result.success) {
            toast({ title: 'History item updated.' });
        } else {
            toast({ title: 'Error', description: result.message, variant: 'destructive' });
        }
        setIsUpdating(false);
    };

    const handleTitleSave = () => {
        if (newTitle !== historyItem.title) {
            handleUpdate({ title: newTitle });
        }
        setIsEditingTitle(false);
    };
    
    const handleTitleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            handleTitleSave();
        }
        if (e.key === 'Escape') {
            setNewTitle(historyItem.title);
            setIsEditingTitle(false);
        }
    };

    const handleDelete = async () => {
        if (!user) return;
        setIsDeleting(true);
        const result = await deleteHistoryItem(user.uid, historyItem.id);
        if (result.success) {
            toast({ title: 'History item deleted' });
        } else {
            toast({ title: 'Error', description: result.message, variant: 'destructive' });
        }
        setIsDeleting(false);
    };

    return (
        <Card className="flex flex-col">
            {images.length > 0 ? (
                <Carousel className="w-full relative">
                    <CarouselContent>
                        {images.map((imgSrc, i) => (
                            <CarouselItem key={i}>
                                <div className="aspect-square relative overflow-hidden rounded-t-lg">
                                    <Image
                                        src={imgSrc}
                                        alt={`Generated image ${i + 1}`}
                                        fill
                                        className="object-cover"
                                        sizes="(max-width: 768px) 100vw, 50vw"
                                    />
                                </div>
                            </CarouselItem>
                        ))}
                    </CarouselContent>
                    {images.length > 1 && <>
                        <CarouselPrevious className="absolute left-4" />
                        <CarouselNext className="absolute right-4" />
                    </>}
                </Carousel>
            ) : (
                <div className="aspect-video bg-muted flex items-center justify-center flex-col gap-2 text-muted-foreground rounded-t-lg">
                    <ImageIcon className="w-12 h-12" />
                    <p>No Image Generated</p>
                </div>
            )}
            <CardHeader>
                {isEditingTitle ? (
                    <div className="flex items-center gap-2">
                        <Input
                            value={newTitle}
                            onChange={(e) => setNewTitle(e.target.value)}
                            onKeyDown={handleTitleKeyDown}
                            onBlur={handleTitleSave}
                            autoFocus
                            className="h-9"
                        />
                        <Button size="icon" className="h-9 w-9" onClick={handleTitleSave} disabled={isUpdating}>
                            {isUpdating ? <Loader2 className="h-4 w-4 animate-spin"/> : <Check className="h-4 w-4" />}
                        </Button>
                    </div>
                ) : (
                    <CardTitle className="flex items-center gap-2">
                        <span>{historyItem.title}</span>
                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setIsEditingTitle(true)}>
                            <Pencil className="h-4 w-4 text-muted-foreground" />
                        </Button>
                    </CardTitle>
                )}
                <CardDescription>
                    <span className="font-semibold">{assistantTypeLabel}:</span> {promptText}
                </CardDescription>
            </CardHeader>
            <CardContent className="flex-grow">
                 <div className="flex flex-wrap gap-2 mt-2">
                    <Badge variant="secondary">{historyItem.createdAt.toDate().toLocaleDateString('en-us', { month: 'short', day: 'numeric', year: 'numeric' })}</Badge>
                </div>
            </CardContent>
            <CardFooter className="gap-2 flex-wrap">
                <Button variant="outline" size="sm" onClick={() => handleUpdate({ isPinned: !historyItem.isPinned })} disabled={isUpdating}>
                    {isUpdating && historyItem.isPinned ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : (historyItem.isPinned ? <PinOff className="mr-2 h-4 w-4"/> : <Pin className="mr-2 h-4 w-4" />)}
                    {historyItem.isPinned ? 'Unpin' : 'Pin'}
                </Button>
                <Button asChild variant="outline" size="sm">
                    <Link href={regenerateUrl}>
                        <Edit className="mr-2 h-4 w-4" /> Edit & Regenerate
                    </Link>
                </Button>
                <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button variant="destructive" size="sm" disabled={isDeleting}>
                            {isDeleting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Trash2 className="mr-2 h-4 w-4" />}
                            Delete
                        </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete this history item.
                        </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">Continue</AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </CardFooter>
        </Card>
    )
}
