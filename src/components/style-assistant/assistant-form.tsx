"use client";

import { useFormStatus } from "react-dom";
import { useActionState, useEffect, useRef } from "react";
import { ArrowRight, Bot, Loader, User, Clock } from "lucide-react";
import { getAIRecommendations, FormState } from "@/app/actions/ai";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} size="lg">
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

export default function AssistantForm() {
  const initialState: FormState = { message: "" };
  const [state, formAction] = useActionState(getAIRecommendations, initialState);
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.message && state.message !== "success") {
      toast({
        title: "Error",
        description: state.message,
        variant: "destructive",
      });
    }
    if (state.message === "success") {
      formRef.current?.reset();
    }
  }, [state, toast]);

  return (
    <div>
      <Card className="mb-12">
        <CardContent className="p-6">
          <form ref={formRef} action={formAction} className="space-y-6">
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
            <div className="text-center">
              <SubmitButton />
            </div>
          </form>
        </CardContent>
      </Card>

      {state.recommendations && (
        <div className="space-y-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold">Your Personalised Recommendations</h2>
            <p className="text-muted-foreground">Here are a few looks our AI stylist has curated for you.</p>
          </div>
          {state.recommendations.map((rec, index) => {
            const isBespoke = rec.collectionTags.includes('Bespoke');
            return (
            <Card key={index} className="overflow-hidden">
              <CardHeader className="bg-primary/10">
                <CardTitle className="flex items-center gap-2">
                  <Bot className="w-6 h-6 text-secondary" />
                  <span>{rec.outfitName}</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <p className="text-muted-foreground">{rec.description}</p>
                <div>
                  <h4 className="font-semibold mb-2">Suggested Items:</h4>
                  <ul className="list-disc list-inside space-y-1">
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
                <div className="flex flex-wrap gap-2">
                  {rec.collectionTags.map((tag, i) => (
                    <Badge key={i} variant="secondary">{tag}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )})}
        </div>
      )}
    </div>
  );
}
