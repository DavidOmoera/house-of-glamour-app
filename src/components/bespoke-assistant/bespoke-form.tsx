
"use client";

import React, { useActionState, useEffect, useRef, useState, useMemo } from "react";
import { useFormStatus } from "react-dom";
import Image from "next/image";
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowRight, Bot, Loader, Sparkles, Wand2, Upload, X, Zap } from "lucide-react";
import { getBespokeSuggestions, BespokeFormState } from "@/app/actions/bespoke";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "../ui/badge";
import { useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc, updateDoc, increment } from 'firebase/firestore';
import { type UserProfile } from '@/lib/types';
import { Alert, AlertDescription, AlertTitle } from "../ui/alert";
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
          Thinking...
        </>
      ) : (
        <>
          Get AI Suggestions <Wand2 className="ml-2 h-4 w-4" />
        </>
      )}
    </Button>
  );
}

const resizeImage = (file: File, maxWidth: number, maxHeight: number, quality: number): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            if (!e.target?.result) {
                return reject(new Error("FileReader did not return a result."));
            }
            const img = new window.Image();
            img.onload = () => {
                let width = img.width;
                let height = img.height;

                if (width > height) {
                    if (width > maxWidth) {
                        height *= maxWidth / width;
                        width = maxWidth;
                    }
                } else {
                    if (height > maxHeight) {
                        width *= maxHeight / height;
                        height = maxHeight;
                    }
                }

                const canvas = document.createElement('canvas');
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                if (!ctx) {
                    return reject(new Error('Could not get canvas context'));
                }
                ctx.drawImage(img, 0, 0, width, height);

                resolve(canvas.toDataURL('image/jpeg', quality));
            };
            img.onerror = reject;
            img.src = e.target.result as string;
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
};


function BespokeAssistantFormInner() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { subscription, status: subscriptionStatus, isLoading: isSubscriptionLoading } = useSubscription();
  const { isAdmin, isLoading: isAdminLoading } = useAdmin();

  const userProfileRef = useMemoFirebase(() => user ? doc(firestore, 'users', user.uid) : null, [user, firestore]);
  const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(userProfileRef);

  const searchParams = useSearchParams();
  const userDescriptionFromUrl = searchParams.get('userDescription') || '';
  const preferredStyleFromUrl = searchParams.get('preferredStyle') || '';
  const occasionFromUrl = searchParams.get('occasion') || '';

  const initialState: BespokeFormState = { message: "" };
  const [state, formAction] = useActionState(getBespokeSuggestions, initialState);
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoDataUri, setPhotoDataUri] = useState<string | null>(null);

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

  useEffect(() => {
    if (state.message === "success" && user && !hasActiveSubscription && !isAdmin) {
      const userRef = doc(firestore, 'users', user.uid);
      updateDoc(userRef, {
        aiGenerationsUsed: increment(1)
      }).catch(err => {
        console.warn("Client-side increment failed.", err);
      });
    } else if (state.message && state.message !== "success" && !state.issues) {
      toast({
        title: "Error",
        description: state.message,
        variant: "destructive",
      });
    }
  }, [state, toast, user, firestore, hasActiveSubscription, isAdmin]);

  const handlePhotoChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 25 * 1024 * 1024) { // 25MB limit
          toast({
              title: "Image too large",
              description: "Please upload an image smaller than 25MB.",
              variant: "destructive",
          });
          return;
      }
      try {
        setPhotoPreview(URL.createObjectURL(file)); // Show original image preview immediately
        const resizedDataUri = await resizeImage(file, 1024, 1024, 0.8);
        setPhotoDataUri(resizedDataUri);
      } catch (error) {
        console.error("Image resizing failed:", error);
        toast({
            title: "Error processing image",
            description: "Could not process the selected image. Please try another one.",
            variant: "destructive",
        });
        clearPhoto();
      }
    }
  };
  
  const clearPhoto = () => {
    if (photoPreview) {
      URL.revokeObjectURL(photoPreview);
    }
    setPhotoPreview(null);
    setPhotoDataUri(null);
    if(fileInputRef.current) {
        fileInputRef.current.value = "";
    }
  };

  const isLoading = isProfileLoading || isSubscriptionLoading || isAdminLoading;

  return (
    <div>
      <Card className="mb-12">
        <CardHeader>
            <CardTitle>Your Vision</CardTitle>
            <CardDescription>Tell us about the custom piece you're dreaming of.</CardDescription>
        </CardHeader>
        <CardContent>
          <form ref={formRef} action={formAction} className="space-y-6">
            <input type="hidden" name="userId" value={user?.uid || ""} />
            <input type="hidden" name="photoDataUri" value={photoDataUri || ''} />

            <div className="space-y-2">
                <Label htmlFor="userDescription" className="text-base">Describe Your Garment*</Label>
                <Textarea
                  id="userDescription"
                  name="userDescription"
                  placeholder="e.g., A flowing, ethereal gown for a beach wedding, inspired by seafoam and sunsets..."
                  defaultValue={state.fields?.userDescription ?? userDescriptionFromUrl}
                  required
                  rows={4}
                />
            </div>
            
            <div className="space-y-4">
                <Label className="text-base">Inspiration Image (Optional)</Label>
                {photoPreview ? (
                    <div className="relative w-full max-w-sm">
                        <Image src={photoPreview} alt="Inspiration preview" width={300} height={400} className="rounded-lg object-cover aspect-[3/4]" />
                        <Button variant="destructive" size="icon" className="absolute top-2 right-2 h-8 w-8" onClick={clearPhoto}>
                            <X className="h-4 w-4" />
                            <span className="sr-only">Remove image</span>
                        </Button>
                    </div>
                ) : (
                    <div className="relative block w-full rounded-lg border-2 border-dashed border-border p-8 text-center hover:border-primary">
                        <Upload className="mx-auto h-12 w-12 text-muted-foreground" />
                        <span className="mt-2 block text-sm font-semibold text-foreground">
                            Upload an image
                        </span>
                        <Input 
                            ref={fileInputRef}
                            id="photo" 
                            name="photo" 
                            type="file" 
                            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                            accept="image/png, image/jpeg, image/webp" 
                            onChange={handlePhotoChange}
                        />
                    </div>
                )}
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="occasion" className="text-base">Occasion*</Label>
                <Input
                  id="occasion"
                  name="occasion"
                  placeholder="e.g., Red carpet event, formal wedding"
                  defaultValue={state.fields?.occasion ?? occasionFromUrl}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="preferredStyle" className="text-base">Preferred Style*</Label>
                <Input
                  id="preferredStyle"
                  name="preferredStyle"
                  placeholder="e.g., Minimalist, glamorous, avant-garde"
                  defaultValue={state.fields?.preferredStyle ?? preferredStyleFromUrl}
                  required
                />
              </div>
            </div>

            <Card>
                <CardHeader className="p-4">
                    <CardTitle className="text-lg">Additional Details (Optional)</CardTitle>
                    <CardDescription className="text-sm">Providing these details helps our AI provide more tailored suggestions.</CardDescription>
                </CardHeader>
                <CardContent className="p-4 pt-0 space-y-6">
                     <div className="grid md:grid-cols-3 gap-6">
                        <div className="space-y-2">
                            <Label htmlFor="bust">Bust</Label>
                            <Input id="bust" name="bust" placeholder="e.g., 36in or 91cm" defaultValue={state.fields?.bust}/>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="waist">Waist</Label>
                            <Input id="waist" name="waist" placeholder="e.g., 28in or 71cm" defaultValue={state.fields?.waist}/>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="hips">Hips</Label>
                            <Input id="hips" name="hips" placeholder="e.g., 40in or 102cm" defaultValue={state.fields?.hips}/>
                        </div>
                    </div>
                     <div className="grid md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <Label htmlFor="colorPreferences">Color Preferences</Label>
                            <Input
                            id="colorPreferences"
                            name="colorPreferences"
                            placeholder="e.g., Jewel tones, pastels, avoid yellow"
                            defaultValue={state.fields?.colorPreferences}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="fabricPreferences">Fabric Preferences</Label>
                            <Input
                            id="fabricPreferences"
                            name="fabricPreferences"
                            placeholder="e.g., Silk, lace, natural fibers only"
                            defaultValue={state.fields?.fabricPreferences}
                            />
                        </div>
                    </div>
                </CardContent>
            </Card>
            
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
                          You've used all your free credits. Continue bringing your vision to life by upgrading your plan for unlimited AI suggestions.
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
            
            {state.issues && state.issues.length > 0 && (
              <div className="pt-4 text-center">
                <Card className="inline-block border-destructive bg-destructive/10">
                  <CardHeader className="p-4">
                    <CardTitle className="text-destructive text-base">Please correct the following:</CardTitle>
                  </CardHeader>
                  <CardContent className="p-4 pt-0 text-left text-sm text-destructive">
                    <ul className="list-disc list-inside">
                      {state.issues.map((issue, i) => <li key={i}>{issue}</li>)}
                    </ul>
                  </CardContent>
                </Card>
              </div>
            )}
          </form>
        </CardContent>
      </Card>

      {state.suggestions && (
        <div className="space-y-8">
            <div className="text-center">
                <h2 className="text-3xl font-bold">AI Design Concepts</h2>
                <p className="text-muted-foreground">Here are some initial ideas to inspire your bespoke piece.</p>
            </div>
          
            <Card>
                <CardHeader>
                    <CardTitle>Fabric Suggestions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    {state.suggestions.fabricSuggestions.map((s, i) => (
                        <div key={i}>
                            <h4 className="font-semibold">{s.name}</h4>
                            <p className="text-muted-foreground text-sm">{s.reason}</p>
                        </div>
                    ))}
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Design Element Suggestions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    {state.suggestions.designElementSuggestions.map((s, i) => (
                        <div key={i}>
                            <h4 className="font-semibold">{s.element}</h4>
                            <p className="text-muted-foreground text-sm">{s.suggestion}</p>
                        </div>
                    ))}
                </CardContent>
            </Card>

             <Card className="bg-primary/5 border-primary/20">
                <CardHeader>
                    <CardTitle>Style & Mood</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                     <div>
                        <h4 className="font-semibold">Overall Considerations</h4>
                        <p className="text-muted-foreground text-sm">{state.suggestions.styleConsiderations}</p>
                    </div>
                     <div>
                        <h4 className="font-semibold">Mood Board Keywords</h4>
                        <div className="flex flex-wrap gap-2 mt-2">
                            {state.suggestions.moodBoardKeywords.map((tag, i) => (
                                <Badge key={i} variant="secondary">{tag}</Badge>
                            ))}
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
      )}
    </div>
  );
}

export default function BespokeAssistantForm() {
  return (
    <React.Suspense fallback={<div>Loading form...</div>}>
      <BespokeAssistantFormInner />
    </React.Suspense>
  )
}

    