'use client';
import { useUser, useFirestore, useCollection, useMemoFirebase, type WithId } from '@/firebase';
import { collection, orderBy, query } from 'firebase/firestore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Ban, User as UserIcon, Loader2, Sparkles, PencilRuler } from 'lucide-react';
import ProfileForm from '@/components/profile/profile-form';
import { type SavedCreation } from '@/lib/types';
import SavedCreationCard from '@/components/profile/saved-creation-card';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';

function SavedCreationsSkeleton() {
    return (
        <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-4">
                <Skeleton className="aspect-square w-full" />
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                 <div className="flex gap-2">
                    <Skeleton className="h-10 w-24" />
                    <Skeleton className="h-10 w-24" />
                </div>
            </div>
            <div className="space-y-4">
                <Skeleton className="aspect-square w-full" />
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                 <div className="flex gap-2">
                    <Skeleton className="h-10 w-24" />
                    <Skeleton className="h-10 w-24" />
                </div>
            </div>
        </div>
    )
}

function SavedCreations() {
  const { user } = useUser();
  const firestore = useFirestore();

  const creationsQuery = useMemoFirebase(
    () => user ? query(collection(firestore, 'users', user.uid, 'savedCreations'), orderBy('createdAt', 'desc')) : null,
    [user, firestore]
  );
  const { data: creations, isLoading } = useCollection<SavedCreation>(creationsQuery);

  return (
    <div className="mt-12">
        <div className="text-center mb-8">
            <PencilRuler className="mx-auto h-10 w-10 text-secondary mb-3" />
            <h2 className="text-3xl font-bold">My Saved Creations</h2>
            <p className="text-muted-foreground">Your saved AI-generated outfit concepts.</p>
        </div>
        {isLoading && <SavedCreationsSkeleton />}
        {!isLoading && creations && creations.length > 0 && (
            <div className="grid md:grid-cols-2 gap-8">
                {creations.map(creation => (
                    <SavedCreationCard key={creation.id} creation={creation} />
                ))}
            </div>
        )}
        {!isLoading && (!creations || creations.length === 0) && (
             <div className="text-center py-16 border-2 border-dashed rounded-lg">
                <Sparkles className="mx-auto h-16 w-16 text-muted-foreground/50 mb-4" />
                <h2 className="text-2xl font-semibold mb-2">No Saved Creations</h2>
                <p className="text-muted-foreground mb-6">You haven't saved any AI recommendations yet.</p>
                <Button asChild variant="secondary">
                    <Link href="/style-assistant">Try the Style Assistant</Link>
                </Button>
            </div>
        )}
    </div>
  )

}


export default function ProfilePage() {
  const { user, isUserLoading } = useUser();

  if (isUserLoading) {
    return (
      <div className="container mx-auto px-4 py-12 flex justify-center">
        <Loader2 className="h-16 w-16 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-24 text-center">
        <Ban className="mx-auto h-16 w-16 text-destructive mb-4" />
        <h1 className="text-3xl font-bold">Access Denied</h1>
        <p className="text-muted-foreground mt-2 mb-6">
          You must be logged in to view your profile.
        </p>
        <Button asChild>
          <Link href="/login">Login</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-4xl px-4 py-12">
      <div className="text-center mb-12">
        <UserIcon className="mx-auto h-12 w-12 text-secondary mb-4" />
        <h1 className="text-4xl md:text-5xl font-bold mb-4">My Profile</h1>
        <p className="text-lg text-muted-foreground">
          View and manage your account details and saved creations.
        </p>
      </div>
      <Card>
        <CardHeader className="flex flex-row items-center gap-4">
          <Avatar className="h-16 w-16">
            <AvatarImage src={user.photoURL ?? undefined} />
            <AvatarFallback>{user.displayName?.[0] ?? user.email?.[0]}</AvatarFallback>
          </Avatar>
          <div>
            <CardTitle>{user.displayName}</CardTitle>
            <CardDescription>{user.email}</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <ProfileForm user={user} />
        </CardContent>
      </Card>
      
      <Separator className="my-12" />

      <SavedCreations />
    </div>
  );
}
