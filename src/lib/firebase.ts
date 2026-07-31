import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore, collection, doc, setDoc, getDoc, getDocs } from 'firebase/firestore';
import { KeyStatus, FirebaseConfig } from '../types';

let dbInstance: any = null;
let isConfigured = false;

export function initFirebase(customConfig?: FirebaseConfig) {
  try {
    const apiKey = customConfig?.apiKey || import.meta.env.VITE_FIREBASE_API_KEY;
    const projectId = customConfig?.projectId || import.meta.env.VITE_FIREBASE_PROJECT_ID;

    if (!apiKey || !projectId) {
      console.log('Firebase credentials not set in environment or config. Using local persistence fallback.');
      isConfigured = false;
      return null;
    }

    const firebaseConfig = {
      apiKey: apiKey,
      authDomain: customConfig?.authDomain || import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || `${projectId}.firebaseapp.com`,
      projectId: projectId,
      storageBucket: customConfig?.storageBucket || import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || `${projectId}.appspot.com`,
      messagingSenderId: customConfig?.messagingSenderId || import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
      appId: customConfig?.appId || import.meta.env.VITE_FIREBASE_APP_ID || '',
    };

    const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    dbInstance = getFirestore(app);
    isConfigured = true;
    console.log('Firebase Firestore successfully initialized!');
    return dbInstance;
  } catch (err) {
    console.warn('Firebase initialization warning:', err);
    isConfigured = false;
    return null;
  }
}

export function isFirebaseConfigured(): boolean {
  if (!dbInstance) {
    initFirebase();
  }
  return isConfigured;
}

export async function syncKeysToFirestore(keys: KeyStatus[], masterApiKey: string, collectionName = 'api_keys_rotator') {
  if (!dbInstance) initFirebase();
  if (!dbInstance) throw new Error('Firebase Firestore is not configured');

  try {
    const docRef = doc(dbInstance, collectionName, 'current_state');
    await setDoc(docRef, {
      masterApiKey,
      keys: keys.map(k => ({
        id: k.id,
        key: k.key,
        fullKey: k.fullKey,
        provider: k.provider,
        active: k.active,
        useCount: k.useCount,
        maxRequests: k.maxRequests,
        lastError: k.lastError,
        lastUsedAt: k.lastUsedAt,
        createdAt: k.createdAt
      })),
      updatedAt: new Date().toISOString()
    }, { merge: true });

    return true;
  } catch (err) {
    console.error('Failed to sync keys to Firestore:', err);
    throw err;
  }
}

export async function loadKeysFromFirestore(collectionName = 'api_keys_rotator') {
  if (!dbInstance) initFirebase();
  if (!dbInstance) return null;

  try {
    const docRef = doc(dbInstance, collectionName, 'current_state');
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data();
    }
  } catch (err) {
    console.error('Failed to load keys from Firestore:', err);
  }
  return null;
}
