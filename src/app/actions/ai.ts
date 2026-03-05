"use server";

import { personalizedOutfitRecommendations } from "@/ai/flows/personalized-outfit-recommendations-flow";
import { z } from "zod";

const InputSchema = z.object({
  occasion: z.string().min(3, "Please describe the occasion."),
  stylePreferences: z.string().min(3, "Please describe your style preferences."),
});

export type FormState = {
  message: string;
  recommendations?: {
    outfitName: string;
    description: string;
    suggestedItems: string[];
    collectionTags: string[];
    images: string[];
  }[];
  fields?: Record<string, string>;
};

export async function getAIRecommendations(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const validatedFields = InputSchema.safeParse({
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
      return { message: "Sorry, we couldn't generate recommendations at this time. Please try again." };
    }
    return { message: "success", recommendations: result.recommendations };
  } catch (error) {
    console.error(error);
    return { message: "An unexpected error occurred. Please try again later." };
  }
}
