import React, { useEffect, useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import { useEcosystem } from '../context/AuthContext';
import { apiFetch } from '../lib/api';
import { CertificationItem, NotificationPrefs } from '../types/ecosystem';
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
      <div className="bg-white border border-slate-200 rounded-xl p-10 max-w-2xl mx-auto text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-slate-900">
          Your FUT Minna Technology Identity
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          Sign in with Google to customize your profile—share what you know, what you are learning,
          projects you are building, and how peers can collaborate with you.
        </p>
        <button
          type="button"
          onClick={signInWithGoogle}
          className="px-5 py-2.5 rounded-lg bg-teal-700 text-white text-sm font-semibold hover:bg-teal-800"
        >
          Sign in with Google
        </button>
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
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <UserAvatar name={viewer.fullName} avatarUrl={viewer.avatarUrl} size="xl" />
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">{viewer.fullName}</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              @{viewer.username} · {viewer.department} · {viewer.academicLevel} ·{' '}
              <span className="capitalize">{viewer.role.replace('_', ' ')}</span>
            </p>
            <p className="text-xs text-slate-500 mt-1">{viewer.email}</p>
          </div>
        </div>
        <div className="text-xs font-mono tabular-nums text-slate-600">
          {myCommunities.length} communities · {myProjects.length} projects
        </div>
      </div>

      {/* Incoming Connection Requests */}
      {ecosystem.incomingConnections.length > 0 && (
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Incoming Connection Requests
          </h2>
          <div className="divide-y divide-slate-200">
            {ecosystem.incomingConnections.map((req) => (
              <div key={req.id} className="py-3 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <UserAvatar
                    name={req.requester?.fullName || 'Builder'}
                    avatarUrl={req.requester?.avatarUrl}
                    size="sm"
                  />
                  <div>
                    <div className="text-sm font-medium text-slate-900">
                      {req.requester?.fullName}
                    </div>
                    <div className="text-xs text-slate-500">
                      {req.requester?.department} · {req.requester?.academicLevel}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleConnectionResponse(req.id, 'rejected')}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium"
                  >
                    Decline
                  </button>
                  <button
                    type="button"
                    onClick={() => handleConnectionResponse(req.id, 'accepted')}
                    className="px-3 py-1.5 rounded-lg bg-teal-700 text-white text-xs font-semibold"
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
          className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 space-y-5"
        >
          <div className="flex items-center justify-between border-b border-slate-200 pb-4">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Edit Technology Identity
            </h2>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-lg bg-teal-700 text-white text-xs font-semibold hover:bg-teal-800 inline-flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Saving...' : 'Save Profile'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Full Name</label>
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Username</label>
              <input
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Department</label>
              <input
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Academic Level
              </label>
              <select
                value={academicLevel}
                onChange={(e) => setAcademicLevel(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white"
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
            <label className="block text-xs font-medium text-slate-700 mb-1">Short Biography</label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Technical Skills (comma separated)
              </label>
              <input
                value={skillsText}
                onChange={(e) => setSkillsText(e.target.value)}
                placeholder="TypeScript, Python, STM32..."
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Currently Learning (comma separated)
              </label>
              <input
                value={learningText}
                onChange={(e) => setLearningText(e.target.value)}
                placeholder="Rust, Kubernetes, PyTorch..."
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Areas of Interest (comma separated)
              </label>
              <input
                value={interestsText}
                onChange={(e) => setInterestsText(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Collaboration Interests (comma separated)
              </label>
              <input
                value={collabText}
                onChange={(e) => setCollabText(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-200">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">GitHub URL</label>
              <input
                type="url"
                value={github}
                onChange={(e) => setGithub(e.target.value)}
                placeholder="https://github.com/..."
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">LinkedIn URL</label>
              <input
                type="url"
                value={linkedin}
                onChange={(e) => setLinkedin(e.target.value)}
                placeholder="https://linkedin.com/in/..."
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Portfolio URL</label>
              <input
                type="url"
                value={portfolio}
                onChange={(e) => setPortfolio(e.target.value)}
                placeholder="https://..."
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
              />
            </div>
          </div>

          {/* Certifications */}
          <div className="pt-3 border-t border-slate-200 space-y-3">
            <div className="text-xs font-semibold text-slate-700">
              Certifications &amp; Achievements
            </div>
            {certs.map((c, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between text-xs bg-slate-50 px-3 py-2 rounded-lg border border-slate-200"
              >
                <span>
                  <span className="font-medium text-slate-900">{c.title}</span> — {c.issuer} (
                  {c.year})
                </span>
                <button
                  type="button"
                  onClick={() => setCerts(certs.filter((_, i) => i !== idx))}
                  className="text-slate-400 hover:text-red-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <input
                value={certTitle}
                onChange={(e) => setCertTitle(e.target.value)}
                placeholder="Certification or award"
                className="sm:col-span-5 px-3 py-2 rounded-lg border border-slate-200 text-xs"
              />
              <input
                value={certIssuer}
                onChange={(e) => setCertIssuer(e.target.value)}
                placeholder="Issuer"
                className="sm:col-span-4 px-3 py-2 rounded-lg border border-slate-200 text-xs"
              />
              <input
                value={certYear}
                onChange={(e) => setCertYear(e.target.value)}
                placeholder="Year"
                className="sm:col-span-2 px-3 py-2 rounded-lg border border-slate-200 text-xs"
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
                className="sm:col-span-1 flex items-center justify-center rounded-lg border border-slate-200 hover:bg-slate-50 py-2"
                aria-label="Add certification"
              >
                <Plus className="w-4 h-4 text-slate-700" />
              </button>
            </div>
          </div>

          {/* Notification Preferences */}
          <div className="pt-3 border-t border-slate-200 space-y-2">
            <div className="text-xs font-semibold text-slate-700">Notification Preferences</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700">
              {(
                [
                  ['approvals', 'Membership approvals'],
                  ['announcements', 'Community announcements'],
                  ['discussions', 'Responses to discussions'],
                  ['collaborations', 'Collaboration requests'],
                  ['events', 'Event reminders'],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={prefs[key]}
                    onChange={(e) => setPrefs({ ...prefs, [key]: e.target.checked })}
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </div>
        </form>

        {/* Right Column: Affiliations */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Communities Joined
            </h2>
            {myCommunities.length === 0 ? (
              <p className="text-xs text-slate-500">
                You haven&apos;t joined any communities yet. Explore the directory to join one.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {myCommunities.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setSelectedCommunityId(c.id);
                      setActiveTab('communities');
                    }}
                    className="w-full py-2.5 text-left hover:text-teal-700"
                  >
                    <div className="text-sm font-medium text-slate-900">{c.name}</div>
                    <div className="text-xs text-slate-500">{c.category}</div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <h2 className="font-display text-base font-semibold text-slate-900">Your Projects</h2>
            {myProjects.length === 0 ? (
              <p className="text-xs text-slate-500">
                No projects yet. Showcase a project or request to collaborate on one.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {myProjects.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setSelectedProjectId(p.id);
                      setActiveTab('projects');
                    }}
                    className="w-full py-2.5 text-left hover:text-teal-700"
                  >
                    <div className="text-sm font-medium text-slate-900">{p.name}</div>
                    <div className="text-xs text-slate-500">{p.status}</div>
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
