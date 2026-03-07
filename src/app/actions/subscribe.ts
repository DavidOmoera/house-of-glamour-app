
'use server';
import { adminDb } from '@/lib/firebase-admin';
import { Timestamp } from 'firebase-admin/firestore';
import { revalidatePath } from 'next/cache';

export async function startTrial(planId: string, userId: string) {
  // In a real app, you'd fetch plan details, e.g., from Paystack or your DB
  // For now, we assume a "pro" plan.
  const planTier = 'pro'; // This would come from the plan document
  const paystackPlanCode = 'PLN_xxxxxxx'; // This would also come from the plan document

  try {
    // Check if the user already has an active or trialing subscription
    const existingSubs = await adminDb.collection('users').doc(userId).collection('subscriptions')
        .where('status', 'in', ['active', 'trialing'])
        .limit(1)
        .get();
        
    if (!existingSubs.empty) {
        return { success: false, message: 'You already have an active subscription or trial.' };
    }

    const subscriptionRef = adminDb.collection('users').doc(userId).collection('subscriptions').doc();
    
    const now = Timestamp.now();
    const trialEndDate = new Date(now.toDate().getTime() + 14 * 24 * 60 * 60 * 1000); // 14 days trial

    await subscriptionRef.set({
      id: subscriptionRef.id,
      userId: userId,
      tier: planTier,
      status: 'trialing',
      trialEndsAt: Timestamp.fromDate(trialEndDate),
      paystackPlanCode: paystackPlanCode, // This would come from the plan object
      createdAt: now,
      updatedAt: now,
    });

    revalidatePath('/pricing');
    revalidatePath('/style-assistant');
    revalidatePath('/bespoke-assistant');

    return { success: true, message: 'Free trial started successfully!' };
  } catch (error: any) {
    console.error('Error starting trial:', error);
    return { success: false, message: 'Could not start free trial.' };
  }
}

  