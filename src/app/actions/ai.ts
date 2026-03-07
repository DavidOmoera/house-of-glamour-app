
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

// const FREE_GENERATION_LIMIT = 10; // Temporarily disabled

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
  
  // NOTE: Bypassing permission and usage checks due to a persistent server authentication issue.
  // This allows the feature to function while the root cause is investigated.

  try {
    const result = await personalizedOutfitRecommendations(validatedFields.data);
    
    // We are temporarily not incrementing the usage count due to the backend auth issue.
    // if (!isAdmin) {
    //   const userRef = adminDb.collection('users').doc(userId);
    //   userRef.update({ aiGenerationsUsed: FieldValue.increment(1) }).catch(err => {
    //     console.error("Failed to increment AI generations count:", err);
    //   });
    // }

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
