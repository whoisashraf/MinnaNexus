import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User as FirebaseUser } from 'firebase/auth';
import { auth, googleAuthProvider } from '../lib/firebase';
import { apiFetch } from '../lib/api';
import { EcosystemSnapshot, NavTab } from '../types/ecosystem';

export type ToastVariant = 'success' | 'info' | 'notification' | 'alert';

export interface ToastItem {
  id: string;
  title: string;
  body?: string;
  variant: ToastVariant;
  linkTab?: NavTab;
  notificationId?: number;
  duration: number;
}

export type ShowToastInput =
  | string
  | {
      title: string;
      body?: string;
      variant?: ToastVariant;
      linkTab?: NavTab;
      notificationId?: number;
      duration?: number;
    };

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
  discoverQuery: string;
  setDiscoverQuery: (q: string) => void;
  signInModalOpen: boolean;
  setSignInModalOpen: (open: boolean) => void;
  toasts: ToastItem[];
  showToast: (input: ShowToastInput) => void;
  dismissToast: (id: string) => void;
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
  const [discoverQuery, setDiscoverQuery] = useState('');
  const [signInModalOpen, setSignInModalOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const seenNotificationIdsRef = useRef<Set<number>>(new Set());
  const initializedNotificationsRef = useRef<boolean>(false);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (input: ShowToastInput) => {
      const normalized =
        typeof input === 'string'
          ? { title: input, variant: 'success' as ToastVariant }
          : { variant: 'info' as ToastVariant, ...input };

      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const duration = normalized.duration ?? (normalized.variant === 'notification' ? 5600 : 3800);

      setToasts((prev) => [
        ...prev.slice(-3),
        {
          id,
          title: normalized.title,
          body: normalized.body,
          variant: normalized.variant,
          linkTab: normalized.linkTab,
          notificationId: normalized.notificationId,
          duration,
        },
      ]);

      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, duration);
    },
    []
  );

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
      if (!user) {
        seenNotificationIdsRef.current.clear();
        initializedNotificationsRef.current = false;
      }
      await refreshEcosystem();
    });
    return () => unsub();
  }, [refreshEcosystem]);

  // Gently poll for new server-side notifications when signed in
  useEffect(() => {
    if (!firebaseUser) return;
    const interval = window.setInterval(() => {
      refreshEcosystem();
    }, 30000);
    return () => window.clearInterval(interval);
  }, [firebaseUser, refreshEcosystem]);

  // Surface unread & newly arrived notifications as interactive toasts
  useEffect(() => {
    const notifications = ecosystem?.viewer?.notifications;
    if (!notifications) return;

    const unread = notifications.filter((n) => !n.isRead);

    if (!initializedNotificationsRef.current) {
      initializedNotificationsRef.current = true;
      for (const n of notifications) {
        seenNotificationIdsRef.current.add(n.id);
      }
      // Show up to 2 recent unread notifications upon arrival/sign-in
      unread.slice(0, 2).forEach((n, index) => {
        window.setTimeout(() => {
          showToast({
            title: n.title,
            body: n.body,
            variant: 'notification',
            linkTab: n.linkTab || 'home',
            notificationId: n.id,
            duration: 6200,
          });
        }, 450 + index * 320);
      });
      return;
    }

    const freshUnread = unread.filter((n) => !seenNotificationIdsRef.current.has(n.id));
    for (const n of notifications) {
      seenNotificationIdsRef.current.add(n.id);
    }

    freshUnread.slice(0, 3).forEach((n, index) => {
      window.setTimeout(() => {
        showToast({
          title: n.title,
          body: n.body,
          variant: 'notification',
          linkTab: n.linkTab || 'home',
          notificationId: n.id,
          duration: 6200,
        });
      }, index * 240);
    });
  }, [ecosystem?.viewer?.notifications, showToast]);

  const signInWithGoogle = useCallback(async () => {
    try {
      await signInWithPopup(auth, googleAuthProvider);
      setSignInModalOpen(false);
      showToast({ title: 'Signed in to MinnaNexus', variant: 'success' });
      await refreshEcosystem();
    } catch (err: any) {
      showToast({ title: err.message || 'Sign-in was cancelled or failed', variant: 'alert' });
    }
  }, [refreshEcosystem, showToast]);

  const logout = useCallback(async () => {
    await signOut(auth);
    seenNotificationIdsRef.current.clear();
    initializedNotificationsRef.current = false;
    showToast({ title: 'Signed out', variant: 'info' });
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
        discoverQuery,
        setDiscoverQuery,
        signInModalOpen,
        setSignInModalOpen,
        toasts,
        showToast,
        dismissToast,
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
