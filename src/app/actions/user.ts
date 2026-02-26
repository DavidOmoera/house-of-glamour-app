
'use server';

import { z } from 'zod';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { initializeAdminApp } from '@/lib/firebase-admin';
import { revalidatePath } from 'next/cache';

const ProfileSchema = z.object({
  displayName: z.string().min(2, 'Display name must be at least 2 characters'),
  userId: z.string(),
});

export type ProfileFormState = {
  message: string;
  fields?: { displayName: string };
  issues?: string[];
};

export async function updateProfile(
  prevState: ProfileFormState,
  formData: FormData
): Promise<ProfileFormState> {
  const userId = formData.get('userId') as string;
  if (!userId) {
    return { message: 'Error: User not found.' };
  }
  
  const validatedFields = ProfileSchema.safeParse({
    displayName: formData.get('displayName'),
    userId: userId,
  });

  if (!validatedFields.success) {
    return {
      message: 'Please fix the errors below.',
      fields: {
        displayName: formData.get('displayName') as string,
      },
      issues: validatedFields.error.issues.map((issue) => issue.message),
    };
  }
  
  const { displayName } = validatedFields.data;

  try {
    const { app, db } = await initializeAdminApp();
    const auth = getAuth(app);
    
    // Update Firebase Auth display name
    await auth.updateUser(userId, { displayName });

    // Update Firestore display name
    const userRef = db.collection('users').doc(userId);
    await userRef.update({ 
        displayName: displayName,
        updatedAt: new Date(),
    });

    revalidatePath('/profile');
    return { message: 'success' };
  } catch (error: any) {
    console.error('Error updating profile:', error);
    return { message: error.message || 'An unexpected error occurred.' };
  }
}
