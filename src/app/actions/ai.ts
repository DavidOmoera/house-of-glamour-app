
"use server";

import { personalizedOutfitRecommendations, PersonalizedOutfitRecommendationsInput } from "@/ai/flows/personalized-outfit-recommendations-flow";
import { z } from "zod";
import { adminDb } from "@/lib/firebase-admin";
import { FieldValue } from "firebase-admin/firestore";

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

  try {
    const result = await personalizedOutfitRecommendations(validatedFields.data);
    
    if (!result || !result.recommendations || result.recommendations.length === 0) {
      return { 
        message: "Sorry, we couldn't generate recommendations at this time. Please try again.",
        originalInput: validatedFields.data 
      };
    }

    // The client will now be responsible for incrementing the count upon success.
    // We still increment on the server as a fallback, but wrap it in a try/catch
    // so that a backend auth failure doesn't crash the user's experience.
    try {
        const userRef = adminDb.collection('users').doc(userId);
        await userRef.update({ aiGenerationsUsed: FieldValue.increment(1) });
    } catch (dbError) {
        console.warn(`AI generation count for user ${userId} may not have been incremented due to a backend issue:`, dbError);
    }

    return { 
      message: "success", 
      recommendations: result.recommendations,
      originalInput: validatedFields.data 
    };

  } catch (aiError) {
    console.error("AI Recommendation Flow Error:", aiError);
    return { 
      message: "An unexpected error occurred while generating recommendations. Please try again later.",
      originalInput: validatedFields.data
    };
  }
}
