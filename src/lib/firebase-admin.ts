
import admin from 'firebase-admin';
import { getFirestore } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';
import { firebaseConfig } from '@/firebase/config';

// This pattern prevents re-initialization during hot-reloads in development
// and ensures a single, stable instance of the Admin SDK.
if (!admin.apps.length) {
  // Using applicationDefault() is the standard and most secure way for
  // server environments like Firebase App Hosting to authenticate. By explicitly
  // providing the projectId, we remove any ambiguity that might cause auth to fail.
  admin.initializeApp({
    credential: admin.credential.applicationDefault(),
    projectId: firebaseConfig.projectId,
  });
}

// These are now initialized from the single, shared admin app instance.
const adminDb = getFirestore();
const adminAuth = getAuth();

export { adminDb, adminAuth };
