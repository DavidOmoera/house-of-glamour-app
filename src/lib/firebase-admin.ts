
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
        // Vercel environment variable for Service Account
        if (process.env.SERVICE_ACCOUNT_KEY_JSON) {
            const serviceAccount = JSON.parse(process.env.SERVICE_ACCOUNT_KEY_JSON);
            const app = initializeApp({
                credential: credential.cert(serviceAccount),
            });
            const db = getFirestore(app);
            return { app, db };
        }

        // Local development: Fallback to serviceAccountKey.json file
        const serviceAccount = (await import('../../../serviceAccountKey.json')).default;
        const app = initializeApp({
            credential: credential.cert(serviceAccount),
        });
        const db = getFirestore(app);
        return { app, db };

    } catch (e: any) {
        if (e.code === 'MODULE_NOT_FOUND' && !process.env.SERVICE_ACCOUNT_KEY_JSON) {
             console.error(
                `Error: Could not load the service account key. For local development, make sure you have downloaded the service account key from the Firebase console and placed it at the root of the project with the name "serviceAccountKey.json". For production on Vercel, ensure the SERVICE_ACCOUNT_KEY_JSON environment variable is set.`
            );
        } else {
            console.error('Failed to initialize Firebase Admin SDK:', e);
        }
       
        throw new Error('Failed to initialize Firebase Admin SDK.');
    }
}
