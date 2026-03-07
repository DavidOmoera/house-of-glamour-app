
import admin from 'firebase-admin';
import { getFirestore } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';

// This pattern prevents re-initialization during hot-reloads in development
// and ensures a single, stable instance of the Admin SDK.
if (!admin.apps.length) {
  // Using applicationDefault() is the standard and most secure way for
  // server environments like Firebase App Hosting to authenticate.
  admin.initializeApp({
    credential: admin.credential.applicationDefault(),
  });
}

// These are now initialized from the single, shared admin app instance.
const adminDb = getFirestore();
const adminAuth = getAuth();

export { adminDb, adminAuth };
