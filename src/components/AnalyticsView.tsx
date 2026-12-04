import React, { useEffect, useState } from 'react';
import { apiFetch } from '../lib/api';
import { AnalyticsData } from '../types/ecosystem';

export const AnalyticsView: React.FC = () => {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    apiFetch<AnalyticsData>('/api/analytics')
      .then((res) => {
        if (mounted) {
          setData(res);
          setLoading(false);
        }
      })
      .catch(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
        Loading ecosystem intelligence...
      </div>
    );
  }

  if (!data) return null;

  const maxMembers = Math.max(...data.communityDistribution.map((c) => c.members), 1);
  const maxCategory = Math.max(...data.popularCategories.map((c) => c.count), 1);

  return (
    <div className="space-y-8">
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <h1 className="font-display text-2xl font-bold text-slate-900">
          Ecosystem Intelligence &amp; Analytics
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Live structural metrics tracking community participation, emerging technical interests,
          and cross-faculty collaboration across FUT Minna.
        </p>
      </div>

      {/* 4-column summary KPIs */}
      <div className="bg-white border border-slate-200 rounded-xl grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
        <div className="p-5">
          <div className="text-xs text-slate-500">Registered Users</div>
          <div className="font-mono tabular-nums text-2xl font-semibold text-slate-900 mt-1">
            {data.totals.users}
          </div>
        </div>
        <div className="p-5">
          <div className="text-xs text-slate-500">Verified Communities</div>
          <div className="font-mono tabular-nums text-2xl font-semibold text-slate-900 mt-1">
            {data.totals.activeCommunities}
          </div>
          <div className="text-xs text-slate-500 mt-0.5">
            {data.totals.pendingCommunities} pending review
          </div>
        </div>
        <div className="p-5">
          <div className="text-xs text-slate-500">Projects &amp; Collaborations</div>
          <div className="font-mono tabular-nums text-2xl font-semibold text-slate-900 mt-1">
            {data.totals.projects}
          </div>
          <div className="text-xs text-slate-500 mt-0.5">
            {data.totals.collaborationRequests} contributor requests
          </div>
        </div>
        <div className="p-5">
          <div className="text-xs text-slate-500">Event Participation</div>
          <div className="font-mono tabular-nums text-2xl font-semibold text-slate-900 mt-1">
            {data.totals.eventRsvps}
          </div>
          <div className="text-xs text-slate-500 mt-0.5">
            Across {data.totals.events} events &amp; calls
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Community Membership Distribution */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Community Membership Distribution
          </h2>
          <div className="space-y-3.5">
            {data.communityDistribution.map((comm) => (
              <div key={comm.name} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-800 truncate pr-4">{comm.name}</span>
                  <span className="font-mono tabular-nums text-slate-600 shrink-0">
                    {comm.members} members · {comm.verified ? 'Verified' : 'Pending'}
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-teal-700 rounded-full"
                    style={{ width: `${Math.max((comm.members / maxMembers) * 100, 6)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Popular Technology Categories */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Popular Technology Categories
          </h2>
          <div className="space-y-3">
            {data.popularCategories.map((cat) => (
              <div key={cat.name} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-800 font-medium">{cat.name}</span>
                  <span className="font-mono tabular-nums text-slate-500">{cat.count} hubs</span>
                </div>
                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-slate-800 rounded-full"
                    style={{ width: `${(cat.count / maxCategory) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Most Active Discussions */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Most Active Knowledge Discussions
          </h2>
          <div className="divide-y divide-slate-200">
            {data.activeDiscussions.map((disc) => (
              <div key={disc.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="text-xs text-slate-500">
                    {disc.postType} · {disc.category}
                  </div>
                  <div className="text-sm font-medium text-slate-900 truncate">{disc.title}</div>
                </div>
                <span className="text-xs font-mono tabular-nums text-slate-600 shrink-0">
                  {disc.commentCount} replies
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Emerging Areas of Interest */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Emerging Areas of Interest
          </h2>
          <div className="divide-y divide-slate-100">
            {data.emergingInterests.map((item) => (
              <div key={item.name} className="py-2.5 flex items-center justify-between text-xs">
                <span className="font-medium text-slate-800">{item.name}</span>
                <span className="font-mono tabular-nums text-slate-500">
                  {item.count} builders
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
