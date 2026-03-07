
'use client';

import { Check, Sparkles, Star, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useUser, useFirestore, useCollection, useMemoFirebase, useCurrency } from '@/firebase';
import { useSubscription } from '@/hooks/use-subscription';
import { type Plan } from '@/lib/types';
import { collection } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import { startTrial } from '@/app/actions/subscribe';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';

function PlanSkeleton() {
    return (
        <Card className="flex flex-col h-full">
            <CardHeader className="text-center">
                <Skeleton className="h-7 w-24 mx-auto" />
                <div className="flex items-baseline justify-center gap-1 mt-2">
                    <Skeleton className="h-9 w-32 mx-auto" />
                </div>
                <Skeleton className="h-4 w-48 mx-auto mt-1" />
            </CardHeader>
            <CardContent className="flex-grow space-y-4">
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-5 w-5/6" />
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-5 w-4/6" />
            </CardContent>
            <CardFooter>
                <Skeleton className="h-11 w-full" />
            </CardFooter>
        </Card>
    )
}

function PricingCard({ plan, isCurrent, onStartTrial, isProcessing }: { plan: Plan, isCurrent: boolean, onStartTrial: (planId: string) => void, isProcessing: boolean }) {
    const { formatCurrency } = useCurrency();
    const { user } = useUser();
    
    const isFreePlan = plan.price === 0;

    let ctaText = 'Get Started';
    if (isCurrent) ctaText = 'Current Plan';
    else if (!isFreePlan) ctaText = 'Start 14-Day Free Trial';

    return (
         <Card key={plan.id} className={cn('flex flex-col h-full', plan.isPopular && 'border-primary shadow-2xl relative')}>
            {plan.isPopular && (
              <div className="absolute -top-4 right-4 bg-primary text-primary-foreground text-xs font-bold py-1 px-3 rounded-full flex items-center gap-1">
                <Star className="w-3 h-3"/>
                POPULAR
              </div>
            )}
            <CardHeader className="text-center">
              <CardTitle className="text-2xl">{plan.name}</CardTitle>
              <div className="flex items-baseline justify-center gap-1">
                <span className="text-4xl font-bold">{plan.price > 0 ? formatCurrency(plan.price) : 'Free'}</span>
                {plan.price > 0 && <span className="text-muted-foreground">/ month</span>}
              </div>
              <CardDescription>{plan.description}</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow">
              <ul className="space-y-4">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-start">
                    <Check className="w-5 h-5 text-green-500 mr-2 flex-shrink-0 mt-1" />
                    <span className="text-muted-foreground">{feature}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
            <CardFooter>
                {user ? (
                     <Button 
                        onClick={() => !isFreePlan && onStartTrial(plan.id)} 
                        className="w-full" 
                        size="lg" 
                        variant={plan.isPopular ? 'default' : 'secondary'} 
                        disabled={isCurrent || isFreePlan || isProcessing}
                    >
                        {isProcessing && !isCurrent ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                        {ctaText}
                    </Button>
                ) : (
                    <Button asChild className="w-full" size="lg" variant={plan.isPopular ? 'default' : 'secondary'} disabled={isFreePlan}>
                        <Link href="/login">Sign in to subscribe</Link>
                    </Button>
                )}
            </CardFooter>
          </Card>
    );
}

export default function PricingPage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState<string | null>(null);

  const plansQuery = useMemoFirebase(() => collection(firestore, 'plans'), [firestore]);
  const { data: plans, isLoading: isLoadingPlans } = useCollection<Plan>(plansQuery);
  const { subscription, isLoading: isLoadingSubscription } = useSubscription();

  const handleStartTrial = async (planId: string) => {
    if (!user) return;
    setIsProcessing(planId);
    const result = await startTrial(planId, user.uid);
    if (result.success) {
      toast({
        title: 'Trial Started!',
        description: 'You now have full access to Pro features for 14 days.',
      });
    } else {
      toast({
        title: 'Error',
        description: result.message,
        variant: 'destructive',
      });
    }
    setIsProcessing(null);
  }

  const isLoading = isLoadingPlans || isLoadingSubscription;

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <Sparkles className="mx-auto h-12 w-12 text-secondary mb-4" />
        <h1 className="text-4xl md:text-5xl font-bold mb-4">Find Your Perfect Plan</h1>
        <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
          Unlock unlimited creativity with our Pro plan. Start with a 2-week free trial on us.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch max-w-5xl mx-auto">
        {isLoading ? (
            <>
              <PlanSkeleton />
              <PlanSkeleton />
              <PlanSkeleton />
            </>
        ) : plans && plans.length > 0 ? (
            plans?.sort((a,b) => a.price - b.price).map((plan) => {
                const isCurrentPlan = plan.price === 0 
                    ? !subscription 
                    : subscription?.tier === plan.id.toLowerCase();
                return (
                     <PricingCard 
                        key={plan.id}
                        plan={plan}
                        isCurrent={isCurrentPlan}
                        onStartTrial={handleStartTrial}
                        isProcessing={isProcessing === plan.id}
                    />
                )
            })
        ) : (
             <div className="lg:col-span-3 text-center py-16 border-2 border-dashed rounded-lg">
                <h2 className="text-2xl font-semibold mb-2">Plans Coming Soon</h2>
                <p className="text-muted-foreground">Subscription plans are being configured by the administrator.</p>
            </div>
        )}
      </div>
    </div>
  );
}
