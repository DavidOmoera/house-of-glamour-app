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

// This schema defines the text-only recommendation, which is the direct output of this flow.
// The image generation will be handled separately by the server action that calls this flow.
const RecommendationWithImagePromptSchema = z.object({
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

// The final output schema for THIS flow is just the text recommendations.
const FlowOutputSchema = z.object({
  recommendations: z.array(RecommendationWithImagePromptSchema),
});
export type PersonalizedOutfitRecommendationsOutput = z.infer<typeof FlowOutputSchema>;


export async function personalizedOutfitRecommendations(
  input: PersonalizedOutfitRecommendationsInput
): Promise<PersonalizedOutfitRecommendationsOutput> {
  return personalizedOutfitRecommendationsFlow(input);
}

const textPrompt = ai.definePrompt({
  name: 'personalizedOutfitRecommendationsTextPrompt',
  input: {schema: PersonalizedOutfitRecommendationsInputSchema},
  output: {schema: FlowOutputSchema},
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
    outputSchema: FlowOutputSchema,
  },
  async input => {
    const { output } = await textPrompt(input);
    if (!output || !output.recommendations) {
      throw new Error("The AI model failed to generate text recommendations. Please try again.");
    }
    // This flow now ONLY returns text recommendations and the prompts for image generation.
    return output;
  }
);
