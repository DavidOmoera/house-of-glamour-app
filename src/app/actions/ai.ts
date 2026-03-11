
"use server";

import { personalizedOutfitRecommendations, PersonalizedOutfitRecommendationsOutput as FlowOutput, PersonalizedOutfitRecommendationsInput } from "@/ai/flows/personalized-outfit-recommendations-flow";
import { z } from "zod";
import { adminDb } from "@/lib/firebase-admin";
import { FieldValue } from "firebase-admin/firestore";
import { ai } from "@/ai/genkit";

const InputSchema = z.object({
  userId: z.string().optional(),
  occasion: z.string().min(3, "Please describe the occasion."),
  stylePreferences: z.string().min(3, "Please describe your style preferences."),
});

// This is the final shape of the data returned to the client, including images.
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
  originalInput?: z.infer<typeof InputSchema>;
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
    // 1. Get text-only recommendations from the flow
    const textResult = await personalizedOutfitRecommendations(validatedFields.data);
    
    if (!textResult || !textResult.recommendations || textResult.recommendations.length === 0) {
      return { 
        message: "Sorry, we couldn't generate recommendations at this time. Please try again.",
        originalInput: validatedFields.data 
      };
    }

    // 2. Save history to Firestore IMMEDIATELY, before image generation.
    // This makes the history feature more reliable.
    try {
      const historyRef = adminDb.collection('users').doc(userId).collection('aiHistory').doc();
      await historyRef.set({
        id: historyRef.id,
        userId: userId,
        createdAt: FieldValue.serverTimestamp(),
        assistant: 'doam' as const,
        title: `Style for: ${validatedFields.data.occasion}`,
        isPinned: false,
        prompt: validatedFields.data,
        output: textResult, // Save the text-only result
      });

      // Increment the user's generation count now that history is saved.
      const userRef = adminDb.collection('users').doc(userId);
      await userRef.update({ aiGenerationsUsed: FieldValue.increment(1) });
    } catch (historyError) {
      console.error("Failed to save AI history:", historyError);
      // We log the error but don't block the user from seeing the results.
      // This was the cause of the "No history" issue.
    }

    // 3. Attempt to generate an image for each recommendation.
    const recommendationsWithImages: Recommendation[] = [];

    for (const rec of textResult.recommendations) {
      let imageUrl: string | null = null;
      try {
        const imageResult = await ai.generate({
          model: 'googleai/imagen-4.0-fast-generate-001',
          prompt: rec.imagePrompt,
           config: {
            safetySettings: [
              { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_NONE' },
              { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' },
              { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' },
              { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_NONE' },
            ],
          },
        });
        
        if (imageResult.media?.url) {
          imageUrl = imageResult.media.url;
        } else {
          console.warn(`Image generation for "${rec.outfitName}" produced no media URL. Finish reason: ${imageResult.finishReason}`);
        }
      } catch (error: any) {
        console.error(`A critical error occurred during the image generation process for "${rec.outfitName}":`, error.message || error);
      }
      
      const { imagePrompt, ...recommendationWithoutPrompt } = rec;
      recommendationsWithImages.push({
        ...recommendationWithoutPrompt,
        images: imageUrl ? [imageUrl] : [],
      });
    }

    // 4. Return the full result (with any successful images) to the UI.
    return { 
      message: "success", 
      recommendations: recommendationsWithImages,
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
