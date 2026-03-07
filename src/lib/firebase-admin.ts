
import { getApps, initializeApp, getApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { firebaseConfig } from '@/firebase/config';

export async function initializeAdminApp() {
    // If an app is already initialized, return its services.
    if (getApps().length) {
        return { app: getApp(), db: getFirestore() };
    }

    // Explicitly provide the project ID to the Admin SDK.
    // It will still use Application Default Credentials to authenticate,
    // but this removes any ambiguity about which project to use.
    const app = initializeApp({
        projectId: firebaseConfig.projectId,
    });
    
    const db = getFirestore(app);
    return { app, db };
}
