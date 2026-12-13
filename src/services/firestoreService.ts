import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  limit,
  serverTimestamp,
  increment,
  Timestamp,
} from 'firebase/firestore';
import { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { SavedReport, SearchExecutionResponse, SearchResultItem, UserProfile } from '../types/avesta';

function toMillis(val: unknown): number {
  if (val instanceof Timestamp) {
    return val.toMillis();
  }
  if (val && typeof val === 'object' && 'seconds' in val && typeof (val as { seconds: unknown }).seconds === 'number') {
    return (val as { seconds: number }).seconds * 1000;
  }
  return Date.now();
}

export async function ensureUserProfile(user: User, preferredName?: string): Promise<UserProfile> {
  const userPath = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);

  try {
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      const data = snap.data();
      return {
        uid: String(data.uid ?? user.uid),
        email: String(data.email ?? user.email ?? ''),
        displayName: String(data.displayName ?? preferredName ?? 'کاربر اَوِستا'),
        totalSearches: Number(data.totalSearches ?? 0),
        totalPhonesFound: Number(data.totalPhonesFound ?? 0),
        createdAtMs: toMillis(data.createdAt),
        updatedAtMs: toMillis(data.updatedAt),
      };
    }

    const cleanName = (preferredName || user.displayName || user.email?.split('@')[0] || 'کاربر اَوِستا')
      .trim()
      .slice(0, 100);
    const cleanEmail = (user.email || 'user@avesta.local').trim().slice(0, 256);

    await setDoc(userRef, {
      uid: user.uid,
      email: cleanEmail,
      displayName: cleanName,
      totalSearches: 0,
      totalPhonesFound: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return {
      uid: user.uid,
      email: cleanEmail,
      displayName: cleanName,
      totalSearches: 0,
      totalPhonesFound: 0,
      createdAtMs: Date.now(),
      updatedAtMs: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export async function updateUserDisplayName(uid: string, displayName: string): Promise<void> {
  const cleanName = displayName.trim().slice(0, 100);
  if (!cleanName) return;

  const userPath = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      displayName: cleanName,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, userPath);
  }
}

function sanitizeResultsForFirestore(results: SearchResultItem[]): Array<Record<string, unknown>> {
  return results.slice(0, 35).map((item, idx) => ({
    id: String(item.id || `res_${idx + 1}`).slice(0, 64),
    title: String(item.title || '').slice(0, 180),
    phoneNumbers: (item.phoneNumbers || []).slice(0, 4).map((p) => String(p).slice(0, 20)),
    priceText: String(item.priceText || 'توافقی / تماس بگیرید').slice(0, 80),
    priceNumeric: typeof item.priceNumeric === 'number' && Number.isFinite(item.priceNumeric) ? item.priceNumeric : null,
    sellerName: String(item.sellerName || 'فروشنده معتبر').slice(0, 100),
    city: String(item.city || 'ایران').slice(0, 60),
    availability: String(item.availability || 'موجود').slice(0, 30),
    specsSummary: String(item.specsSummary || '').slice(0, 350),
    sourceDomain: String(item.sourceDomain || '').slice(0, 100),
    sourceName: String(item.sourceName || '').slice(0, 100),
    sourceUrl: String(item.sourceUrl || '').slice(0, 500),
    imageUrl: item.imageUrl ? String(item.imageUrl).slice(0, 500) : null,
    publishedAtText: String(item.publishedAtText || '').slice(0, 40),
    orderIndex: idx,
  }));
}

export async function saveSearchReport(
  uid: string,
  payload: SearchExecutionResponse
): Promise<SavedReport> {
  const reportsPath = `users/${uid}/reports`;
  const cleanResults = sanitizeResultsForFirestore(payload.results);
  const cleanCategory = (payload.category || '').trim().slice(0, 60);
  const cleanQuery = payload.query.trim().slice(0, 200);
  const cleanSummary = (payload.summary || '').trim().slice(0, 2000);

  const docData: Record<string, unknown> = {
    ownerId: uid,
    query: cleanQuery,
    category: cleanCategory,
    totalResults: Math.min(100, Math.max(0, cleanResults.length)),
    phonesCount: Math.min(200, Math.max(0, payload.phonesCount)),
    platformsScanned: Math.min(50, Math.max(0, payload.platformsScanned)),
    summary: cleanSummary,
    results: cleanResults,
    createdAt: serverTimestamp(),
  };

  try {
    const docRef = await addDoc(collection(db, 'users', uid, 'reports'), docData);

    await updateDoc(doc(db, 'users', uid), {
      totalSearches: increment(1),
      totalPhonesFound: increment(Math.min(200, Math.max(0, payload.phonesCount))),
      updatedAt: serverTimestamp(),
    });

    return {
      id: docRef.id,
      ownerId: uid,
      query: cleanQuery,
      category: cleanCategory,
      totalResults: cleanResults.length,
      phonesCount: payload.phonesCount,
      platformsScanned: payload.platformsScanned,
      summary: cleanSummary,
      results: payload.results.slice(0, 35),
      createdAtMs: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, reportsPath);
  }
}

export async function listUserReports(uid: string): Promise<SavedReport[]> {
  const reportsPath = `users/${uid}/reports`;
  try {
    const q = query(
      collection(db, 'users', uid, 'reports'),
      where('ownerId', '==', uid),
      limit(50)
    );
    const snap = await getDocs(q);
    const list: SavedReport[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ownerId: String(data.ownerId ?? uid),
        query: String(data.query ?? ''),
        category: typeof data.category === 'string' ? data.category : '',
        totalResults: Number(data.totalResults ?? 0),
        phonesCount: Number(data.phonesCount ?? 0),
        platformsScanned: Number(data.platformsScanned ?? 20),
        summary: String(data.summary ?? ''),
        results: Array.isArray(data.results) ? (data.results as SearchResultItem[]) : [],
        createdAtMs: toMillis(data.createdAt),
      };
    });

    list.sort((a, b) => b.createdAtMs - a.createdAtMs);
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, reportsPath);
  }
}

export async function deleteUserReport(uid: string, reportId: string): Promise<void> {
  const docPath = `users/${uid}/reports/${reportId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'reports', reportId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}
