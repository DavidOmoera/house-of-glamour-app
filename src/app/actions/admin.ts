
'use server';

import { revalidatePath } from 'next/cache';
import { getFirestore } from 'firebase-admin/firestore';
import { initializeAdminApp } from '@/lib/firebase-admin';
import { ProductFormData } from '@/lib/types';

export async function updateUserStatus(userId: string, status: 'active' | 'blocked') {
  try {
    const { db } = await initializeAdminApp();
    const userRef = db.collection('users').doc(userId);
    await userRef.update({ status: status, updatedAt: new Date() });
    revalidatePath('/admin');
    return { success: true, message: `User status updated to ${status}.` };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
}

export async function updateOrderStatus(userId: string, orderId: string, status: string) {
    try {
        const { db } = await initializeAdminApp();
        const orderRef = db.collection('users').doc(userId).collection('orders').doc(orderId);
        await orderRef.update({ orderStatus: status, updatedAt: new Date() });
        revalidatePath('/admin');
        return { success: true, message: `Order status updated to ${status}.` };
    } catch (error: any) {
        return { success: false, message: error.message };
    }
}

export async function updateInquiryStatus(inquiryId: string, status: string) {
    try {
        const { db } = await initializeAdminApp();
        const inquiryRef = db.collection('contactInquiries').doc(inquiryId);
        await inquiryRef.update({ status: status });
        revalidatePath('/admin');
        return { success: true, message: `Inquiry status updated to ${status}.` };
    } catch (error: any) {
        return { success: false, message: error.message };
    }
}

export async function upsertProduct(productData: ProductFormData) {
    try {
        await initializeAdminApp();
        const db = getFirestore();
        
        const { id, images, ...data } = productData;
        
        const imageList = images.split('\n').map(s => s.trim()).filter(Boolean);

        const docData = {
            ...data,
            images: imageList,
            updatedAt: new Date(),
        };

        if (id) {
            // Update existing product
            const productRef = db.collection('products').doc(id);
            await productRef.update(docData);
        } else {
            // Create new product
            const productRef = db.collection('products').doc();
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
        console.error('upsertProduct error:', error);
        return { success: false, message: error.message };
    }
}

export async function deleteProduct(productId: string) {
    try {
        const { db } = await initializeAdminApp();
        await db.collection('products').doc(productId).delete();
        revalidatePath('/admin');
        revalidatePath('/products');
        revalidatePath('/');
        return { success: true, message: 'Product deleted successfully.' };
    } catch (error: any) {
        return { success: false, message: error.message };
    }
}
