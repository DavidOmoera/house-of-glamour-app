
'use client';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { type Subscription } from '@/lib/types';
import { collection, query, where, limit } from 'firebase/firestore';
import { useMemo } from 'react';

export type SubscriptionStatus = 'active' | 'trialing' | 'past_due' | 'canceled' | 'none';

export function useSubscription() {
  const { user } = useUser();
  const firestore = useFirestore();

  const subscriptionsQuery = useMemoFirebase(
    () => user ? query(
      collection(firestore, 'users', user.uid, 'subscriptions'),
      where('status', 'in', ['active', 'trialing', 'past_due']),
      limit(1)
    ) : null,
    [user, firestore]
  );
  
  const { data: subscriptions, isLoading } = useCollection<Subscription>(subscriptionsQuery);

  const activeSubscription = useMemo(() => {
    if (!subscriptions || subscriptions.length === 0) {
      return null;
    }
    return subscriptions[0];
  }, [subscriptions]);
  
  const status: SubscriptionStatus = useMemo(() => {
    if (!activeSubscription) return 'none';
    if (activeSubscription.status === 'trialing') {
      if (activeSubscription.trialEndsAt && activeSubscription.trialEndsAt.toDate() < new Date()) {
        return 'none'; // Trial expired
      }
      return 'trialing';
    }
    if (activeSubscription.status === 'active' || activeSubscription.status === 'past_due') {
       return 'active'; // treat past_due as active for grace period
    }
    return 'none';
  }, [activeSubscription]);


  return {
    subscription: activeSubscription,
    status,
    isLoading,
  };
}

  