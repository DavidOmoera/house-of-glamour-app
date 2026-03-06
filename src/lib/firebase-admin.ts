
import { credential } from 'firebase-admin';
import { getApps, initializeApp, getApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

export async function initializeAdminApp() {
    if (getApps().length) {
        return { app: getApp(), db: getFirestore() };
    }

    // Try to initialize using the service account from environment variables.
    // This is a common pattern for platforms like Vercel or for local development.
    if (process.env.SERVICE_ACCOUNT_KEY_JSON) {
        try {
            const serviceAccount = JSON.parse(process.env.SERVICE_ACCOUNT_KEY_JSON);
            const app = initializeApp({
                credential: credential.cert(serviceAccount),
            });
            const db = getFirestore(app);
            return { app, db };
        } catch (e) {
            console.error('Failed to initialize Firebase Admin SDK with SERVICE_ACCOUNT_KEY_JSON.', e);
        }
    }

    // As a fallback, try to use Application Default Credentials (ADC).
    // This works automatically in many Google Cloud environments (Cloud Run, Functions, etc.).
    try {
        const app = initializeApp();
        const db = getFirestore(app);
        return { app, db };
    } catch (e) {
        console.error('Failed to initialize Firebase Admin SDK with Application Default Credentials.', e);
    }

    throw new Error('Failed to initialize Firebase Admin SDK. Ensure your environment is configured with either the SERVICE_ACCOUNT_KEY_JSON environment variable or Application Default Credentials.');
}
