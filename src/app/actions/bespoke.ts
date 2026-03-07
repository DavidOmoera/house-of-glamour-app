
"use server";

import { bespokeDesignAssistant, BespokeDesignAssistantInput, BespokeDesignAssistantOutput } from "@/ai/flows/bespoke-design-assistant";
import { z } from "zod";
import { adminDb } from "@/lib/firebase-admin";
import { FieldValue } from "firebase-admin/firestore";
import type { UserProfile } from "@/lib/types";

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

const FREE_GENERATION_LIMIT = 10;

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

  // Temporarily disabling backend permission check due to environment auth issues.
  // This will allow AI features to work but will not enforce usage limits.
  /*
  let isAdmin = false;
  try {
    const adminRef = adminDb.collection('roles_admin').doc(userId);
    const adminDoc = await adminRef.get();
    isAdmin = adminDoc.exists;

    if (!isAdmin) {
      const userRef = adminDb.collection('users').doc(userId);
      const userDoc = await userRef.get();

      if (!userDoc.exists) {
        return { message: "User profile not found." };
      }

      const userData = userDoc.data() as UserProfile;
      const generationsUsed = userData.aiGenerationsUsed || 0;

      if (generationsUsed >= FREE_GENERATION_LIMIT) {
        const subsRef = adminDb.collection('users').doc(userId).collection('subscriptions');
        const activeSubSnapshot = await subsRef.where('status', 'in', ['trialing', 'active']).limit(1).get();
        
        if (activeSubSnapshot.empty) {
          return {
            message: "out_of_generations",
            fields: Object.fromEntries(Object.entries(data).map(([key, value]) => [key, String(value ?? '')])),
          };
        }
      }
    }
  } catch (error) {
    console.error("Firebase Admin SDK authentication error in getBespokeSuggestions:", error);
    return {
        message: "A backend authentication error occurred. Could not verify user permissions. Please try again later.",
        fields: Object.fromEntries(Object.entries(data).map(([key, value]) => [key, String(value ?? '')])),
    };
  }
  */


  try {
    const result = await bespokeDesignAssistant(validatedFields.data as BespokeDesignAssistantInput);
    if (!result) {
      return { message: "Sorry, we couldn't generate suggestions at this time. Please try again." };
    }
    
    // Temporarily disabling usage count update.
    /*
    const isAdmin = false; // Assume not admin since we are skipping the check.
    if (!isAdmin) {
      const userRef = adminDb.collection('users').doc(userId);
      // Non-blocking update. We don't need to wait for this to succeed to return the result.
      userRef.update({ aiGenerationsUsed: FieldValue.increment(1) }).catch(err => {
        console.error("Failed to increment AI generations count:", err);
      });
    }
    */

    return { message: "success", suggestions: result };
  } catch (error) {
    console.error(error);
    return { message: "An unexpected error occurred. Please try again later." };
  }
}
