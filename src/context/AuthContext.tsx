import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User as FirebaseUser } from 'firebase/auth';
import { auth, googleAuthProvider } from '../lib/firebase';
import { apiFetch } from '../lib/api';
import { EcosystemSnapshot, NavTab } from '../types/ecosystem';

interface AuthContextValue {
  firebaseUser: FirebaseUser | null;
  authReady: boolean;
  ecosystem: EcosystemSnapshot | null;
  loading: boolean;
  error: string | null;
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  selectedCommunityId: number | null;
  setSelectedCommunityId: (id: number | null) => void;
  selectedProjectId: number | null;
  setSelectedProjectId: (id: number | null) => void;
  selectedPersonId: number | null;
  setSelectedPersonId: (id: number | null) => void;
  signInModalOpen: boolean;
  setSignInModalOpen: (open: boolean) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  refreshEcosystem: () => Promise<void>;
  requireSignIn: () => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [ecosystem, setEcosystem] = useState<EcosystemSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [selectedCommunityId, setSelectedCommunityId] = useState<number | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);
  const [selectedPersonId, setSelectedPersonId] = useState<number | null>(null);
  const [signInModalOpen, setSignInModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3600);
  }, []);

  const refreshEcosystem = useCallback(async () => {
    try {
      setError(null);
      const data = await apiFetch<EcosystemSnapshot>('/api/ecosystem');
      setEcosystem(data);
    } catch (err: any) {
      setError(err.message || 'Unable to connect to the ecosystem service.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      await refreshEcosystem();
    });
    return () => unsub();
  }, [refreshEcosystem]);

  const signInWithGoogle = useCallback(async () => {
    try {
      await signInWithPopup(auth, googleAuthProvider);
      setSignInModalOpen(false);
      showToast('Signed in to MinnaNexus');
      await refreshEcosystem();
    } catch (err: any) {
      showToast(err.message || 'Sign-in was cancelled or failed');
    }
  }, [refreshEcosystem, showToast]);

  const logout = useCallback(async () => {
    await signOut(auth);
    showToast('Signed out');
    setActiveTab('home');
    await refreshEcosystem();
  }, [refreshEcosystem, showToast]);

  const requireSignIn = useCallback(() => {
    if (!firebaseUser) {
      setSignInModalOpen(true);
      return false;
    }
    return true;
  }, [firebaseUser]);

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        authReady,
        ecosystem,
        loading,
        error,
        activeTab,
        setActiveTab,
        selectedCommunityId,
        setSelectedCommunityId,
        selectedProjectId,
        setSelectedProjectId,
        selectedPersonId,
        setSelectedPersonId,
        signInModalOpen,
        setSignInModalOpen,
        toastMessage,
        showToast,
        signInWithGoogle,
        logout,
        refreshEcosystem,
        requireSignIn,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useEcosystem() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useEcosystem must be used inside AuthProvider');
  return ctx;
}
