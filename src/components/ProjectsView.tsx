import React, { useMemo, useState } from 'react';
import { ArrowLeft, ExternalLink, Plus, UserPlus, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEcosystem } from '../context/AuthContext';
import { apiFetch } from '../lib/api';
import { ProjectItem } from '../types/ecosystem';
import {
  EyebrowTag,
  PLAYFUL_EASE,
  PosterButton,
  PosterReveal,
  StickerBadge,
} from './PosterPrimitives';
import { UserAvatar } from './UserAvatar';

export const ProjectsView: React.FC = () => {
  const {
    ecosystem,
    selectedProjectId,
    setSelectedProjectId,
    setSelectedCommunityId,
    setActiveTab,
    requireSignIn,
    refreshEcosystem,
    showToast,
  } = useEcosystem();

  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [seekingOnly, setSeekingOnly] = useState(false);
  const [search, setSearch] = useState('');

  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Web & Cloud Engineering');
  const [communityId, setCommunityId] = useState('');
  const [description, setDescription] = useState('');
  const [problemStatement, setProblemStatement] = useState('');
  const [proposedSolution, setProposedSolution] = useState('');
  const [techRaw, setTechRaw] = useState('');
  const [skillsRaw, setSkillsRaw] = useState('');
  const [repoUrl, setRepoUrl] = useState('');
  const [status, setStatus] = useState('In Progress');
  const [seekingContributors, setSeekingContributors] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [roleRequested, setRoleRequested] = useState('');
  const [pitch, setPitch] = useState('');
  const reduced = useReducedMotion();

  const filteredProjects = useMemo(() => {
    if (!ecosystem) return [];
    const q = search.trim().toLowerCase();
    return ecosystem.projects.filter((p) => {
      if (categoryFilter !== 'All' && p.category !== categoryFilter) return false;
      if (statusFilter !== 'All' && p.status !== statusFilter) return false;
      if (seekingOnly && !p.seekingContributors) return false;
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.description.toLowerCase().includes(q) &&
        !p.technologies.some((t) => t.toLowerCase().includes(q)) &&
        !p.neededSkills.some((s) => s.toLowerCase().includes(q))
      ) {
        return false;
      }
      return true;
    });
  }, [ecosystem, categoryFilter, statusFilter, seekingOnly, search]);

  if (!ecosystem) return null;

  const activeProject: ProjectItem | null = selectedProjectId
    ? ecosystem.projects.find((p) => p.id === selectedProjectId) ?? null
    : null;

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requireSignIn()) return;
    setSubmitting(true);
    try {
      const created = await apiFetch<{ id: number }>('/api/projects', {
        method: 'POST',
        body: JSON.stringify({
          name,
          category,
          communityId: communityId ? Number(communityId) : null,
          description,
          problemStatement,
          proposedSolution,
          technologies: techRaw.split(',').map((s) => s.trim()).filter(Boolean),
          neededSkills: skillsRaw.split(',').map((s) => s.trim()).filter(Boolean),
          repoUrl,
          status,
          seekingContributors,
        }),
      });
      setCreateOpen(false);
      setName('');
      setDescription('');
      setProblemStatement('');
      setProposedSolution('');
      setTechRaw('');
      setSkillsRaw('');
      setRepoUrl('');
      showToast('Project published');
      await refreshEcosystem();
      setSelectedProjectId(created.id);
    } catch (err: any) {
      showToast(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleApplyCollaboration = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProject || !requireSignIn()) return;
    setSubmitting(true);
    try {
      await apiFetch(`/api/projects/${activeProject.id}/collaborate`, {
        method: 'POST',
        body: JSON.stringify({ roleRequested, pitch }),
      });
      setRoleRequested('');
      setPitch('');
      showToast('Collaboration request sent');
      await refreshEcosystem();
    } catch (err: any) {
      showToast(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReviewApplicant = async (
    projectId: number,
    collabId: number,
    decision: 'accepted' | 'rejected'
  ) => {
    try {
      await apiFetch(`/api/projects/${projectId}/collaborations/${collabId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: decision }),
      });
      showToast(`Contributor ${decision}`);
      await refreshEcosystem();
    } catch (err: any) {
      showToast(err.message);
    }
  };

  if (activeProject) {
    return (
      <div className="space-y-10">
        <button
          type="button"
          onClick={() => setSelectedProjectId(null)}
          className="link-slide inline-flex items-center gap-2 text-[12px] uppercase tracking-[0.08em] font-semibold cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Showcase</span>
        </button>

        <div className="border border-[#25221c] rounded-[12px] overflow-hidden bg-[#eee1c0] text-[#25221c]">
          {activeProject.mediaUrl && (
            <div className="h-56 sm:h-72 bg-[#25221c] border-b border-[#25221c]">
              <img
                src={activeProject.mediaUrl}
                alt={activeProject.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="p-6 md:p-10 space-y-6">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div className="space-y-2">
                <div className="text-[11px] uppercase tracking-[0.1em] font-bold">
                  <span className="text-[#445ee9]">{activeProject.category}</span> ·{' '}
                  <span>{activeProject.status}</span>
                  {activeProject.community ? ` · ${activeProject.community.name}` : ''}
                  {activeProject.isDemo ? ' · Demo' : ''}
                </div>
                <h1 className="poster-h2 text-[#25221c]">{activeProject.name}</h1>
                <p className="text-[15px] text-[#25221c]/85 max-w-[60ch]">
                  {activeProject.description}
                </p>
              </div>
              {activeProject.repoUrl && (
                <a
                  href={activeProject.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-[44px] px-5 rounded-[100px] border-[1.5px] border-[#25221c] bg-[#fefefe] text-[12px] uppercase font-semibold inline-flex items-center gap-1.5 shrink-0"
                >
                  <span>Repository</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 border-t border-[#25221c]/20">
              <div className="lg:col-span-7 space-y-5">
                <div>
                  <div className="poster-eyebrow text-[#e85d4a]">Problem Statement</div>
                  <p className="text-[15px] leading-[1.6] text-[#25221c]/85 mt-1">
                    {activeProject.problemStatement}
                  </p>
                </div>
                <div>
                  <div className="poster-eyebrow text-[#445ee9]">Proposed Solution</div>
                  <p className="text-[15px] leading-[1.6] text-[#25221c]/85 mt-1">
                    {activeProject.proposedSolution}
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[#25221c]/20">
                  <div>
                    <div className="poster-eyebrow text-[#25221c]/70">Stack</div>
                    <div className="text-[14px] font-semibold mt-1">
                      {activeProject.technologies.join(' · ') || 'Unspecified'}
                    </div>
                  </div>
                  <div>
                    <div className="poster-eyebrow text-[#25221c]/70">Skills Needed</div>
                    <div className="text-[14px] font-semibold text-[#445ee9] mt-1">
                      {activeProject.neededSkills.join(' · ') || 'Team complete'}
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 lg:border-l lg:border-[#25221c]/20 lg:pl-8 space-y-5">
                <div>
                  <div className="poster-eyebrow text-[#25221c]/70">Build Team</div>
                  <div className="mt-3 space-y-3">
                    {activeProject.owner && (
                      <div className="flex items-center gap-3">
                        <UserAvatar
                          name={activeProject.owner.fullName}
                          avatarUrl={activeProject.owner.avatarUrl}
                          size="sm"
                        />
                        <div>
                          <div className="text-[13px] font-bold">
                            {activeProject.owner.fullName}
                          </div>
                          <div className="text-[11px] opacity-75">
                            Owner · {activeProject.owner.department}
                          </div>
                        </div>
                      </div>
                    )}
                    {activeProject.contributors.map((c) => (
                      <div key={c.id} className="flex items-center gap-3">
                        <UserAvatar
                          name={c.user?.fullName || 'Contributor'}
                          avatarUrl={c.user?.avatarUrl}
                          size="sm"
                        />
                        <div>
                          <div className="text-[13px] font-bold">{c.user?.fullName}</div>
                          <div className="text-[11px] opacity-75">{c.roleRequested}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {activeProject.community && (
                  <div className="pt-3 border-t border-[#25221c]/20">
                    <div className="poster-eyebrow text-[#25221c]/70">Incubated By</div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCommunityId(activeProject.community!.id);
                        setActiveTab('communities');
                      }}
                      className="link-slide text-[13px] font-bold text-[#445ee9] mt-1"
                    >
                      {activeProject.community.name} →
                    </button>
                  </div>
                )}

                {!activeProject.canManage && activeProject.seekingContributors && (
                  <div className="pt-4 border-t border-[#25221c]/20 space-y-3">
                    <h3 className="poster-statement text-[24px]">JOIN THIS BUILD</h3>
                    {activeProject.viewerCollaboration ? (
                      <div className="p-4 rounded-[12px] bg-[#d5a236] border border-[#25221c] text-[12px] font-semibold">
                        Application as {activeProject.viewerCollaboration.roleRequested}:{' '}
                        <span className="uppercase">
                          {activeProject.viewerCollaboration.status}
                        </span>
                      </div>
                    ) : (
                      <form onSubmit={handleApplyCollaboration} className="space-y-2.5">
                        <input
                          required
                          value={roleRequested}
                          onChange={(e) => setRoleRequested(e.target.value)}
                          placeholder="Role (e.g. Frontend, Embedded C++)"
                          className="poster-input w-full px-3"
                        />
                        <textarea
                          required
                          rows={2}
                          value={pitch}
                          onChange={(e) => setPitch(e.target.value)}
                          placeholder="Describe how you can contribute..."
                          className="poster-textarea w-full p-3"
                        />
                        <PosterButton
                          type="submit"
                          variant="primary"
                          disabled={submitting}
                          className="w-full !h-[48px]"
                        >
                          <UserPlus className="w-4 h-4" />
                          <span>Send Collaboration Request</span>
                        </PosterButton>
                      </form>
                    )}
                  </div>
                )}

                {activeProject.canManage && activeProject.pendingRequests.length > 0 && (
                  <div className="pt-4 border-t border-[#25221c]/20 space-y-3">
                    <h3 className="poster-statement text-[24px]">
                      APPLICANTS ({activeProject.pendingRequests.length})
                    </h3>
                    <div className="space-y-3">
                      {activeProject.pendingRequests.map((req) => (
                        <div
                          key={req.id}
                          className="p-4 rounded-[12px] bg-[#fefefe] border border-[#25221c] space-y-2"
                        >
                          <div className="flex items-center justify-between text-[12px] font-bold">
                            <span>{req.user?.fullName}</span>
                            <span className="text-[#445ee9]">{req.roleRequested}</span>
                          </div>
                          <p className="text-[12px] text-[#25221c]/80">{req.pitch}</p>
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                handleReviewApplicant(activeProject.id, req.id, 'rejected')
                              }
                              className="h-[34px] px-3 rounded-[100px] border border-[#25221c] text-[11px] uppercase font-semibold"
                            >
                              Decline
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleReviewApplicant(activeProject.id, req.id, 'accepted')
                              }
                              className="h-[34px] px-3 rounded-[100px] bg-[#1c1c1c] text-[#fefefe] text-[11px] uppercase font-semibold"
                            >
                              Accept
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <section className="bg-[#eee1c0] text-[#25221c] border border-[#25221c] rounded-[12px] p-6 md:p-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <EyebrowTag fill="white">Showcase &amp; Collaboration</EyebrowTag>
            <h1 className="poster-h2 text-[#25221c]">STUDENT PROJECTS</h1>
            <p className="text-[14px] md:text-[15px] text-[#25221c]/80 max-w-[58ch]">
              Inspect hardware prototypes, campus web tools, and ML research builds—and join teams
              seeking your skills.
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
            <span>Showcase Project</span>
          </PosterButton>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects, stacks, or open roles..."
            className="poster-input md:col-span-5 px-4"
          />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="poster-input md:col-span-3 px-3"
          >
            <option value="All">All Categories</option>
            {ecosystem.categories.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="poster-input md:col-span-2 px-3"
          >
            <option value="All">All Statuses</option>
            <option value="Concept">Concept</option>
            <option value="In Progress">In Progress</option>
            <option value="Beta">Beta</option>
            <option value="Completed">Completed</option>
          </select>
          <label className="md:col-span-2 flex items-center gap-2 text-[12px] uppercase tracking-[0.06em] font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={seekingOnly}
              onChange={(e) => setSeekingOnly(e.target.checked)}
            />
            <span>Recruiting</span>
          </label>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {filteredProjects.map((proj, idx) => (
          <PosterReveal
            key={proj.id}
            delay={Math.min(idx * 0.05, 0.25)}
            className={idx % 3 === 0 ? 'md:col-span-7' : 'md:col-span-5'}
          >
            <div className="border border-[var(--ink-border)] rounded-[12px] overflow-hidden bg-[var(--bg-page)] flex flex-col justify-between h-full">
              <div>
                {proj.mediaUrl && (
                  <div className="h-48 bg-[#25221c] border-b border-[var(--ink-border)]">
                    <img
                      src={proj.mediaUrl}
                      alt={proj.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="p-6 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="poster-eyebrow text-[#445ee9]">
                      {proj.category} · {proj.status}
                    </span>
                    {proj.seekingContributors && (
                      <StickerBadge color="gold" rotate={2}>
                        Recruiting
                      </StickerBadge>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedProjectId(proj.id)}
                    className="text-left font-poster text-[28px] leading-[0.98] hover:text-[#445ee9] transition-colors cursor-pointer"
                  >
                    {proj.name}
                  </button>
                  <p className="text-[14px] text-[var(--ink-muted)] leading-[1.6] line-clamp-2">
                    {proj.description}
                  </p>
                  <div className="text-[12px] font-semibold pt-1">
                    Stack: {proj.technologies.join(' · ') || 'TBD'}
                  </div>
                  {proj.neededSkills.length > 0 && (
                    <div className="text-[12px] font-semibold text-[#e85d4a]">
                      Needs: {proj.neededSkills.join(' · ')}
                    </div>
                  )}
                </div>
              </div>

              <div className="px-6 py-4 border-t border-[var(--ink-divider)] flex items-center justify-between text-[12px]">
                <span className="font-mono tabular-nums text-[var(--ink-caption)]">
                  {proj.contributors.length + 1} members{proj.isDemo ? ' · Demo' : ''}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedProjectId(proj.id)}
                  className="link-slide uppercase tracking-[0.08em] font-semibold cursor-pointer"
                >
                  Inspect &amp; Join →
                </button>
              </div>
            </div>
          </PosterReveal>
        ))}
      </div>

      {/* Create Project Modal */}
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
              onSubmit={handleCreateProject}
              className="bg-[#eee1c0] text-[#25221c] border-[1.5px] border-[#25221c] rounded-[12px] max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-4"
            >
            <div className="flex items-center justify-between">
              <h2 className="poster-statement">SHOWCASE PROJECT</h2>
              <button type="button" onClick={() => setCreateOpen(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3">
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Project name"
                className="poster-input w-full px-3"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="poster-input w-full px-3"
                >
                  {ecosystem.categories.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="poster-input w-full px-3"
                >
                  <option value="Concept">Concept</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Beta">Beta</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
              <select
                value={communityId}
                onChange={(e) => setCommunityId(e.target.value)}
                className="poster-input w-full px-3"
              >
                <option value="">Independent Project</option>
                {ecosystem.communities.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <textarea
                required
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Short summary"
                className="poster-textarea w-full p-3"
              />
              <textarea
                rows={2}
                value={problemStatement}
                onChange={(e) => setProblemStatement(e.target.value)}
                placeholder="Problem statement"
                className="poster-textarea w-full p-3"
              />
              <textarea
                rows={2}
                value={proposedSolution}
                onChange={(e) => setProposedSolution(e.target.value)}
                placeholder="Proposed solution"
                className="poster-textarea w-full p-3"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  value={techRaw}
                  onChange={(e) => setTechRaw(e.target.value)}
                  placeholder="Technologies (comma separated)"
                  className="poster-input w-full px-3"
                />
                <input
                  value={skillsRaw}
                  onChange={(e) => setSkillsRaw(e.target.value)}
                  placeholder="Needed skills (comma separated)"
                  className="poster-input w-full px-3"
                />
              </div>
              <input
                type="url"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                placeholder="Repository URL (optional)"
                className="poster-input w-full px-3"
              />
              <label className="flex items-center gap-2 text-[13px]">
                <input
                  type="checkbox"
                  checked={seekingContributors}
                  onChange={(e) => setSeekingContributors(e.target.checked)}
                />
                <span>Open to collaboration requests</span>
              </label>
            </div>
            <div className="flex justify-end gap-2">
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
                {submitting ? 'Publishing...' : 'Publish Project'}
              </PosterButton>
            </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
