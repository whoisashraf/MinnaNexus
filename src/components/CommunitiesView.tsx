import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Handshake,
  Plus,
  Settings2,
  Users,
  X,
} from 'lucide-react';
import { useEcosystem } from '../context/AuthContext';
import { apiFetch } from '../lib/api';
import { CommunityItem } from '../types/ecosystem';
import { UserAvatar } from './UserAvatar';

export const CommunitiesView: React.FC = () => {
  const {
    ecosystem,
    selectedCommunityId,
    setSelectedCommunityId,
    setSelectedProjectId,
    setActiveTab,
    requireSignIn,
    refreshEcosystem,
    showToast,
  } = useEcosystem();

  const [filterMode, setFilterMode] = useState<'all' | 'verified' | 'joined' | 'pending'>('all');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [collabOpen, setCollabOpen] = useState(false);
  const [manageOpen, setManageOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Create Community Form
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('AI & Machine Learning');
  const [newDescription, setNewDescription] = useState('');
  const [newMission, setNewMission] = useState('');
  const [newRequirements, setNewRequirements] = useState('Open to all FUT Minna students');
  const [newRequiresApproval, setNewRequiresApproval] = useState(false);
  const [newWhatsapp, setNewWhatsapp] = useState('');
  const [newTelegram, setNewTelegram] = useState('');

  // Joint Initiative Form
  const [partnerId, setPartnerId] = useState<number>(0);
  const [collabTitle, setCollabTitle] = useState('');
  const [collabType, setCollabType] = useState('Joint Workshop');
  const [collabDesc, setCollabDesc] = useState('');

  // Edit Community Form
  const [editDesc, setEditDesc] = useState('');
  const [editMission, setEditMission] = useState('');
  const [editWhatsapp, setEditWhatsapp] = useState('');
  const [editTelegram, setEditTelegram] = useState('');
  const [editResourceTitle, setEditResourceTitle] = useState('');
  const [editResourceUrl, setEditResourceUrl] = useState('');

  const filteredCommunities = useMemo(() => {
    if (!ecosystem) return [];
    const q = search.trim().toLowerCase();
    return ecosystem.communities.filter((c) => {
      if (filterMode === 'verified' && c.verificationStatus !== 'verified') return false;
      if (filterMode === 'pending' && c.verificationStatus !== 'pending') return false;
      if (filterMode === 'joined' && c.viewerMembership?.status !== 'approved') return false;
      if (categoryFilter !== 'All' && c.category !== categoryFilter) return false;
      if (
        q &&
        !c.name.toLowerCase().includes(q) &&
        !c.description.toLowerCase().includes(q) &&
        !c.category.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [ecosystem, filterMode, categoryFilter, search]);

  if (!ecosystem) return null;

  const activeCommunity: CommunityItem | null = selectedCommunityId
    ? ecosystem.communities.find((c) => c.id === selectedCommunityId) ?? null
    : null;

  const handleMembership = async (commId: number, action: 'join' | 'leave' | 'toggle_follow') => {
    if (!requireSignIn()) return;
    try {
      await apiFetch(`/api/communities/${commId}/membership`, {
        method: 'POST',
        body: JSON.stringify({ action }),
      });
      showToast(
        action === 'leave'
          ? 'Left community'
          : action === 'toggle_follow'
            ? 'Updated follow preference'
            : 'Membership updated'
      );
      await refreshEcosystem();
    } catch (err: any) {
      showToast(err.message);
    }
  };

  const handleMemberApproval = async (
    commId: number,
    memberId: number,
    status: 'approved' | 'rejected'
  ) => {
    try {
      await apiFetch(`/api/communities/${commId}/members/${memberId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      showToast(`Membership request ${status}`);
      await refreshEcosystem();
    } catch (err: any) {
      showToast(err.message);
    }
  };

  const handleCreateCommunity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requireSignIn()) return;
    setSubmitting(true);
    try {
      const created = await apiFetch<{ id: number }>('/api/communities', {
        method: 'POST',
        body: JSON.stringify({
          name: newName,
          category: newCategory,
          description: newDescription,
          mission: newMission,
          membershipRequirements: newRequirements,
          requiresApproval: newRequiresApproval,
          externalLinks: { whatsapp: newWhatsapp, telegram: newTelegram },
        }),
      });
      setCreateOpen(false);
      setNewName('');
      setNewDescription('');
      setNewMission('');
      setNewWhatsapp('');
      setNewTelegram('');
      showToast('Community registered and submitted for verification');
      await refreshEcosystem();
      setSelectedCommunityId(created.id);
    } catch (err: any) {
      showToast(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleProposeCollab = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCommunity || !partnerId) return;
    setSubmitting(true);
    try {
      await apiFetch(`/api/communities/${activeCommunity.id}/collaborations`, {
        method: 'POST',
        body: JSON.stringify({
          targetCommunityId: partnerId,
          title: collabTitle,
          initiativeType: collabType,
          description: collabDesc,
        }),
      });
      setCollabOpen(false);
      setCollabTitle('');
      setCollabDesc('');
      showToast('Joint community initiative created');
      await refreshEcosystem();
    } catch (err: any) {
      showToast(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const openManageModal = (comm: CommunityItem) => {
    setEditDesc(comm.description);
    setEditMission(comm.mission);
    setEditWhatsapp(comm.externalLinks?.whatsapp || '');
    setEditTelegram(comm.externalLinks?.telegram || '');
    setManageOpen(true);
  };

  const handleSaveCommunity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCommunity) return;
    setSubmitting(true);
    try {
      const nextResources = [...activeCommunity.learningResources];
      if (editResourceTitle.trim() && editResourceUrl.trim()) {
        nextResources.push({
          title: editResourceTitle.trim(),
          url: editResourceUrl.trim(),
          type: 'Resource',
        });
      }
      await apiFetch(`/api/communities/${activeCommunity.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          description: editDesc,
          mission: editMission,
          externalLinks: {
            ...activeCommunity.externalLinks,
            whatsapp: editWhatsapp,
            telegram: editTelegram,
          },
          learningResources: nextResources,
        }),
      });
      setEditResourceTitle('');
      setEditResourceUrl('');
      setManageOpen(false);
      showToast('Community profile updated');
      await refreshEcosystem();
    } catch (err: any) {
      showToast(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Dedicated Community Profile Workspace
  if (activeCommunity) {
    const commProjects = ecosystem.projects.filter((p) => p.communityId === activeCommunity.id);
    const commEvents = ecosystem.events.filter((e) => e.organizerCommunityId === activeCommunity.id);
    const isMember = activeCommunity.viewerMembership?.status === 'approved';
    const isPending = activeCommunity.viewerMembership?.status === 'pending';

    return (
      <div className="space-y-8">
        <button
          type="button"
          onClick={() => setSelectedCommunityId(null)}
          className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Community Directory</span>
        </button>

        {/* Community Banner & Identity */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          {activeCommunity.coverUrl ? (
            <div className="h-48 sm:h-56 w-full bg-slate-900 relative">
              <img
                src={activeCommunity.coverUrl}
                alt={activeCommunity.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
            </div>
          ) : (
            <div className="h-28 w-full bg-gradient-to-r from-slate-800 to-teal-900" />
          )}

          <div className="p-6 sm:p-8 space-y-5">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-xl bg-teal-800 text-white font-display font-bold text-lg flex items-center justify-center shrink-0">
                  {activeCommunity.logoInitials}
                </div>
                <div>
                  <div className="text-xs text-slate-500">
                    {activeCommunity.category} ·{' '}
                    <span
                      className={
                        activeCommunity.verificationStatus === 'verified'
                          ? 'text-emerald-700 font-medium'
                          : 'text-amber-700 font-medium'
                      }
                    >
                      {activeCommunity.verificationStatus === 'verified'
                        ? 'Verified Community'
                        : 'Pending Verification'}
                    </span>
                    {activeCommunity.isDemo ? ' · Demonstration Data' : ''}
                  </div>
                  <h1 className="font-display text-2xl font-bold text-slate-900 mt-1">
                    {activeCommunity.name}
                  </h1>
                  <div className="text-xs font-mono tabular-nums text-slate-500 mt-1">
                    {activeCommunity.memberCount} members · {activeCommunity.followerCount} followers
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {activeCommunity.canManage && (
                  <>
                    <button
                      type="button"
                      onClick={() => openManageModal(activeCommunity)}
                      className="px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5"
                    >
                      <Settings2 className="w-3.5 h-3.5" />
                      <span>Manage</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const firstOther = ecosystem.communities.find(
                          (c) => c.id !== activeCommunity.id
                        );
                        setPartnerId(firstOther?.id ?? 0);
                        setCollabOpen(true);
                      }}
                      className="px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5"
                    >
                      <Handshake className="w-3.5 h-3.5" />
                      <span>Partner</span>
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => handleMembership(activeCommunity.id, 'toggle_follow')}
                  className="px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  {activeCommunity.viewerMembership?.isFollowing ? 'Following' : 'Follow'}
                </button>

                {isMember ? (
                  <button
                    type="button"
                    onClick={() => handleMembership(activeCommunity.id, 'leave')}
                    className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200"
                  >
                    Leave Community
                  </button>
                ) : isPending ? (
                  <span className="px-4 py-2 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 text-xs font-medium">
                    Request Pending
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleMembership(activeCommunity.id, 'join')}
                    className="px-4 py-2 rounded-lg bg-teal-700 text-white text-xs font-semibold hover:bg-teal-800"
                  >
                    {activeCommunity.requiresApproval ? 'Request Membership' : 'Join Community'}
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-4 border-t border-slate-200">
              <div className="lg:col-span-2 space-y-4">
                <div>
                  <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                    About
                  </h2>
                  <p className="text-sm text-slate-700 leading-relaxed mt-1">
                    {activeCommunity.description}
                  </p>
                </div>
                {activeCommunity.mission && (
                  <div>
                    <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                      Mission &amp; Objectives
                    </h2>
                    <p className="text-sm text-slate-700 leading-relaxed mt-1">
                      {activeCommunity.mission}
                    </p>
                  </div>
                )}
                <div>
                  <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                    Membership Requirements
                  </h2>
                  <p className="text-sm text-slate-700 mt-1">
                    {activeCommunity.membershipRequirements}
                  </p>
                </div>
              </div>

              <div className="space-y-4 lg:border-l lg:border-slate-200 lg:pl-6">
                <div>
                  <h2 className="text-xs font-semibold text-slate-500">
                    Linked Communication Channels
                  </h2>
                  <div className="mt-2 space-y-1.5">
                    {Object.entries(activeCommunity.externalLinks || {}).map(([channel, url]) =>
                      url ? (
                        <a
                          key={channel}
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between text-xs font-medium text-teal-700 hover:underline py-1"
                        >
                          <span className="capitalize">{channel} Channel</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      ) : null
                    )}
                    {!Object.values(activeCommunity.externalLinks || {}).some(Boolean) && (
                      <p className="text-xs text-slate-500">No external channels linked yet.</p>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100">
                  <h2 className="text-xs font-semibold text-slate-500">Learning Resources</h2>
                  <div className="mt-2 space-y-2">
                    {activeCommunity.learningResources.map((res, i) => (
                      <a
                        key={i}
                        href={res.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block text-xs text-slate-800 hover:text-teal-700"
                      >
                        <div className="font-medium">{res.title}</div>
                        <div className="text-[11px] text-slate-500">{res.type}</div>
                      </a>
                    ))}
                    {activeCommunity.learningResources.length === 0 && (
                      <p className="text-xs text-slate-500">No shared resources yet.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Pending Approvals (Admin/Lead only) */}
        {activeCommunity.canManage && activeCommunity.pendingRequests.length > 0 && (
          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Pending Membership Requests ({activeCommunity.pendingRequests.length})
            </h2>
            <div className="divide-y divide-slate-200">
              {activeCommunity.pendingRequests.map((req) => (
                <div key={req.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <UserAvatar
                      name={req.user?.fullName || 'Student'}
                      avatarUrl={req.user?.avatarUrl}
                      size="sm"
                    />
                    <div>
                      <div className="text-sm font-medium text-slate-900">
                        {req.user?.fullName}
                      </div>
                      <div className="text-xs text-slate-500">
                        {req.user?.department} · {req.user?.academicLevel}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleMemberApproval(activeCommunity.id, req.id, 'rejected')}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Reject
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMemberApproval(activeCommunity.id, req.id, 'approved')}
                      className="px-3 py-1.5 rounded-lg bg-teal-700 text-white text-xs font-semibold hover:bg-teal-800"
                    >
                      Approve
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Members, Collaborations, Projects, Events */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Leadership &amp; Members
            </h2>
            <div className="divide-y divide-slate-100">
              {activeCommunity.members.map((m) => (
                <div key={m.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <UserAvatar
                      name={m.user?.fullName || 'Member'}
                      avatarUrl={m.user?.avatarUrl}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-900 truncate">
                        {m.user?.fullName}
                      </div>
                      <div className="text-xs text-slate-500 truncate">
                        {m.user?.department} · {m.role}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <h2 className="font-display text-base font-semibold text-slate-900">
                Cross-Community Collaborations
              </h2>
              {activeCommunity.collaborations.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No inter-community partnerships recorded yet.
                </p>
              ) : (
                <div className="divide-y divide-slate-200">
                  {activeCommunity.collaborations.map((col) => (
                    <div key={col.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                      <div className="text-xs text-teal-800 font-medium">
                        {col.initiativeType} · {col.sourceName} × {col.targetName}
                      </div>
                      <div className="text-sm font-semibold text-slate-900">{col.title}</div>
                      <p className="text-xs text-slate-600">{col.description}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <h2 className="font-display text-base font-semibold text-slate-900">
                Community Projects &amp; Events
              </h2>
              <div className="space-y-3">
                {commProjects.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setSelectedProjectId(p.id);
                      setActiveTab('projects');
                    }}
                    className="w-full text-left p-3 rounded-lg border border-slate-200 hover:border-teal-700 transition-colors"
                  >
                    <div className="text-xs text-slate-500">Project · {p.status}</div>
                    <div className="text-sm font-semibold text-slate-900">{p.name}</div>
                  </button>
                ))}
                {commEvents.map((ev) => (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => setActiveTab('events')}
                    className="w-full text-left p-3 rounded-lg border border-slate-200 hover:border-teal-700 transition-colors"
                  >
                    <div className="text-xs text-slate-500">
                      {ev.eventType} · {new Date(ev.startsAt).toLocaleDateString()}
                    </div>
                    <div className="text-sm font-semibold text-slate-900">{ev.title}</div>
                  </button>
                ))}
                {commProjects.length === 0 && commEvents.length === 0 && (
                  <p className="text-xs text-slate-500">No projects or events attached yet.</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Partner Modal */}
        {collabOpen && (
          <div className="fixed inset-0 z-50 bg-slate-950/45 flex items-center justify-center p-4">
            <form
              onSubmit={handleProposeCollab}
              className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold text-slate-900">
                  Propose Community Partnership
                </h2>
                <button type="button" onClick={() => setCollabOpen(false)}>
                  <X className="w-4 h-4 text-slate-500" />
                </button>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Partner Community
                  </label>
                  <select
                    value={partnerId}
                    onChange={(e) => setPartnerId(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                  >
                    {ecosystem.communities
                      .filter((c) => c.id !== activeCommunity.id)
                      .map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Initiative Type
                  </label>
                  <select
                    value={collabType}
                    onChange={(e) => setCollabType(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                  >
                    <option value="Joint Workshop">Joint Workshop</option>
                    <option value="Joint Hackathon">Joint Hackathon</option>
                    <option value="Shared Project">Shared Project</option>
                    <option value="Research Partnership">Research Partnership</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Initiative Title
                  </label>
                  <input
                    required
                    value={collabTitle}
                    onChange={(e) => setCollabTitle(e.target.value)}
                    placeholder="e.g. Gidan Kwano Embedded AI Workshop"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={collabDesc}
                    onChange={(e) => setCollabDesc(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCollabOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-lg bg-teal-700 text-white text-xs font-semibold hover:bg-teal-800"
                >
                  Establish Partnership
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Manage Community Modal */}
        {manageOpen && (
          <div className="fixed inset-0 z-50 bg-slate-950/45 flex items-center justify-center p-4">
            <form
              onSubmit={handleSaveCommunity}
              className="bg-white border border-slate-200 rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold text-slate-900">
                  Manage Community Profile
                </h2>
                <button type="button" onClick={() => setManageOpen(false)}>
                  <X className="w-4 h-4 text-slate-500" />
                </button>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={editDesc}
                    onChange={(e) => setEditDesc(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Mission</label>
                  <textarea
                    rows={2}
                    value={editMission}
                    onChange={(e) => setEditMission(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      WhatsApp Group Link
                    </label>
                    <input
                      type="url"
                      value={editWhatsapp}
                      onChange={(e) => setEditWhatsapp(e.target.value)}
                      placeholder="https://chat.whatsapp.com/..."
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Telegram Channel Link
                    </label>
                    <input
                      type="url"
                      value={editTelegram}
                      onChange={(e) => setEditTelegram(e.target.value)}
                      placeholder="https://t.me/..."
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                    />
                  </div>
                </div>
                <div className="pt-2 border-t border-slate-200 space-y-2">
                  <div className="text-xs font-semibold text-slate-700">
                    Add Learning Resource (Optional)
                  </div>
                  <input
                    value={editResourceTitle}
                    onChange={(e) => setEditResourceTitle(e.target.value)}
                    placeholder="Resource title"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                  />
                  <input
                    type="url"
                    value={editResourceUrl}
                    onChange={(e) => setEditResourceUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setManageOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-lg bg-teal-700 text-white text-xs font-semibold hover:bg-teal-800"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    );
  }

  // Directory List View
  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              FUT Minna Technology Communities
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Verified student organizations, research collectives, and engineering circles unified in
              one directory.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (requireSignIn()) setCreateOpen(true);
            }}
            className="px-4 py-2.5 rounded-lg bg-teal-700 text-white text-xs font-semibold hover:bg-teal-800 inline-flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Register Community</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search communities by name or focus..."
            className="md:col-span-5 px-3.5 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-teal-700"
          />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="md:col-span-3 px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm"
          >
            <option value="All">All Categories</option>
            {ecosystem.categories.map((cat) => (
              <option key={cat.id} value={cat.name}>
                {cat.name}
              </option>
            ))}
          </select>
          <div className="md:col-span-4 flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'verified', label: 'Verified' },
                { id: 'joined', label: 'Joined' },
                { id: 'pending', label: 'Pending' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterMode(tab.id)}
                className={`flex-1 px-2.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap ${
                  filterMode === tab.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filteredCommunities.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-2">
          <Users className="w-8 h-8 text-slate-300 mx-auto" />
          <p className="text-sm text-slate-600">No communities match your current filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCommunities.map((comm) => (
            <div
              key={comm.id}
              className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between"
            >
              <div>
                {comm.coverUrl ? (
                  <div className="h-36 bg-slate-900">
                    <img
                      src={comm.coverUrl}
                      alt={comm.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="h-24 bg-gradient-to-br from-slate-800 to-teal-900 flex items-center px-5">
                    <span className="font-display text-xl font-bold text-white/90">
                      {comm.logoInitials}
                    </span>
                  </div>
                )}

                <div className="p-5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="truncate">{comm.category}</span>
                    <span
                      className={`inline-flex items-center gap-1 shrink-0 font-medium ${
                        comm.verificationStatus === 'verified'
                          ? 'text-emerald-700'
                          : 'text-amber-700'
                      }`}
                    >
                      {comm.verificationStatus === 'verified' && (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      )}
                      {comm.verificationStatus === 'verified' ? 'Verified' : 'Pending'}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedCommunityId(comm.id)}
                    className="text-left font-display text-lg font-semibold text-slate-900 hover:text-teal-800 transition-colors"
                  >
                    {comm.name}
                  </button>
                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                    {comm.description}
                  </p>
                </div>
              </div>

              <div className="px-5 py-3.5 border-t border-slate-100 flex items-center justify-between gap-3">
                <span className="text-xs font-mono tabular-nums text-slate-500">
                  {comm.memberCount} members{comm.isDemo ? ' · Demo' : ''}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedCommunityId(comm.id)}
                  className="text-xs font-semibold text-teal-700 hover:text-teal-800 whitespace-nowrap"
                >
                  Open workspace →
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Register Community Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/45 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateCommunity}
            className="bg-white border border-slate-200 rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-lg font-semibold text-slate-900">
                  Register a Technology Community
                </h2>
                <p className="text-xs text-slate-500">
                  New listings enter platform verification so students know authentic communities.
                </p>
              </div>
              <button type="button" onClick={() => setCreateOpen(false)}>
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Community Name
                </label>
                <input
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. FUT Minna Cloud & DevOps Circle"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Category</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white"
                >
                  {ecosystem.categories.map((cat) => (
                    <option key={cat.id} value={cat.name}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Description
                </label>
                <textarea
                  required
                  rows={3}
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Describe what your community focuses on and how students participate..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Mission &amp; Objectives
                </label>
                <textarea
                  rows={2}
                  value={newMission}
                  onChange={(e) => setNewMission(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Membership Requirements
                </label>
                <input
                  value={newRequirements}
                  onChange={(e) => setNewRequirements(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                />
              </div>
              <label className="flex items-center gap-2 text-xs text-slate-700">
                <input
                  type="checkbox"
                  checked={newRequiresApproval}
                  onChange={(e) => setNewRequiresApproval(e.target.checked)}
                />
                <span>Require admin approval before new members join</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    WhatsApp Link (Optional)
                  </label>
                  <input
                    type="url"
                    value={newWhatsapp}
                    onChange={(e) => setNewWhatsapp(e.target.value)}
                    placeholder="https://chat.whatsapp.com/..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Telegram Link (Optional)
                  </label>
                  <input
                    type="url"
                    value={newTelegram}
                    onChange={(e) => setNewTelegram(e.target.value)}
                    placeholder="https://t.me/..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 rounded-lg bg-teal-700 text-white text-xs font-semibold hover:bg-teal-800"
              >
                {submitting ? 'Submitting...' : 'Register Community'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
