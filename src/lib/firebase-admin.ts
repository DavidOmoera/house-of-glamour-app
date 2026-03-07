
import { credential } from 'firebase-admin';
import { getApps, initializeApp, getApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

export async function initializeAdminApp() {
    // If an app is already initialized, return its services.
    if (getApps().length) {
        return { app: getApp(), db: getFirestore() };
    }

    // Otherwise, initialize a new app.
    // The credentials will be automatically discovered by the SDK
    // in this hosting environment (Application Default Credentials).
    const app = initializeApp();
    const db = getFirestore(app);
    return { app, db };
}
