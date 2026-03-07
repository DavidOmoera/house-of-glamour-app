
import { getApps, initializeApp, getApp, App } from 'firebase-admin/app';
import { getFirestore, Firestore } from 'firebase-admin/firestore';
import { getAuth, Auth } from 'firebase-admin/auth';

let app: App;
if (getApps().length === 0) {
  // In a trusted server environment, initializeApp() with no arguments
  // uses Google Application Default Credentials.
  app = initializeApp();
} else {
  app = getApp();
}

const adminDb: Firestore = getFirestore(app);
const adminAuth: Auth = getAuth(app);

export { app as adminApp, adminDb, adminAuth };
