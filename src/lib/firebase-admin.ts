
import { initializeApp, getApps, App, applicationDefault } from 'firebase-admin/app';
import { getFirestore, Firestore } from 'firebase-admin/firestore';
import { getAuth, Auth } from 'firebase-admin/auth';

let adminApp: App;

if (!getApps().length) {
  // Explicitly initialize with Application Default Credentials.
  // This is the most robust method for server environments like Firebase App Hosting.
  adminApp = initializeApp({
    credential: applicationDefault(),
  });
} else {
  // If an app is already initialized, get that instance.
  // This is to prevent re-initialization during hot-reloads in development.
  adminApp = getApps()[0];
}

const adminDb: Firestore = getFirestore(adminApp);
const adminAuth: Auth = getAuth(adminApp);

export { adminApp, adminDb, adminAuth };
