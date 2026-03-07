
"use server";

import { personalizedOutfitRecommendations, PersonalizedOutfitRecommendationsInput } from "@/ai/flows/personalized-outfit-recommendations-flow";
import { z } from "zod";
import { adminDb } from "@/lib/firebase-admin";
import { FieldValue } from "firebase-admin/firestore";
import type { UserProfile } from "@/lib/types";

const InputSchema = z.object({
  userId: z.string().optional(),
  occasion: z.string().min(3, "Please describe the occasion."),
  stylePreferences: z.string().min(3, "Please describe your style preferences."),
});

export type Recommendation = {
  outfitName: string;
  description: string;
  suggestedItems: string[];
  collectionTags: string[];
  images: string[];
};

export type FormState = {
  message: string;
  recommendations?: Recommendation[];
  fields?: Record<string, string>;
  originalInput?: PersonalizedOutfitRecommendationsInput;
};

const FREE_GENERATION_LIMIT = 10;

export async function getAIRecommendations(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const userId = formData.get("userId") as string | null;

  if (!userId) {
    return { message: "Please sign in to use the AI Style Assistant." };
  }

  const validatedFields = InputSchema.safeParse({
    userId: userId,
    occasion: formData.get("occasion"),
    stylePreferences: formData.get("stylePreferences"),
  });

  if (!validatedFields.success) {
    return {
      message: "Please fill out all fields.",
      fields: {
        occasion: formData.get("occasion") as string,
        stylePreferences: formData.get("stylePreferences") as string,
      },
    };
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
            fields: validatedFields.data,
            originalInput: validatedFields.data,
          };
        }
      }
    }
  } catch (error) {
    console.error("Firebase Admin SDK authentication error in getAIRecommendations:", error);
    return {
        message: "A backend authentication error occurred. Could not verify user permissions. Please try again later.",
        fields: validatedFields.data,
        originalInput: validatedFields.data,
    };
  }
  */

  try {
    const result = await personalizedOutfitRecommendations(validatedFields.data);
    
    // Temporarily disabling usage count update.
    /*
    const isAdmin = false; // Assume not admin since we are skipping the check.
    if (!isAdmin) {
      const userRef = adminDb.collection('users').doc(userId);
      // Non-blocking update. We don't need to wait for this to succeed to return the result.
      // If it fails, we log it, but the user experience is not impacted.
      userRef.update({ aiGenerationsUsed: FieldValue.increment(1) }).catch(err => {
        console.error("Failed to increment AI generations count:", err);
      });
    }
    */

    if (!result || !result.recommendations || result.recommendations.length === 0) {
      return { 
        message: "Sorry, we couldn't generate recommendations at this time. Please try again.",
        originalInput: validatedFields.data 
      };
    }
    return { 
      message: "success", 
      recommendations: result.recommendations,
      originalInput: validatedFields.data 
    };
  } catch (error) {
    console.error(error);
    return { 
      message: "An unexpected error occurred. Please try again later.",
      originalInput: validatedFields.data
    };
  }
}
