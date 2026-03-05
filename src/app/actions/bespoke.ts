
"use server";

import { bespokeDesignAssistant, BespokeDesignAssistantInput, BespokeDesignAssistantOutput } from "@/ai/flows/bespoke-design-assistant";
import { z } from "zod";

const InputSchema = z.object({
  userDescription: z.string().min(10, "Please describe your vision in more detail."),
  occasion: z.string().min(3, "Please specify the occasion."),
  preferredStyle: z.string().min(3, "Please describe your preferred style."),
  colorPreferences: z.string().optional(),
  bodyShape: z.string().optional(),
  fabricPreferences: z.string().optional(),
  measurements: z.object({
      bust: z.string().optional(),
      waist: z.string().optional(),
      hips: z.string().optional(),
  }).optional(),
});

export type BespokeFormState = {
  message: string;
  suggestions?: BespokeDesignAssistantOutput;
  fields?: Record<string, string>;
  issues?: string[];
};

export async function getBespokeSuggestions(
  prevState: BespokeFormState,
  formData: FormData
): Promise<BespokeFormState> {

  const measurements = {
    bust: formData.get("bust") as string,
    waist: formData.get("waist") as string,
    hips: formData.get("hips") as string,
  };

  const validatedFields = InputSchema.safeParse({
    userDescription: formData.get("userDescription"),
    occasion: formData.get("occasion"),
    preferredStyle: formData.get("preferredStyle"),
    colorPreferences: formData.get("colorPreferences"),
    bodyShape: formData.get("bodyShape"),
    fabricPreferences: formData.get("fabricPreferences"),
    measurements: (measurements.bust || measurements.waist || measurements.hips) ? measurements : undefined,
  });

  if (!validatedFields.success) {
    return {
      message: "Please fix the errors below.",
      fields: {
        userDescription: formData.get("userDescription") as string,
        occasion: formData.get("occasion") as string,
        preferredStyle: formData.get("preferredStyle") as string,
        colorPreferences: formData.get("colorPreferences") as string,
        bodyShape: formData.get("bodyShape") as string,
        fabricPreferences: formData.get("fabricPreferences") as string,
        bust: formData.get("bust") as string,
        waist: formData.get("waist") as string,
        hips: formData.get("hips") as string,
      },
      issues: validatedFields.error.issues.map((issue) => issue.message),
    };
  }

  try {
    const result = await bespokeDesignAssistant(validatedFields.data as BespokeDesignAssistantInput);
    if (!result) {
      return { message: "Sorry, we couldn't generate suggestions at this time. Please try again." };
    }
    return { message: "success", suggestions: result };
  } catch (error) {
    console.error(error);
    return { message: "An unexpected error occurred. Please try again later." };
  }
}
