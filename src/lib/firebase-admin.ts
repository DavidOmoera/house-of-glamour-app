
import { getApps, initializeApp, getApp, App } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

// A promise-based singleton to ensure initialization only runs once.
let adminAppPromise: Promise<{ app: App; db: ReturnType<typeof getFirestore> }> | null = null;

export function initializeAdminApp() {
    if (!adminAppPromise) {
        adminAppPromise = (async () => {
            try {
                // Check if the app is already initialized. If not, initialize it.
                // In a trusted server environment, initializeApp() with no arguments
                // uses Google Application Default Credentials.
                const app = getApps().length
                  ? getApp()
                  : initializeApp();
                
                const db = getFirestore(app);
                return { app, db };
            } catch (error: any) {
                console.error("CRITICAL: Firebase Admin SDK initialization failed.", error);
                
                // Reset the promise on failure to allow for subsequent retries.
                adminAppPromise = null;
                
                // Re-throw a more informative error to ensure the server action fails clearly.
                throw new Error(`Firebase Admin SDK could not be initialized: ${error.message}`);
            }
        })();
    }
    return adminAppPromise;
}
