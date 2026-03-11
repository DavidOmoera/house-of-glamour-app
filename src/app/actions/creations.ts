
'use server';

import { revalidatePath } from 'next/cache';
import { adminDb } from '@/lib/firebase-admin';
import { z } from 'zod';

const UpdateHistorySchema = z.object({
  userId: z.string(),
  historyId: z.string(),
  title: z.string().min(1, 'Title cannot be empty').optional(),
  isPinned: z.boolean().optional(),
});

export async function updateHistoryItem(data: z.infer<typeof UpdateHistorySchema>) {
    const validatedData = UpdateHistorySchema.safeParse(data);
    if (!validatedData.success) {
        return { success: false, message: 'Invalid data provided.' };
    }
    const { userId, historyId, ...updateData } = validatedData.data;
    if (Object.keys(updateData).length === 0) {
        return { success: false, message: 'No updates provided.' };
    }

    try {
        const historyRef = adminDb.collection('users').doc(userId).collection('aiHistory').doc(historyId);
        await historyRef.update(updateData);
        revalidatePath('/profile');
        return { success: true, message: 'History item updated.' };
    } catch (error: any) {
        console.error("Error updating history item:", error);
        return { success: false, message: 'Could not update history item.' };
    }
}


export async function deleteHistoryItem(userId: string, historyId: string) {
    if (!userId || !historyId) {
        return { success: false, message: 'User ID and History ID are required.' };
    }

    try {
        const historyRef = adminDb.collection('users').doc(userId).collection('aiHistory').doc(historyId);
        await historyRef.delete();
        revalidatePath('/profile');
        return { success: true, message: 'History item deleted.' };
    } catch (error: any) {
        return { success: false, message: error.message };
    }
}
