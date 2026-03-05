'use server';
/**
 * @fileOverview An AI assistant for bespoke fashion customers, guiding them through fabric choices, design elements, and style considerations.
 *
 * - bespokeDesignAssistant - A function that handles the bespoke design assistance process.
 * - BespokeDesignAssistantInput - The input type for the bespokeDesignAssistant function.
 * - BespokeDesignAssistantOutput - The return type for the bespokeDesignAssistant function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const BespokeDesignAssistantInputSchema = z.object({
  userDescription: z
    .string()
    .describe("A detailed description of the user's vision for their custom order, including any specific ideas or inspirations."),
  occasion: z
    .string()
    .describe("The occasion for which the garment is being designed (e.g., wedding guest, formal event, casual, work, red carpet)."),
  preferredStyle: z
    .string()
    .describe("User's preferred style (e.g., minimalist, bohemian, classic, modern, avant-garde, glamorous)."),
  photoDataUri: z.string().optional().describe(
    "A user-uploaded photo for visual reference, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
  ),
  colorPreferences: z
    .string()
    .optional()
    .describe("Any preferred colors, color palettes, or colors to avoid."),
  bodyShape: z
    .string()
    .optional()
    .describe("User's body shape (e.g., hourglass, apple, pear, rectangle, inverted triangle) for more tailored suggestions."),
  fabricPreferences: z
    .string()
    .optional()
    .describe("Any initial fabric preferences or dislikes (e.g., natural fibers, silk, velvet, no synthetics)."),
  measurements: z.object({
      bust: z.string().optional(),
      waist: z.string().optional(),
      hips: z.string().optional(),
    }).optional().describe("User's measurements (e.g., in inches or cm) for more tailored suggestions."),
});
export type BespokeDesignAssistantInput = z.infer<typeof BespokeDesignAssistantInputSchema>;

const BespokeDesignAssistantOutputSchema = z.object({
  fabricSuggestions: z
    .array(
      z.object({
        name: z.string().describe('The name of the suggested fabric.'),
        reason: z.string().describe('Why this fabric is suitable for the design and occasion.'),
      })
    )
    .describe('An array of suggested fabrics with explanations.'),
  designElementSuggestions: z
    .array(
      z.object({
        element: z.string().describe('The design element (e.g., neckline, sleeve, silhouette).'),
        suggestion: z.string().describe('A detailed suggestion for this design element.'),
      })
    )
    .describe('An array of suggested design elements and their details.'),
  styleConsiderations: z
    .string()
    .describe('A summary of overall style considerations, tips, and how to achieve the desired look.'),
  moodBoardKeywords: z
    .array(z.string())
    .describe('Keywords that can be used to create a mood board to visualize the concept.'),
});
export type BespokeDesignAssistantOutput = z.infer<typeof BespokeDesignAssistantOutputSchema>;

export async function bespokeDesignAssistant(
  input: BespokeDesignAssistantInput
): Promise<BespokeDesignAssistantOutput> {
  return bespokeDesignAssistantFlow(input);
}

const bespokeDesignAssistantPrompt = ai.definePrompt({
  name: 'bespokeDesignAssistantPrompt',
  input: {schema: BespokeDesignAssistantInputSchema},
  output: {schema: BespokeDesignAssistantOutputSchema},
  prompt: `You are an expert bespoke fashion designer assistant named 'House Of Glamour AI'. Your goal is to help customers articulate their vision for a custom garment by providing detailed suggestions on fabric choices, design elements, and style considerations.

Based on the following customer input, provide comprehensive and inspiring suggestions. If the user provides a reference image, use it as the primary source of inspiration for the design.

Customer's Vision Description: {{{userDescription}}}
Occasion: {{{occasion}}}
Preferred Style: {{{preferredStyle}}}
{{#if photoDataUri}}
Visual Reference (Customer Upload):
{{media url=photoDataUri}}
{{/if}}
{{#if colorPreferences}}
Color Preferences: {{{colorPreferences}}}
{{/if}}
{{#if bodyShape}}
Body Shape: {{{bodyShape}}}
{{/if}}
{{#if fabricPreferences}}
Initial Fabric Preferences: {{{fabricPreferences}}}
{{/if}}
{{#if measurements}}
User Measurements (if provided):
{{#if measurements.bust}} - Bust: {{{measurements.bust}}}{{/if}}
{{#if measurements.waist}} - Waist: {{{measureaments.waist}}}{{/if}}
{{#if measurements.hips}} - Hips: {{{measurements.hips}}}{{/if}}
{{/if}}


Your suggestions should be tailored to their input and follow the output schema provided. Ensure the tone is sophisticated, helpful, and encourages creativity. Focus on high-end fashion choices suitable for 'House Of Glamour'.`,
});

const bespokeDesignAssistantFlow = ai.defineFlow(
  {
    name: 'bespokeDesignAssistantFlow',
    inputSchema: BespokeDesignAssistantInputSchema,
    outputSchema: BespokeDesignAssistantOutputSchema,
  },
  async input => {
    const {output} = await bespokeDesignAssistantPrompt(input);
    if (!output) {
      throw new Error('Failed to get suggestions from the AI assistant.');
    }
    return output;
  }
);
