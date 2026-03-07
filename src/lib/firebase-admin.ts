
import { getApps, initializeApp, getApp, App } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { firebaseConfig } from '@/firebase/config';

// A single, memoized instance of the initialized app.
let adminApp: App | null = null;

export async function initializeAdminApp() {
    // If an app is already initialized, return its services.
    if (getApps().length) {
        if (!adminApp) {
            adminApp = getApp();
        }
        return { app: adminApp, db: getFirestore(adminApp) };
    }

    // According to Firebase documentation for hosted environments (like this one),
    // initializeApp() should be called with no arguments. It will automatically
    // use the project's Application Default Credentials.
    // However, explicitly providing the projectId can resolve some auth issues.
    try {
        adminApp = initializeApp({
            projectId: firebaseConfig.projectId,
        });
        const db = getFirestore(adminApp);
        return { app: adminApp, db };
    } catch (error: any) {
        // This will provide a more detailed error if the initialization itself fails.
        console.error("CRITICAL: Firebase Admin SDK initialization failed.", error);
        // Re-throw the error to ensure the server action fails clearly.
        throw new Error(`Firebase Admin SDK could not be initialized: ${error.message}`);
    }
}
