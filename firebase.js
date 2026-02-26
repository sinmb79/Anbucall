import { initializeApp, getApps } from "firebase/app";
import {
  deleteDoc,
  doc,
  getDoc,
  getFirestore,
  onSnapshot,
  serverTimestamp,
  setDoc
} from "firebase/firestore";
import { getDownloadURL, getStorage, ref, uploadBytes } from "firebase/storage";

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID
};

const requiredKeys = ["apiKey", "authDomain", "projectId", "storageBucket", "messagingSenderId", "appId"];

export const firebaseReady = requiredKeys.every((k) => !!firebaseConfig[k]);

let db = null;
let storage = null;
if (firebaseReady) {
  const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  db = getFirestore(app);
  storage = getStorage(app);
}

export { db, storage };

export async function createPairSession(pairCode, deviceId) {
  if (!firebaseReady || !db) return { ok: false, reason: "firebase_not_ready" };
  const ref = doc(db, "pairSessions", pairCode);
  const snap = await getDoc(ref);
  if (snap.exists()) return { ok: false, reason: "code_exists" };
  await setDoc(ref, {
    pairCode,
    familyDeviceId: deviceId,
    parentDeviceId: null,
    sharedState: null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    updatedBy: deviceId
  });
  return { ok: true };
}

export async function replacePairSession({ previousPairCode, nextPairCode, deviceId }) {
  if (!firebaseReady || !db) return { ok: false, reason: "firebase_not_ready" };
  if (!nextPairCode) return { ok: false, reason: "invalid_code" };

  const nextRef = doc(db, "pairSessions", nextPairCode);
  const nextSnap = await getDoc(nextRef);
  if (nextSnap.exists()) return { ok: false, reason: "code_exists" };

  await setDoc(nextRef, {
    pairCode: nextPairCode,
    familyDeviceId: deviceId,
    parentDeviceId: null,
    sharedState: null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    updatedBy: deviceId
  });

  if (previousPairCode && previousPairCode !== nextPairCode) {
    const previousRef = doc(db, "pairSessions", previousPairCode);
    await deleteDoc(previousRef);
  }

  return { ok: true };
}

export async function joinPairSession(pairCode, deviceId) {
  if (!firebaseReady || !db) return { ok: false, reason: "firebase_not_ready" };
  const ref = doc(db, "pairSessions", pairCode);
  const snap = await getDoc(ref);
  if (!snap.exists()) return { ok: false, reason: "not_found" };
  const data = snap.data();
  if (data.parentDeviceId && data.parentDeviceId !== deviceId) return { ok: false, reason: "already_joined" };
  await setDoc(
    ref,
    {
      parentDeviceId: deviceId,
      updatedAt: serverTimestamp(),
      updatedBy: deviceId
    },
    { merge: true }
  );
  return { ok: true };
}

export function subscribePairSession(pairCode, callback) {
  if (!firebaseReady || !db) return () => {};
  const ref = doc(db, "pairSessions", pairCode);
  return onSnapshot(ref, (snap) => {
    callback(snap.exists() ? snap.data() : null);
  });
}

export async function pushSharedState(pairCode, deviceId, payload) {
  if (!firebaseReady || !db) return;
  const ref = doc(db, "pairSessions", pairCode);
  await setDoc(
    ref,
    {
      sharedState: payload,
      updatedAt: serverTimestamp(),
      updatedBy: deviceId
    },
    { merge: true }
  );
}

export async function uploadGreetingVideo({ pairCode, deviceId, role, uri }) {
  if (!firebaseReady || !storage) return { ok: false, reason: "firebase_not_ready" };
  const path = `pairSessions/${pairCode}/greetings/${role}_${Date.now()}.mp4`;
  const fileRef = ref(storage, path);
  const response = await fetch(uri);
  const blob = await response.blob();
  await uploadBytes(fileRef, blob, { contentType: "video/mp4" });
  const downloadUrl = await getDownloadURL(fileRef);
  return { ok: true, downloadUrl, path };
}

export async function uploadCriticalPhoto({ pairCode, deviceId, uri }) {
  if (!firebaseReady || !storage) return { ok: false, reason: "firebase_not_ready" };
  const path = `pairSessions/${pairCode}/critical/photo_${Date.now()}.jpg`;
  const fileRef = ref(storage, path);
  const response = await fetch(uri);
  const blob = await response.blob();
  await uploadBytes(fileRef, blob, { contentType: "image/jpeg" });
  const downloadUrl = await getDownloadURL(fileRef);
  return { ok: true, downloadUrl, path };
}

export async function savePushToken({ pairCode, role, token, tokenType = "expo", deviceId }) {
  if (!firebaseReady || !db || !pairCode || !token) return;
  const ref = doc(db, "pairSessions", pairCode);
  const rolePrefix = role === "child" ? "family" : "parent";
  const suffix = tokenType === "fcm" ? "FcmToken" : "ExpoToken";
  const field = `${rolePrefix}${suffix}`;
  await setDoc(
    ref,
    {
      [field]: token,
      updatedAt: serverTimestamp(),
      updatedBy: deviceId
    },
    { merge: true }
  );
}
