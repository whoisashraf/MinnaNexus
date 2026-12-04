import React, { useEffect, useMemo, useState } from 'react';
import { ExternalLink, Search, UserCheck, UserPlus, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEcosystem } from '../context/AuthContext';
import { apiFetch } from '../lib/api';
import { PublicUser } from '../types/ecosystem';
import {
  EyebrowTag,
  PLAYFUL_EASE,
  PosterButton,
  PosterReveal,
  StickerBadge,
} from './PosterPrimitives';
import { UserAvatar } from './UserAvatar';

type Scope = 'all' | 'people' | 'communities' | 'projects' | 'discussions' | 'events';
const QUICK_SKILLS = ['Python', 'React', 'AI', 'Robotics', 'UI/UX', 'Cyber'];

export const DiscoverView: React.FC = () => {
  const {
    ecosystem,
    selectedPersonId,
    setSelectedPersonId,
    setSelectedCommunityId,
    setSelectedProjectId,
    setActiveTab,
    discoverQuery,
    setDiscoverQuery,
    requireSignIn,
    refreshEcosystem,
    showToast,
  } = useEcosystem();

  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<Scope>('all');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [inspectedPerson, setInspectedPerson] = useState<PublicUser | null>(null);
  const [busyUserId, setBusyUserId] = useState<number | null>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (discoverQuery) {
      setQuery(discoverQuery);
      setScope('all');
      setDiscoverQuery('');
    }
  }, [discoverQuery, setDiscoverQuery]);

  useEffect(() => {
    if (selectedPersonId && ecosystem) {
      const found = ecosystem.users.find((u) => u.id === selectedPersonId) ?? null;
      if (found) setInspectedPerson(found);
      setSelectedPersonId(null);
    }
  }, [selectedPersonId, ecosystem, setSelectedPersonId]);

  const q = query.trim().toLowerCase();

  const filteredPeople = useMemo(() => {
    if (!ecosystem) return [];
    return ecosystem.users.filter((u) => {
      if (ecosystem.viewer && u.id === ecosystem.viewer.id) return false;
      const matchesQuery =
        !q ||
        u.fullName.toLowerCase().includes(q) ||
        u.username.toLowerCase().includes(q) ||
        u.department.toLowerCase().includes(q) ||
        u.skills.some((s) => s.toLowerCase().includes(q)) ||
        u.interests.some((i) => i.toLowerCase().includes(q)) ||
        u.learning.some((l) => l.toLowerCase().includes(q)) ||
        (u.communities ?? []).some((c) => c.name.toLowerCase().includes(q));
      const matchesCat =
        categoryFilter === 'All' ||
        u.interests.some((i) => i.toLowerCase().includes(categoryFilter.toLowerCase().split(' ')[0])) ||
        u.skills.some((s) => s.toLowerCase().includes(categoryFilter.toLowerCase().split(' ')[0]));
      return matchesQuery && matchesCat;
    });
  }, [ecosystem, q, categoryFilter]);

  const filteredCommunities = useMemo(() => {
    if (!ecosystem) return [];
    return ecosystem.communities.filter((c) => {
      const matchesQuery =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q);
      const matchesCat = categoryFilter === 'All' || c.category === categoryFilter;
      return matchesQuery && matchesCat;
    });
  }, [ecosystem, q, categoryFilter]);

  const filteredProjects = useMemo(() => {
    if (!ecosystem) return [];
    return ecosystem.projects.filter((p) => {
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.technologies.some((t) => t.toLowerCase().includes(q)) ||
        p.neededSkills.some((s) => s.toLowerCase().includes(q));
      const matchesCat = categoryFilter === 'All' || p.category === categoryFilter;
      return matchesQuery && matchesCat;
    });
  }, [ecosystem, q, categoryFilter]);

  const filteredPosts = useMemo(() => {
    if (!ecosystem) return [];
    return ecosystem.posts.filter((p) => {
      const matchesQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.body.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q));
      const matchesCat = categoryFilter === 'All' || p.category === categoryFilter;
      return matchesQuery && matchesCat;
    });
  }, [ecosystem, q, categoryFilter]);

  const filteredEvents = useMemo(() => {
    if (!ecosystem) return [];
    return ecosystem.events.filter((e) => {
      const matchesQuery =
        !q ||
        e.title.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q) ||
        e.venue.toLowerCase().includes(q);
      const matchesCat = categoryFilter === 'All' || e.category === categoryFilter;
      return matchesQuery && matchesCat;
    });
  }, [ecosystem, q, categoryFilter]);

  if (!ecosystem) return null;

  const handleConnect = async (targetUserId: number, kind: 'follow' | 'connect') => {
    if (!requireSignIn()) return;
    setBusyUserId(targetUserId);
    try {
      const res = await apiFetch<{ removed?: boolean }>(`/api/users/${targetUserId}/connect`, {
        method: 'POST',
        body: JSON.stringify({ kind }),
      });
      showToast(
        res.removed
          ? 'Connection removed'
          : kind === 'follow'
            ? 'Following builder'
            : 'Collaboration request sent'
      );
      await refreshEcosystem();
    } catch (err: any) {
      showToast(err.message);
    } finally {
      setBusyUserId(null);
    }
  };

  const scopes: Array<{ id: Scope; label: string }> = [
    { id: 'all', label: 'All' },
    { id: 'people', label: 'People' },
    { id: 'communities', label: 'Communities' },
    { id: 'projects', label: 'Projects' },
    { id: 'discussions', label: 'Discussions' },
    { id: 'events', label: 'Events' },
  ];

  return (
    <div className="space-y-12">
      {/* Header Poster Band */}
      <section className="bg-[#eee1c0] text-[#25221c] border border-[#25221c] rounded-[12px] p-6 md:p-10 space-y-6 relative">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-3">
            <EyebrowTag fill="white">Ecosystem Discovery</EyebrowTag>
            <h1 className="poster-h2 text-[#25221c]">FIND BUILDERS &amp; LABS</h1>
            <p className="text-[14px] md:text-[15px] text-[#25221c]/80 max-w-[60ch]">
              Search across technical skills, learning tracks, campus departments, verified
              communities, and active prototypes.
            </p>
          </div>
          <div className="text-[11px] uppercase tracking-[0.1em] font-mono tabular-nums text-[#25221c]/70">
            {filteredPeople.length} builders · {filteredCommunities.length} hubs ·{' '}
            {filteredProjects.length} projects
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-8 relative">
            <Search className="w-4 h-4 text-[#25221c]/60 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search skills (ROS2, PyTorch, Figma), departments, or projects..."
              className="poster-input w-full pl-11 pr-4"
            />
          </div>
          <div className="md:col-span-4">
            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="poster-input w-full px-4"
            >
              <option value="All">All Technology Categories</option>
              {ecosystem.categories.map((cat) => (
                <option key={cat.id} value={cat.name}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <span className="uppercase tracking-[0.08em] font-bold text-[#25221c]/65 mr-1">
            Quick topics:
          </span>
          {QUICK_SKILLS.map((skill) => {
            const active = query.toLowerCase() === skill.toLowerCase();
            return (
              <button
                key={skill}
                type="button"
                onClick={() => setQuery(active ? '' : skill)}
                className={`px-3 py-1 rounded-full border border-[#25221c] font-semibold cursor-pointer transition-colors ${
                  active ? 'bg-[#445ee9] text-[#fefefe]' : 'bg-[#fefefe] text-[#25221c] hover:bg-[#d5a236]'
                }`}
              >
                {skill}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {scopes.map((s) => {
            const active = scope === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setScope(s.id)}
                className={`relative h-[40px] px-4 rounded-[100px] border border-[#25221c] text-[12px] uppercase tracking-[0.06em] font-semibold transition-colors cursor-pointer overflow-hidden ${
                  active
                    ? 'text-[#25221c]'
                    : 'bg-[#fefefe] text-[#25221c] hover:bg-[#1c1c1c] hover:text-[#fefefe]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="discover-scope-pill"
                    transition={{ duration: 0.22, ease: PLAYFUL_EASE }}
                    className="absolute inset-0 bg-[#d5a236] -z-0"
                  />
                )}
                <span className="relative z-10">{s.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* People Section (2-column asymmetric/editorial grid, never 3 equal cards) */}
      {(scope === 'all' || scope === 'people') && (
        <section className="space-y-6">
          <div className="flex items-end justify-between border-b border-[var(--ink-divider)] pb-3">
            <div>
              <span className="poster-eyebrow text-[#e85d4a]">People</span>
              <h2 className="poster-statement mt-1">COMPLEMENTARY BUILDERS</h2>
            </div>
            <span className="text-[11px] font-mono tabular-nums text-[var(--ink-caption)]">
              {filteredPeople.length} matches
            </span>
          </div>

          {filteredPeople.length === 0 ? (
            <div className="border border-[var(--ink-border)] rounded-[12px] p-10 text-center space-y-3">
              <p className="text-[14px] text-[var(--ink-muted)]">
                No builders match your current filter. Clear the search bar or switch categories to
                view all campus members.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setCategoryFilter('All');
                }}
                className="h-[40px] px-5 rounded-[100px] border border-[var(--ink-border)] text-[12px] uppercase tracking-[0.06em] font-semibold"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredPeople.map((person, idx) => {
                const conn = person.connectionStatus;
                return (
                  <PosterReveal key={person.id} delay={Math.min(idx * 0.04, 0.24)}>
                    <div className="border border-[var(--ink-border)] rounded-[12px] p-6 bg-[var(--bg-page)] flex flex-col justify-between gap-5 h-full">
                      <div className="space-y-4">
                        <div className="flex items-start justify-between gap-3">
                          <button
                            type="button"
                            onClick={() => setInspectedPerson(person)}
                            className="flex items-center gap-3.5 text-left min-w-0 cursor-pointer"
                          >
                            <UserAvatar
                              name={person.fullName}
                              avatarUrl={person.avatarUrl}
                              size="md"
                            />
                            <div className="min-w-0">
                              <div className="font-poster text-[24px] leading-none truncate">
                                {person.fullName}
                              </div>
                              <div className="text-[11px] text-[var(--ink-caption)] mt-1 truncate">
                                @{person.username} · {person.department} · {person.academicLevel}
                              </div>
                            </div>
                          </button>
                          {person.isDemo && (
                            <StickerBadge color="gold" rotate={3}>
                              Demo
                            </StickerBadge>
                          )}
                        </div>

                        <p className="text-[14px] text-[var(--ink-muted)] leading-[1.6] max-w-[58ch]">
                          {person.bio}
                        </p>

                        <div className="pt-3 border-t border-[var(--ink-divider)] space-y-1.5 text-[13px]">
                          <div>
                            <span className="poster-eyebrow text-[#445ee9] mr-2">Knows</span>
                            <span>{person.skills.join(' · ') || 'Unspecified'}</span>
                          </div>
                          <div>
                            <span className="poster-eyebrow text-[#e85d4a] mr-2">Learning</span>
                            <span>{person.learning.join(' · ') || 'Open exploration'}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-3 pt-3 border-t border-[var(--ink-divider)]">
                        <button
                          type="button"
                          onClick={() => setInspectedPerson(person)}
                          className="link-slide text-[12px] uppercase tracking-[0.08em] font-semibold cursor-pointer"
                        >
                          View identity
                        </button>
                        <button
                          type="button"
                          disabled={busyUserId === person.id}
                          onClick={() => handleConnect(person.id, 'connect')}
                          className={`h-[40px] px-4 rounded-[100px] border border-[#25221c] text-[12px] uppercase tracking-[0.06em] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                            conn?.status === 'accepted'
                              ? 'bg-[#eee1c0] text-[#25221c]'
                              : conn?.status === 'pending'
                                ? 'bg-[#d5a236] text-[#25221c]'
                                : 'bg-[#1c1c1c] text-[#fefefe] hover:bg-[#d5a236] hover:text-[#25221c]'
                          }`}
                        >
                          {conn?.status === 'accepted' ? (
                            <>
                              <UserCheck className="w-3.5 h-3.5" />
                              <span>Connected</span>
                            </>
                          ) : conn?.status === 'pending' ? (
                            <span>Pending</span>
                          ) : (
                            <>
                              <UserPlus className="w-3.5 h-3.5" />
                              <span>Connect</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </PosterReveal>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Communities */}
      {(scope === 'all' || scope === 'communities') && (
        <section className="space-y-6">
          <div className="flex items-end justify-between border-b border-[var(--ink-divider)] pb-3">
            <div>
              <span className="poster-eyebrow text-[#445ee9]">Collectives</span>
              <h2 className="poster-statement mt-1">COMMUNITIES</h2>
            </div>
            <span className="text-[11px] font-mono tabular-nums text-[var(--ink-caption)]">
              {filteredCommunities.length} hubs
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            {filteredCommunities.map((c, idx) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setSelectedCommunityId(c.id);
                  setActiveTab('communities');
                }}
                className={`${
                  idx % 3 === 0 ? 'md:col-span-7 bg-[#eee1c0] text-[#25221c]' : 'md:col-span-5'
                } border border-[var(--ink-border)] rounded-[12px] p-6 text-left hover:border-[#445ee9] transition-colors space-y-2.5 cursor-pointer`}
              >
                <div className="text-[11px] uppercase tracking-[0.08em] font-bold text-[#e85d4a]">
                  {c.category} · {c.verificationStatus === 'verified' ? 'Verified' : 'Pending'}
                  {c.isDemo ? ' · Demo' : ''}
                </div>
                <div className="font-poster text-[28px] leading-none">{c.name}</div>
                <p className="text-[14px] opacity-80 line-clamp-2 max-w-[56ch]">{c.description}</p>
                <div className="text-[11px] font-mono tabular-nums opacity-70 pt-1">
                  {c.memberCount} members · {c.followerCount} followers
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Projects */}
      {(scope === 'all' || scope === 'projects') && (
        <section className="space-y-6">
          <div className="flex items-end justify-between border-b border-[var(--ink-divider)] pb-3">
            <div>
              <span className="poster-eyebrow text-[#e85d4a]">Prototypes</span>
              <h2 className="poster-statement mt-1">PROJECTS &amp; BUILD TEAMS</h2>
            </div>
            <span className="text-[11px] font-mono tabular-nums text-[var(--ink-caption)]">
              {filteredProjects.length} projects
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredProjects.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setSelectedProjectId(p.id);
                  setActiveTab('projects');
                }}
                className="border border-[var(--ink-border)] rounded-[12px] p-6 text-left hover:bg-[#eee1c0] hover:text-[#25221c] transition-colors space-y-2 cursor-pointer"
              >
                <div className="text-[11px] uppercase tracking-[0.08em] font-bold text-[#445ee9]">
                  {p.category} · {p.status}
                  {p.seekingContributors ? ' · Recruiting' : ''}
                  {p.isDemo ? ' · Demo' : ''}
                </div>
                <div className="font-poster text-[26px] leading-none">{p.name}</div>
                <p className="text-[14px] opacity-80 line-clamp-2">{p.description}</p>
                <div className="text-[12px] font-semibold pt-1">
                  Stack: {p.technologies.join(' · ')}
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Discussions & Events */}
      {(scope === 'discussions' || (scope === 'all' && q)) && filteredPosts.length > 0 && (
        <section className="space-y-4">
          <h2 className="poster-statement">RELEVANT DISCUSSIONS</h2>
          <div className="border border-[var(--ink-border)] rounded-[12px] divide-y divide-[var(--ink-divider)]">
            {filteredPosts.map((post) => (
              <button
                key={post.id}
                type="button"
                onClick={() => setActiveTab('exchange')}
                className="w-full p-5 text-left hover:bg-[#eee1c0] hover:text-[#25221c] transition-colors space-y-1 cursor-pointer"
              >
                <div className="text-[11px] uppercase tracking-[0.08em] font-bold text-[#445ee9]">
                  {post.postType} · {post.category}
                </div>
                <div className="font-poster text-[22px]">{post.title}</div>
                <p className="text-[13px] opacity-80 line-clamp-2">{post.body}</p>
              </button>
            ))}
          </div>
        </section>
      )}

      {(scope === 'events' || (scope === 'all' && q)) && filteredEvents.length > 0 && (
        <section className="space-y-4">
          <h2 className="poster-statement">EVENTS &amp; OPPORTUNITIES</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredEvents.map((ev) => (
              <button
                key={ev.id}
                type="button"
                onClick={() => setActiveTab('events')}
                className="border border-[var(--ink-border)] rounded-[12px] p-5 text-left hover:bg-[#eee1c0] hover:text-[#25221c] transition-colors space-y-1.5 cursor-pointer"
              >
                <div className="text-[11px] uppercase tracking-[0.08em] font-bold text-[#e85d4a]">
                  {ev.eventType} · {new Date(ev.startsAt).toLocaleDateString()}
                </div>
                <div className="font-poster text-[22px]">{ev.title}</div>
                <div className="text-[12px] opacity-75">{ev.venue}</div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Inspected Person Modal */}
      <AnimatePresence>
        {inspectedPerson && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setInspectedPerson(null)}
            className="fixed inset-0 z-50 bg-[#25221c]/65 flex items-center justify-center p-4"
          >
            <motion.div
              initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 16 }}
              animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.24, ease: PLAYFUL_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#eee1c0] text-[#25221c] border-[1.5px] border-[#25221c] rounded-[12px] max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 md:p-8 space-y-5"
            >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <UserAvatar
                  name={inspectedPerson.fullName}
                  avatarUrl={inspectedPerson.avatarUrl}
                  size="lg"
                />
                <div>
                  <h2 className="font-poster text-[32px] leading-none">
                    {inspectedPerson.fullName}
                  </h2>
                  <p className="text-[12px] text-[#25221c]/75 mt-1">
                    @{inspectedPerson.username} · {inspectedPerson.department} ·{' '}
                    {inspectedPerson.academicLevel}
                    {inspectedPerson.isDemo ? ' · Demo profile' : ''}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInspectedPerson(null)}
                className="w-9 h-9 rounded-full border border-[#25221c] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-[14px] text-[#25221c]/85 leading-[1.6]">{inspectedPerson.bio}</p>

            <div className="border-t border-[#25221c]/20 pt-4 space-y-3 text-[14px]">
              <div>
                <div className="poster-eyebrow text-[#445ee9]">Technical Skills</div>
                <div className="mt-0.5">{inspectedPerson.skills.join(' · ') || 'None listed'}</div>
              </div>
              <div>
                <div className="poster-eyebrow text-[#e85d4a]">Currently Learning</div>
                <div className="mt-0.5">
                  {inspectedPerson.learning.join(' · ') || 'None listed'}
                </div>
              </div>
              <div>
                <div className="poster-eyebrow text-[#25221c]/70">Areas of Interest</div>
                <div className="mt-0.5">
                  {inspectedPerson.interests.join(' · ') || 'None listed'}
                </div>
              </div>
              {inspectedPerson.certifications.length > 0 && (
                <div>
                  <div className="poster-eyebrow text-[#25221c]/70">Certifications</div>
                  <ul className="mt-1 space-y-1 text-[13px]">
                    {inspectedPerson.certifications.map((cert, idx) => (
                      <li key={idx}>
                        {cert.title} — {cert.issuer} ({cert.year})
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {inspectedPerson.communities && inspectedPerson.communities.length > 0 && (
                <div>
                  <div className="poster-eyebrow text-[#25221c]/70">Communities Joined</div>
                  <div className="flex flex-wrap gap-3 mt-1">
                    {inspectedPerson.communities.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          setInspectedPerson(null);
                          setSelectedCommunityId(c.id);
                          setActiveTab('communities');
                        }}
                        className="link-slide text-[12px] font-semibold text-[#445ee9]"
                      >
                        {c.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {Object.values(inspectedPerson.socialLinks || {}).some(Boolean) && (
                <div className="flex flex-wrap gap-4 pt-1">
                  {Object.entries(inspectedPerson.socialLinks).map(([key, url]) =>
                    url ? (
                      <a
                        key={key}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#445ee9] hover:underline capitalize"
                      >
                        <span>{key}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : null
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#25221c]/20">
              <button
                type="button"
                onClick={() => handleConnect(inspectedPerson.id, 'follow')}
                className="h-[44px] px-5 rounded-[100px] border-[1.5px] border-[#25221c] text-[12px] uppercase tracking-[0.06em] font-semibold"
              >
                Follow
              </button>
              <PosterButton
                variant="primary"
                onClick={() => handleConnect(inspectedPerson.id, 'connect')}
                className="!h-[48px] !px-6"
              >
                Connect
              </PosterButton>
            </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
