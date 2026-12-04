import React, { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Bell,
  CheckCircle2,
  Compass,
  FolderGit2,
  Home,
  Menu,
  MessageSquare,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEcosystem } from '../context/AuthContext';
import { apiFetch } from '../lib/api';
import { NavTab } from '../types/ecosystem';
import { PLAYFUL_EASE, PosterButton, SparkleGlyph } from './PosterPrimitives';

const TOP_DESKTOP_LINKS: Array<{ id: NavTab; label: string }> = [
  { id: 'discover', label: 'Discover' },
  { id: 'communities', label: 'Groups' },
  { id: 'projects', label: 'Projects' },
  { id: 'exchange', label: 'Exchange' },
  { id: 'events', label: 'Events' },
  { id: 'graph', label: 'Map' },
  { id: 'analytics', label: 'Insights' },
];

const ALL_SPACES: Array<{ id: NavTab; label: string; hint: string }> = [
  { id: 'home', label: 'Home', hint: 'Start here & quick guide' },
  { id: 'discover', label: 'Discover', hint: 'Find people, skills & labs' },
  { id: 'communities', label: 'Tech Groups', hint: 'Join campus communities' },
  { id: 'projects', label: 'Projects', hint: 'Join open student teams' },
  { id: 'exchange', label: 'Idea Exchange', hint: 'Ask questions & share ideas' },
  { id: 'events', label: 'Events Hub', hint: 'Workshops & hackathons' },
  { id: 'graph', label: 'Ecosystem Map', hint: 'Visual connection graph' },
  { id: 'analytics', label: 'Campus Insights', hint: 'Skills, gaps & activity charts' },
  { id: 'profile', label: 'My Profile', hint: 'Edit your skills & links' },
];

export const Shell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    ecosystem,
    activeTab,
    setActiveTab,
    signInModalOpen,
    setSignInModalOpen,
    signInWithGoogle,
    logout,
    toasts,
    dismissToast,
    showToast,
    refreshEcosystem,
    setSelectedCommunityId,
    setSelectedProjectId,
  } = useEcosystem();

  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const reduced = useReducedMotion();

  const viewer = ecosystem?.viewer ?? null;
  const unreadCount = viewer?.notifications?.filter((n) => !n.isRead).length ?? 0;

  const navigateTo = (tab: NavTab) => {
    if (tab !== 'communities') setSelectedCommunityId(null);
    if (tab !== 'projects') setSelectedProjectId(null);
    setActiveTab(tab);
    setDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  };

  const handleMarkAllRead = async () => {
    try {
      await apiFetch('/api/notifications/read', { method: 'PATCH' });
      showToast('All notifications marked read');
      await refreshEcosystem();
    } catch {
      // handled cleanly
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-page)] text-[var(--ink)] flex flex-col">
      {/* Fixed Top Navigation (~72px tall, 1px ink bottom border) */}
      <header className="sticky top-0 z-40 h-[72px] w-full bg-[var(--bg-page)] border-b border-[var(--ink-border)]">
        <div className="max-w-[1200px] mx-auto h-full px-5 md:px-6 flex items-center justify-between gap-6">
          {/* Left Wordmark + Plain-English Single-Line Nav */}
          <div className="flex items-center gap-7 lg:gap-9 min-w-0">
            <button
              type="button"
              onClick={() => navigateTo('home')}
              className="inline-flex items-center gap-1.5 h-8 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#445ee9]"
            >
              <span className="font-poster text-[26px] sm:text-[28px] tracking-tight text-[var(--ink)] leading-none">
                MINNANEXUS
              </span>
              <SparkleGlyph size={14} color="blue" />
            </button>

            <nav aria-label="Primary" className="hidden lg:flex items-center gap-6">
              {TOP_DESKTOP_LINKS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  data-active={activeTab === item.id}
                  onClick={() => navigateTo(item.id)}
                  className="link-slide text-[12px] uppercase tracking-[0.08em] font-medium text-[var(--ink)] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </nav>

            <nav aria-label="Compact Primary" className="hidden md:flex lg:hidden items-center gap-5">
              {TOP_DESKTOP_LINKS.slice(0, 4).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  data-active={activeTab === item.id}
                  onClick={() => navigateTo(item.id)}
                  className="link-slide text-[12px] uppercase tracking-[0.08em] font-medium text-[var(--ink)] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </nav>
          </div>

          {/* Right Action Zone */}
          <div className="flex items-center gap-2.5 shrink-0">
            <motion.button
              type="button"
              whileTap={reduced ? undefined : { scale: 0.92 }}
              onClick={() => setNotificationsOpen(true)}
              aria-label="Notifications"
              className="relative w-10 h-10 rounded-full border border-[var(--ink-border)] flex items-center justify-center hover:bg-[#eee1c0] hover:text-[#25221c] transition-colors cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              <AnimatePresence>
                {unreadCount > 0 && (
                  <motion.span
                    key={unreadCount}
                    initial={reduced ? { opacity: 0 } : { scale: 0.5, opacity: 0 }}
                    animate={reduced ? { opacity: 1 } : { scale: 1, opacity: 1 }}
                    exit={{ scale: 0.5, opacity: 0 }}
                    transition={{ duration: 0.22, ease: PLAYFUL_EASE }}
                    className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#e85d4a] text-[#fefefe] border border-[#25221c] text-[10px] font-mono tabular-nums flex items-center justify-center"
                  >
                    {unreadCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open all spaces menu"
              className="lg:hidden h-10 px-3.5 rounded-full border border-[var(--ink-border)] inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.06em] font-semibold hover:bg-[#eee1c0] hover:text-[#25221c] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Menu className="w-4 h-4" />
              <span className="hidden sm:inline">Menu</span>
            </button>

            {viewer ? (
              <PosterButton
                variant="outline"
                showArrow={false}
                onClick={() => navigateTo('profile')}
                className="hidden sm:inline-flex"
              >
                {viewer.username}
              </PosterButton>
            ) : (
              <PosterButton
                variant="outline"
                showArrow={false}
                onClick={signInWithGoogle}
                className="hidden sm:inline-flex"
              >
                Sign in
              </PosterButton>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 pb-20 md:pb-0">
        {activeTab === 'home' ? (
          children
        ) : (
          <div className="max-w-[1200px] mx-auto px-5 md:px-6 py-8 md:py-12">{children}</div>
        )}
      </main>

      {/* Compact Multi-Column Footer (#25221c ink background) */}
      <footer className="bg-[#25221c] text-[#fefefe] border-t border-[#25221c]">
        <div className="max-w-[1200px] mx-auto px-6 py-14 md:py-16 grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 space-y-4">
            <div className="inline-flex items-center gap-2">
              <span className="font-poster text-[30px] text-[#fefefe]">MINNANEXUS</span>
              <SparkleGlyph size={16} color="gold" />
            </div>
            <p className="text-[14px] text-[#fefefe]/75 leading-[1.6] max-w-[44ch]">
              Uniting technology communities, student engineers, researchers, and campus innovators
              across Gidan Kwano and Bosso at FUT Minna.
            </p>
            <div className="pt-2">
              <PosterButton
                variant="secondary"
                onClick={() => navigateTo(viewer ? 'projects' : 'discover')}
                className="!h-[52px] !px-7"
              >
                {viewer ? 'Open Projects' : 'Browse Ecosystem'}
              </PosterButton>
            </div>
          </div>

          <div className="md:col-span-3 space-y-3">
            <div className="poster-eyebrow text-[#d5a236]">Explore</div>
            <ul className="space-y-2 text-[13px] text-[#fefefe]/80">
              {(
                [
                  ['home', 'Home'],
                  ['discover', 'Discover People'],
                  ['communities', 'Tech Groups'],
                  ['exchange', 'Idea Exchange'],
                  ['projects', 'Projects'],
                ] as Array<[NavTab, string]>
              ).map(([tab, label]) => (
                <li key={tab}>
                  <button
                    type="button"
                    onClick={() => navigateTo(tab)}
                    className="link-slide cursor-pointer hover:text-[#fefefe]"
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <div className="poster-eyebrow text-[#e85d4a]">Tools &amp; Insights</div>
            <ul className="space-y-2 text-[13px] text-[#fefefe]/80">
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('events')}
                  className="link-slide cursor-pointer hover:text-[#fefefe]"
                >
                  Events &amp; Opportunities Hub
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('graph')}
                  className="link-slide cursor-pointer hover:text-[#fefefe]"
                >
                  Ecosystem Connection Map
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('analytics')}
                  className="link-slide cursor-pointer hover:text-[#fefefe]"
                >
                  Campus Insights &amp; Analytics
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('profile')}
                  className="link-slide cursor-pointer hover:text-[#fefefe]"
                >
                  My Profile
                </button>
              </li>
              {viewer?.role === 'admin' && (
                <li>
                  <button
                    type="button"
                    onClick={() => navigateTo('admin')}
                    className="link-slide cursor-pointer text-[#d5a236]"
                  >
                    Administration &amp; Verification
                  </button>
                </li>
              )}
            </ul>
          </div>
        </div>
        <div className="border-t border-[#fefefe]/15">
          <div className="max-w-[1200px] mx-auto px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#fefefe]/65">
            <span>Federal University of Technology, Minna · Digital Innovation Commons</span>
            <span>Seeded listings marked Demo · Live community records verified on-platform</span>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation with clear icons + plain labels */}
      <nav
        aria-label="Mobile Primary"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 h-16 bg-[var(--bg-page)] border-t border-[var(--ink-border)] grid grid-cols-6"
      >
        {(
          [
            { id: 'home', label: 'Home', Icon: Home },
            { id: 'discover', label: 'Discover', Icon: Compass },
            { id: 'communities', label: 'Groups', Icon: Users },
            { id: 'projects', label: 'Projects', Icon: FolderGit2 },
            { id: 'exchange', label: 'Exchange', Icon: MessageSquare },
          ] as const
        ).map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => navigateTo(id)}
              className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors ${
                active ? 'bg-[#d5a236] text-[#25221c]' : 'text-[var(--ink)]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{label}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors ${
            ['events', 'graph', 'analytics', 'profile', 'admin'].includes(activeTab)
              ? 'bg-[#eee1c0] text-[#25221c]'
              : 'text-[var(--ink)]'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>More</span>
        </button>
      </nav>

      {/* Workspace Navigation Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 z-50 bg-[#25221c]/60 flex justify-end"
          >
            <motion.div
              initial={reduced ? { opacity: 0 } : { x: 320 }}
              animate={reduced ? { opacity: 1 } : { x: 0 }}
              exit={reduced ? { opacity: 0 } : { x: 320 }}
              transition={{ duration: 0.26, ease: PLAYFUL_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="w-80 max-w-full bg-[var(--bg-page)] h-full border-l border-[var(--ink-border)] p-6 flex flex-col justify-between overflow-y-auto"
            >
              <div className="space-y-5">
                <div className="flex items-center justify-between pb-4 border-b border-[var(--ink-divider)]">
                  <div>
                    <span className="font-poster text-[24px] block leading-none">ALL SPACES</span>
                    <span className="text-[11px] text-[var(--ink-caption)]">
                      Jump anywhere in MinnaNexus
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    aria-label="Close menu"
                    className="w-9 h-9 rounded-full border border-[var(--ink-border)] flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-1.5">
                  {ALL_SPACES.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigateTo(item.id)}
                      className={`w-full text-left px-4 py-2.5 rounded-[12px] transition-colors cursor-pointer ${
                        activeTab === item.id
                          ? 'bg-[#d5a236] text-[#25221c] border border-[#25221c]'
                          : 'hover:bg-[#eee1c0] hover:text-[#25221c]'
                      }`}
                    >
                      <div className="text-[13px] uppercase tracking-[0.06em] font-bold">
                        {item.label}
                      </div>
                      <div className="text-[11px] opacity-70">{item.hint}</div>
                    </button>
                  ))}
                  {viewer?.role === 'admin' && (
                    <button
                      type="button"
                      onClick={() => navigateTo('admin')}
                      className={`w-full text-left px-4 py-2.5 rounded-[12px] transition-colors cursor-pointer ${
                        activeTab === 'admin'
                          ? 'bg-[#d5a236] text-[#25221c] border border-[#25221c]'
                          : 'text-[#e85d4a] hover:bg-[#eee1c0]'
                      }`}
                    >
                      <div className="text-[13px] uppercase tracking-[0.06em] font-bold">
                        Administration
                      </div>
                      <div className="text-[11px] opacity-75">Verify groups &amp; review reports</div>
                    </button>
                  )}
                </div>
              </div>

              <div className="pt-4 border-t border-[var(--ink-divider)]">
                {viewer ? (
                  <button
                    type="button"
                    onClick={logout}
                    className="w-full h-[44px] rounded-[100px] border-[1.5px] border-[var(--ink-border)] text-[12px] uppercase tracking-[0.08em] font-semibold hover:bg-[#e85d4a] hover:text-[#fefefe] transition-colors cursor-pointer"
                  >
                    Sign out ({viewer.username})
                  </button>
                ) : (
                  <PosterButton
                    variant="secondary"
                    onClick={() => {
                      setDrawerOpen(false);
                      signInWithGoogle();
                    }}
                    className="w-full !h-[48px]"
                  >
                    Sign in with Google
                  </PosterButton>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Notifications Drawer */}
      <AnimatePresence>
        {notificationsOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setNotificationsOpen(false)}
            className="fixed inset-0 z-50 bg-[#25221c]/60 flex justify-end"
          >
            <motion.div
              initial={reduced ? { opacity: 0 } : { x: 380 }}
              animate={reduced ? { opacity: 1 } : { x: 0 }}
              exit={reduced ? { opacity: 0 } : { x: 380 }}
              transition={{ duration: 0.26, ease: PLAYFUL_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-[var(--bg-page)] h-full border-l border-[var(--ink-border)] flex flex-col"
            >
              <div className="px-6 py-5 border-b border-[var(--ink-divider)] flex items-center justify-between gap-4">
                <div>
                  <h2 className="font-poster text-[24px]">NOTIFICATIONS</h2>
                  <p className="text-[11px] text-[var(--ink-caption)]">
                    Approvals, team invites, and campus event alerts
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {viewer && unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={handleMarkAllRead}
                      className="text-[11px] uppercase tracking-[0.08em] font-bold text-[#445ee9] hover:underline cursor-pointer"
                    >
                      Mark read
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setNotificationsOpen(false)}
                    aria-label="Close notifications"
                    className="w-9 h-9 rounded-full border border-[var(--ink-border)] flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto divide-y divide-[var(--ink-divider)]">
                {!viewer ? (
                  <div className="p-8 text-center space-y-4">
                    <p className="text-[14px] text-[var(--ink-muted)]">
                      Sign in with Google to receive live alerts for membership approvals,
                      team invites, and event reminders.
                    </p>
                    <PosterButton
                      variant="secondary"
                      onClick={() => {
                        setNotificationsOpen(false);
                        signInWithGoogle();
                      }}
                      className="!h-[48px] !px-6"
                    >
                      Sign in with Google
                    </PosterButton>
                  </div>
                ) : viewer.notifications.length === 0 ? (
                  <div className="p-8 text-center text-[14px] text-[var(--ink-caption)]">
                    No notifications yet. Activity across your communities and projects appears here.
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
                      className={`w-full text-left px-6 py-4 transition-colors cursor-pointer ${
                        n.isRead ? 'hover:bg-[#eee1c0]/50' : 'bg-[#eee1c0] text-[#25221c]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-[12px] font-bold uppercase tracking-[0.04em]">
                          {n.title}
                        </span>
                        <span className="text-[11px] font-mono tabular-nums opacity-65">
                          {new Date(n.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-[13px] opacity-80 leading-relaxed">{n.body}</p>
                    </button>
                  ))
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sign In Modal */}
      <AnimatePresence>
        {signInModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#25221c]/65 flex items-center justify-center p-4"
          >
            <motion.div
              initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 16 }}
              animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.28, ease: PLAYFUL_EASE }}
              className="bg-[#eee1c0] text-[#25221c] border-[1.5px] border-[#25221c] rounded-[12px] max-w-md w-full p-7 space-y-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-2">
                  <span className="poster-eyebrow text-[#e85d4a]">Join the network</span>
                  <h2 className="font-poster text-[34px]">SIGN IN TO BUILD</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSignInModalOpen(false)}
                  aria-label="Close sign in dialog"
                  className="w-9 h-9 rounded-full border border-[#25221c] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-[14px] text-[#25221c]/80 leading-[1.6]">
                Claim your FUT Minna profile to join tech groups, share ideas, apply to
                projects, and RSVP to campus events.
              </p>
              <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSignInModalOpen(false)}
                  className="h-[44px] px-5 rounded-[100px] border-[1.5px] border-[#25221c] text-[12px] uppercase tracking-[0.06em] font-semibold cursor-pointer"
                >
                  Keep browsing
                </button>
                <PosterButton
                  variant="primary"
                  onClick={signInWithGoogle}
                  className="!h-[48px] !px-6"
                >
                  Sign in with Google
                </PosterButton>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Animated Toast Notification Stack */}
      <div
        aria-live="polite"
        className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-50 flex flex-col gap-2.5 w-[350px] max-w-[calc(100vw-2rem)] pointer-events-none"
      >
        <AnimatePresence initial={false}>
          {toasts.map((toast) => {
            const isNotif = toast.variant === 'notification';
            const isAlert = toast.variant === 'alert';
            return (
              <motion.div
                key={toast.id}
                layout
                initial={reduced ? { opacity: 0 } : { opacity: 0, x: 40, scale: 0.94 }}
                animate={reduced ? { opacity: 1 } : { opacity: 1, x: 0, scale: 1 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, x: 40, scale: 0.94 }}
                transition={{ duration: 0.24, ease: PLAYFUL_EASE }}
                className={`pointer-events-auto relative overflow-hidden rounded-[12px] border-[1.5px] p-4 ${
                  isNotif
                    ? 'bg-[#eee1c0] text-[#25221c] border-[#25221c]'
                    : isAlert
                      ? 'bg-[#1c1c1c] text-[#fefefe] border-[#e85d4a]'
                      : 'bg-[#1c1c1c] text-[#fefefe] border-[#d5a236]'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`w-8 h-8 rounded-full border border-[#25221c] flex items-center justify-center shrink-0 ${
                      isNotif
                        ? 'bg-[#d5a236] text-[#25221c]'
                        : isAlert
                          ? 'bg-[#e85d4a] text-[#fefefe]'
                          : 'bg-[#d5a236] text-[#25221c]'
                    }`}
                  >
                    {isNotif ? (
                      <Bell className="w-3.5 h-3.5" />
                    ) : isAlert ? (
                      <X className="w-3.5 h-3.5" />
                    ) : toast.variant === 'info' ? (
                      <Sparkles className="w-3.5 h-3.5" />
                    ) : (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-[12px] font-bold uppercase tracking-[0.05em] leading-snug">
                        {toast.title}
                      </p>
                      <button
                        type="button"
                        onClick={() => dismissToast(toast.id)}
                        aria-label="Dismiss notification"
                        className="opacity-60 hover:opacity-100 cursor-pointer shrink-0"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    {toast.body && (
                      <p className="text-[12px] opacity-80 mt-1 line-clamp-2 leading-relaxed">
                        {toast.body}
                      </p>
                    )}
                    {isNotif && toast.linkTab && (
                      <button
                        type="button"
                        onClick={async () => {
                          navigateTo(toast.linkTab!);
                          dismissToast(toast.id);
                          if (viewer && unreadCount > 0) {
                            apiFetch('/api/notifications/read', { method: 'PATCH' })
                              .then(() => refreshEcosystem())
                              .catch(() => {});
                          }
                        }}
                        className="mt-2 inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.08em] font-bold text-[#445ee9] hover:underline cursor-pointer"
                      >
                        <span>Open update</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Progress bar (GPU scaleX only) */}
                {!reduced && (
                  <motion.div
                    initial={{ scaleX: 1 }}
                    animate={{ scaleX: 0 }}
                    transition={{ duration: toast.duration / 1000, ease: 'linear' }}
                    className={`absolute bottom-0 left-0 right-0 h-[3px] origin-left ${
                      isNotif ? 'bg-[#445ee9]' : isAlert ? 'bg-[#e85d4a]' : 'bg-[#d5a236]'
                    }`}
                  />
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
};
