import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  deleteUser,
  User as FirebaseUser,
} from 'firebase/auth';
import { doc, getDoc, deleteDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';

interface User {
  id: string;
  email: string;
  name: string;
  username?: string;
  country?: string;
  points: number;
  role: string;
  level: number;
  totalXp: number;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, username: string) => Promise<void>;
  logout: () => void;
  deleteAccount: () => Promise<void>;
  loading: boolean;
  error: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};

async function fetchUserProfile(uid: string, email: string, displayName: string | null): Promise<User> {
  // Read username from profile_info/main (document ID is always "main" per Firestore security rules)
  let username: string | undefined;
  try {
    const profileSnap = await getDoc(doc(db, 'users', uid, 'profile_info', 'main'));
    if (profileSnap.exists()) username = profileSnap.data().username ?? undefined;
  } catch {
    throw new Error('Could not load your profile.');
  }

  // Read level and totalXp from social_public/{uid} (readable by any signed-in user)
  let level = 1;
  let totalXp = 0;
  try {
    const socialSnap = await getDoc(doc(db, 'social_public', uid));
    if (socialSnap.exists()) {
      const d = socialSnap.data();
      level = d.level ?? 1;
      totalXp = d.totalXp ?? 0;
    }
  } catch {
    throw new Error('Could not load your progression.');
  }

  // Read coins/points from progress/main
  let points = 0;
  try {
    const progressSnap = await getDoc(doc(db, 'users', uid, 'progress', 'main'));
    if (progressSnap.exists()) {
      points = progressSnap.data().coinsBalance ?? 0;
    }
  } catch {
    throw new Error('Could not load your coins.');
  }

  return {
    id: uid,
    email,
    name: displayName ?? email,
    username,
    points,
    role: 'user',
    level,
    totalXp,
  };
}

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      try {
        if (firebaseUser) {
          const profile = await fetchUserProfile(
            firebaseUser.uid,
            firebaseUser.email ?? '',
            firebaseUser.displayName,
          );
          setUser(profile);
          setError(null);
        } else {
          setUser(null);
          setError(null);
        }
      } catch {
        setUser(null);
        setError('Could not load your profile. Please try again.');
      } finally {
        setLoading(false);
      }
    });
    return unsub;
  }, []);

  const login = async (email: string, password: string) => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
      setError(null);
    } catch {
      throw new Error('Invalid email or password.');
    }
  };

  const register = async (name: string, email: string, password: string, username: string) => {
    let firebaseUser: FirebaseUser | null = null;

    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      firebaseUser = result.user;
      await updateProfile(firebaseUser, { displayName: name });
      const idToken = await firebaseUser.getIdToken();

      // Create profile via Cloudflare Function (bypasses ad-blocker blocking firestore.googleapis.com)
      const profileResponse = await fetch('/api/profile/username', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, idToken }),
      });
      if (!profileResponse.ok) {
        throw new Error('Profile setup failed. Please try again.');
      }

      // onAuthStateChanged fires before updateProfile sets displayName, so user.name ends up as
      // the email. Override that here with the actual chosen username.
      setUser({
        id: firebaseUser.uid,
        email: firebaseUser.email ?? '',
        name,
        username: username.trim() || undefined,
        points: 0,
        role: 'user',
        level: 1,
        totalXp: 0,
      });
      setError(null);
    } catch (err: any) {
      if (err.code === 'auth/email-already-in-use') throw new Error('An account with this email already exists.');
      if (err.code === 'auth/weak-password') throw new Error('Password must be at least 6 characters.');

      if (firebaseUser) {
        try {
          await deleteUser(firebaseUser);
        } catch {
          throw new Error('Registration failed and the account could not be cleaned up. Please contact support.');
        }
      }

      throw new Error('Registration failed. Please try again.');
    }
  };

  const logout = () => signOut(auth);

  const deleteAccount = async () => {
    if (!auth.currentUser) throw new Error('Not logged in');
    const uid = auth.currentUser.uid;
    await deleteDoc(doc(db, 'users', uid, 'profile_info', 'main'));
    await deleteUser(auth.currentUser);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, deleteAccount, loading, error }}>
      {children}
    </AuthContext.Provider>
  );
};
