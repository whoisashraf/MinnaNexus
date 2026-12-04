import React, { useEffect, useMemo, useState } from 'react';
import { ExternalLink, Search, UserCheck, UserPlus, X } from 'lucide-react';
import { useEcosystem } from '../context/AuthContext';
import { apiFetch } from '../lib/api';
import { PublicUser } from '../types/ecosystem';
import { UserAvatar } from './UserAvatar';

type Scope = 'all' | 'people' | 'communities' | 'projects' | 'discussions' | 'events';

export const DiscoverView: React.FC = () => {
  const {
    ecosystem,
    selectedPersonId,
    setSelectedPersonId,
    setSelectedCommunityId,
    setSelectedProjectId,
    setActiveTab,
    requireSignIn,
    refreshEcosystem,
    showToast,
  } = useEcosystem();

  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<Scope>('all');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [inspectedPerson, setInspectedPerson] = useState<PublicUser | null>(null);
  const [busyUserId, setBusyUserId] = useState<number | null>(null);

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
            : 'Collaboration connection request sent'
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
    <div className="space-y-8">
      {/* Header & Search Controls */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              Ecosystem Discovery Engine
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Search across people, skills, learning goals, communities, active projects, and preserved
              knowledge.
            </p>
          </div>
          <div className="text-xs text-slate-500 font-mono tabular-nums">
            {filteredPeople.length} builders · {filteredCommunities.length} communities ·{' '}
            {filteredProjects.length} projects
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-8 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search skills (e.g. ROS2, PyTorch, Figma), departments, communities, or projects..."
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-teal-700"
            />
          </div>
          <div className="md:col-span-4">
            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-white text-sm text-slate-800 focus:outline-none focus:border-teal-700"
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

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
          {scopes.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setScope(s.id)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                scope === s.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* People Section */}
      {(scope === 'all' || scope === 'people') && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              People &amp; Complementary Builders
            </h2>
            <span className="text-xs text-slate-500 font-mono tabular-nums">
              {filteredPeople.length} matches
            </span>
          </div>

          {filteredPeople.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
              No builders match your current filter. Try clearing the search query or category.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredPeople.map((person) => {
                const conn = person.connectionStatus;
                return (
                  <div
                    key={person.id}
                    className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => setInspectedPerson(person)}
                          className="flex items-center gap-3 text-left min-w-0"
                        >
                          <UserAvatar name={person.fullName} avatarUrl={person.avatarUrl} size="md" />
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-slate-900 truncate hover:text-teal-800">
                              {person.fullName}
                            </div>
                            <div className="text-xs text-slate-500 truncate">
                              @{person.username} · {person.academicLevel}
                            </div>
                          </div>
                        </button>
                        {person.isDemo && (
                          <span className="text-[11px] text-slate-400 shrink-0">Demo</span>
                        )}
                      </div>

                      <div className="text-xs text-slate-500">
                        {person.department}
                        {person.communities && person.communities.length > 0 && (
                          <> · {person.communities.map((c) => c.name).slice(0, 2).join(', ')}</>
                        )}
                      </div>

                      <p className="text-xs text-slate-700 leading-relaxed line-clamp-2">
                        {person.bio}
                      </p>

                      <div className="pt-2 border-t border-slate-100 space-y-1 text-xs">
                        <div className="text-slate-600">
                          <span className="font-medium text-slate-800">Skills:</span>{' '}
                          {person.skills.join(', ') || 'Unspecified'}
                        </div>
                        <div className="text-slate-600">
                          <span className="font-medium text-slate-800">Learning:</span>{' '}
                          {person.learning.join(', ') || 'Open exploration'}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => setInspectedPerson(person)}
                        className="text-xs font-medium text-slate-700 hover:text-slate-900 whitespace-nowrap"
                      >
                        View profile
                      </button>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={busyUserId === person.id}
                          onClick={() => handleConnect(person.id, 'connect')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                            conn?.status === 'accepted'
                              ? 'bg-slate-100 text-slate-700'
                              : conn?.status === 'pending'
                                ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                : 'bg-teal-700 text-white hover:bg-teal-800'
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
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Communities */}
      {(scope === 'all' || scope === 'communities') && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-slate-900">Communities</h2>
            <span className="text-xs text-slate-500 font-mono tabular-nums">
              {filteredCommunities.length} matches
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredCommunities.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setSelectedCommunityId(c.id);
                  setActiveTab('communities');
                }}
                className="bg-white border border-slate-200 rounded-xl p-5 text-left hover:border-teal-700 transition-colors space-y-2"
              >
                <div className="text-xs text-slate-500">
                  {c.category} · {c.verificationStatus === 'verified' ? 'Verified' : 'Pending'}
                  {c.isDemo ? ' · Demo' : ''}
                </div>
                <div className="font-display text-base font-semibold text-slate-900">{c.name}</div>
                <p className="text-xs text-slate-600 line-clamp-2">{c.description}</p>
                <div className="text-xs font-mono tabular-nums text-slate-500 pt-1">
                  {c.memberCount} members · {c.followerCount} followers
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Projects */}
      {(scope === 'all' || scope === 'projects') && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Projects &amp; Collaborations
            </h2>
            <span className="text-xs text-slate-500 font-mono tabular-nums">
              {filteredProjects.length} matches
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredProjects.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setSelectedProjectId(p.id);
                  setActiveTab('projects');
                }}
                className="bg-white border border-slate-200 rounded-xl p-5 text-left hover:border-teal-700 transition-colors space-y-2"
              >
                <div className="text-xs text-slate-500">
                  {p.category} · {p.status}
                  {p.seekingContributors ? ' · Seeking contributors' : ''}
                  {p.isDemo ? ' · Demo' : ''}
                </div>
                <div className="font-display text-base font-semibold text-slate-900">{p.name}</div>
                <p className="text-xs text-slate-600 line-clamp-2">{p.description}</p>
                <div className="text-xs text-teal-800 pt-1">
                  Stack: {p.technologies.join(', ')}
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Discussions & Events when scoped */}
      {(scope === 'discussions' || (scope === 'all' && q)) && filteredPosts.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Relevant Discussions
          </h2>
          <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
            {filteredPosts.map((post) => (
              <button
                key={post.id}
                type="button"
                onClick={() => setActiveTab('exchange')}
                className="w-full p-5 text-left hover:bg-slate-50 transition-colors space-y-1"
              >
                <div className="text-xs text-slate-500">
                  {post.postType} · {post.category}
                </div>
                <div className="text-sm font-semibold text-slate-900">{post.title}</div>
                <p className="text-xs text-slate-600 line-clamp-2">{post.body}</p>
              </button>
            ))}
          </div>
        </section>
      )}

      {(scope === 'events' || (scope === 'all' && q)) && filteredEvents.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Events &amp; Opportunities
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredEvents.map((ev) => (
              <button
                key={ev.id}
                type="button"
                onClick={() => setActiveTab('events')}
                className="bg-white border border-slate-200 rounded-xl p-5 text-left hover:border-teal-700 transition-colors space-y-1.5"
              >
                <div className="text-xs text-slate-500">
                  {ev.eventType} · {new Date(ev.startsAt).toLocaleDateString()}
                </div>
                <div className="text-sm font-semibold text-slate-900">{ev.title}</div>
                <div className="text-xs text-slate-600">{ev.venue}</div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Inspected Person Modal */}
      {inspectedPerson && (
        <div className="fixed inset-0 z-50 bg-slate-950/45 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <UserAvatar
                  name={inspectedPerson.fullName}
                  avatarUrl={inspectedPerson.avatarUrl}
                  size="lg"
                />
                <div>
                  <h2 className="font-display text-xl font-bold text-slate-900">
                    {inspectedPerson.fullName}
                  </h2>
                  <p className="text-xs text-slate-500">
                    @{inspectedPerson.username} · {inspectedPerson.department} ·{' '}
                    {inspectedPerson.academicLevel}
                    {inspectedPerson.isDemo ? ' · Demo profile' : ''}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInspectedPerson(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm text-slate-700 leading-relaxed">{inspectedPerson.bio}</p>

            <div className="border-t border-slate-200 pt-4 space-y-3 text-sm">
              <div>
                <div className="text-xs font-semibold text-slate-500">Technical Skills</div>
                <div className="text-slate-900 mt-0.5">
                  {inspectedPerson.skills.join(' · ') || 'None listed'}
                </div>
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-500">Currently Learning</div>
                <div className="text-slate-900 mt-0.5">
                  {inspectedPerson.learning.join(' · ') || 'None listed'}
                </div>
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-500">Areas of Interest</div>
                <div className="text-slate-900 mt-0.5">
                  {inspectedPerson.interests.join(' · ') || 'None listed'}
                </div>
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-500">Collaboration Interests</div>
                <div className="text-slate-900 mt-0.5">
                  {inspectedPerson.collaborationInterests.join(' · ') || 'Open to collaborations'}
                </div>
              </div>
              {inspectedPerson.certifications.length > 0 && (
                <div>
                  <div className="text-xs font-semibold text-slate-500">
                    Certifications &amp; Achievements
                  </div>
                  <ul className="mt-1 space-y-1">
                    {inspectedPerson.certifications.map((cert, idx) => (
                      <li key={idx} className="text-xs text-slate-700">
                        {cert.title} — {cert.issuer} ({cert.year})
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {inspectedPerson.communities && inspectedPerson.communities.length > 0 && (
                <div>
                  <div className="text-xs font-semibold text-slate-500">Communities Joined</div>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {inspectedPerson.communities.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          setInspectedPerson(null);
                          setSelectedCommunityId(c.id);
                          setActiveTab('communities');
                        }}
                        className="text-xs font-medium text-teal-700 hover:underline"
                      >
                        {c.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {Object.values(inspectedPerson.socialLinks || {}).some(Boolean) && (
                <div className="flex flex-wrap gap-3 pt-1">
                  {Object.entries(inspectedPerson.socialLinks).map(([key, url]) =>
                    url ? (
                      <a
                        key={key}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:underline capitalize"
                      >
                        <span>{key}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : null
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
              <button
                type="button"
                onClick={() => handleConnect(inspectedPerson.id, 'follow')}
                className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Follow
              </button>
              <button
                type="button"
                onClick={() => handleConnect(inspectedPerson.id, 'connect')}
                className="px-4 py-2 rounded-lg bg-teal-700 text-white text-xs font-semibold hover:bg-teal-800"
              >
                Request Connection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
