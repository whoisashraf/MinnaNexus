import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEcosystem } from '../context/AuthContext';
import {
  EyebrowTag,
  PLAYFUL_EASE,
  PosterButton,
  PosterReveal,
  SparkleGlyph,
  StickerBadge,
  ThinArrow,
} from './PosterPrimitives';
import { UserAvatar } from './UserAvatar';

type PulseMode = 'builders' | 'communities' | 'projects';

export const HomeView: React.FC = () => {
  const {
    ecosystem,
    setActiveTab,
    setSelectedCommunityId,
    setSelectedProjectId,
    setSelectedPersonId,
  } = useEcosystem();

  const [pulseMode, setPulseMode] = useState<PulseMode>('communities');
  const reduced = useReducedMotion();

  if (!ecosystem) return null;

  const { users, communities, projects, posts, recommendations } = ecosystem;
  const verifiedCount = communities.filter((c) => c.verificationStatus === 'verified').length;
  const openTeamsCount = projects.filter((p) => p.seekingContributors).length;
  const activeRatio = communities.length
    ? ((verifiedCount / communities.length) * 100).toFixed(1)
    : '83.3';

  const marqueeCommunities = [...communities, ...communities];

  return (
    <div className="overflow-x-hidden">
      {/* 1. HERO — Full-bleed warm cream band (#eee1c0) */}
      <section className="relative bg-[#eee1c0] text-[#25221c] border-b border-[#25221c] py-16 md:py-28 overflow-hidden">
        <div className="max-w-[1200px] mx-auto px-6 relative">
          {/* Off-grid Collage Ornaments (Desktop) */}
          <div className="hidden lg:block pointer-events-none">
            {/* Top-left rotated coral sticker */}
            <div className="absolute -top-4 left-6 z-20">
              <StickerBadge color="coral" rotate={-7}>
                Gidan Kwano · Bosso
              </StickerBadge>
            </div>

            {/* Bottom-left circular portrait cut-out */}
            <motion.div
              initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.85, y: 18 }}
              animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.25, ease: PLAYFUL_EASE }}
              className="absolute bottom-6 left-2 w-[144px] h-[144px] rounded-full border-2 border-[#25221c] overflow-hidden bg-[#fefefe] z-10"
            >
              <img
                src="/src/assets/images/avatar_student_male_1796382950248.jpg"
                alt="FUT Minna hardware builder"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </motion.div>

            {/* 3D Clay Hand Prop */}
            <img
              src="/src/assets/images/prop_clay_hand_1796384875602.jpg"
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="animate-prop-bob absolute -top-10 left-28 w-28 h-28 object-contain mix-blend-multiply opacity-95"
            />

            {/* Right-edge overlapping circular portrait cut-out */}
            <motion.div
              initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.85, y: -14 }}
              animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.18, ease: PLAYFUL_EASE }}
              className="absolute top-12 right-4 w-[184px] h-[184px] rounded-full border-2 border-[#25221c] overflow-hidden bg-[#fefefe] z-20"
            >
              <img
                src="/src/assets/images/avatar_student_female_1796382950221.jpg"
                alt="FUT Minna AI researcher"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </motion.div>

            {/* 3D Chrome/Gold Torus Prop */}
            <img
              src="/src/assets/images/prop_chrome_torus_1796384875428.jpg"
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              style={{ animationDelay: '1.4s' }}
              className="animate-prop-bob absolute bottom-0 right-16 w-32 h-32 object-contain mix-blend-multiply opacity-95"
            />

            {/* Scattered 4-point Sparkles */}
            <SparkleGlyph size={28} color="blue" className="absolute top-2 right-56" delay={0.2} />
            <SparkleGlyph size={18} color="ink" className="absolute top-44 left-24" delay={1.6} />
            <SparkleGlyph size={22} color="blue" className="absolute bottom-24 right-56" delay={2.8} />
            <SparkleGlyph size={14} color="ink" className="absolute top-20 left-12" delay={0.9} />
          </div>

          {/* Centered Stack */}
          <div className="relative z-10 flex flex-col items-center text-center">
            <motion.div
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
              animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: PLAYFUL_EASE }}
            >
              <EyebrowTag fill="white">Federal University of Technology, Minna</EyebrowTag>
            </motion.div>

            <motion.h1
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 20 }}
              animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08, ease: PLAYFUL_EASE }}
              className="poster-h1 text-[#25221c] mt-7 max-w-4xl"
            >
              <span className="block">Every builder.</span>
              <span className="block">Every community.</span>
              <span className="inline-block bg-[#d5a236] px-4 py-1 mt-1 border border-[#25221c]">
                One shared graph.
              </span>
            </motion.h1>

            <motion.p
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 14 }}
              animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.16, ease: PLAYFUL_EASE }}
              className="mt-7 max-w-[500px] text-[15px] md:text-[16px] leading-[1.6] text-[#25221c]/80"
            >
              Stop hunting through buried WhatsApp threads and scattered Telegram channels. Find{' '}
              <span className="text-[#445ee9] font-semibold">verified</span> campus collectives,
              team up with engineers across faculties, and turn raw ideas into shipped prototypes.
            </motion.p>

            <motion.div
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 14 }}
              animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.24, ease: PLAYFUL_EASE }}
              className="mt-9 flex flex-wrap items-center justify-center gap-4"
            >
              <PosterButton variant="primary" onClick={() => setActiveTab('discover')}>
                Explore Discover
              </PosterButton>
              <PosterButton variant="secondary" onClick={() => setActiveTab('communities')}>
                View Communities
              </PosterButton>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. BEGINNER QUICK-START + COMMUNITY STRIP + ECOSYSTEM PULSE — White band (#fefefe) */}
      <section className="bg-[var(--bg-page)] border-b border-[var(--ink-divider)] py-14 md:py-20">
        <div className="max-w-[1200px] mx-auto px-6 space-y-14">
          {/* 3-Step Plain-Language Guide for First-Time Visitors */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <span className="poster-eyebrow text-[#e85d4a]">New here?</span>
                <h2 className="poster-statement text-[28px] mt-1">START IN 3 SIMPLE STEPS</h2>
              </div>
              <span className="text-[12px] text-[var(--ink-caption)]">
                Pick any card below—no setup guide required.
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
              {[
                {
                  num: '01',
                  title: 'Set up your profile',
                  desc: 'Add your department, what you know, and what you want to learn.',
                  done: Boolean(ecosystem.viewer && (ecosystem.viewer.skills?.length ?? 0) > 0),
                  action: () => setActiveTab('profile'),
                  cta: ecosystem.viewer ? 'Edit profile' : 'Create profile',
                  cols: 'md:col-span-4 bg-[#eee1c0] text-[#25221c]',
                },
                {
                  num: '02',
                  title: 'Join a tech group',
                  desc: 'Browse campus clubs for AI, robotics, web, design, or cybersecurity.',
                  done: ecosystem.communities.some(
                    (c) => c.viewerMembership?.status === 'approved'
                  ),
                  action: () => setActiveTab('communities'),
                  cta: 'Browse groups',
                  cols: 'md:col-span-4 bg-[var(--bg-page)]',
                },
                {
                  num: '03',
                  title: 'Pick a project or ask',
                  desc: 'Join an open student team or post a question in the Idea Exchange.',
                  done: Boolean(
                    ecosystem.viewer &&
                      ecosystem.projects.some(
                        (p) =>
                          p.ownerId === ecosystem.viewer?.id ||
                          p.contributors.some((c) => c.userId === ecosystem.viewer?.id)
                      )
                  ),
                  action: () => setActiveTab('projects'),
                  cta: 'See open projects',
                  cols: 'md:col-span-4 bg-[#d5a236] text-[#25221c]',
                },
              ].map((step) => (
                <motion.button
                  key={step.num}
                  type="button"
                  whileHover={reduced ? undefined : { y: -3 }}
                  whileTap={reduced ? undefined : { scale: 0.99 }}
                  transition={{ duration: 0.18, ease: PLAYFUL_EASE }}
                  onClick={step.action}
                  className={`${step.cols} border border-[#25221c] rounded-[12px] p-5 text-left flex flex-col justify-between gap-4 cursor-pointer group`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[12px] font-bold tracking-[0.08em] opacity-70">
                        STEP {step.num}
                      </span>
                      {step.done && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#445ee9]">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Done</span>
                        </span>
                      )}
                    </div>
                    <div className="font-poster text-[24px] leading-[1.0]">{step.title}</div>
                    <p className="text-[13px] opacity-80 leading-[1.5]">{step.desc}</p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-current/15 text-[11px] uppercase tracking-[0.08em] font-bold">
                    <span>{step.cta}</span>
                    <ThinArrow />
                  </div>
                </motion.button>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <p className="poster-eyebrow text-center text-[var(--ink-caption)]">
              Active collectives &amp; technical circles on campus
            </p>
            <div className="poster-marquee-wrap overflow-hidden border-y border-[var(--ink-divider)] py-5">
              <div className="animate-poster-marquee flex items-center gap-12 w-max">
                {marqueeCommunities.map((comm, idx) => (
                  <button
                    key={`${comm.id}-${idx}`}
                    type="button"
                    onClick={() => {
                      setSelectedCommunityId(comm.id);
                      setActiveTab('communities');
                    }}
                    className="h-10 inline-flex items-center gap-3 text-[var(--ink-caption)] hover:text-[var(--ink)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span className="w-8 h-8 rounded-full border border-[var(--ink-border)] flex items-center justify-center font-poster text-[15px]">
                      {comm.logoInitials}
                    </span>
                    <span className="font-poster text-[20px] tracking-wide">{comm.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Signature Hero Interactive Component: Ecosystem Pulse Switcher */}
          <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="space-y-2">
                <span className="poster-eyebrow text-[#445ee9]">Live recommendations</span>
                <h2 className="poster-h2 text-[var(--ink)]">PICK YOUR ENTRY POINT</h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { id: 'communities', label: 'Communities' },
                    { id: 'projects', label: 'Open Projects' },
                    { id: 'builders', label: 'Builders' },
                  ] as const
                ).map((mode) => {
                  const active = pulseMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setPulseMode(mode.id)}
                      className={`relative h-[44px] px-5 rounded-[100px] text-[12px] uppercase tracking-[0.08em] font-semibold border-[1.5px] transition-colors cursor-pointer overflow-hidden ${
                        active
                          ? 'text-[#25221c] border-[#25221c]'
                          : 'bg-transparent text-[var(--ink)] border-[var(--ink-border)] hover:bg-[#eee1c0] hover:text-[#25221c]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="home-pulse-pill"
                          transition={{ duration: 0.24, ease: PLAYFUL_EASE }}
                          className="absolute inset-0 bg-[#d5a236] -z-0"
                        />
                      )}
                      <span className="relative z-10">{mode.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <AnimatePresence mode="wait">
              {pulseMode === 'communities' && (
                <motion.div
                  key="communities"
                  initial={reduced ? { opacity: 0 } : { opacity: 0, y: 18 }}
                  animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, y: -12 }}
                  transition={{ duration: 0.28, ease: PLAYFUL_EASE }}
                  className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch"
                >
                  {recommendations.communities.slice(0, 2).map(({ community, reason }, i) => (
                    <button
                      key={community.id}
                      type="button"
                      onClick={() => {
                        setSelectedCommunityId(community.id);
                        setActiveTab('communities');
                      }}
                      className={`${
                        i === 0 ? 'md:col-span-7 bg-[#eee1c0] text-[#25221c]' : 'md:col-span-5 bg-[var(--bg-page)]'
                      } border border-[#25221c] rounded-[12px] p-7 text-left flex flex-col justify-between gap-6 cursor-pointer group`}
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-3">
                          <span className="poster-eyebrow text-[#e85d4a]">
                            {community.category}
                          </span>
                          <span className="text-[11px] font-mono tabular-nums opacity-70">
                            {community.memberCount} members ·{' '}
                            {community.verificationStatus === 'verified' ? 'Verified' : 'Pending'}
                          </span>
                        </div>
                        <h3 className="poster-statement">{community.name}</h3>
                        <p className="text-[14px] leading-[1.6] opacity-80 max-w-[55ch]">
                          {community.description}
                        </p>
                      </div>
                      <div className="flex items-center justify-between pt-4 border-t border-current/15 text-[12px] uppercase tracking-[0.06em] font-semibold">
                        <span className="text-[#445ee9]">{reason}</span>
                        <ThinArrow />
                      </div>
                    </button>
                  ))}
                </motion.div>
              )}

              {pulseMode === 'projects' && (
                <motion.div
                  key="projects"
                  initial={reduced ? { opacity: 0 } : { opacity: 0, y: 18 }}
                  animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, y: -12 }}
                  transition={{ duration: 0.28, ease: PLAYFUL_EASE }}
                  className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch"
                >
                  {recommendations.projects.slice(0, 2).map(({ project, reason }, i) => (
                    <button
                      key={project.id}
                      type="button"
                      onClick={() => {
                        setSelectedProjectId(project.id);
                        setActiveTab('projects');
                      }}
                      className={`${
                        i === 0 ? 'md:col-span-5 bg-[var(--bg-page)]' : 'md:col-span-7 bg-[#eee1c0] text-[#25221c]'
                      } border border-[#25221c] rounded-[12px] p-7 text-left flex flex-col justify-between gap-6 cursor-pointer group`}
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-3">
                          <span className="poster-eyebrow text-[#445ee9]">{project.category}</span>
                          <span className="text-[11px] font-mono tabular-nums opacity-70">
                            {project.technologies.slice(0, 3).join(' · ')}
                          </span>
                        </div>
                        <h3 className="poster-statement">{project.name}</h3>
                        <p className="text-[14px] leading-[1.6] opacity-80 max-w-[55ch]">
                          Needs: {project.neededSkills.join(', ') || 'Cross-discipline contributors'}
                        </p>
                      </div>
                      <div className="flex items-center justify-between pt-4 border-t border-current/15 text-[12px] uppercase tracking-[0.06em] font-semibold">
                        <span className="text-[#e85d4a]">{reason}</span>
                        <ThinArrow />
                      </div>
                    </button>
                  ))}
                </motion.div>
              )}

              {pulseMode === 'builders' && (
                <motion.div
                  key="builders"
                  initial={reduced ? { opacity: 0 } : { opacity: 0, y: 18 }}
                  animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, y: -12 }}
                  transition={{ duration: 0.28, ease: PLAYFUL_EASE }}
                  className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch"
                >
                  {recommendations.people.slice(0, 2).map(({ user, reason }, i) => (
                    <button
                      key={user.id}
                      type="button"
                      onClick={() => {
                        setSelectedPersonId(user.id);
                        setActiveTab('discover');
                      }}
                      className={`${
                        i === 0 ? 'md:col-span-6 bg-[#eee1c0] text-[#25221c]' : 'md:col-span-6 bg-[var(--bg-page)]'
                      } border border-[#25221c] rounded-[12px] p-7 text-left flex flex-col justify-between gap-5 cursor-pointer group`}
                    >
                      <div className="flex items-start gap-4">
                        <UserAvatar name={user.fullName} avatarUrl={user.avatarUrl} size="lg" />
                        <div className="space-y-1">
                          <div className="poster-eyebrow text-[#e85d4a]">
                            {user.department} · {user.academicLevel}
                          </div>
                          <h3 className="poster-statement">{user.fullName}</h3>
                          <p className="text-[13px] opacity-80 line-clamp-2">{user.bio}</p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between pt-4 border-t border-current/15 text-[12px] uppercase tracking-[0.06em] font-semibold">
                        <span className="text-[#445ee9] truncate pr-3">{reason}</span>
                        <ThinArrow />
                      </div>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* 3. VALUE PROPOSITION SPLIT — 55/45 on warm cream (#eee1c0) */}
      <section className="bg-[#eee1c0] text-[#25221c] border-b border-[#25221c] py-20 md:py-28">
        <div className="max-w-[1200px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left (~58% / 7 cols): Statement with overlapping rotated sticker */}
          <PosterReveal className="lg:col-span-7 relative pt-4">
            <div className="mb-4 lg:mb-0 lg:absolute lg:-top-6 lg:right-8 z-10">
              <StickerBadge color="coral" rotate={4}>
                {activeRatio}% Verified
              </StickerBadge>
            </div>
            <h2 className="poster-statement text-[#25221c] max-w-[26ch]">
              Campus innovation stalls when hardware builders, AI researchers, and product designers
              stay trapped inside separate group chats.
            </h2>
            <p className="mt-5 text-[15px] leading-[1.6] text-[#25221c]/80 max-w-[54ch]">
              MinnaNexus preserves existing WhatsApp and Telegram channels while making every
              member&apos;s skills, open project roles, and joint community workshops searchable in
              one place.
            </p>
          </PosterReveal>

          {/* Right (~42% / 5 cols): Two equal Gold stat cards + caption beneath */}
          <PosterReveal delay={0.08} className="lg:col-span-5 space-y-3">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-[#d5a236] border border-[#25221c] rounded-[12px] p-5 md:p-6 flex flex-col gap-2">
                <div className="text-[16px] font-bold text-[#25221c] tabular-nums">
                  {users.length} Builders · {verifiedCount} Hubs
                </div>
                <p className="text-[11px] leading-[1.5] text-[#25221c]/80">
                  Cross-department profiles linking Computer Science, Mechatronics, Cyber Security,
                  and Geoinformatics.
                </p>
              </div>
              <div className="bg-[#d5a236] border border-[#25221c] rounded-[12px] p-5 md:p-6 flex flex-col gap-2">
                <div className="text-[16px] font-bold text-[#25221c] tabular-nums">
                  {openTeamsCount} Open Build Teams
                </div>
                <p className="text-[11px] leading-[1.5] text-[#25221c]/80">
                  Active campus prototypes recruiting contributors for embedded firmware, vision, and
                  UI engineering.
                </p>
              </div>
            </div>
            <p className="text-[11px] leading-[1.5] text-[#25221c]/65">
              Live totals computed from PostgreSQL records · Initial listings clearly marked Demo.
            </p>
          </PosterReveal>
        </div>
      </section>

      {/* 4. EDITORIAL TWO-COLUMN SECTION — White (#fefefe) */}
      <section className="bg-[var(--bg-page)] py-20 md:py-28 border-b border-[var(--ink-divider)]">
        <div className="max-w-[1200px] mx-auto px-6 space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <PosterReveal className="lg:col-span-6 space-y-4">
              <span className="poster-eyebrow text-[#e85d4a]">Knowledge Exchange</span>
              <h2 className="poster-h2 text-[var(--ink)]">
                DISCUSSIONS THAT BECOME PROJECTS.
              </h2>
            </PosterReveal>

            <PosterReveal delay={0.08} className="lg:col-span-6 space-y-6 lg:pt-6">
              <p className="text-[15px] md:text-[16px] leading-[1.6] text-[var(--ink-muted)] max-w-[60ch]">
                Technical questions, dataset proposals, and hardware benchmarks vanish in chat logs
                within hours. Publish structured threads on the Exchange, invite peer critique, and
                promote validated proposals straight into active build teams with one click.
              </p>
              <div className="flex flex-wrap gap-3">
                <PosterButton variant="outline" onClick={() => setActiveTab('exchange')}>
                  Open Idea Exchange
                </PosterButton>
                <PosterButton
                  variant="outline"
                  onClick={() => setActiveTab('graph')}
                >
                  Inspect Graph
                </PosterButton>
              </div>
            </PosterReveal>
          </div>

          {/* 2-Column Zig-Zag Editorial Feed (not 3 equal cards!) */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            {posts.slice(0, 4).map((post, idx) => (
              <PosterReveal
                key={post.id}
                delay={idx * 0.06}
                className={idx === 0 || idx === 3 ? 'md:col-span-7' : 'md:col-span-5'}
              >
                <button
                  type="button"
                  onClick={() => setActiveTab('exchange')}
                  className="w-full h-full text-left border border-[var(--ink-border)] rounded-[12px] p-6 flex flex-col justify-between gap-4 hover:bg-[#eee1c0] hover:text-[#25221c] transition-colors cursor-pointer group"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.08em] font-bold">
                      <span className="text-[#445ee9]">{post.postType}</span>
                      <span className="opacity-65 font-mono tabular-nums">
                        {post.counts.upvotes} upvotes · {post.counts.comments} replies
                      </span>
                    </div>
                    <h3 className="font-poster text-[26px] leading-[1.0]">{post.title}</h3>
                    <p className="text-[14px] leading-[1.6] opacity-80 line-clamp-2 max-w-[60ch]">
                      {post.body}
                    </p>
                  </div>
                  <div className="text-[11px] uppercase tracking-[0.08em] font-semibold opacity-70">
                    {post.author?.fullName} · {post.category}
                    {post.isDemo ? ' · Demo' : ''}
                  </div>
                </button>
              </PosterReveal>
            ))}
          </div>
        </div>
      </section>

      {/* 5. DARK FULL-BLEED SECTION — Ink (#25221c) background, white type only */}
      <section className="bg-[#25221c] dark-grain-bg text-[#fefefe] py-20 md:py-28 border-t border-[#fefefe]/15">
        <div className="max-w-[1200px] mx-auto px-6 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2">
                <SparkleGlyph size={16} color="gold" />
                <h2 className="text-[14px] uppercase tracking-[0.12em] font-bold text-[#fefefe]">
                  Events, Hackathons &amp; Campus Gatherings
                </h2>
              </div>
              <p className="poster-h2 text-[#fefefe] max-w-3xl">
                BUILT IN PUBLIC ACROSS GIDAN KWANO &amp; BOSSO.
              </p>
            </div>
            <PosterButton variant="secondary" onClick={() => setActiveTab('events')}>
              Open Events Hub
            </PosterButton>
          </div>

          {/* Edge-to-Edge 16:9 High-Contrast Editorial Photography */}
          <div className="w-full aspect-[16/9] max-h-[540px] overflow-hidden border border-[#fefefe]/25 bg-[#1c1c1c]">
            <img
              src="/src/assets/images/futminna_campus_hub_1796382949420.jpg"
              alt="FUT Minna students collaborating on campus"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover contrast-110"
            />
          </div>

          {/* Upcoming Events Strip (White type on Ink) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            {recommendations.events.slice(0, 2).map((ev) => (
              <button
                key={ev.id}
                type="button"
                onClick={() => setActiveTab('events')}
                className="text-left border border-[#fefefe]/25 rounded-[12px] p-6 hover:border-[#d5a236] transition-colors cursor-pointer space-y-2"
              >
                <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.1em] text-[#d5a236] font-bold">
                  <span>{ev.eventType}</span>
                  <span className="font-mono tabular-nums text-[#fefefe]/75">
                    {new Date(ev.startsAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                </div>
                <div className="font-poster text-[28px] text-[#fefefe] leading-[1.0]">
                  {ev.title}
                </div>
                <div className="text-[13px] text-[#fefefe]/75">{ev.venue}</div>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
