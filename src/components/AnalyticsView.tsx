import React, { useEffect, useState } from 'react';
import { apiFetch } from '../lib/api';
import { AnalyticsData } from '../types/ecosystem';
import { EyebrowTag, PosterReveal } from './PosterPrimitives';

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
      <div className="bg-[#eee1c0] text-[#25221c] border border-[#25221c] rounded-[12px] p-10 text-center text-[14px]">
        Loading ecosystem metrics...
      </div>
    );
  }

  if (!data) return null;

  const maxMembers = Math.max(...data.communityDistribution.map((c) => c.members), 1);
  const maxCategory = Math.max(...data.popularCategories.map((c) => c.count), 1);

  return (
    <div className="space-y-10">
      {/* Header Poster Band */}
      <section className="bg-[#eee1c0] text-[#25221c] border border-[#25221c] rounded-[12px] p-6 md:p-10 space-y-2">
        <EyebrowTag fill="white">Ecosystem Intelligence</EyebrowTag>
        <h1 className="poster-h2 text-[#25221c]">CAMPUS METRICS</h1>
        <p className="text-[14px] md:text-[15px] text-[#25221c]/80 max-w-[60ch]">
          Live structural metrics tracking community participation, emerging technical interests,
          and cross-faculty collaboration across FUT Minna.
        </p>
      </section>

      {/* 2x2 Asymmetric Poster Stat Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <PosterReveal delay={0}>
          <div className="bg-[#d5a236] text-[#25221c] border border-[#25221c] rounded-[12px] p-6 h-full flex flex-col justify-between">
            <div className="poster-eyebrow text-[#25221c]">Registered Builders</div>
            <div className="poster-h2 tabular-nums mt-4">{data.totals.users}</div>
          </div>
        </PosterReveal>

        <PosterReveal delay={0.05}>
          <div className="bg-[#eee1c0] text-[#25221c] border border-[#25221c] rounded-[12px] p-6 h-full flex flex-col justify-between">
            <div className="poster-eyebrow text-[#25221c]">Verified Hubs</div>
            <div className="mt-4">
              <div className="poster-h2 tabular-nums">{data.totals.activeCommunities}</div>
              <div className="text-[11px] font-mono tabular-nums text-[#25221c]/70 mt-1">
                {data.totals.pendingCommunities} pending review
              </div>
            </div>
          </div>
        </PosterReveal>

        <PosterReveal delay={0.1}>
          <div className="bg-[#d5a236] text-[#25221c] border border-[#25221c] rounded-[12px] p-6 h-full flex flex-col justify-between">
            <div className="poster-eyebrow text-[#25221c]">Projects &amp; Teams</div>
            <div className="mt-4">
              <div className="poster-h2 tabular-nums">{data.totals.projects}</div>
              <div className="text-[11px] font-mono tabular-nums text-[#25221c]/75 mt-1">
                {data.totals.collaborationRequests} contributor requests
              </div>
            </div>
          </div>
        </PosterReveal>

        <PosterReveal delay={0.15}>
          <div className="bg-[#eee1c0] text-[#25221c] border border-[#25221c] rounded-[12px] p-6 h-full flex flex-col justify-between">
            <div className="poster-eyebrow text-[#25221c]">Event RSVPs</div>
            <div className="mt-4">
              <div className="poster-h2 tabular-nums">{data.totals.eventRsvps}</div>
              <div className="text-[11px] font-mono tabular-nums text-[#25221c]/70 mt-1">
                Across {data.totals.events} events &amp; calls
              </div>
            </div>
          </div>
        </PosterReveal>
      </div>

      {/* Distribution Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 border border-[var(--ink-border)] bg-[var(--bg-page)] rounded-[12px] p-6 md:p-8 space-y-5">
          <div>
            <span className="poster-eyebrow text-[#e85d4a]">Directory Reach</span>
            <h2 className="poster-statement text-[28px] mt-1">COMMUNITY MEMBERSHIP</h2>
          </div>
          <div className="space-y-4">
            {data.communityDistribution.map((comm) => (
              <div key={comm.name} className="space-y-1.5">
                <div className="flex items-center justify-between text-[13px]">
                  <span className="font-bold truncate pr-4">{comm.name}</span>
                  <span className="font-mono tabular-nums text-[11px] text-[var(--ink-caption)] shrink-0">
                    {comm.members} members · {comm.verified ? 'Verified' : 'Pending'}
                  </span>
                </div>
                <div className="w-full h-3 bg-[#eee1c0] border border-[#25221c] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#d5a236] rounded-full"
                    style={{ width: `${Math.max((comm.members / maxMembers) * 100, 8)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-5 border border-[var(--ink-border)] bg-[var(--bg-page)] rounded-[12px] p-6 md:p-8 space-y-5">
          <div>
            <span className="poster-eyebrow text-[#445ee9]">Discipline Spread</span>
            <h2 className="poster-statement text-[28px] mt-1">POPULAR CATEGORIES</h2>
          </div>
          <div className="space-y-4">
            {data.popularCategories.map((cat) => (
              <div key={cat.name} className="space-y-1.5">
                <div className="flex items-center justify-between text-[13px]">
                  <span className="font-bold">{cat.name}</span>
                  <span className="font-mono tabular-nums text-[11px] text-[var(--ink-caption)]">
                    {cat.count} hubs
                  </span>
                </div>
                <div className="w-full h-3 bg-[#eee1c0] border border-[#25221c] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#445ee9] rounded-full"
                    style={{ width: `${Math.max((cat.count / maxCategory) * 100, 10)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Discussions + Emerging Interests */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 border border-[var(--ink-border)] bg-[var(--bg-page)] rounded-[12px] p-6 md:p-8 space-y-5">
          <div>
            <span className="poster-eyebrow text-[#445ee9]">Idea Exchange</span>
            <h2 className="poster-statement text-[28px] mt-1">MOST ACTIVE DISCUSSIONS</h2>
          </div>
          <div className="divide-y divide-[var(--ink-divider)]">
            {data.activeDiscussions.map((disc) => (
              <div
                key={disc.id}
                className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="poster-eyebrow text-[#e85d4a]">
                    {disc.postType} · {disc.category}
                  </div>
                  <div className="text-[14px] font-bold truncate mt-0.5">{disc.title}</div>
                </div>
                <span className="px-3 py-1 rounded-full border border-[#25221c] bg-[#eee1c0] text-[#25221c] text-[11px] font-mono tabular-nums font-bold shrink-0">
                  {disc.commentCount} replies
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-5 bg-[#eee1c0] text-[#25221c] border border-[#25221c] rounded-[12px] p-6 md:p-8 space-y-5">
          <div>
            <span className="poster-eyebrow text-[#e85d4a]">Builder Focus</span>
            <h2 className="poster-statement text-[28px] mt-1">EMERGING INTERESTS</h2>
          </div>
          <div className="divide-y divide-[#25221c]/15">
            {data.emergingInterests.map((item) => (
              <div key={item.name} className="py-3 flex items-center justify-between text-[13px]">
                <span className="font-bold">{item.name}</span>
                <span className="font-mono tabular-nums text-[11px] text-[#25221c]/70">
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
