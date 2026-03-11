'use client';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, orderBy, query } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Sparkles, History } from 'lucide-react';
import { type AiHistory } from '@/lib/types';
import HistoryCard from '@/components/profile/history-card';
import { Skeleton } from '@/components/ui/skeleton';

function HistorySkeleton() {
    return (
        <div className="grid md:grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-4 rounded-lg border p-4">
                <Skeleton className="aspect-square w-full" />
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                 <div className="flex gap-2">
                    <Skeleton className="h-10 w-24" />
                    <Skeleton className="h-10 w-24" />
                </div>
            </div>
            <div className="space-y-4 rounded-lg border p-4">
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

export default function HistoryList() {
  const { user } = useUser();
  const firestore = useFirestore();

  const historyQuery = useMemoFirebase(
    () => user ? query(collection(firestore, 'users', user.uid, 'aiHistory'), orderBy('isPinned', 'desc'), orderBy('createdAt', 'desc')) : null,
    [user, firestore]
  );
  const { data: historyItems, isLoading } = useCollection<AiHistory>(historyQuery);

  return (
    <div>
        <div className="text-center mb-8">
            <History className="mx-auto h-10 w-10 text-secondary mb-3" />
            <h2 className="text-3xl font-bold">My AI History</h2>
            <p className="text-muted-foreground">Your past conversations with the Doam and Bespoke assistants.</p>
        </div>
        {isLoading && <HistorySkeleton />}
        {!isLoading && historyItems && historyItems.length > 0 ? (
            <div className="grid md:grid-cols-1 lg:grid-cols-2 gap-8">
                {historyItems.map(item => (
                    <HistoryCard key={item.id} historyItem={item} />
                ))}
            </div>
        ) : !isLoading && (
             <div className="text-center py-16 border-2 border-dashed rounded-lg">
                <Sparkles className="mx-auto h-16 w-16 text-muted-foreground/50 mb-4" />
                <h2 className="text-2xl font-semibold mb-2">No History Found</h2>
                <p className="text-muted-foreground mb-6">Your generated content will appear here automatically.</p>
                <Button asChild variant="secondary">
                    <Link href="/style-assistant">Try the Style Assistant</Link>
                </Button>
            </div>
        )}
    </div>
  )
}
