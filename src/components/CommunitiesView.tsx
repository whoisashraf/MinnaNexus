import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Handshake,
  Plus,
  Settings2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEcosystem } from '../context/AuthContext';
import { apiFetch } from '../lib/api';
import { CommunityItem } from '../types/ecosystem';
import {
  EyebrowTag,
  PLAYFUL_EASE,
  PosterButton,
  PosterReveal,
  StickerBadge,
} from './PosterPrimitives';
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
  const [formError, setFormError] = useState<string | null>(null);
  const reduced = useReducedMotion();

  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('AI & Machine Learning');
  const [newDescription, setNewDescription] = useState('');
  const [newMission, setNewMission] = useState('');
  const [newRequirements, setNewRequirements] = useState('Open to all FUT Minna students');
  const [newRequiresApproval, setNewRequiresApproval] = useState(false);
  const [newWhatsapp, setNewWhatsapp] = useState('');
  const [newTelegram, setNewTelegram] = useState('');

  const [partnerId, setPartnerId] = useState<number>(0);
  const [collabTitle, setCollabTitle] = useState('');
  const [collabType, setCollabType] = useState('Joint Workshop');
  const [collabDesc, setCollabDesc] = useState('');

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
            ? 'Follow preference updated'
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
    setFormError(null);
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
      showToast('Community registered for verification');
      await refreshEcosystem();
      setSelectedCommunityId(created.id);
    } catch (err: any) {
      setFormError(err.message || 'Check community name and description length and try again.');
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
      showToast('Joint initiative created');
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
      showToast('Community profile saved');
      await refreshEcosystem();
    } catch (err: any) {
      showToast(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (activeCommunity) {
    const commProjects = ecosystem.projects.filter((p) => p.communityId === activeCommunity.id);
    const commEvents = ecosystem.events.filter((e) => e.organizerCommunityId === activeCommunity.id);
    const isMember = activeCommunity.viewerMembership?.status === 'approved';
    const isPending = activeCommunity.viewerMembership?.status === 'pending';

    return (
      <div className="space-y-10">
        <button
          type="button"
          onClick={() => setSelectedCommunityId(null)}
          className="link-slide inline-flex items-center gap-2 text-[12px] uppercase tracking-[0.08em] font-semibold cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Directory</span>
        </button>

        {/* Community Poster Workspace */}
        <div className="border border-[#25221c] rounded-[12px] overflow-hidden bg-[#eee1c0] text-[#25221c]">
          {activeCommunity.coverUrl && (
            <div className="h-52 sm:h-64 w-full bg-[#25221c] border-b border-[#25221c]">
              <img
                src={activeCommunity.coverUrl}
                alt={activeCommunity.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="p-6 md:p-10 space-y-6">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-full bg-[#d5a236] border-[1.5px] border-[#25221c] text-[#25221c] font-poster text-[26px] flex items-center justify-center shrink-0">
                  {activeCommunity.logoInitials}
                </div>
                <div className="space-y-1.5">
                  <div className="text-[11px] uppercase tracking-[0.1em] font-bold">
                    <span className="text-[#445ee9]">{activeCommunity.category}</span> ·{' '}
                    <span
                      className={
                        activeCommunity.verificationStatus === 'verified'
                          ? 'text-[#25221c]'
                          : 'text-[#e85d4a]'
                      }
                    >
                      {activeCommunity.verificationStatus === 'verified'
                        ? 'Verified Community'
                        : 'Pending Verification'}
                    </span>
                    {activeCommunity.isDemo ? ' · Demo' : ''}
                  </div>
                  <h1 className="poster-h2 text-[#25221c]">{activeCommunity.name}</h1>
                  <div className="text-[12px] font-mono tabular-nums text-[#25221c]/75">
                    {activeCommunity.memberCount} members · {activeCommunity.followerCount}{' '}
                    followers
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {activeCommunity.canManage && (
                  <>
                    <button
                      type="button"
                      onClick={() => openManageModal(activeCommunity)}
                      className="h-[44px] px-4 rounded-[100px] border-[1.5px] border-[#25221c] bg-[#fefefe] text-[12px] uppercase tracking-[0.06em] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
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
                      className="h-[44px] px-4 rounded-[100px] border-[1.5px] border-[#25221c] bg-[#fefefe] text-[12px] uppercase tracking-[0.06em] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Handshake className="w-3.5 h-3.5" />
                      <span>Partner</span>
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => handleMembership(activeCommunity.id, 'toggle_follow')}
                  className="h-[44px] px-5 rounded-[100px] border-[1.5px] border-[#25221c] bg-[#fefefe] text-[12px] uppercase tracking-[0.06em] font-semibold cursor-pointer"
                >
                  {activeCommunity.viewerMembership?.isFollowing ? 'Following' : 'Follow'}
                </button>

                {isMember ? (
                  <button
                    type="button"
                    onClick={() => handleMembership(activeCommunity.id, 'leave')}
                    className="h-[44px] px-5 rounded-[100px] border-[1.5px] border-[#25221c] bg-[#fefefe] text-[#e85d4a] text-[12px] uppercase tracking-[0.06em] font-semibold cursor-pointer"
                  >
                    Leave
                  </button>
                ) : isPending ? (
                  <StickerBadge color="gold" rotate={-2}>
                    Request Pending
                  </StickerBadge>
                ) : (
                  <PosterButton
                    variant="primary"
                    onClick={() => handleMembership(activeCommunity.id, 'join')}
                    className="!h-[44px] !px-6"
                  >
                    {activeCommunity.requiresApproval ? 'Request Join' : 'Join'}
                  </PosterButton>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 border-t border-[#25221c]/20">
              <div className="lg:col-span-7 space-y-5">
                <div>
                  <div className="poster-eyebrow text-[#e85d4a]">About</div>
                  <p className="text-[15px] leading-[1.6] text-[#25221c]/85 mt-1 max-w-[60ch]">
                    {activeCommunity.description}
                  </p>
                </div>
                {activeCommunity.mission && (
                  <div>
                    <div className="poster-eyebrow text-[#445ee9]">Mission &amp; Objectives</div>
                    <p className="text-[15px] leading-[1.6] text-[#25221c]/85 mt-1 max-w-[60ch]">
                      {activeCommunity.mission}
                    </p>
                  </div>
                )}
                <div>
                  <div className="poster-eyebrow text-[#25221c]/70">Requirements</div>
                  <p className="text-[14px] text-[#25221c]/85 mt-1">
                    {activeCommunity.membershipRequirements}
                  </p>
                </div>
              </div>

              <div className="lg:col-span-5 lg:border-l lg:border-[#25221c]/20 lg:pl-8 space-y-5">
                <div>
                  <div className="poster-eyebrow text-[#25221c]/70">External Channels</div>
                  <div className="mt-2 space-y-2">
                    {Object.entries(activeCommunity.externalLinks || {}).map(([channel, url]) =>
                      url ? (
                        <a
                          key={channel}
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between text-[13px] font-semibold text-[#445ee9] hover:underline py-1"
                        >
                          <span className="capitalize">{channel} Channel</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      ) : null
                    )}
                    {!Object.values(activeCommunity.externalLinks || {}).some(Boolean) && (
                      <p className="text-[13px] text-[#25221c]/65">No external links added.</p>
                    )}
                  </div>
                </div>

                <div className="pt-4 border-t border-[#25221c]/20">
                  <div className="poster-eyebrow text-[#25221c]/70">Learning Resources</div>
                  <div className="mt-2 space-y-2.5">
                    {activeCommunity.learningResources.map((res, i) => (
                      <a
                        key={i}
                        href={res.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block text-[13px] hover:text-[#445ee9]"
                      >
                        <div className="font-semibold">{res.title}</div>
                        <div className="text-[11px] opacity-65">{res.type}</div>
                      </a>
                    ))}
                    {activeCommunity.learningResources.length === 0 && (
                      <p className="text-[13px] text-[#25221c]/65">No shared resources yet.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Pending Membership Requests */}
        {activeCommunity.canManage && activeCommunity.pendingRequests.length > 0 && (
          <section className="bg-[#d5a236] text-[#25221c] border border-[#25221c] rounded-[12px] p-6 space-y-4">
            <h2 className="poster-statement">
              PENDING APPROVALS ({activeCommunity.pendingRequests.length})
            </h2>
            <div className="divide-y divide-[#25221c]/20">
              {activeCommunity.pendingRequests.map((req) => (
                <div key={req.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <UserAvatar
                      name={req.user?.fullName || 'Student'}
                      avatarUrl={req.user?.avatarUrl}
                      size="sm"
                    />
                    <div>
                      <div className="text-[14px] font-bold">{req.user?.fullName}</div>
                      <div className="text-[11px] opacity-75">
                        {req.user?.department} · {req.user?.academicLevel}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleMemberApproval(activeCommunity.id, req.id, 'rejected')}
                      className="h-[36px] px-4 rounded-[100px] border border-[#25221c] bg-[#fefefe] text-[11px] uppercase font-semibold"
                    >
                      Decline
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMemberApproval(activeCommunity.id, req.id, 'approved')}
                      className="h-[36px] px-4 rounded-[100px] bg-[#1c1c1c] text-[#fefefe] text-[11px] uppercase font-semibold"
                    >
                      Approve
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Members + Collaborations + Projects/Events */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 border border-[var(--ink-border)] rounded-[12px] p-6 space-y-4">
            <h2 className="poster-statement">MEMBERS &amp; LEADS</h2>
            <div className="divide-y divide-[var(--ink-divider)]">
              {activeCommunity.members.map((m) => (
                <div key={m.id} className="py-3 flex items-center gap-3">
                  <UserAvatar
                    name={m.user?.fullName || 'Member'}
                    avatarUrl={m.user?.avatarUrl}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <div className="text-[14px] font-semibold truncate">{m.user?.fullName}</div>
                    <div className="text-[11px] text-[var(--ink-caption)] truncate">
                      {m.user?.department} · {m.role}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <div className="border border-[var(--ink-border)] rounded-[12px] p-6 space-y-4">
              <h2 className="poster-statement">INTER-COMMUNITY PARTNERSHIPS</h2>
              {activeCommunity.collaborations.length === 0 ? (
                <p className="text-[13px] text-[var(--ink-caption)]">
                  No joint community initiatives yet.
                </p>
              ) : (
                <div className="divide-y divide-[var(--ink-divider)]">
                  {activeCommunity.collaborations.map((col) => (
                    <div key={col.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                      <div className="poster-eyebrow text-[#445ee9]">
                        {col.initiativeType} · {col.sourceName} × {col.targetName}
                      </div>
                      <div className="font-poster text-[22px]">{col.title}</div>
                      <p className="text-[13px] text-[var(--ink-muted)]">{col.description}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="border border-[var(--ink-border)] rounded-[12px] p-6 space-y-4">
              <h2 className="poster-statement">COMMUNITY PROJECTS &amp; EVENTS</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {commProjects.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setSelectedProjectId(p.id);
                      setActiveTab('projects');
                    }}
                    className="text-left p-4 rounded-[12px] border border-[var(--ink-border)] hover:bg-[#eee1c0] hover:text-[#25221c] transition-colors cursor-pointer"
                  >
                    <div className="poster-eyebrow text-[#e85d4a]">Project · {p.status}</div>
                    <div className="font-poster text-[20px] mt-1">{p.name}</div>
                  </button>
                ))}
                {commEvents.map((ev) => (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => setActiveTab('events')}
                    className="text-left p-4 rounded-[12px] border border-[var(--ink-border)] hover:bg-[#eee1c0] hover:text-[#25221c] transition-colors cursor-pointer"
                  >
                    <div className="poster-eyebrow text-[#445ee9]">
                      {ev.eventType} · {new Date(ev.startsAt).toLocaleDateString()}
                    </div>
                    <div className="font-poster text-[20px] mt-1">{ev.title}</div>
                  </button>
                ))}
                {commProjects.length === 0 && commEvents.length === 0 && (
                  <p className="text-[13px] text-[var(--ink-caption)]">
                    No projects or events attached yet.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Partner Modal */}
        <AnimatePresence>
          {collabOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-[#25221c]/65 flex items-center justify-center p-4"
            >
              <motion.form
                initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 16 }}
                animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 8 }}
                transition={{ duration: 0.24, ease: PLAYFUL_EASE }}
                onSubmit={handleProposeCollab}
                className="bg-[#eee1c0] text-[#25221c] border-[1.5px] border-[#25221c] rounded-[12px] max-w-md w-full p-6 space-y-4"
              >
              <div className="flex items-center justify-between">
                <h2 className="poster-statement">JOINT INITIATIVE</h2>
                <button type="button" onClick={() => setCollabOpen(false)}>
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-3">
                <select
                  value={partnerId}
                  onChange={(e) => setPartnerId(Number(e.target.value))}
                  className="poster-input w-full px-3"
                >
                  {ecosystem.communities
                    .filter((c) => c.id !== activeCommunity.id)
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                </select>
                <select
                  value={collabType}
                  onChange={(e) => setCollabType(e.target.value)}
                  className="poster-input w-full px-3"
                >
                  <option value="Joint Workshop">Joint Workshop</option>
                  <option value="Joint Hackathon">Joint Hackathon</option>
                  <option value="Shared Project">Shared Project</option>
                  <option value="Research Partnership">Research Partnership</option>
                </select>
                <input
                  required
                  value={collabTitle}
                  onChange={(e) => setCollabTitle(e.target.value)}
                  placeholder="Initiative title"
                  className="poster-input w-full px-3"
                />
                <textarea
                  rows={3}
                  value={collabDesc}
                  onChange={(e) => setCollabDesc(e.target.value)}
                  placeholder="Describe the joint scope..."
                  className="poster-textarea w-full p-3"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCollabOpen(false)}
                  className="h-[44px] px-5 rounded-[100px] border border-[#25221c] text-[12px] uppercase font-semibold"
                >
                  Cancel
                </button>
                <PosterButton
                  type="submit"
                  variant="primary"
                  disabled={submitting}
                  className="!h-[44px] !px-6"
                >
                  Create Partnership
                </PosterButton>
              </div>
              </motion.form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Manage Modal */}
        <AnimatePresence>
          {manageOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-[#25221c]/65 flex items-center justify-center p-4"
            >
              <motion.form
                initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 16 }}
                animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 8 }}
                transition={{ duration: 0.24, ease: PLAYFUL_EASE }}
                onSubmit={handleSaveCommunity}
                className="bg-[#eee1c0] text-[#25221c] border-[1.5px] border-[#25221c] rounded-[12px] max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-4"
              >
              <div className="flex items-center justify-between">
                <h2 className="poster-statement">UPDATE COMMUNITY</h2>
                <button type="button" onClick={() => setManageOpen(false)}>
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-3">
                <textarea
                  rows={3}
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  className="poster-textarea w-full p-3"
                />
                <textarea
                  rows={2}
                  value={editMission}
                  onChange={(e) => setEditMission(e.target.value)}
                  className="poster-textarea w-full p-3"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="url"
                    value={editWhatsapp}
                    onChange={(e) => setEditWhatsapp(e.target.value)}
                    placeholder="WhatsApp URL"
                    className="poster-input w-full px-3"
                  />
                  <input
                    type="url"
                    value={editTelegram}
                    onChange={(e) => setEditTelegram(e.target.value)}
                    placeholder="Telegram URL"
                    className="poster-input w-full px-3"
                  />
                </div>
                <input
                  value={editResourceTitle}
                  onChange={(e) => setEditResourceTitle(e.target.value)}
                  placeholder="Add learning resource title (optional)"
                  className="poster-input w-full px-3"
                />
                <input
                  type="url"
                  value={editResourceUrl}
                  onChange={(e) => setEditResourceUrl(e.target.value)}
                  placeholder="https://..."
                  className="poster-input w-full px-3"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setManageOpen(false)}
                  className="h-[44px] px-5 rounded-[100px] border border-[#25221c] text-[12px] uppercase font-semibold"
                >
                  Cancel
                </button>
                <PosterButton
                  type="submit"
                  variant="primary"
                  disabled={submitting}
                  className="!h-[44px] !px-6"
                >
                  Save changes
                </PosterButton>
              </div>
              </motion.form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <section className="bg-[#eee1c0] text-[#25221c] border border-[#25221c] rounded-[12px] p-6 md:p-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <EyebrowTag fill="white">Directory</EyebrowTag>
            <h1 className="poster-h2 text-[#25221c]">FUT MINNA COMMUNITIES</h1>
            <p className="text-[14px] md:text-[15px] text-[#25221c]/80 max-w-[58ch]">
              Verified student collectives, hardware labs, and research circles linked directly to
              their active campus channels.
            </p>
          </div>
          <PosterButton
            variant="primary"
            onClick={() => {
              if (requireSignIn()) setCreateOpen(true);
            }}
            className="!h-[48px] !px-6"
          >
            <Plus className="w-4 h-4" />
            <span>Register Community</span>
          </PosterButton>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search communities..."
            className="poster-input md:col-span-5 px-4"
          />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="poster-input md:col-span-3 px-3"
          >
            <option value="All">All Categories</option>
            {ecosystem.categories.map((cat) => (
              <option key={cat.id} value={cat.name}>
                {cat.name}
              </option>
            ))}
          </select>
          <div className="md:col-span-4 flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'verified', label: 'Verified' },
                { id: 'joined', label: 'Joined' },
                { id: 'pending', label: 'Pending' },
              ] as const
            ).map((tab) => {
              const active = filterMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterMode(tab.id)}
                  className={`relative h-[40px] px-3.5 rounded-[100px] border border-[#25221c] text-[11px] uppercase tracking-[0.06em] font-semibold cursor-pointer overflow-hidden ${
                    active ? 'text-[#25221c]' : 'bg-[#fefefe] text-[#25221c]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="comm-filter-pill"
                      transition={{ duration: 0.22, ease: PLAYFUL_EASE }}
                      className="absolute inset-0 bg-[#d5a236] -z-0"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2-Column Zig-Zag Bento Directory */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {filteredCommunities.map((comm, idx) => (
          <PosterReveal
            key={comm.id}
            delay={Math.min(idx * 0.05, 0.25)}
            className={idx % 4 === 0 || idx % 4 === 3 ? 'md:col-span-7' : 'md:col-span-5'}
          >
            <div className="border border-[var(--ink-border)] rounded-[12px] overflow-hidden bg-[var(--bg-page)] flex flex-col justify-between h-full">
              <div>
                {comm.coverUrl ? (
                  <div className="h-44 bg-[#25221c] border-b border-[var(--ink-border)]">
                    <img
                      src={comm.coverUrl}
                      alt={comm.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="h-24 bg-[#eee1c0] border-b border-[#25221c] flex items-center px-6">
                    <span className="font-poster text-[32px] text-[#25221c]">
                      {comm.logoInitials}
                    </span>
                  </div>
                )}

                <div className="p-6 space-y-3">
                  <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.08em] font-bold">
                    <span className="text-[#445ee9] truncate">{comm.category}</span>
                    <span
                      className={`inline-flex items-center gap-1 shrink-0 ${
                        comm.verificationStatus === 'verified'
                          ? 'text-[var(--ink)]'
                          : 'text-[#e85d4a]'
                      }`}
                    >
                      {comm.verificationStatus === 'verified' && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#d5a236]" />
                      )}
                      {comm.verificationStatus === 'verified' ? 'Verified' : 'Pending'}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedCommunityId(comm.id)}
                    className="text-left font-poster text-[28px] leading-[0.98] hover:text-[#445ee9] transition-colors cursor-pointer"
                  >
                    {comm.name}
                  </button>
                  <p className="text-[14px] text-[var(--ink-muted)] leading-[1.6] line-clamp-3">
                    {comm.description}
                  </p>
                </div>
              </div>

              <div className="px-6 py-4 border-t border-[var(--ink-divider)] flex items-center justify-between gap-3">
                <span className="text-[11px] font-mono tabular-nums text-[var(--ink-caption)]">
                  {comm.memberCount} members ·{' '}
                  {comm.requiresApproval ? 'Approval needed' : 'Open to join'}
                  {comm.isDemo ? ' · Demo' : ''}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedCommunityId(comm.id)}
                  className="link-slide text-[12px] uppercase tracking-[0.08em] font-semibold cursor-pointer"
                >
                  Open group →
                </button>
              </div>
            </div>
          </PosterReveal>
        ))}
      </div>

      {/* Register Community Modal */}
      <AnimatePresence>
        {createOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#25221c]/65 flex items-center justify-center p-4"
          >
            <motion.form
              initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 16 }}
              animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.24, ease: PLAYFUL_EASE }}
              onSubmit={handleCreateCommunity}
              className={`bg-[#eee1c0] text-[#25221c] border-[1.5px] border-[#25221c] rounded-[12px] max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 ${
                formError ? 'animate-error-shake' : ''
              }`}
            >
            <div className="flex items-center justify-between">
              <div>
                <span className="poster-eyebrow text-[#e85d4a]">Directory Submission</span>
                <h2 className="poster-statement mt-1">REGISTER COMMUNITY</h2>
              </div>
              <button type="button" onClick={() => setCreateOpen(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <div className="p-3 rounded-[12px] bg-[#e85d4a] text-[#fefefe] text-[12px] font-semibold">
                {formError}
              </div>
            )}

            <div className="space-y-3">
              <input
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Community name (min 3 characters)"
                className="poster-input w-full px-3"
              />
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="poster-input w-full px-3"
              >
                {ecosystem.categories.map((cat) => (
                  <option key={cat.id} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </select>
              <textarea
                required
                rows={3}
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                placeholder="Describe focus, activities, and student membership (min 15 characters)..."
                className="poster-textarea w-full p-3"
              />
              <textarea
                rows={2}
                value={newMission}
                onChange={(e) => setNewMission(e.target.value)}
                placeholder="Mission and objectives (optional)"
                className="poster-textarea w-full p-3"
              />
              <input
                value={newRequirements}
                onChange={(e) => setNewRequirements(e.target.value)}
                placeholder="Membership requirements"
                className="poster-input w-full px-3"
              />
              <label className="flex items-center gap-2 text-[13px]">
                <input
                  type="checkbox"
                  checked={newRequiresApproval}
                  onChange={(e) => setNewRequiresApproval(e.target.checked)}
                />
                <span>Require lead approval before members join</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="url"
                  value={newWhatsapp}
                  onChange={(e) => setNewWhatsapp(e.target.value)}
                  placeholder="WhatsApp invite URL"
                  className="poster-input w-full px-3"
                />
                <input
                  type="url"
                  value={newTelegram}
                  onChange={(e) => setNewTelegram(e.target.value)}
                  placeholder="Telegram channel URL"
                  className="poster-input w-full px-3"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="h-[44px] px-5 rounded-[100px] border border-[#25221c] text-[12px] uppercase font-semibold"
              >
                Cancel
              </button>
              <PosterButton
                type="submit"
                variant="primary"
                disabled={submitting}
                className="!h-[44px] !px-6"
              >
                {submitting ? 'Saving...' : 'Publish Listing'}
              </PosterButton>
            </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
