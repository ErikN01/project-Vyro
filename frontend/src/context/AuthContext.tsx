import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  deleteUser,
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
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, username: string) => Promise<void>;
  logout: () => void;
  updateUsername: (username: string) => Promise<void>;
  deleteAccount: () => Promise<void>;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};

async function fetchUserProfile(uid: string, email: string, displayName: string | null): Promise<User> {
  const ref = doc(db, 'users', uid, 'profile_info', uid);
  const snap = await getDoc(ref);
  if (snap.exists()) {
    const data = snap.data();
    return {
      id: uid,
      email,
      name: displayName ?? email,
      username: data.username ?? undefined,
      points: 0,
      role: 'user',
    };
  }
  return { id: uid, email, name: displayName ?? email, points: 0, role: 'user' };
}

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const profile = await fetchUserProfile(
          firebaseUser.uid,
          firebaseUser.email ?? '',
          firebaseUser.displayName,
        );
        setUser(profile);
      } else {
        setUser(null);
      }
      setLoading(false);
    });
    return unsub;
  }, []);

  const login = async (email: string, password: string) => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch {
      throw new Error('Invalid email or password.');
    }
  };

  const register = async (name: string, email: string, password: string, username: string) => {
    try {
      const { user: firebaseUser } = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(firebaseUser, { displayName: name });
      const idToken = await firebaseUser.getIdToken();

      // Create profile via Cloudflare Function (bypasses ad-blocker blocking firestore.googleapis.com)
      await fetch('/api/profile/username', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, idToken }),
      });

      // onAuthStateChanged fires before updateProfile sets displayName, so user.name ends up as
      // the email. Override that here with the actual chosen username.
      setUser({
        id: firebaseUser.uid,
        email: firebaseUser.email ?? '',
        name,
        username: username.trim() || undefined,
        points: 0,
        role: 'user',
      });
    } catch (err: any) {
      if (err.code === 'auth/email-already-in-use') throw new Error('An account with this email already exists.');
      if (err.code === 'auth/weak-password') throw new Error('Password must be at least 6 characters.');
      throw new Error('Registration failed. Please try again.');
    }
  };

  const logout = () => signOut(auth);

  const updateUsername = async (username: string) => {
    if (!auth.currentUser) throw new Error('Not logged in');
    const idToken = await auth.currentUser.getIdToken();
    const res = await fetch('/api/profile/username', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, idToken }),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.detail ? `Firestore ${body.firestoreStatus}: ${body.detail}` : 'Failed to save');
    }
    setUser(prev => prev ? { ...prev, username: username.trim() || undefined } : null);
  };

  const deleteAccount = async () => {
    if (!auth.currentUser) throw new Error('Not logged in');
    const uid = auth.currentUser.uid;
    try {
      await deleteDoc(doc(db, 'users', uid, 'profile_info', uid));
    } catch {}
    await deleteUser(auth.currentUser);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, updateUsername, deleteAccount, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
