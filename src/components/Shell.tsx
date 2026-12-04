import React, { useState } from 'react';
import {
  BarChart3,
  Bell,
  Calendar,
  Compass,
  FolderGit2,
  Home,
  LogOut,
  Menu,
  MessageSquareText,
  Network,
  ShieldCheck,
  User,
  Users,
  X,
} from 'lucide-react';
import { useEcosystem } from '../context/AuthContext';
import { apiFetch } from '../lib/api';
import { NavTab } from '../types/ecosystem';
import { UserAvatar } from './UserAvatar';

const PRIMARY_NAV: Array<{ id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'discover', label: 'Discover', icon: Compass },
  { id: 'communities', label: 'Communities', icon: Users },
  { id: 'exchange', label: 'Exchange', icon: MessageSquareText },
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
  { id: 'profile', label: 'Profile', icon: User },
];

const SECONDARY_NAV: Array<{ id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'events', label: 'Events Hub', icon: Calendar },
  { id: 'graph', label: 'Ecosystem Graph', icon: Network },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
];

const TAB_TITLES: Record<NavTab, string> = {
  home: 'Home',
  discover: 'Discover',
  communities: 'Communities',
  exchange: 'Idea Exchange',
  projects: 'Projects',
  profile: 'Profile',
  events: 'Events & Opportunities',
  graph: 'Ecosystem Graph',
  analytics: 'Ecosystem Analytics',
  admin: 'Administration & Verification',
};

export const Shell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    ecosystem,
    activeTab,
    setActiveTab,
    signInModalOpen,
    setSignInModalOpen,
    signInWithGoogle,
    logout,
    toastMessage,
    refreshEcosystem,
    setSelectedCommunityId,
    setSelectedProjectId,
  } = useEcosystem();

  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const viewer = ecosystem?.viewer ?? null;
  const unreadCount = viewer?.notifications?.filter((n) => !n.isRead).length ?? 0;

  const navigateTo = (tab: NavTab) => {
    if (tab !== 'communities') setSelectedCommunityId(null);
    if (tab !== 'projects') setSelectedProjectId(null);
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  const handleMarkAllRead = async () => {
    try {
      await apiFetch('/api/notifications/read', { method: 'PATCH' });
      await refreshEcosystem();
    } catch {
      // handled gracefully
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 bg-white border-r border-slate-200 sticky top-0 h-screen">
        <div className="h-16 px-6 flex items-center border-b border-slate-200">
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-teal-700 rounded"
          >
            MinnaNexus
          </button>
        </div>

        <nav aria-label="Primary" className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-teal-50 text-teal-800'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-teal-700' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}

          <div className="pt-4 mt-4 border-t border-slate-200 space-y-1">
            {SECONDARY_NAV.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-teal-50 text-teal-800'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-teal-700' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}

            {viewer?.role === 'admin' && (
              <button
                type="button"
                onClick={() => navigateTo('admin')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'admin'
                    ? 'bg-teal-50 text-teal-800'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <ShieldCheck
                  className={`w-4 h-4 shrink-0 ${activeTab === 'admin' ? 'text-teal-700' : 'text-slate-400'}`}
                />
                <span>Administration</span>
              </button>
            )}
          </div>
        </nav>

        <div className="p-4 border-t border-slate-200">
          {viewer ? (
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => navigateTo('profile')}
                className="flex items-center gap-2.5 min-w-0 text-left hover:opacity-80 transition-opacity"
              >
                <UserAvatar name={viewer.fullName} avatarUrl={viewer.avatarUrl} size="sm" />
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-900 truncate">{viewer.fullName}</div>
                  <div className="text-xs text-slate-500 truncate">{viewer.department}</div>
                </div>
              </button>
              <button
                type="button"
                onClick={logout}
                aria-label="Sign out"
                title="Sign out"
                className="p-2 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 shrink-0"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={signInWithGoogle}
              className="w-full py-2 px-4 rounded-lg bg-teal-700 text-white text-xs font-semibold hover:bg-teal-800 transition-colors whitespace-nowrap"
            >
              Sign in with Google
            </button>
          )}
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-12 lg:h-16 bg-white/95 backdrop-blur border-b border-slate-200 px-4 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => navigateTo('home')}
              className="lg:hidden font-display text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
            >
              MinnaNexus
            </button>
            <div className="hidden lg:flex items-center gap-2 text-sm text-slate-500 min-w-0">
              <span>FUT Minna Ecosystem</span>
              <span aria-hidden="true">/</span>
              <span className="font-medium text-slate-900 truncate">{TAB_TITLES[activeTab]}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setNotificationsOpen(true)}
              aria-label="Open notifications"
              className="relative p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 min-w-4 h-4 px-1 rounded-full bg-teal-700 text-white text-[10px] font-mono tabular-nums flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            {viewer ? (
              <button
                type="button"
                onClick={() => navigateTo('profile')}
                className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-800 whitespace-nowrap shrink-0"
              >
                <span className="truncate max-w-32">{viewer.fullName}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={signInWithGoogle}
                className="px-3.5 py-1.5 rounded-lg bg-teal-700 text-white text-xs font-semibold hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
              >
                Sign in
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open ecosystem tools menu"
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Main Content Viewport */}
        <main className="flex-1 pb-20 lg:pb-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">{children}</div>
        </main>
      </div>

      {/* Mobile Bottom Navigation (6 Primary Items) */}
      <nav
        aria-label="Mobile Primary"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-14 bg-white border-t border-slate-200 grid grid-cols-6"
      >
        {PRIMARY_NAV.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigateTo(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors whitespace-nowrap ${
                isActive ? 'text-teal-700' : 'text-slate-500'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="truncate max-w-[58px]">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Mobile Secondary Tools Sheet */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden bg-slate-950/40 flex justify-end">
          <div className="w-72 max-w-full bg-white h-full p-5 flex flex-col justify-between border-l border-slate-200">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                <span className="font-display font-semibold text-base text-slate-900">
                  Ecosystem Tools
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 text-slate-500 hover:text-slate-900"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="py-4 space-y-1">
                {SECONDARY_NAV.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigateTo(item.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium ${
                        activeTab === item.id
                          ? 'bg-teal-50 text-teal-800'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
                {viewer?.role === 'admin' && (
                  <button
                    type="button"
                    onClick={() => navigateTo('admin')}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium ${
                      activeTab === 'admin'
                        ? 'bg-teal-50 text-teal-800'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Administration</span>
                  </button>
                )}
              </div>
            </div>
            <div className="pt-4 border-t border-slate-200">
              {viewer ? (
                <button
                  type="button"
                  onClick={logout}
                  className="w-full py-2.5 px-4 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Sign out ({viewer.username})
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    signInWithGoogle();
                  }}
                  className="w-full py-2.5 px-4 rounded-lg bg-teal-700 text-white text-sm font-semibold"
                >
                  Sign in with Google
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Notifications Drawer */}
      {notificationsOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/35 flex justify-end">
          <div className="w-full max-w-md bg-white h-full border-l border-slate-200 flex flex-col">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900">Notifications</h2>
                <p className="text-xs text-slate-500">
                  Membership updates, project requests, and discussions
                </p>
              </div>
              <div className="flex items-center gap-2">
                {viewer && unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={handleMarkAllRead}
                    className="text-xs font-medium text-teal-700 hover:text-teal-800 px-2 py-1"
                  >
                    Mark all read
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setNotificationsOpen(false)}
                  aria-label="Close notifications"
                  className="p-2 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-slate-200">
              {!viewer ? (
                <div className="p-8 text-center space-y-4">
                  <p className="text-sm text-slate-600">
                    Sign in with your Google account to receive personalized alerts for community approvals,
                    collaboration requests, and event reminders.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setNotificationsOpen(false);
                      signInWithGoogle();
                    }}
                    className="px-4 py-2 rounded-lg bg-teal-700 text-white text-xs font-semibold hover:bg-teal-800"
                  >
                    Sign in with Google
                  </button>
                </div>
              ) : viewer.notifications.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-500">
                  No notifications yet. Activity from your communities and projects will appear here.
                </div>
              ) : (
                viewer.notifications.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => {
                      navigateTo(n.linkTab || 'home');
                      setNotificationsOpen(false);
                    }}
                    className={`w-full text-left px-6 py-4 hover:bg-slate-50 transition-colors ${
                      n.isRead ? 'bg-white' : 'bg-teal-50/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-xs font-semibold text-slate-900">{n.title}</span>
                      <span className="text-[11px] font-mono tabular-nums text-slate-400">
                        {new Date(n.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{n.body}</p>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Sign In Required Modal */}
      {signInModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/45 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-slate-900">
                  Sign in to collaborate
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Create your FUT Minna technology identity to join communities, publish ideas, request
                  project collaborations, and RSVP to campus events.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSignInModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setSignInModalOpen(false)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Continue browsing
              </button>
              <button
                type="button"
                onClick={signInWithGoogle}
                className="px-4 py-2 rounded-lg bg-teal-700 text-white text-xs font-semibold hover:bg-teal-800"
              >
                Sign in with Google
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-20 lg:bottom-6 right-4 lg:right-6 z-50 bg-slate-900 text-white text-xs font-medium px-4 py-2.5 rounded-lg shadow-md"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
};
