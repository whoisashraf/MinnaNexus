import React, { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Layers, Sparkles, TrendingUp, Users } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEcosystem } from '../context/AuthContext';
import { apiFetch } from '../lib/api';
import { AnalyticsData } from '../types/ecosystem';
import { EyebrowTag, PLAYFUL_EASE, PosterReveal } from './PosterPrimitives';

type AnalyticsLens = 'all' | 'skills' | 'communities';

const DONUT_PALETTE = ['#d5a236', '#445ee9', '#25221c', '#e85d4a', '#7c7364'];

export const AnalyticsView: React.FC = () => {
  const { setActiveTab, setDiscoverQuery, setSelectedCommunityId } = useEcosystem();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [lens, setLens] = useState<AnalyticsLens>('all');
  const [hoveredSlice, setHoveredSlice] = useState<number | null>(null);
  const [hoveredSkill, setHoveredSkill] = useState<string | null>(null);
  const reduced = useReducedMotion();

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

  const donutSegments = useMemo(() => {
    if (!data || data.projectPipeline.length === 0) return [];
    const total = data.projectPipeline.reduce((acc, item) => acc + item.count, 0) || 1;
    const radius = 64;
    const circumference = 2 * Math.PI * radius;
    let cumulative = 0;

    return data.projectPipeline.map((item, idx) => {
      const fraction = item.count / total;
      const strokeLength = Math.max(fraction * circumference - 4, 4);
      const offset = -cumulative * circumference;
      cumulative += fraction;
      return {
        ...item,
        percent: Math.round(fraction * 100),
        color: DONUT_PALETTE[idx % DONUT_PALETTE.length],
        circumference,
        strokeLength,
        offset,
      };
    });
  }, [data]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-44 bg-[#eee1c0] border border-[#25221c] rounded-[12px] animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-32 bg-[#eee1c0]/70 border border-[var(--ink-border)] rounded-[12px] animate-pulse"
            />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 h-72 bg-[var(--bg-page)] border border-[var(--ink-border)] rounded-[12px] animate-pulse" />
          <div className="lg:col-span-5 h-72 bg-[#eee1c0]/70 border border-[#25221c] rounded-[12px] animate-pulse" />
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="bg-[#eee1c0] text-[#25221c] border border-[#25221c] rounded-[12px] p-10 text-center space-y-2">
        <h2 className="poster-statement text-[28px]">INSIGHTS UNAVAILABLE</h2>
        <p className="text-[14px] text-[#25221c]/80">
          Unable to load live campus metrics right now.
        </p>
      </div>
    );
  }

  const maxMembers = Math.max(...data.communityDistribution.map((c) => c.members), 1);
  const maxDept = Math.max(...data.departmentBreakdown.map((d) => d.builders), 1);
  const maxSkill = Math.max(
    ...data.skillSupplyVsDemand.flatMap((s) => [s.knownBy, s.learningBy, s.neededByProjects]),
    1
  );
  const maxPostType = Math.max(...data.postActivityByType.map((p) => p.count), 1);

  const activeDonut =
    hoveredSlice !== null && donutSegments[hoveredSlice]
      ? donutSegments[hoveredSlice]
      : null;

  const jumpToSkill = (skill: string) => {
    setDiscoverQuery(skill);
    setActiveTab('discover');
  };

  return (
    <div className="space-y-10">
      {/* Header Poster Band + Lens Switcher */}
      <section className="bg-[#eee1c0] text-[#25221c] border border-[#25221c] rounded-[12px] p-6 md:p-10 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <EyebrowTag fill="white">Campus Insights</EyebrowTag>
            <h1 className="poster-h2 text-[#25221c]">ECOSYSTEM ANALYTICS</h1>
            <p className="text-[14px] md:text-[15px] text-[#25221c]/80 max-w-[60ch]">
              Live snapshot of skills in demand, active student groups, and project progress across
              FUT Minna. Click any skill or group below to explore it directly.
            </p>
          </div>
          <div className="px-4 py-2 rounded-[100px] border border-[#25221c] bg-[#fefefe] text-[11px] font-mono tabular-nums font-bold uppercase tracking-[0.06em] shrink-0">
            {data.totals.acceptedCollaborations} active team matches
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'all', label: 'All Insights' },
              { id: 'skills', label: 'Skills & Talent Gaps' },
              { id: 'communities', label: 'Groups & Departments' },
            ] as const
          ).map((tab) => {
            const active = lens === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setLens(tab.id)}
                className={`relative h-[40px] px-5 rounded-[100px] border border-[#25221c] text-[12px] uppercase tracking-[0.06em] font-semibold cursor-pointer overflow-hidden transition-colors ${
                  active
                    ? 'text-[#25221c]'
                    : 'bg-[#fefefe] text-[#25221c] hover:bg-[#1c1c1c] hover:text-[#fefefe]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="analytics-lens-pill"
                    transition={{ duration: 0.24, ease: PLAYFUL_EASE }}
                    className="absolute inset-0 bg-[#d5a236] -z-0"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 4 KPI Poster Cards with Plain-Language Context */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <PosterReveal delay={0}>
          <button
            type="button"
            onClick={() => setActiveTab('discover')}
            className="w-full text-left bg-[#d5a236] text-[#25221c] border border-[#25221c] rounded-[12px] p-6 h-full flex flex-col justify-between gap-4 hover:-translate-y-0.5 transition-transform cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <span className="poster-eyebrow text-[#25221c]">Builders</span>
              <Users className="w-4 h-4 opacity-75 group-hover:translate-x-0.5 transition-transform" />
            </div>
            <div>
              <div className="poster-h2 tabular-nums">{data.totals.users}</div>
              <p className="text-[12px] text-[#25221c]/80 mt-1">
                Across {data.departmentBreakdown.length} departments
              </p>
            </div>
          </button>
        </PosterReveal>

        <PosterReveal delay={0.04}>
          <button
            type="button"
            onClick={() => setActiveTab('communities')}
            className="w-full text-left bg-[#eee1c0] text-[#25221c] border border-[#25221c] rounded-[12px] p-6 h-full flex flex-col justify-between gap-4 hover:-translate-y-0.5 transition-transform cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <span className="poster-eyebrow text-[#25221c]">Tech Groups</span>
              <Layers className="w-4 h-4 opacity-75" />
            </div>
            <div>
              <div className="poster-h2 tabular-nums">{data.totals.activeCommunities}</div>
              <p className="text-[12px] text-[#25221c]/75 mt-1 font-mono tabular-nums">
                {data.totals.pendingCommunities} awaiting review
              </p>
            </div>
          </button>
        </PosterReveal>

        <PosterReveal delay={0.08}>
          <button
            type="button"
            onClick={() => setActiveTab('projects')}
            className="w-full text-left bg-[#d5a236] text-[#25221c] border border-[#25221c] rounded-[12px] p-6 h-full flex flex-col justify-between gap-4 hover:-translate-y-0.5 transition-transform cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <span className="poster-eyebrow text-[#25221c]">Student Projects</span>
              <TrendingUp className="w-4 h-4 opacity-75" />
            </div>
            <div>
              <div className="poster-h2 tabular-nums">{data.totals.projects}</div>
              <p className="text-[12px] text-[#25221c]/80 mt-1 font-mono tabular-nums">
                {data.totals.openProjects} recruiting teammates
              </p>
            </div>
          </button>
        </PosterReveal>

        <PosterReveal delay={0.12}>
          <button
            type="button"
            onClick={() => setActiveTab('events')}
            className="w-full text-left bg-[#eee1c0] text-[#25221c] border border-[#25221c] rounded-[12px] p-6 h-full flex flex-col justify-between gap-4 hover:-translate-y-0.5 transition-transform cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <span className="poster-eyebrow text-[#25221c]">Event Sign-Ups</span>
              <Sparkles className="w-4 h-4 text-[#445ee9]" />
            </div>
            <div>
              <div className="poster-h2 tabular-nums">{data.totals.eventRsvps}</div>
              <p className="text-[12px] text-[#25221c]/75 mt-1 font-mono tabular-nums">
                Across {data.totals.events} campus events
              </p>
            </div>
          </button>
        </PosterReveal>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={lens}
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
          animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
          transition={{ duration: 0.24, ease: PLAYFUL_EASE }}
          className="space-y-8"
        >
          {/* SKILLS & PROJECT PIPELINE VISUALIZATION */}
          {(lens === 'all' || lens === 'skills') && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* Skill Supply vs Demand Chart */}
              <section className="lg:col-span-7 border border-[var(--ink-border)] bg-[var(--bg-page)] rounded-[12px] p-6 md:p-8 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                  <div>
                    <span className="poster-eyebrow text-[#e85d4a]">Skills &amp; Talent Gaps</span>
                    <h2 className="poster-statement text-[28px] mt-1">
                      WHAT PEOPLE KNOW VS. WHAT TEAMS NEED
                    </h2>
                  </div>
                </div>

                {/* Clear beginner legend */}
                <div className="flex flex-wrap items-center gap-5 text-[11px] uppercase tracking-[0.06em] font-bold pb-2 border-b border-[var(--ink-divider)]">
                  <span className="inline-flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-[#25221c] border border-[var(--ink-border)]" />
                    <span>Knows it</span>
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-[#d5a236] border border-[#25221c]" />
                    <span>Learning</span>
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-[#445ee9] border border-[#25221c]" />
                    <span>Projects hiring</span>
                  </span>
                </div>

                <div className="space-y-4">
                  {data.skillSupplyVsDemand.map((row) => {
                    const isHover = hoveredSkill === row.skill;
                    return (
                      <button
                        key={row.skill}
                        type="button"
                        onMouseEnter={() => setHoveredSkill(row.skill)}
                        onMouseLeave={() => setHoveredSkill(null)}
                        onClick={() => jumpToSkill(row.skill)}
                        className={`w-full text-left p-3 rounded-[10px] border transition-colors cursor-pointer ${
                          isHover
                            ? 'bg-[#eee1c0] text-[#25221c] border-[#25221c]'
                            : 'border-transparent hover:border-[var(--ink-border)]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3 mb-2">
                          <span className="text-[13px] font-bold inline-flex items-center gap-1.5">
                            <span>{row.skill}</span>
                            <ArrowUpRight className="w-3.5 h-3.5 opacity-50" />
                          </span>
                          <span className="text-[11px] font-mono tabular-nums opacity-75">
                            {row.knownBy} know · {row.learningBy} learning · {row.neededByProjects}{' '}
                            open roles
                          </span>
                        </div>

                        <div className="space-y-1.5">
                          <div className="h-2 rounded-full bg-[#eee1c0] border border-[#25221c]/30 overflow-hidden">
                            <motion.div
                              initial={{ scaleX: 0 }}
                              animate={{ scaleX: 1 }}
                              transition={{ duration: 0.5, ease: PLAYFUL_EASE }}
                              className="h-full bg-[#25221c] origin-left rounded-full"
                              style={{
                                width: `${row.knownBy ? Math.max((row.knownBy / maxSkill) * 100, 8) : 0}%`,
                              }}
                            />
                          </div>
                          <div className="h-2 rounded-full bg-[#eee1c0] border border-[#25221c]/30 overflow-hidden">
                            <motion.div
                              initial={{ scaleX: 0 }}
                              animate={{ scaleX: 1 }}
                              transition={{ duration: 0.55, ease: PLAYFUL_EASE }}
                              className="h-full bg-[#d5a236] origin-left rounded-full"
                              style={{
                                width: `${row.learningBy ? Math.max((row.learningBy / maxSkill) * 100, 8) : 0}%`,
                              }}
                            />
                          </div>
                          <div className="h-2 rounded-full bg-[#eee1c0] border border-[#25221c]/30 overflow-hidden">
                            <motion.div
                              initial={{ scaleX: 0 }}
                              animate={{ scaleX: 1 }}
                              transition={{ duration: 0.6, ease: PLAYFUL_EASE }}
                              className="h-full bg-[#445ee9] origin-left rounded-full"
                              style={{
                                width: `${row.neededByProjects ? Math.max((row.neededByProjects / maxSkill) * 100, 8) : 0}%`,
                              }}
                            />
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Interactive SVG Donut Chart: Project Pipeline */}
              <section className="lg:col-span-5 bg-[#eee1c0] text-[#25221c] border border-[#25221c] rounded-[12px] p-6 md:p-8 flex flex-col justify-between gap-6">
                <div>
                  <span className="poster-eyebrow text-[#445ee9]">Build Progress</span>
                  <h2 className="poster-statement text-[28px] mt-1">PROJECT STAGES</h2>
                  <p className="text-[13px] text-[#25221c]/75 mt-1">
                    See where student builds stand right now—from early concepts to launched tools.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center justify-center gap-6 py-2">
                  <div className="relative w-[176px] h-[176px] shrink-0">
                    <svg viewBox="0 0 176 176" className="w-full h-full -rotate-90">
                      <circle
                        cx="88"
                        cy="88"
                        r="64"
                        fill="none"
                        stroke="rgba(37, 34, 28, 0.12)"
                        strokeWidth="22"
                      />
                      {donutSegments.map((seg, idx) => (
                        <circle
                          key={seg.status}
                          cx="88"
                          cy="88"
                          r="64"
                          fill="none"
                          stroke={seg.color}
                          strokeWidth={hoveredSlice === idx ? 26 : 22}
                          strokeDasharray={`${seg.strokeLength} ${seg.circumference}`}
                          strokeDashoffset={seg.offset}
                          strokeLinecap="butt"
                          onMouseEnter={() => setHoveredSlice(idx)}
                          onMouseLeave={() => setHoveredSlice(null)}
                          className="cursor-pointer transition-all duration-200"
                        />
                      ))}
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-4">
                      <span className="font-poster text-[34px] leading-none tabular-nums">
                        {activeDonut ? `${activeDonut.percent}%` : data.totals.projects}
                      </span>
                      <span className="text-[10px] uppercase tracking-[0.08em] font-bold mt-1 text-[#25221c]/75">
                        {activeDonut ? activeDonut.status : 'Total Projects'}
                      </span>
                    </div>
                  </div>

                  <div className="w-full space-y-2">
                    {donutSegments.map((seg, idx) => (
                      <button
                        key={seg.status}
                        type="button"
                        onMouseEnter={() => setHoveredSlice(idx)}
                        onMouseLeave={() => setHoveredSlice(null)}
                        onClick={() => setActiveTab('projects')}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-[10px] border text-[12px] transition-colors cursor-pointer ${
                          hoveredSlice === idx
                            ? 'bg-[#fefefe] border-[#25221c]'
                            : 'border-transparent hover:bg-[#fefefe]/60'
                        }`}
                      >
                        <span className="inline-flex items-center gap-2 font-bold">
                          <span
                            className="w-3 h-3 rounded-full border border-[#25221c]"
                            style={{ backgroundColor: seg.color }}
                          />
                          <span>{seg.status}</span>
                        </span>
                        <span className="font-mono tabular-nums text-[11px]">
                          {seg.count} ({seg.percent}%)
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-[#25221c]/15 flex items-center justify-between text-[12px]">
                  <span className="text-[#25221c]/80">
                    {data.totals.collaborationRequests} total teammate applications logged
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveTab('projects')}
                    className="link-slide font-bold text-[#445ee9] uppercase tracking-[0.06em] text-[11px] cursor-pointer shrink-0"
                  >
                    Join a team →
                  </button>
                </div>
              </section>
            </div>
          )}

          {/* DEPARTMENTS & COMMUNITIES */}
          {(lens === 'all' || lens === 'communities') && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Community Reach */}
              <section className="lg:col-span-7 border border-[var(--ink-border)] bg-[var(--bg-page)] rounded-[12px] p-6 md:p-8 space-y-5">
                <div>
                  <span className="poster-eyebrow text-[#445ee9]">Student Groups</span>
                  <h2 className="poster-statement text-[28px] mt-1">
                    COMMUNITY SIZE &amp; REACH
                  </h2>
                  <p className="text-[13px] text-[var(--ink-caption)] mt-1">
                    Click any group bar to open its page and join.
                  </p>
                </div>
                <div className="space-y-3">
                  {data.communityDistribution.map((comm) => (
                    <button
                      key={comm.id}
                      type="button"
                      onClick={() => {
                        setSelectedCommunityId(comm.id);
                        setActiveTab('communities');
                      }}
                      className="w-full text-left space-y-1.5 group cursor-pointer"
                    >
                      <div className="flex items-center justify-between text-[13px]">
                        <span className="font-bold truncate pr-4 group-hover:text-[#445ee9] transition-colors">
                          {comm.name}
                        </span>
                        <span className="font-mono tabular-nums text-[11px] text-[var(--ink-caption)] shrink-0">
                          {comm.members} members · {comm.verified ? 'Verified' : 'Pending'}
                        </span>
                      </div>
                      <div className="w-full h-3.5 bg-[#eee1c0] border border-[#25221c] rounded-full overflow-hidden">
                        <motion.div
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{ duration: 0.48, ease: PLAYFUL_EASE }}
                          className="h-full bg-[#d5a236] group-hover:bg-[#445ee9] origin-left rounded-full transition-colors"
                          style={{ width: `${Math.max((comm.members / maxMembers) * 100, 8)}%` }}
                        />
                      </div>
                    </button>
                  ))}
                </div>
              </section>

              {/* Department Representation */}
              <section className="lg:col-span-5 border border-[var(--ink-border)] bg-[var(--bg-page)] rounded-[12px] p-6 md:p-8 space-y-5">
                <div>
                  <span className="poster-eyebrow text-[#e85d4a]">Across Campus</span>
                  <h2 className="poster-statement text-[28px] mt-1">ACTIVE DEPARTMENTS</h2>
                  <p className="text-[13px] text-[var(--ink-caption)] mt-1">
                    Where builders come from across Gidan Kwano &amp; Bosso.
                  </p>
                </div>
                <div className="space-y-3.5">
                  {data.departmentBreakdown.map((dept) => (
                    <button
                      key={dept.department}
                      type="button"
                      onClick={() => jumpToSkill(dept.department.split(' ')[0])}
                      className="w-full text-left space-y-1.5 group cursor-pointer"
                    >
                      <div className="flex items-center justify-between text-[13px]">
                        <span className="font-bold group-hover:text-[#445ee9] transition-colors">
                          {dept.department}
                        </span>
                        <span className="font-mono tabular-nums text-[11px] text-[var(--ink-caption)]">
                          {dept.builders} builders
                        </span>
                      </div>
                      <div className="w-full h-3 bg-[#eee1c0] border border-[#25221c] rounded-full overflow-hidden">
                        <motion.div
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{ duration: 0.5, ease: PLAYFUL_EASE }}
                          className="h-full bg-[#445ee9] origin-left rounded-full"
                          style={{ width: `${Math.max((dept.builders / maxDept) * 100, 12)}%` }}
                        />
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* DISCUSSIONS + EXCHANGE POST TYPES + EMERGING LEARNING */}
          {lens === 'all' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <section className="lg:col-span-5 border border-[var(--ink-border)] bg-[var(--bg-page)] rounded-[12px] p-6 md:p-8 space-y-5">
                <div>
                  <span className="poster-eyebrow text-[#445ee9]">Exchange Activity</span>
                  <h2 className="poster-statement text-[26px] mt-1">CONVERSATION TOPICS</h2>
                </div>
                <div className="space-y-3">
                  {data.postActivityByType.map((item) => (
                    <div key={item.postType} className="space-y-1">
                      <div className="flex items-center justify-between text-[12px]">
                        <span className="font-bold">{item.postType}</span>
                        <span className="font-mono tabular-nums text-[var(--ink-caption)]">
                          {item.count} posts
                        </span>
                      </div>
                      <div className="w-full h-2.5 bg-[#eee1c0] border border-[#25221c] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#25221c] rounded-full"
                          style={{ width: `${Math.max((item.count / maxPostType) * 100, 12)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="lg:col-span-4 border border-[var(--ink-border)] bg-[var(--bg-page)] rounded-[12px] p-6 md:p-8 space-y-4">
                <div>
                  <span className="poster-eyebrow text-[#e85d4a]">Trending Threads</span>
                  <h2 className="poster-statement text-[26px] mt-1">TOP DISCUSSIONS</h2>
                </div>
                <div className="divide-y divide-[var(--ink-divider)]">
                  {data.activeDiscussions.map((disc) => (
                    <button
                      key={disc.id}
                      type="button"
                      onClick={() => setActiveTab('exchange')}
                      className="w-full text-left py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3 group cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="text-[10px] uppercase tracking-[0.08em] font-bold text-[#445ee9]">
                          {disc.postType}
                        </div>
                        <div className="text-[13px] font-bold truncate group-hover:text-[#445ee9] transition-colors">
                          {disc.title}
                        </div>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full border border-[#25221c] bg-[#eee1c0] text-[#25221c] text-[11px] font-mono tabular-nums font-bold shrink-0">
                        {disc.commentCount}
                      </span>
                    </button>
                  ))}
                </div>
              </section>

              <section className="lg:col-span-3 bg-[#eee1c0] text-[#25221c] border border-[#25221c] rounded-[12px] p-6 md:p-8 space-y-4">
                <div>
                  <span className="poster-eyebrow text-[#e85d4a]">Learning Next</span>
                  <h2 className="poster-statement text-[26px] mt-1">RISING TOPICS</h2>
                </div>
                <div className="divide-y divide-[#25221c]/15">
                  {data.emergingInterests.slice(0, 6).map((item) => (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => jumpToSkill(item.name)}
                      className="w-full py-2.5 flex items-center justify-between text-[13px] hover:text-[#445ee9] transition-colors cursor-pointer text-left"
                    >
                      <span className="font-bold truncate pr-2">{item.name}</span>
                      <span className="font-mono tabular-nums text-[11px] text-[#25221c]/70 shrink-0">
                        {item.count}
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
