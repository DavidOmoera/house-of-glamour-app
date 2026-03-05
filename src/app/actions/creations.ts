'use server';

import { revalidatePath } from 'next/cache';
import { initializeAdminApp } from '@/lib/firebase-admin';
import { z } from 'zod';
import { Recommendation } from './ai';
import { PersonalizedOutfitRecommendationsInput } from '@/ai/flows/personalized-outfit-recommendations-flow';

const CreationSchema = z.object({
  userId: z.string(),
  originalPrompt: z.object({
    occasion: z.string(),
    stylePreferences: z.string(),
  }),
  recommendation: z.object({
    outfitName: z.string(),
    description: z.string(),
    suggestedItems: z.array(z.string()),
    collectionTags: z.array(z.string()),
    images: z.array(z.string()),
  }),
});

type CreationData = z.infer<typeof CreationSchema>;

export async function saveCreation(data: CreationData) {
  const validatedData = CreationSchema.safeParse(data);

  if (!validatedData.success) {
    return { success: false, message: 'Invalid data provided.' };
  }

  try {
    const { db } = await initializeAdminApp();
    const { userId, ...creationData } = validatedData.data;

    const creationRef = db.collection('users').doc(userId).collection('savedCreations').doc();
    
    await creationRef.set({
      id: creationRef.id,
      ...creationData,
      createdAt: new Date(),
    });

    revalidatePath('/profile');
    return { success: true, message: 'Creation saved successfully!' };
  } catch (error: any) {
    console.error('Error saving creation:', error);
    return { success: false, message: 'Could not save creation.' };
  }
}


export async function deleteCreation(userId: string, creationId: string) {
    if (!userId || !creationId) {
        return { success: false, message: 'User ID and Creation ID are required.' };
    }

    try {
        const { db } = await initializeAdminApp();
        const creationRef = db.collection('users').doc(userId).collection('savedCreations').doc(creationId);
        await creationRef.delete();
        revalidatePath('/profile');
        return { success: true, message: 'Creation deleted.' };
    } catch (error: any) {
        return { success: false, message: error.message };
    }
}
