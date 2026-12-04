import React, { useEffect, useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import { useEcosystem } from '../context/AuthContext';
import { apiFetch } from '../lib/api';
import { CertificationItem, NotificationPrefs } from '../types/ecosystem';
import { EyebrowTag, PosterButton, StickerBadge } from './PosterPrimitives';
import { UserAvatar } from './UserAvatar';

export const ProfileView: React.FC = () => {
  const {
    ecosystem,
    signInWithGoogle,
    refreshEcosystem,
    showToast,
    setSelectedCommunityId,
    setSelectedProjectId,
    setActiveTab,
  } = useEcosystem();

  const viewer = ecosystem?.viewer ?? null;

  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [department, setDepartment] = useState('');
  const [academicLevel, setAcademicLevel] = useState('');
  const [bio, setBio] = useState('');
  const [skillsText, setSkillsText] = useState('');
  const [learningText, setLearningText] = useState('');
  const [interestsText, setInterestsText] = useState('');
  const [collabText, setCollabText] = useState('');
  const [github, setGithub] = useState('');
  const [linkedin, setLinkedin] = useState('');
  const [portfolio, setPortfolio] = useState('');
  const [certs, setCerts] = useState<CertificationItem[]>([]);
  const [certTitle, setCertTitle] = useState('');
  const [certIssuer, setCertIssuer] = useState('');
  const [certYear, setCertYear] = useState('2026');
  const [prefs, setPrefs] = useState<NotificationPrefs>({
    approvals: true,
    announcements: true,
    discussions: true,
    collaborations: true,
    events: true,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (viewer) {
      setFullName(viewer.fullName);
      setUsername(viewer.username);
      setDepartment(viewer.department);
      setAcademicLevel(viewer.academicLevel);
      setBio(viewer.bio);
      setSkillsText((viewer.skills ?? []).join(', '));
      setLearningText((viewer.learning ?? []).join(', '));
      setInterestsText((viewer.interests ?? []).join(', '));
      setCollabText((viewer.collaborationInterests ?? []).join(', '));
      setGithub(viewer.socialLinks?.github || '');
      setLinkedin(viewer.socialLinks?.linkedin || '');
      setPortfolio(viewer.socialLinks?.portfolio || '');
      setCerts(viewer.certifications ?? []);
      setPrefs(viewer.notificationPrefs);
    }
  }, [viewer]);

  if (!ecosystem) return null;

  if (!viewer) {
    return (
      <div className="bg-[#eee1c0] text-[#25221c] border border-[#25221c] rounded-[12px] p-10 md:p-14 max-w-2xl mx-auto text-center space-y-5">
        <EyebrowTag fill="white">Builder Identity</EyebrowTag>
        <h1 className="poster-h2 text-[#25221c]">YOUR TECH IDENTITY</h1>
        <p className="text-[15px] text-[#25221c]/80 leading-[1.6] max-w-[48ch] mx-auto">
          Sign in with Google to customize your profile—share what you build, what you are learning,
          and how peers across FUT Minna can collaborate with you.
        </p>
        <div className="pt-2 flex justify-center">
          <PosterButton variant="primary" onClick={signInWithGoogle}>
            <span>Sign in with Google</span>
          </PosterButton>
        </div>
      </div>
    );
  }

  const splitList = (raw: string) =>
    raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch('/api/me', {
        method: 'PATCH',
        body: JSON.stringify({
          fullName,
          username,
          department,
          academicLevel,
          bio,
          skills: splitList(skillsText),
          learning: splitList(learningText),
          interests: splitList(interestsText),
          collaborationInterests: splitList(collabText),
          certifications: certs,
          socialLinks: { github, linkedin, portfolio },
          notificationPrefs: prefs,
        }),
      });
      showToast('Profile saved');
      await refreshEcosystem();
    } catch (err: any) {
      showToast(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleConnectionResponse = async (connId: number, status: 'accepted' | 'rejected') => {
    try {
      await apiFetch(`/api/connections/${connId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      showToast(`Connection request ${status}`);
      await refreshEcosystem();
    } catch (err: any) {
      showToast(err.message);
    }
  };

  const myCommunities = ecosystem.communities.filter(
    (c) => c.viewerMembership?.status === 'approved'
  );
  const myProjects = ecosystem.projects.filter(
    (p) =>
      p.ownerId === viewer.id ||
      p.contributors.some((c) => c.userId === viewer.id)
  );

  return (
    <div className="space-y-10">
      {/* Identity Header Poster Band */}
      <section className="bg-[#eee1c0] text-[#25221c] border border-[#25221c] rounded-[12px] p-6 md:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <UserAvatar name={viewer.fullName} avatarUrl={viewer.avatarUrl} size="xl" />
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <EyebrowTag fill="white">@{viewer.username}</EyebrowTag>
              <StickerBadge color="gold" rotate={-2}>
                {viewer.role.replace('_', ' ')}
              </StickerBadge>
            </div>
            <h1 className="poster-h2 text-[#25221c]">{viewer.fullName}</h1>
            <p className="text-[13px] text-[#25221c]/80 font-medium">
              {viewer.department} · {viewer.academicLevel} · {viewer.email}
            </p>
          </div>
        </div>
        <div className="px-5 py-3 rounded-[12px] border border-[#25221c] bg-[#d5a236] text-[#25221c] text-[12px] font-mono tabular-nums font-bold uppercase tracking-[0.06em] shrink-0">
          {myCommunities.length} hubs · {myProjects.length} projects
        </div>
      </section>

      {/* Incoming Connection Requests */}
      {ecosystem.incomingConnections.length > 0 && (
        <section className="bg-[#d5a236] text-[#25221c] border border-[#25221c] rounded-[12px] p-6 space-y-4">
          <div className="poster-eyebrow text-[#25221c]">Incoming Requests</div>
          <div className="divide-y divide-[#25221c]/20">
            {ecosystem.incomingConnections.map((req) => (
              <div key={req.id} className="py-3.5 first:pt-0 last:pb-0 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <UserAvatar
                    name={req.requester?.fullName || 'Builder'}
                    avatarUrl={req.requester?.avatarUrl}
                    size="sm"
                  />
                  <div>
                    <div className="text-[14px] font-bold">{req.requester?.fullName}</div>
                    <div className="text-[12px] text-[#25221c]/75">
                      {req.requester?.department} · {req.requester?.academicLevel}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleConnectionResponse(req.id, 'rejected')}
                    className="h-[36px] px-4 rounded-[100px] border border-[#25221c] bg-[#fefefe] text-[#25221c] text-[11px] uppercase tracking-[0.06em] font-semibold cursor-pointer"
                  >
                    Decline
                  </button>
                  <button
                    type="button"
                    onClick={() => handleConnectionResponse(req.id, 'accepted')}
                    className="h-[36px] px-4 rounded-[100px] bg-[#1c1c1c] text-[#fefefe] border border-[#25221c] text-[11px] uppercase tracking-[0.06em] font-semibold cursor-pointer"
                  >
                    Accept
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Editable Profile Form */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-8 border border-[var(--ink-border)] bg-[var(--bg-page)] rounded-[12px] p-6 md:p-8 space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--ink-divider)] pb-5">
            <div>
              <span className="poster-eyebrow text-[#445ee9]">Profile Settings</span>
              <h2 className="poster-statement text-[28px] mt-1">EDIT IDENTITY</h2>
            </div>
            <PosterButton
              type="submit"
              variant="primary"
              disabled={saving}
              showArrow={false}
              className="!h-[46px] !px-6"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving...' : 'Save changes'}</span>
            </PosterButton>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block poster-eyebrow mb-1.5">Full Name</label>
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="poster-input w-full px-3.5"
              />
            </div>
            <div>
              <label className="block poster-eyebrow mb-1.5">Username</label>
              <input
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="poster-input w-full px-3.5"
              />
            </div>
            <div>
              <label className="block poster-eyebrow mb-1.5">Department</label>
              <input
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="poster-input w-full px-3.5"
              />
            </div>
            <div>
              <label className="block poster-eyebrow mb-1.5">Academic Level</label>
              <select
                value={academicLevel}
                onChange={(e) => setAcademicLevel(e.target.value)}
                className="poster-input w-full px-3.5"
              >
                <option value="100 Level">100 Level</option>
                <option value="200 Level">200 Level</option>
                <option value="300 Level">300 Level</option>
                <option value="400 Level">400 Level</option>
                <option value="500 Level">500 Level</option>
                <option value="Postgraduate">Postgraduate</option>
                <option value="Faculty / Staff">Faculty / Staff</option>
                <option value="Alumni">Alumni</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block poster-eyebrow mb-1.5">Short Biography</label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="poster-textarea w-full p-3.5"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block poster-eyebrow mb-1.5">
                Technical Skills (comma separated)
              </label>
              <input
                value={skillsText}
                onChange={(e) => setSkillsText(e.target.value)}
                placeholder="TypeScript, Python, STM32..."
                className="poster-input w-full px-3.5"
              />
            </div>
            <div>
              <label className="block poster-eyebrow mb-1.5">
                Currently Learning (comma separated)
              </label>
              <input
                value={learningText}
                onChange={(e) => setLearningText(e.target.value)}
                placeholder="Rust, Kubernetes, PyTorch..."
                className="poster-input w-full px-3.5"
              />
            </div>
            <div>
              <label className="block poster-eyebrow mb-1.5">
                Areas of Interest (comma separated)
              </label>
              <input
                value={interestsText}
                onChange={(e) => setInterestsText(e.target.value)}
                className="poster-input w-full px-3.5"
              />
            </div>
            <div>
              <label className="block poster-eyebrow mb-1.5">
                Collaboration Interests (comma separated)
              </label>
              <input
                value={collabText}
                onChange={(e) => setCollabText(e.target.value)}
                className="poster-input w-full px-3.5"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-[var(--ink-divider)]">
            <div>
              <label className="block poster-eyebrow mb-1.5">GitHub URL</label>
              <input
                type="url"
                value={github}
                onChange={(e) => setGithub(e.target.value)}
                placeholder="https://github.com/..."
                className="poster-input w-full px-3.5"
              />
            </div>
            <div>
              <label className="block poster-eyebrow mb-1.5">LinkedIn URL</label>
              <input
                type="url"
                value={linkedin}
                onChange={(e) => setLinkedin(e.target.value)}
                placeholder="https://linkedin.com/in/..."
                className="poster-input w-full px-3.5"
              />
            </div>
            <div>
              <label className="block poster-eyebrow mb-1.5">Portfolio URL</label>
              <input
                type="url"
                value={portfolio}
                onChange={(e) => setPortfolio(e.target.value)}
                placeholder="https://..."
                className="poster-input w-full px-3.5"
              />
            </div>
          </div>

          {/* Certifications */}
          <div className="pt-4 border-t border-[var(--ink-divider)] space-y-3">
            <div className="poster-eyebrow text-[#445ee9]">Certifications &amp; Achievements</div>
            {certs.map((c, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between text-[13px] bg-[#eee1c0] text-[#25221c] px-4 py-2.5 rounded-[12px] border border-[#25221c]"
              >
                <span>
                  <span className="font-bold">{c.title}</span> — {c.issuer} ({c.year})
                </span>
                <button
                  type="button"
                  onClick={() => setCerts(certs.filter((_, i) => i !== idx))}
                  className="text-[#25221c]/60 hover:text-[#e85d4a] cursor-pointer"
                  aria-label="Remove certification"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <input
                value={certTitle}
                onChange={(e) => setCertTitle(e.target.value)}
                placeholder="Certification or award"
                className="sm:col-span-5 poster-input px-3.5 !h-[42px]"
              />
              <input
                value={certIssuer}
                onChange={(e) => setCertIssuer(e.target.value)}
                placeholder="Issuer"
                className="sm:col-span-4 poster-input px-3.5 !h-[42px]"
              />
              <input
                value={certYear}
                onChange={(e) => setCertYear(e.target.value)}
                placeholder="Year"
                className="sm:col-span-2 poster-input px-3.5 !h-[42px]"
              />
              <button
                type="button"
                onClick={() => {
                  if (!certTitle.trim()) return;
                  setCerts([
                    ...certs,
                    { title: certTitle.trim(), issuer: certIssuer.trim(), year: certYear.trim() },
                  ]);
                  setCertTitle('');
                  setCertIssuer('');
                }}
                className="sm:col-span-1 h-[42px] flex items-center justify-center rounded-[12px] border border-[#25221c] bg-[#d5a236] text-[#25221c] hover:bg-[#1c1c1c] hover:text-[#fefefe] cursor-pointer transition-colors"
                aria-label="Add certification"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Notification Preferences */}
          <div className="pt-4 border-t border-[var(--ink-divider)] space-y-3">
            <div className="poster-eyebrow text-[#445ee9]">Notification Preferences</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[13px]">
              {(
                [
                  ['approvals', 'Membership approvals'],
                  ['announcements', 'Community announcements'],
                  ['discussions', 'Responses to discussions'],
                  ['collaborations', 'Collaboration requests'],
                  ['events', 'Event reminders'],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={prefs[key]}
                    onChange={(e) => setPrefs({ ...prefs, [key]: e.target.checked })}
                    className="w-4 h-4 accent-[#25221c]"
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </div>
        </form>

        {/* Right Column: Affiliations */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-[#eee1c0] text-[#25221c] border border-[#25221c] rounded-[12px] p-6 space-y-4">
            <div>
              <span className="poster-eyebrow text-[#e85d4a]">Affiliations</span>
              <h2 className="poster-statement text-[24px] mt-1">COMMUNITIES JOINED</h2>
            </div>
            {myCommunities.length === 0 ? (
              <p className="text-[13px] text-[#25221c]/75">
                No joined communities yet. Explore the directory to request membership.
              </p>
            ) : (
              <div className="divide-y divide-[#25221c]/15">
                {myCommunities.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setSelectedCommunityId(c.id);
                      setActiveTab('communities');
                    }}
                    className="w-full py-3 text-left group cursor-pointer"
                  >
                    <div className="text-[14px] font-bold group-hover:text-[#445ee9] transition-colors">
                      {c.name}
                    </div>
                    <div className="text-[11px] uppercase tracking-[0.06em] text-[#25221c]/65 mt-0.5">
                      {c.category}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="border border-[var(--ink-border)] bg-[var(--bg-page)] rounded-[12px] p-6 space-y-4">
            <div>
              <span className="poster-eyebrow text-[#445ee9]">Contributions</span>
              <h2 className="poster-statement text-[24px] mt-1">YOUR PROJECTS</h2>
            </div>
            {myProjects.length === 0 ? (
              <p className="text-[13px] text-[var(--ink-muted)]">
                No active builds yet. Showcase a project or request to join an open team.
              </p>
            ) : (
              <div className="divide-y divide-[var(--ink-divider)]">
                {myProjects.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setSelectedProjectId(p.id);
                      setActiveTab('projects');
                    }}
                    className="w-full py-3 text-left group cursor-pointer"
                  >
                    <div className="text-[14px] font-bold group-hover:text-[#445ee9] transition-colors">
                      {p.name}
                    </div>
                    <div className="text-[11px] uppercase tracking-[0.06em] text-[var(--ink-caption)] mt-0.5">
                      {p.status}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
