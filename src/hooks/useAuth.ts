import { useEffect, useState, useCallback } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  updateProfile,
  signOut,
} from 'firebase/auth';
import { auth } from '../lib/firebase';
import { ensureUserProfile, updateUserDisplayName } from '../services/firestoreService';
import { UserProfile } from '../types/avesta';

export function mapFirebaseAuthError(error: unknown): string {
  const code =
    error && typeof error === 'object' && 'code' in error
      ? String((error as { code: unknown }).code)
      : '';

  switch (code) {
    case 'auth/invalid-email':
      return 'فرمت ایمیل واردشده معتبر نیست.';
    case 'auth/user-disabled':
      return 'این حساب کاربری غیرفعال شده است.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'ایمیل یا رمز عبور اشتباه است.';
    case 'auth/email-already-in-use':
      return 'این ایمیل قبلاً ثبت شده است. لطفاً وارد حساب خود شوید.';
    case 'auth/weak-password':
      return 'رمز عبور باید حداقل ۶ کاراکتر باشد.';
    case 'auth/too-many-requests':
      return 'تعداد تلاش‌ها بیش از حد مجاز بوده است. لطفاً چند دقیقه صبر کنید.';
    case 'auth/operation-not-allowed':
      return 'ورود با ایمیل و رمز عبور در کنسول Firebase پروژه فعال نشده است. لطفاً از بخش Authentication > Sign-in method در کنسول Firebase گزینه Email/Password را فعال کنید یا از ورود با گوگل استفاده نمایید.';
    case 'auth/popup-closed-by-user':
      return 'پنجره ورود گوگل توسط شما بسته شد.';
    case 'auth/network-request-failed':
      return 'خطای ارتباط با شبکه. لطفاً اتصال اینترنت خود را بررسی کنید.';
    default:
      return error instanceof Error ? error.message : 'خطا در احراز هویت رخ داد.';
  }
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const syncProfile = useCallback(async (firebaseUser: User, preferredName?: string) => {
    try {
      const p = await ensureUserProfile(firebaseUser, preferredName);
      setProfile(p);
    } catch (err) {
      console.error('Profile sync failed:', err);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        await syncProfile(firebaseUser);
      } else {
        setProfile(null);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, [syncProfile]);

  const loginWithEmail = useCallback(async (email: string, password: string) => {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    await syncProfile(cred.user);
    return cred.user;
  }, [syncProfile]);

  const registerWithEmail = useCallback(
    async (fullName: string, email: string, password: string) => {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      const cleanName = fullName.trim();
      if (cleanName) {
        await updateProfile(cred.user, { displayName: cleanName });
      }
      await syncProfile(cred.user, cleanName);
      return cred.user;
    },
    [syncProfile]
  );

  const loginWithGoogle = useCallback(async () => {
    const provider = new GoogleAuthProvider();
    const cred = await signInWithPopup(auth, provider);
    await syncProfile(cred.user);
    return cred.user;
  }, [syncProfile]);

  const refreshProfile = useCallback(async () => {
    if (auth.currentUser) {
      await syncProfile(auth.currentUser);
    }
  }, [syncProfile]);

  const changeDisplayName = useCallback(
    async (newName: string) => {
      if (!auth.currentUser) return;
      const clean = newName.trim();
      if (!clean) return;
      await updateProfile(auth.currentUser, { displayName: clean });
      await updateUserDisplayName(auth.currentUser.uid, clean);
      await syncProfile(auth.currentUser, clean);
    },
    [syncProfile]
  );

  const logout = useCallback(async () => {
    await signOut(auth);
    setProfile(null);
  }, []);

  return {
    user,
    profile,
    authReady,
    loginWithEmail,
    registerWithEmail,
    loginWithGoogle,
    refreshProfile,
    changeDisplayName,
    logout,
  };
}
