
import { credential } from 'firebase-admin';
import { getApps, initializeApp, getApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

// IMPORTANT: Path to service account key
// Download from Firebase Console > Project Settings > Service Accounts > Generate new private key
// and place it in the root of your project.
// Make sure to add this file to .gitignore
const SERVICE_ACCOUNT_KEY_PATH = './serviceAccountKey.json';

export async function initializeAdminApp() {
    const apps = getApps();
    if (apps.length > 0) {
        return {
            app: getApp(),
            db: getFirestore(),
        };
    }

    try {
        const serviceAccount = await import(SERVICE_ACCOUNT_KEY_PATH);
        const app = initializeApp({
            credential: credential.cert(serviceAccount),
        });
        const db = getFirestore(app);
        return { app, db };
    } catch (e) {
        console.error(
        `Error: Could not load the service account key. Make sure you have downloaded the service account key from the Firebase console and placed it at the root of the project with the name "serviceAccountKey.json".`,
        e
        );
        throw new Error('Failed to initialize Firebase Admin SDK.');
    }
}
