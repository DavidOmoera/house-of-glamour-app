'use server';
/**
 * @fileOverview A personalized outfit recommendations AI agent.
 *
 * - personalizedOutfitRecommendations - A function that handles the outfit recommendation process.
 * - PersonalizedOutfitRecommendationsInput - The input type for the personalizedOutfitRecommendations function.
 * - PersonalizedOutfitRecommendationsOutput - The return type for the personalizedOutfitRecommendations function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PersonalizedOutfitRecommendationsInputSchema = z.object({
  occasion: z
    .string()
    .describe('The occasion for which the outfit is needed (e.g., wedding, casual brunch, evening gala).'),
  stylePreferences: z
    .string()
    .describe(
      'The user\'s style preferences (e.g., elegant and classic, bold and modern, minimalist).'
    ),
});
export type PersonalizedOutfitRecommendationsInput = z.infer<
  typeof PersonalizedOutfitRecommendationsInputSchema
>;

const PersonalizedOutfitRecommendationsOutputSchema = z.object({
  recommendations: z.array(
    z.object({
      outfitName: z.string().describe('A catchy name for the recommended outfit.'),
      description:
        z.string().describe('A detailed description of the recommended outfit, highlighting its style and suitability.'),
      suggestedItems: z
        .array(z.string())
        .describe('A list of specific items from House Of Glamour\'s collections that compose the outfit.'),
      collectionTags:
        z.array(z.string()).describe('Tags indicating which House Of Glamour collections the items belong to (e.g., "Bespoke", "Ready-to-Wear", "Wedding Guest").'),
      images: z.array(z.string()).describe('An array of generated image data URIs for the outfit.'),
    })
  ).describe('An array of personalized outfit recommendations.'),
});
export type PersonalizedOutfitRecommendationsOutput = z.infer<
  typeof PersonalizedOutfitRecommendationsOutputSchema
>;

export async function personalizedOutfitRecommendations(
  input: PersonalizedOutfitRecommendationsInput
): Promise<PersonalizedOutfitRecommendationsOutput> {
  return personalizedOutfitRecommendationsFlow(input);
}

const textPrompt = ai.definePrompt({
  name: 'personalizedOutfitRecommendationsTextPrompt',
  input: {schema: PersonalizedOutfitRecommendationsInputSchema},
  // This prompt only generates the text part of the recommendation.
  output: {schema: z.object({
      recommendations: z.array(
        z.object({
          outfitName: z.string().describe('A catchy name for the recommended outfit.'),
          description:
            z.string().describe('A detailed description of the recommended outfit, highlighting its style and suitability.'),
          suggestedItems: z
            .array(z.string())
            .describe('A list of specific items from House Of Glamour\'s collections that compose the outfit.'),
          collectionTags:
            z.array(z.string()).describe('Tags indicating which House Of Glamour collections the items belong to (e.g., "Bespoke", "Ready-to-Wear", "Wedding Guest").'),
        })
      ).describe('An array of personalized outfit recommendations.'),
  })},
  prompt: `You are Doam, an expert fashion stylist for House Of Glamour, a high-end fashion brand specializing in bespoke, ready-to-wear, and wedding guest attire. Your goal is to provide personalized outfit recommendations to customers.

Based on the user's occasion and style preferences, suggest 2-3 complete outfits from House Of Glamour's collections. For each recommendation, provide a creative outfit name, a description, a list of suggested items, and relevant collection tags (e.g., "Bespoke", "Ready-to-Wear", "Wedding Guest").

Occasion: {{{occasion}}}
Style Preferences: {{{stylePreferences}}}`,
});

const personalizedOutfitRecommendationsFlow = ai.defineFlow(
  {
    name: 'personalizedOutfitRecommendationsFlow',
    inputSchema: PersonalizedOutfitRecommendationsInputSchema,
    outputSchema: PersonalizedOutfitRecommendationsOutputSchema,
  },
  async input => {
    const { output: textOutput } = await textPrompt(input);
    if (!textOutput || !textOutput.recommendations) {
      throw new Error("The AI model failed to generate text recommendations. Please try again.");
    }

    const recommendationsWithImages = await Promise.all(
      textOutput.recommendations.map(async (rec) => {
        let imageUrls: string[] = [];
        try {
          // New, more reliable image prompt using structured data
          const imagePrompt = `A high-fashion, photorealistic, editorial-style photograph of a model wearing an outfit for a "${input.occasion}" occasion. The outfit is called "${rec.outfitName}" and has a "${input.stylePreferences}" style. It includes: ${rec.suggestedItems.join(', ')}. The background should be a clean, minimalist studio setting.`;

          // Generate 2 images for each recommendation in parallel.
          const imagePromises = Array.from({ length: 2 }).map(() =>
            ai.generate({
              model: 'googleai/imagen-4.0-fast-generate-001',
              prompt: imagePrompt,
              config: {
                aspectRatio: '3:4' // Portrait aspect ratio for fashion shots
              }
            })
          );
          
          const imageResults = await Promise.allSettled(imagePromises);

          imageUrls = imageResults
            .filter(res => res.status === 'fulfilled' && res.value.media?.url)
            .map(res => (res as PromiseFulfilledResult<any>).value.media.url);
          
          // Log any failed promises without crashing the entire flow
          imageResults.forEach(res => {
            if (res.status === 'rejected') {
              console.error(`An image generation failed for recommendation "${rec.outfitName}":`, res.reason);
            }
          });

        } catch (error) {
            console.error(`A critical error occurred during the image generation process for "${rec.outfitName}":`, error);
            // This outer catch handles errors in the setup of promises, not the promises themselves.
        }

        return {
          ...rec,
          images: imageUrls,
        };
      })
    );

    return { recommendations: recommendationsWithImages };
  }
);
