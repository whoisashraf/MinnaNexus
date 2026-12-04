import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { AuthProvider, useEcosystem } from './context/AuthContext';
import { Shell } from './components/Shell';
import { HomeView } from './components/HomeView';
import { DiscoverView } from './components/DiscoverView';
import { CommunitiesView } from './components/CommunitiesView';
import { ExchangeView } from './components/ExchangeView';
import { ProjectsView } from './components/ProjectsView';
import { ProfileView } from './components/ProfileView';
import { EventsView } from './components/EventsView';
import { EcosystemGraphView } from './components/EcosystemGraphView';
import { AnalyticsView } from './components/AnalyticsView';
import { AdminView } from './components/AdminView';
import { PLAYFUL_EASE, PosterButton } from './components/PosterPrimitives';

const ActiveWorkspace: React.FC = () => {
  const { activeTab, loading, error, refreshEcosystem } = useEcosystem();
  const reduced = useReducedMotion();

  if (loading) {
    return (
      <div className="max-w-[1200px] mx-auto px-5 md:px-6 py-10 space-y-8">
        <div className="h-64 bg-[#eee1c0] border border-[#25221c] rounded-[12px] animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          <div className="md:col-span-7 h-44 bg-[#eee1c0]/70 border border-[var(--ink-border)] rounded-[12px] animate-pulse" />
          <div className="md:col-span-5 h-44 bg-[#d5a236]/40 border border-[var(--ink-border)] rounded-[12px] animate-pulse" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-[1200px] mx-auto px-5 md:px-6 py-10">
        <div className="bg-[#eee1c0] text-[#25221c] border border-[#25221c] rounded-[12px] p-10 text-center space-y-4 max-w-xl mx-auto">
          <h2 className="poster-statement text-[28px]">UNABLE TO LOAD ECOSYSTEM</h2>
          <p className="text-[14px] text-[#25221c]/80">{error}</p>
          <div className="flex justify-center pt-1">
            <PosterButton variant="primary" onClick={refreshEcosystem} className="!h-[46px] !px-6">
              <span>Retry</span>
            </PosterButton>
          </div>
        </div>
      </div>
    );
  }

  const renderTab = () => {
    switch (activeTab) {
      case 'home':
        return <HomeView />;
      case 'discover':
        return <DiscoverView />;
      case 'communities':
        return <CommunitiesView />;
      case 'exchange':
        return <ExchangeView />;
      case 'projects':
        return <ProjectsView />;
      case 'profile':
        return <ProfileView />;
      case 'events':
        return <EventsView />;
      case 'graph':
        return <EcosystemGraphView />;
      case 'analytics':
        return <AnalyticsView />;
      case 'admin':
        return <AdminView />;
      default:
        return <HomeView />;
    }
  };

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={activeTab}
        initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
        animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
        exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
        transition={{ duration: 0.22, ease: PLAYFUL_EASE }}
      >
        {renderTab()}
      </motion.div>
    </AnimatePresence>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <Shell>
        <ActiveWorkspace />
      </Shell>
    </AuthProvider>
  );
}
