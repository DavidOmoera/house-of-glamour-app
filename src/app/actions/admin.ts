
'use server';

import { revalidatePath } from 'next/cache';
import { adminDb } from '@/lib/firebase-admin';
import { ProductFormData, PlanFormData } from '@/lib/types';

export async function updateUserStatus(userId: string, status: 'active' | 'blocked') {
  try {
    const userRef = adminDb.collection('users').doc(userId);
    await userRef.update({ status: status, updatedAt: new Date() });
    revalidatePath('/admin');
    return { success: true, message: `User status updated to ${status}.` };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
}

export async function updateOrderStatus(userId: string, orderId: string, status: string) {
    try {
        const orderRef = adminDb.collection('users').doc(userId).collection('orders').doc(orderId);
        await orderRef.update({ orderStatus: status, updatedAt: new Date() });
        revalidatePath('/admin');
        return { success: true, message: `Order status updated to ${status}.` };
    } catch (error: any) {
        return { success: false, message: error.message };
    }
}

export async function updateInquiryStatus(inquiryId: string, status: string) {
    try {
        const inquiryRef = adminDb.collection('contactInquiries').doc(inquiryId);
        await inquiryRef.update({ status: status });
        revalidatePath('/admin');
        return { success: true, message: `Inquiry status updated to ${status}.` };
    } catch (error: any) {
        return { success: false, message: error.message };
    }
}

export async function upsertProduct(productData: ProductFormData) {
    try {
        const { id, images, ...data } = productData;
        
        const imageList = images.split('\n').map(s => s.trim()).filter(Boolean);

        const docData = {
            ...data,
            images: imageList,
            updatedAt: new Date(),
        };

        if (id) {
            // Update existing product
            const productRef = adminDb.collection('products').doc(id);
            await productRef.update(docData);
        } else {
            // Create new product
            const productRef = adminDb.collection('products').doc();
            await productRef.set({
                ...docData,
                id: productRef.id,
                createdAt: new Date(),
            });
        }
        revalidatePath('/admin');
        revalidatePath('/products');
        revalidatePath('/');
        return { success: true, message: `Product ${id ? 'updated' : 'created'} successfully.` };
    } catch (error: any) {
        const errorMessage = error.message?.toLowerCase() || '';
        if (errorMessage.includes('permission denied') || errorMessage.includes('access token')) {
             console.error('CRITICAL: upsertProduct failed due to a permissions issue. The App Hosting service account likely needs the "Cloud Datastore User" role in IAM.', error);
             return { success: false, message: 'Server Permission Error: The App Hosting service account is missing the "Cloud Datastore User" role. Please add this role in the Google Cloud IAM console.' };
        }
        console.error('Error in upsertProduct server action:', error);
        return { success: false, message: 'An unexpected error occurred while saving the product.' };
    }
}

export async function deleteProduct(productId: string) {
    try {
        await adminDb.collection('products').doc(productId).delete();
        revalidatePath('/admin');
        revalidatePath('/products');
        revalidatePath('/');
        return { success: true, message: 'Product deleted successfully.' };
    } catch (error: any) {
        const errorMessage = error.message?.toLowerCase() || '';
        if (errorMessage.includes('permission denied') || errorMessage.includes('access token')) {
            console.error('CRITICAL: deleteProduct failed due to a permissions issue. The App Hosting service account likely needs the "Cloud Datastore User" role in IAM.', error);
            return { success: false, message: 'Server Permission Error: The App Hosting service account is missing the "Cloud Datastore User" role. Please add this role in the Google Cloud IAM console.' };
        }
        console.error('Error in deleteProduct server action:', error);
        return { success: false, message: 'An unexpected error occurred while deleting the product.' };
    }
}

export async function upsertPlan(planData: PlanFormData) {
    try {
        const { id, features, ...data } = planData;
        
        const featureList = features.split('\n').map(s => s.trim()).filter(Boolean);

        const docData = {
            ...data,
            features: featureList,
            currency: 'NGN', // Always store as NGN
            updatedAt: new Date(),
        };

        if (id) {
            const planRef = adminDb.collection('plans').doc(id);
            await planRef.update(docData);
        } else {
            const planRef = adminDb.collection('plans').doc();
            await planRef.set({
                ...docData,
                id: planRef.id,
                createdAt: new Date(),
            });
        }
        revalidatePath('/admin');
        revalidatePath('/pricing');
        return { success: true, message: `Plan ${id ? 'updated' : 'created'} successfully.` };
    } catch (error: any) {
        const errorMessage = error.message?.toLowerCase() || '';
        if (errorMessage.includes('permission denied') || errorMessage.includes('access token')) {
            console.error('CRITICAL: upsertPlan failed due to a permissions issue. The App Hosting service account likely needs the "Cloud Datastore User" role in IAM.', error);
            return { success: false, message: 'Server Permission Error: The App Hosting service account is missing the "Cloud Datastore User" role. Please add this role in the Google Cloud IAM console.' };
        }
        console.error('Error in upsertPlan server action:', error);
        return { success: false, message: 'An unexpected error occurred while saving the plan.' };
    }
}

export async function deletePlan(planId: string) {
    try {
        await adminDb.collection('plans').doc(planId).delete();
        revalidatePath('/admin');
        revalidatePath('/pricing');
        return { success: true, message: 'Plan deleted successfully.' };
    } catch (error: any) {
       const errorMessage = error.message?.toLowerCase() || '';
        if (errorMessage.includes('permission denied') || errorMessage.includes('access token')) {
            console.error('CRITICAL: deletePlan failed due to a permissions issue. The App Hosting service account likely needs the "Cloud Datastore User" role in IAM.', error);
            return { success: false, message: 'Server Permission Error: The App Hosting service account is missing the "Cloud Datastore User" role. Please add this role in the Google Cloud IAM console.' };
        }
        console.error('Error in deletePlan server action:', error);
        return { success: false, message: 'An unexpected error occurred while deleting the plan.' };
    }
}
