
"use client";

import { useFormStatus } from "react-dom";
import React, { useActionState, useEffect, useState, useMemo } from "react";
import { useSearchParams } from 'next/navigation';
import Image from 'next/image';
import Link from "next/link";
import { ArrowRight, Bot, Loader, Clock, ImageIcon, Save, Zap } from "lucide-react";
import { getAIRecommendations, FormState, Recommendation } from "@/app/actions/ai";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { Skeleton } from "../ui/skeleton";
import { useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc, updateDoc, increment } from 'firebase/firestore';
import { type UserProfile } from '@/lib/types';
import { saveCreation } from "@/app/actions/creations";
import { PersonalizedOutfitRecommendationsInput } from "@/ai/flows/personalized-outfit-recommendations-flow";
import { useSubscription } from "@/hooks/use-subscription";
import { useAdmin } from "@/hooks/use-admin";

const FREE_GENERATION_LIMIT = 10;

function SubmitButton({ disabled }: { disabled: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending || disabled} size="lg">
      {pending ? (
        <>
          <Loader className="mr-2 h-4 w-4 animate-spin" />
          Generating...
        </>
      ) : (
        <>
          Get Recommendations <ArrowRight className="ml-2 h-4 w-4" />
        </>
      )}
    </Button>
  );
}

function RecommendationSkeleton() {
  return (
    <Card className="overflow-hidden">
      <Skeleton className="aspect-[3/4] w-full" />
      <CardHeader>
        <Skeleton className="h-6 w-1/2" />
      </CardHeader>
      <CardContent className="space-y-4">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <div className="space-y-2">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-4 w-1/2" />
        </div>
        <div className="flex gap-2">
            <Skeleton className="h-6 w-20 rounded-full" />
            <Skeleton className="h-6 w-24 rounded-full" />
        </div>
      </CardContent>
    </Card>
  );
}

function SaveButton({ originalInput, recommendation }: { originalInput: PersonalizedOutfitRecommendationsInput, recommendation: Recommendation }) {
  const { user } = useUser();
  const { toast } = useToast();
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    if (!user) {
      toast({ title: 'Please sign in to save creations.', variant: 'destructive' });
      return;
    }
    setIsSaving(true);
    const result = await saveCreation({
      userId: user.uid,
      originalPrompt: originalInput,
      recommendation,
    });

    if (result.success) {
      toast({ title: result.message });
    } else {
      toast({ title: 'Error', description: result.message, variant: 'destructive' });
    }
    setIsSaving(false);
  };

  return (
    <Button variant="outline" size="sm" onClick={handleSave} disabled={isSaving}>
       {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
      Save
    </Button>
  );
}

function ResultsDisplay({ state }: { state: FormState }) {
  const { pending } = useFormStatus();

  if (pending) {
    return (
      <div className="space-y-8 mt-12">
          <div className="text-center">
              <h2 className="text-3xl font-bold">Curating Your Looks...</h2>
              <p className="text-muted-foreground">Our AI stylist is generating outfits and visualizing them for you. This may take a moment.</p>
          </div>
          <div className="grid md:grid-cols-1 lg:grid-cols-2 gap-8">
            <RecommendationSkeleton />
            <RecommendationSkeleton />
          </div>
      </div>
    );
  }

  if (state.recommendations) {
     return (
        <div className="space-y-8 mt-12">
          <div className="text-center">
            <h2 className="text-3xl font-bold">Your Personalised Recommendations</h2>
            <p className="text-muted-foreground">Here are a few looks our AI stylist has curated for you.</p>
          </div>
          <div className="grid md:grid-cols-1 lg:grid-cols-2 gap-8">
            {state.recommendations.map((rec, index) => {
              const isBespoke = rec.collectionTags.includes('Bespoke');
              const bespokeJourneyUrl = `/bespoke-assistant?userDescription=${encodeURIComponent(rec.description)}&preferredStyle=${encodeURIComponent(state.originalInput?.stylePreferences || '')}&occasion=${encodeURIComponent(state.originalInput?.occasion || '')}`;

              return (
              <Card key={index} className="overflow-hidden flex flex-col">
                {rec.images && rec.images.length > 0 ? (
                   <Carousel className="w-full relative">
                    <CarouselContent>
                      {rec.images.map((imgSrc, i) => (
                        <CarouselItem key={i}>
                            <CardContent className="flex aspect-[3/4] items-center justify-center p-0 relative overflow-hidden rounded-t-lg">
                              <Image
                                  src={imgSrc}
                                  alt={`${rec.outfitName} image ${i + 1}`}
                                  fill
                                  className="object-cover"
                                  sizes="(max-width: 1024px) 100vw, 50vw"
                              />
                            </CardContent>
                        </CarouselItem>
                      ))}
                    </CarouselContent>
                    <CarouselPrevious className="absolute left-4" />
                    <CarouselNext className="absolute right-4" />
                  </Carousel>
                ) : (
                  <div className="aspect-[3/4] bg-muted flex items-center justify-center flex-col gap-2 text-muted-foreground">
                    <ImageIcon className="w-12 h-12" />
                    <p>Image generation failed</p>
                  </div>
                )}
                <div className="flex flex-col flex-grow p-6 space-y-4">
                  <CardHeader className="p-0 flex-row justify-between items-start">
                    <CardTitle className="flex items-center gap-2">
                      <Bot className="w-6 h-6 text-secondary" />
                      <span>{rec.outfitName}</span>
                    </CardTitle>
                    {state.originalInput && <SaveButton originalInput={state.originalInput} recommendation={rec} />}
                  </CardHeader>
                  <div className="space-y-4 flex-grow">
                    <p className="text-muted-foreground">{rec.description}</p>
                    <div>
                      <h4 className="font-semibold mb-2">Suggested Items:</h4>
                      <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                        {rec.suggestedItems.map((item, i) => (
                          <li key={i}>{item}</li>
                        ))}
                      </ul>
                    </div>
                    {isBespoke && (
                      <Alert>
                        <Clock className="h-4 w-4" />
                        <AlertTitle>Bespoke Item Note</AlertTitle>
                        <AlertDescription>
                          Bespoke items are crafted specifically for you. Please allow up to 3 weeks for preparation before delivery.
                        </AlertDescription>
                      </Alert>
                    )}
                  </div>
                  <div className="mt-auto pt-4 flex justify-between items-center">
                    <div className="flex flex-wrap gap-2">
                      {rec.collectionTags.map((tag, i) => (
                        <Badge key={i} variant="secondary">{tag}</Badge>
                      ))}
                    </div>
                     {isBespoke && (
                        <Button asChild size="sm">
                            <Link href={bespokeJourneyUrl}>
                                Start Bespoke Journey <ArrowRight className="ml-2" />
                            </Link>
                        </Button>
                    )}
                  </div>
                </div>
              </Card>
            )})}
          </div>
        </div>
      );
  }

  return null;
}

function AssistantFormInner() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { subscription, status: subscriptionStatus, isLoading: isSubscriptionLoading } = useSubscription();
  const { isAdmin, isLoading: isAdminLoading } = useAdmin();

  const userProfileRef = useMemoFirebase(() => user ? doc(firestore, 'users', user.uid) : null, [user, firestore]);
  const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(userProfileRef);

  const searchParams = useSearchParams();
  const occasion = searchParams.get('occasion') || '';
  const stylePreferences = searchParams.get('stylePreferences') || '';
  
  const hasActiveSubscription = subscriptionStatus === 'active' || subscriptionStatus === 'trialing';

  const isOverLimit = useMemo(() => {
      if (!user || !userProfile || hasActiveSubscription || isAdmin) return false;
      const generationsUsed = typeof userProfile.aiGenerationsUsed === 'number' ? userProfile.aiGenerationsUsed : 0;
      return generationsUsed >= FREE_GENERATION_LIMIT;
  }, [user, userProfile, hasActiveSubscription, isAdmin]);

  const generationsLeft = useMemo(() => {
    if (!user || !userProfile || hasActiveSubscription || isAdmin) return null;
    const generationsUsed = typeof userProfile.aiGenerationsUsed === 'number' ? userProfile.aiGenerationsUsed : 0;
    return Math.max(0, FREE_GENERATION_LIMIT - generationsUsed);
  }, [user, userProfile, hasActiveSubscription, isAdmin]);

  const initialState: FormState = { 
    message: "",
    fields: {
      occasion: occasion,
      stylePreferences: stylePreferences,
    }
  };
  const [state, formAction] = useActionState(getAIRecommendations, initialState);
  const { toast } = useToast();

  useEffect(() => {
    if (state.message === "success" && user && !hasActiveSubscription && !isAdmin) {
        const userRef = doc(firestore, 'users', user.uid);
        updateDoc(userRef, {
            aiGenerationsUsed: increment(1)
        }).catch(err => {
            console.warn("Client-side increment failed.", err);
        });
    } else if (state.message && state.message !== "success") {
      toast({
        title: "Error",
        description: state.message,
        variant: "destructive",
      });
    }
  }, [state, user, firestore, toast, hasActiveSubscription, isAdmin]);

  const isLoading = isProfileLoading || isSubscriptionLoading || isAdminLoading;

  return (
    <>
      <form action={formAction}>
        <input type="hidden" name="userId" value={user?.uid || ""} />
        <Card className="mb-12">
          <CardContent className="p-6">
            <div className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="occasion" className="text-base">Occasion</Label>
                  <p className="text-sm text-muted-foreground">What event are you dressing for? (e.g., wedding, gala, brunch)</p>
                  <Input
                    id="occasion"
                    name="occasion"
                    placeholder="e.g., A summer rooftop wedding"
                    defaultValue={state.fields?.occasion}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="stylePreferences" className="text-base">Style Preferences</Label>
                  <p className="text-sm text-muted-foreground">Describe your personal style. (e.g., minimalist, bold, classic)</p>
                  <Input
                    id="stylePreferences"
                    name="stylePreferences"
                    placeholder="e.g., Elegant and classic with a modern twist"
                    defaultValue={state.fields?.stylePreferences}
                    required
                  />
                </div>
              </div>
              <div className="text-center pt-4 space-y-4">
                <SubmitButton disabled={isOverLimit || isLoading} />
                
                {user && !isAdmin && !hasActiveSubscription && !isOverLimit && (
                   <p className="text-sm text-muted-foreground">
                      You have {generationsLeft} free generation{generationsLeft !== 1 ? 's' : ''} remaining.
                  </p>
                )}

                {isOverLimit && !isAdmin && (
                    <Alert className="text-left border-secondary/50 max-w-lg mx-auto">
                        <Zap className="h-4 w-4" />
                        <AlertTitle>Upgrade to Pro for Unlimited Generations</AlertTitle>
                        <AlertDescription>
                            You've used all your free credits. Unlock unlimited creativity by upgrading your plan.
                             <Button asChild variant="secondary" className="mt-2 w-full sm:w-auto">
                                <Link href="/pricing">View Plans</Link>
                            </Button>
                        </AlertDescription>
                    </Alert>
                )}
                 {!hasActiveSubscription && !isAdmin && (
                    <div className="text-center pt-2">
                        <Button asChild variant="link" className="text-secondary">
                            <Link href="/pricing">Upgrade to Pro</Link>
                        </Button>
                    </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </form>
      
      <ResultsDisplay state={state} />
    </>
  );
}

export default function AssistantForm() {
  return (
    <React.Suspense fallback={<div>Loading...</div>}>
      <AssistantFormInner />
    </React.Suspense>
  )
}
