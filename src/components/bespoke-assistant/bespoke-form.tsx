
"use client";

import { useFormStatus } from "react-dom";
import React, { useActionState, useEffect, useRef } from "react";
import { ArrowRight, Bot, Loader, Sparkles, Wand2 } from "lucide-react";
import { getBespokeSuggestions, BespokeFormState } from "@/app/actions/bespoke";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "../ui/badge";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} size="lg">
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

export default function BespokeAssistantForm() {
  const initialState: BespokeFormState = { message: "" };
  const [state, formAction] = useActionState(getBespokeSuggestions, initialState);
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.message && state.message !== "success" && !state.issues) {
      toast({
        title: "Error",
        description: state.message,
        variant: "destructive",
      });
    }
  }, [state, toast]);

  return (
    <div>
      <Card className="mb-12">
        <CardHeader>
            <CardTitle>Your Vision</CardTitle>
            <CardDescription>Tell us about the custom piece you're dreaming of.</CardDescription>
        </CardHeader>
        <CardContent>
          <form ref={formRef} action={formAction} className="space-y-6">
            
            <div className="space-y-2">
                <Label htmlFor="userDescription" className="text-base">Describe Your Garment</Label>
                <Textarea
                  id="userDescription"
                  name="userDescription"
                  placeholder="e.g., A flowing, ethereal gown for a beach wedding, inspired by seafoam and sunsets..."
                  defaultValue={state.fields?.userDescription}
                  required
                  rows={4}
                />
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="occasion" className="text-base">Occasion</Label>
                <Input
                  id="occasion"
                  name="occasion"
                  placeholder="e.g., Red carpet event, formal wedding"
                  defaultValue={state.fields?.occasion}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="preferredStyle" className="text-base">Preferred Style</Label>
                <Input
                  id="preferredStyle"
                  name="preferredStyle"
                  placeholder="e.g., Minimalist, glamorous, avant-garde"
                  defaultValue={state.fields?.preferredStyle}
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
            
            <div className="text-center pt-4">
              <SubmitButton />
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
