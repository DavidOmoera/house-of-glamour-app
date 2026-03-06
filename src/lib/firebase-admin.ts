
import { credential } from 'firebase-admin';
import { getApps, initializeApp, getApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

export async function initializeAdminApp() {
    const apps = getApps();
    if (apps.length > 0) {
        return {
            app: getApp(),
            db: getFirestore(),
        };
    }

    try {
        // This will use Application Default Credentials
        // which are automatically available in the Firebase Studio environment.
        const app = initializeApp();
        const db = getFirestore(app);
        return { app, db };
    } catch (e: any) {
        console.error('Failed to initialize Firebase Admin SDK with default credentials:', e);
        
        // As a fallback for different environments (like Vercel), check for the env var.
        try {
            if (process.env.SERVICE_ACCOUNT_KEY_JSON) {
                const serviceAccount = JSON.parse(process.env.SERVICE_ACCOUNT_KEY_JSON);
                const app = initializeApp({
                    credential: credential.cert(serviceAccount),
                });
                const db = getFirestore(app);
                return { app, db };
            }
        } catch (e2: any) {
            console.error('Failed to initialize Firebase Admin SDK with env var:', e2);
        }

        throw new Error('Failed to initialize Firebase Admin SDK. Ensure your server environment is configured with the correct Firebase service account credentials.');
    }
}
