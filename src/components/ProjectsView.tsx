import React, { useMemo, useState } from 'react';
import { ArrowLeft, ExternalLink, FolderGit2, Plus, UserPlus, X } from 'lucide-react';
import { useEcosystem } from '../context/AuthContext';
import { apiFetch } from '../lib/api';
import { ProjectItem } from '../types/ecosystem';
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

  // Collaborate form
  const [roleRequested, setRoleRequested] = useState('');
  const [pitch, setPitch] = useState('');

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
      showToast('Project published to showcase');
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
      showToast('Collaboration request sent to project owner');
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
      <div className="space-y-8">
        <button
          type="button"
          onClick={() => setSelectedProjectId(null)}
          className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Project Showcase</span>
        </button>

        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          {activeProject.mediaUrl && (
            <div className="h-52 sm:h-64 bg-slate-900">
              <img
                src={activeProject.mediaUrl}
                alt={activeProject.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="p-6 sm:p-8 space-y-6">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div className="space-y-1.5">
                <div className="text-xs text-slate-500">
                  {activeProject.category} ·{' '}
                  <span className="font-medium text-teal-800">{activeProject.status}</span>
                  {activeProject.community ? ` · ${activeProject.community.name}` : ''}
                  {activeProject.isDemo ? ' · Demonstration Data' : ''}
                </div>
                <h1 className="font-display text-2xl font-bold text-slate-900">
                  {activeProject.name}
                </h1>
                <p className="text-sm text-slate-600 max-w-3xl">{activeProject.description}</p>
              </div>

              {activeProject.repoUrl && (
                <a
                  href={activeProject.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-800 hover:bg-slate-50 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <span>Repository</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-4 border-t border-slate-200">
              <div className="lg:col-span-7 space-y-5">
                <div>
                  <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                    Problem Statement
                  </h2>
                  <p className="text-sm text-slate-700 leading-relaxed mt-1">
                    {activeProject.problemStatement}
                  </p>
                </div>
                <div>
                  <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                    Proposed Solution
                  </h2>
                  <p className="text-sm text-slate-700 leading-relaxed mt-1">
                    {activeProject.proposedSolution}
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                  <div>
                    <div className="text-xs font-semibold text-slate-500">Technologies Used</div>
                    <div className="text-sm text-slate-900 mt-1">
                      {activeProject.technologies.join(' · ') || 'Unspecified'}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-slate-500">
                      Collaboration Skills Needed
                    </div>
                    <div className="text-sm text-teal-800 font-medium mt-1">
                      {activeProject.neededSkills.join(' · ') || 'Team complete'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Team & Request Collaboration */}
              <div className="lg:col-span-5 lg:border-l lg:border-slate-200 lg:pl-6 space-y-5">
                <div>
                  <h2 className="text-xs font-semibold text-slate-500">Project Team</h2>
                  <div className="mt-2.5 space-y-2.5">
                    {activeProject.owner && (
                      <div className="flex items-center gap-3">
                        <UserAvatar
                          name={activeProject.owner.fullName}
                          avatarUrl={activeProject.owner.avatarUrl}
                          size="sm"
                        />
                        <div>
                          <div className="text-xs font-semibold text-slate-900">
                            {activeProject.owner.fullName}
                          </div>
                          <div className="text-[11px] text-slate-500">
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
                          <div className="text-xs font-semibold text-slate-900">
                            {c.user?.fullName}
                          </div>
                          <div className="text-[11px] text-slate-500">{c.roleRequested}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {activeProject.community && (
                  <div className="pt-3 border-t border-slate-100">
                    <div className="text-xs font-semibold text-slate-500">Associated Community</div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCommunityId(activeProject.community!.id);
                        setActiveTab('communities');
                      }}
                      className="text-xs font-semibold text-teal-700 hover:underline mt-1"
                    >
                      {activeProject.community.name} →
                    </button>
                  </div>
                )}

                {/* Request Collaboration Form for Non-Owners */}
                {!activeProject.canManage && activeProject.seekingContributors && (
                  <div className="pt-4 border-t border-slate-200 space-y-3">
                    <h3 className="text-sm font-semibold text-slate-900">
                      Request to Collaborate
                    </h3>
                    {activeProject.viewerCollaboration ? (
                      <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700">
                        Your application as{' '}
                        <span className="font-semibold">
                          {activeProject.viewerCollaboration.roleRequested}
                        </span>{' '}
                        is{' '}
                        <span className="font-semibold capitalize">
                          {activeProject.viewerCollaboration.status}
                        </span>
                        .
                      </div>
                    ) : (
                      <form onSubmit={handleApplyCollaboration} className="space-y-2.5">
                        <input
                          required
                          value={roleRequested}
                          onChange={(e) => setRoleRequested(e.target.value)}
                          placeholder="Role you want to contribute (e.g. Frontend, Embedded)"
                          className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs"
                        />
                        <textarea
                          required
                          rows={2}
                          value={pitch}
                          onChange={(e) => setPitch(e.target.value)}
                          placeholder="Briefly describe your relevant experience..."
                          className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs"
                        />
                        <button
                          type="submit"
                          disabled={submitting}
                          className="w-full py-2 px-4 rounded-lg bg-teal-700 text-white text-xs font-semibold hover:bg-teal-800 inline-flex items-center justify-center gap-1.5"
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          <span>Submit Collaboration Request</span>
                        </button>
                      </form>
                    )}
                  </div>
                )}

                {/* Owner Review Queue */}
                {activeProject.canManage && activeProject.pendingRequests.length > 0 && (
                  <div className="pt-4 border-t border-slate-200 space-y-3">
                    <h3 className="text-sm font-semibold text-slate-900">
                      Applicant Review ({activeProject.pendingRequests.length})
                    </h3>
                    <div className="space-y-3">
                      {activeProject.pendingRequests.map((req) => (
                        <div
                          key={req.id}
                          className="p-3 rounded-lg border border-slate-200 space-y-2"
                        >
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-slate-900">
                              {req.user?.fullName}
                            </span>
                            <span className="text-teal-800 font-medium">{req.roleRequested}</span>
                          </div>
                          <p className="text-xs text-slate-600">{req.pitch}</p>
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                handleReviewApplicant(activeProject.id, req.id, 'rejected')
                              }
                              className="px-2.5 py-1 rounded border border-slate-200 text-xs"
                            >
                              Decline
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleReviewApplicant(activeProject.id, req.id, 'accepted')
                              }
                              className="px-2.5 py-1 rounded bg-teal-700 text-white text-xs font-semibold"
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

  // Projects Grid
  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              Project Showcase &amp; Team Formation
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Discover student prototypes across faculties, inspect their stacks, and join open
              build teams.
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
            <span>Showcase Project</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects, technologies, or needed skills..."
            className="md:col-span-5 px-3.5 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-teal-700"
          />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="md:col-span-3 px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm"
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
            className="md:col-span-2 px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm"
          >
            <option value="All">All Statuses</option>
            <option value="Concept">Concept</option>
            <option value="In Progress">In Progress</option>
            <option value="Beta">Beta</option>
            <option value="Completed">Completed</option>
          </select>
          <label className="md:col-span-2 flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={seekingOnly}
              onChange={(e) => setSeekingOnly(e.target.checked)}
            />
            <span>Seeking team</span>
          </label>
        </div>
      </div>

      {filteredProjects.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-2">
          <FolderGit2 className="w-8 h-8 text-slate-300 mx-auto" />
          <p className="text-sm text-slate-600">No projects match your current filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredProjects.map((proj) => (
            <div
              key={proj.id}
              className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between"
            >
              <div>
                {proj.mediaUrl && (
                  <div className="h-44 bg-slate-900">
                    <img
                      src={proj.mediaUrl}
                      alt={proj.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="p-5 space-y-2.5">
                  <div className="text-xs text-slate-500">
                    {proj.category} · <span className="font-medium text-teal-800">{proj.status}</span>
                    {proj.seekingContributors ? ' · Seeking contributors' : ''}
                    {proj.isDemo ? ' · Demo' : ''}
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedProjectId(proj.id)}
                    className="text-left font-display text-lg font-semibold text-slate-900 hover:text-teal-800 transition-colors"
                  >
                    {proj.name}
                  </button>
                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                    {proj.description}
                  </p>
                  <div className="text-xs text-slate-500 pt-1">
                    Stack: {proj.technologies.join(', ') || 'TBD'}
                  </div>
                  {proj.neededSkills.length > 0 && (
                    <div className="text-xs text-teal-800 font-medium">
                      Needs: {proj.neededSkills.join(', ')}
                    </div>
                  )}
                </div>
              </div>

              <div className="px-5 py-3.5 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500 font-mono tabular-nums">
                  {proj.contributors.length + 1} team members
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedProjectId(proj.id)}
                  className="font-semibold text-teal-700 hover:text-teal-800"
                >
                  Inspect &amp; Collaborate →
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Project Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/45 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateProject}
            className="bg-white border border-slate-200 rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-slate-900">
                Showcase a Project
              </h2>
              <button type="button" onClick={() => setCreateOpen(false)}>
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Project Name
                </label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white"
                  >
                    {ecosystem.categories.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white"
                  >
                    <option value="Concept">Concept</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Beta">Beta</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Associated Community (Optional)
                </label>
                <select
                  value={communityId}
                  onChange={(e) => setCommunityId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white"
                >
                  <option value="">Independent Project</option>
                  {ecosystem.communities.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Short Description
                </label>
                <textarea
                  required
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Problem Statement
                </label>
                <textarea
                  rows={2}
                  value={problemStatement}
                  onChange={(e) => setProblemStatement(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Proposed Solution
                </label>
                <textarea
                  rows={2}
                  value={proposedSolution}
                  onChange={(e) => setProposedSolution(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Technologies Used (comma separated)
                  </label>
                  <input
                    value={techRaw}
                    onChange={(e) => setTechRaw(e.target.value)}
                    placeholder="React, PostgreSQL, Python"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Needed Skills (comma separated)
                  </label>
                  <input
                    value={skillsRaw}
                    onChange={(e) => setSkillsRaw(e.target.value)}
                    placeholder="UI/UX Design, Embedded C++"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Repository URL (Optional)
                </label>
                <input
                  type="url"
                  value={repoUrl}
                  onChange={(e) => setRepoUrl(e.target.value)}
                  placeholder="https://github.com/..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                />
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-700">
                <input
                  type="checkbox"
                  checked={seekingContributors}
                  onChange={(e) => setSeekingContributors(e.target.checked)}
                />
                <span>Open to collaboration requests</span>
              </label>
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
                {submitting ? 'Publishing...' : 'Publish Project'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
