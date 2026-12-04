import React from 'react';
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

const ActiveWorkspace: React.FC = () => {
  const { activeTab, loading, error, refreshEcosystem } = useEcosystem();

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-56 bg-white border border-slate-200 rounded-xl animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="h-44 bg-white border border-slate-200 rounded-xl animate-pulse" />
          <div className="h-44 bg-white border border-slate-200 rounded-xl animate-pulse" />
          <div className="h-44 bg-white border border-slate-200 rounded-xl animate-pulse" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-3">
        <h2 className="font-display text-lg font-semibold text-slate-900">
          Unable to load ecosystem data
        </h2>
        <p className="text-sm text-slate-600">{error}</p>
        <button
          type="button"
          onClick={refreshEcosystem}
          className="px-4 py-2 rounded-lg bg-teal-700 text-white text-xs font-semibold hover:bg-teal-800"
        >
          Retry
        </button>
      </div>
    );
  }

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

export default function App() {
  return (
    <AuthProvider>
      <Shell>
        <ActiveWorkspace />
      </Shell>
    </AuthProvider>
  );
}
