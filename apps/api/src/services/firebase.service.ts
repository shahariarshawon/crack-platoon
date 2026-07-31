import { initializeApp, cert } from 'firebase-admin/app';
import { getMessaging } from 'firebase-admin/messaging';

let isFirebaseInitialized = false;

export function initFirebaseAdmin() {
  if (isFirebaseInitialized) return;

  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  let privateKey = process.env.FIREBASE_PRIVATE_KEY;

  if (projectId && clientEmail && privateKey) {
    try {
      privateKey = privateKey.replace(/\\n/g, '\n');
      initializeApp({
        credential: cert({
          projectId,
          clientEmail,
          privateKey,
        }),
      });
      isFirebaseInitialized = true;
      console.log('Firebase Admin initialized successfully');
    } catch (err) {
      console.warn('Failed to initialize Firebase Admin:', err);
    }
  } else {
    console.log('Firebase Admin skipped: missing project credentials in environment');
  }
}

export async function sendFCMPushNotification(
  token: string,
  title: string,
  body: string,
  data?: Record<string, string>
) {
  if (!isFirebaseInitialized || process.env.ENABLE_FCM_PUSH !== 'true') {
    return false;
  }
  try {
    await getMessaging().send({
      token,
      notification: { title, body },
      data,
    });
    return true;
  } catch (error) {
    console.warn(`FCM push error for token ${token}:`, error);
    return false;
  }
}
