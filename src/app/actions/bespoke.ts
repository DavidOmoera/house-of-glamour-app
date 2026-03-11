
"use server";

import { bespokeDesignAssistant, BespokeDesignAssistantInput, BespokeDesignAssistantOutput } from "@/ai/flows/bespoke-design-assistant";
import { z } from "zod";
import { adminDb } from "@/lib/firebase-admin";
import { FieldValue } from "firebase-admin/firestore";
import { revalidatePath } from 'next/cache';

const InputSchema = z.object({
  userId: z.string().optional(),
  userDescription: z.string().min(10, "Please describe your vision in more detail."),
  occasion: z.string().min(3, "Please specify the occasion."),
  preferredStyle: z.string().min(3, "Please describe your preferred style."),
  photoDataUri: z.string().optional(),
  colorPreferences: z.string().optional(),
  bodyShape: z.string().optional(),
  fabricPreferences: z.string().optional(),
  measurements: z.object({
      bust: z.string().optional(),
      waist: z.string().optional(),
      hips: z.string().optional(),
  }).optional(),
});

export type BespokeFormState = {
  message: string;
  suggestions?: BespokeDesignAssistantOutput;
  fields?: Record<string, string | undefined>;
  issues?: string[];
};

export async function getBespokeSuggestions(
  prevState: BespokeFormState,
  formData: FormData
): Promise<BespokeFormState> {
  const userId = formData.get("userId") as string | null;

  const data = {
    userId: userId,
    userDescription: formData.get("userDescription"),
    occasion: formData.get("occasion"),
    preferredStyle: formData.get("preferredStyle"),
    photoDataUri: formData.get("photoDataUri"),
    colorPreferences: formData.get("colorPreferences"),
    bodyShape: formData.get("bodyShape"),
    fabricPreferences: formData.get("fabricPreferences"),
    bust: formData.get("bust"),
    waist: formData.get("waist"),
    hips: formData.get("hips"),
  };

  const dataToValidate = {
    userId: data.userId || undefined,
    userDescription: data.userDescription,
    occasion: data.occasion,
    preferredStyle: data.preferredStyle,
    photoDataUri: data.photoDataUri || undefined,
    colorPreferences: data.colorPreferences || undefined,
    bodyShape: data.bodyShape || undefined,
    fabricPreferences: data.fabricPreferences || undefined,
    measurements: (data.bust || data.waist || data.hips) ? {
      bust: data.bust || undefined,
      waist: data.waist || undefined,
      hips: data.hips || undefined,
    } : undefined,
  };

  const validatedFields = InputSchema.safeParse(dataToValidate);

  if (!validatedFields.success) {
    return {
      message: "Please fix the errors below.",
      fields: Object.fromEntries(Object.entries(data).map(([key, value]) => [key, String(value ?? '')])),
      issues: validatedFields.error.issues.map((issue) => issue.path.join('.') + ': ' + issue.message),
    };
  }

  if (!userId) {
    return { message: "Please sign in to use the Bespoke Design Assistant." };
  }

  try {
    const result = await bespokeDesignAssistant(validatedFields.data as BespokeDesignAssistantInput);

    try {
        const userRef = adminDb.collection('users').doc(userId);
        await userRef.update({ aiGenerationsUsed: FieldValue.increment(1) });
    } catch (dbError) {
        console.warn(`AI generation count for user ${userId} may not have been incremented due to a backend issue:`, dbError);
    }

    if (!result) {
      return { message: "Sorry, we couldn't generate suggestions at this time. Please try again." };
    }

    try {
      // Create a version of the prompt without the large photo data to avoid exceeding document size limits.
      const { photoDataUri, ...promptForHistory } = validatedFields.data;

      const historyRef = adminDb.collection('users').doc(userId).collection('aiHistory').doc();
      await historyRef.set({
        id: historyRef.id,
        userId: userId,
        createdAt: FieldValue.serverTimestamp(),
        assistant: 'bespoke' as const,
        title: `Bespoke: ${validatedFields.data.userDescription.substring(0, 30)}...`,
        isPinned: false,
        prompt: promptForHistory,
        output: result,
      });
      revalidatePath('/profile');
    } catch (historyError) {
      console.error("Failed to save Bespoke history:", historyError);
    }
    
    return { message: "success", suggestions: result };
  } catch (error) {
    console.error("Bespoke Assistant Flow Error:", error);
    return { message: "An unexpected error occurred. Please try again later." };
  }
}
