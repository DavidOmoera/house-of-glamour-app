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

const prompt = ai.definePrompt({
  name: 'personalizedOutfitRecommendationsPrompt',
  input: {schema: PersonalizedOutfitRecommendationsInputSchema},
  output: {schema: PersonalizedOutfitRecommendationsOutputSchema},
  prompt: `You are an expert fashion stylist for House Of Glamour, a high-end fashion brand specializing in bespoke, ready-to-wear, and wedding guest attire. Your goal is to provide personalized outfit recommendations to customers.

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
    const {output} = await prompt(input);
    if (!output) {
      throw new Error("The AI model failed to generate recommendations. Please try again.");
    }
    return output;
  }
);
