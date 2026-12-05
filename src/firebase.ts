import { initializeApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
} from "firebase/auth";
import {
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import firebaseConfig from "../firebase-applet-config.json";

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

export enum OperationType {
  CREATE = "create",
  UPDATE = "update",
  DELETE = "delete",
  LIST = "list",
  GET = "get",
  WRITE = "write",
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error("Firestore Error: ", JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, "test", "connection"));
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes("the client is offline")
    ) {
      console.error("Please check your Firebase configuration.");
    }
  }
}
void testConnection();

export interface StudentProfileDoc {
  uid: string;
  name: string;
  email: string;
  photoUrl: string;
  selectedClass: number;
  collegeCourse: string;
  classDetail: string;
  score: number;
  streak: number;
  lastStudyDate: string;
  bookmarks: string[];
  completedChapters: string[];
}

function clampInt(val: number, min: number, max: number): number {
  const n = Math.floor(Number(val));
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, n));
}

function sanitizeStringArray(arr: string[]): string[] {
  return Array.from(new Set(arr))
    .filter((item) => typeof item === "string" && item.trim().length > 0)
    .slice(0, 200)
    .map((item) => item.slice(0, 180));
}

export async function signInWithGmailPopup() {
  return signInWithPopup(auth, googleProvider);
}

export async function signOutFirebase() {
  await signOut(auth);
}

export async function syncOrCreateStudentProfile(
  uid: string,
  defaults: Omit<StudentProfileDoc, "uid">
): Promise<void> {
  const path = `students/${uid}`;
  const ref = doc(db, "students", uid);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        uid: uid.slice(0, 128),
        name: (defaults.name.trim() || "Student").slice(0, 80),
        email: defaults.email.trim().slice(0, 160),
        photoUrl: defaults.photoUrl.trim().slice(0, 500),
        selectedClass: clampInt(defaults.selectedClass, 1, 16),
        collegeCourse: defaults.collegeCourse.trim().slice(0, 80),
        classDetail: defaults.classDetail.trim().slice(0, 80),
        score: clampInt(defaults.score, 0, 1000000),
        streak: clampInt(defaults.streak, 1, 10000),
        lastStudyDate: defaults.lastStudyDate.slice(0, 20),
        bookmarks: sanitizeStringArray(defaults.bookmarks),
        completedChapters: sanitizeStringArray(defaults.completedChapters),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateStudentProfile(
  uid: string,
  patch: Partial<
    Pick<
      StudentProfileDoc,
      | "name"
      | "photoUrl"
      | "selectedClass"
      | "collegeCourse"
      | "classDetail"
      | "score"
      | "streak"
      | "lastStudyDate"
      | "bookmarks"
      | "completedChapters"
    >
  >
): Promise<void> {
  const path = `students/${uid}`;
  const ref = doc(db, "students", uid);
  const cleanPatch: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };

  if (patch.name !== undefined) {
    cleanPatch.name = (patch.name.trim() || "Student").slice(0, 80);
  }
  if (patch.photoUrl !== undefined) {
    cleanPatch.photoUrl = patch.photoUrl.trim().slice(0, 500);
  }
  if (patch.selectedClass !== undefined) {
    cleanPatch.selectedClass = clampInt(patch.selectedClass, 1, 16);
  }
  if (patch.collegeCourse !== undefined) {
    cleanPatch.collegeCourse = patch.collegeCourse.trim().slice(0, 80);
  }
  if (patch.classDetail !== undefined) {
    cleanPatch.classDetail = patch.classDetail.trim().slice(0, 80);
  }
  if (patch.score !== undefined) {
    cleanPatch.score = clampInt(patch.score, 0, 1000000);
  }
  if (patch.streak !== undefined) {
    cleanPatch.streak = clampInt(patch.streak, 1, 10000);
  }
  if (patch.lastStudyDate !== undefined) {
    cleanPatch.lastStudyDate = patch.lastStudyDate.slice(0, 20);
  }
  if (patch.bookmarks !== undefined) {
    cleanPatch.bookmarks = sanitizeStringArray(patch.bookmarks);
  }
  if (patch.completedChapters !== undefined) {
    cleanPatch.completedChapters = sanitizeStringArray(patch.completedChapters);
  }

  try {
    await updateDoc(ref, cleanPatch);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeStudentProfile(
  uid: string,
  onData: (profile: StudentProfileDoc | null) => void,
  onError?: (err: Error) => void
) {
  const path = `students/${uid}`;
  const ref = doc(db, "students", uid);
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      const d = snap.data();
      onData({
        uid: String(d.uid || uid),
        name: String(d.name || "Student"),
        email: String(d.email || ""),
        photoUrl: String(d.photoUrl || ""),
        selectedClass: clampInt(Number(d.selectedClass || 10), 1, 16),
        collegeCourse: typeof d.collegeCourse === "string" ? d.collegeCourse.slice(0, 80) : "",
        classDetail: typeof d.classDetail === "string" ? d.classDetail.slice(0, 80) : "",
        score: clampInt(Number(d.score || 0), 0, 1000000),
        streak: clampInt(Number(d.streak || 1), 1, 10000),
        lastStudyDate: String(d.lastStudyDate || ""),
        bookmarks: Array.isArray(d.bookmarks)
          ? d.bookmarks.filter((x): x is string => typeof x === "string")
          : [],
        completedChapters: Array.isArray(d.completedChapters)
          ? d.completedChapters.filter((x): x is string => typeof x === "string")
          : [],
      });
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}
