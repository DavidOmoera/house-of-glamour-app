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

// This schema is for the text-only generation step
const TextRecommendationSchema = z.object({
  outfitName: z.string().describe('A catchy name for the recommended outfit.'),
  description:
    z.string().describe('A detailed description of the recommended outfit, highlighting its style and suitability.'),
  suggestedItems: z
    .array(z.string())
    .describe('A list of specific items from House Of Glamour\'s collections that compose the outfit.'),
  collectionTags:
    z.array(z.string()).describe('Tags indicating which House Of Glamour collections the items belong to (e.g., "Bespoke", "Ready-to-Wear", "Wedding Guest").'),
  imagePrompt: z.string().describe('A detailed, photorealistic prompt for an image generation model. Describe a model wearing the outfit. Focus on visual details: the clothing, the fabric, the setting (e.g., minimalist studio, outdoor). Be specific and evocative to ensure a high-quality, editorial-style photograph.'),
});

const textPrompt = ai.definePrompt({
  name: 'personalizedOutfitRecommendationsTextPrompt',
  input: {schema: PersonalizedOutfitRecommendationsInputSchema},
  output: {schema: z.object({
      recommendations: z.array(TextRecommendationSchema),
  })},
  prompt: `You are Doam, an expert fashion stylist for House Of Glamour, a high-end fashion brand specializing in bespoke, ready-to-wear, and wedding guest attire. Your goal is to provide personalized outfit recommendations to customers.

Based on the user's occasion and style preferences, suggest 2 complete outfits from House Of Glamour's collections.

For each recommendation, provide:
1. A creative outfit name.
2. A description of the outfit and its style.
3. A list of suggested items.
4. Relevant collection tags (e.g., "Bespoke", "Ready-to-Wear", "Wedding Guest").
5. A detailed and highly descriptive prompt for an image generation model like Imagen. The prompt must create a photorealistic, editorial-style photograph of a model wearing the outfit. Describe the model's pose, the background (e.g., clean, minimalist studio with soft lighting), the fabric texture, and the overall mood. Be specific and evocative.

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
          // Use the dedicated, AI-generated image prompt for higher reliability
          const imagePromises = Array.from({ length: 2 }).map(() =>
            ai.generate({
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
            })
          );
          
          const imageResults = await Promise.allSettled(imagePromises);

          imageUrls = imageResults
            .filter(res => res.status === 'fulfilled' && res.value.media?.url)
            .map(res => (res as PromiseFulfilledResult<any>).value.media.url);
          
          imageResults.forEach(res => {
            if (res.status === 'rejected') {
              console.error(`An image generation failed for recommendation "${rec.outfitName}":`, res.reason);
            }
          });

        } catch (error) {
            console.error(`A critical error occurred during the image generation process for "${rec.outfitName}":`, error);
        }

        // We are removing the imagePrompt from the final output that goes to the client.
        const { imagePrompt, ...recommendationWithoutPrompt } = rec;

        return {
          ...recommendationWithoutPrompt,
          images: imageUrls,
        };
      })
    );

    return { recommendations: recommendationsWithImages };
  }
);
