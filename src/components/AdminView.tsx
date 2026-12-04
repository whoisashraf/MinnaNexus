import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Plus, ShieldAlert, Trash2, XCircle } from 'lucide-react';
import { useEcosystem } from '../context/AuthContext';
import { apiFetch } from '../lib/api';
import { EyebrowTag, PosterButton, StickerBadge } from './PosterPrimitives';

interface AdminOverview {
  users: Array<{
    id: number;
    fullName: string;
    username: string;
    email: string;
    department: string;
    role: string;
    isSuspended: boolean;
    isDemo: boolean;
  }>;
  communities: Array<{
    id: number;
    name: string;
    category: string;
    verificationStatus: string;
    isFeatured: boolean;
    isDemo: boolean;
  }>;
  reports: Array<{
    id: number;
    targetType: string;
    targetId: number;
    reason: string;
    status: string;
    createdAt: string;
    reporter: { fullName: string } | null;
  }>;
  auditLogs: Array<{
    id: number;
    actorName: string;
    action: string;
    targetType: string;
    details: string;
    createdAt: string;
  }>;
  categories: Array<{ id: number; name: string }>;
  events: Array<{ id: number; title: string; eventType: string; isFeatured: boolean }>;
}

export const AdminView: React.FC = () => {
  const { ecosystem, refreshEcosystem, showToast } = useEcosystem();
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [newCategory, setNewCategory] = useState('');

  const loadOverview = useCallback(async () => {
    try {
      const res = await apiFetch<AdminOverview>('/api/admin/overview');
      setOverview(res);
    } catch {
      setOverview(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const runAction = async (action: string, targetId?: number, value?: unknown) => {
    try {
      await apiFetch('/api/admin/action', {
        method: 'POST',
        body: JSON.stringify({ action, targetId, value }),
      });
      showToast('Administrative action applied');
      await Promise.all([loadOverview(), refreshEcosystem()]);
    } catch (err: any) {
      showToast(err.message);
    }
  };

  if (ecosystem?.viewer?.role !== 'admin') {
    return (
      <div className="bg-[#eee1c0] text-[#25221c] border border-[#25221c] rounded-[12px] p-12 text-center space-y-3 max-w-xl mx-auto">
        <ShieldAlert className="w-8 h-8 text-[#e85d4a] mx-auto" />
        <h1 className="poster-statement text-[28px]">ADMINISTRATOR ACCESS REQUIRED</h1>
        <p className="text-[14px] text-[#25221c]/80">
          This workspace is restricted to verified platform administrators.
        </p>
      </div>
    );
  }

  if (loading || !overview) {
    return (
      <div className="bg-[#eee1c0] text-[#25221c] border border-[#25221c] rounded-[12px] p-10 text-center text-[14px]">
        Loading administration console...
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {/* Header Poster Band */}
      <section className="bg-[#eee1c0] text-[#25221c] border border-[#25221c] rounded-[12px] p-6 md:p-10 space-y-2">
        <EyebrowTag fill="white">Platform Governance</EyebrowTag>
        <h1 className="poster-h2 text-[#25221c]">ADMINISTRATION</h1>
        <p className="text-[14px] md:text-[15px] text-[#25221c]/80 max-w-[60ch]">
          Verify legitimate FUT Minna communities, resolve moderation reports, manage technology
          categories, and inspect audit trails.
        </p>
      </section>

      {/* Community Verification & Featured Queue */}
      <section className="border border-[var(--ink-border)] bg-[var(--bg-page)] rounded-[12px] p-6 md:p-8 space-y-5">
        <div>
          <span className="poster-eyebrow text-[#445ee9]">Verification Queue</span>
          <h2 className="poster-statement text-[28px] mt-1">COMMUNITIES &amp; FEATURED SLOTS</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead>
              <tr className="border-b border-[var(--ink-border)] text-[11px] uppercase tracking-[0.08em] text-[var(--ink-caption)]">
                <th className="py-3 pr-4 font-bold">Community</th>
                <th className="py-3 pr-4 font-bold">Category</th>
                <th className="py-3 pr-4 font-bold">Status</th>
                <th className="py-3 pr-4 font-bold">Featured</th>
                <th className="py-3 text-right font-bold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--ink-divider)]">
              {overview.communities.map((c) => (
                <tr key={c.id}>
                  <td className="py-3.5 pr-4 font-bold">
                    <div className="flex flex-wrap items-center gap-2">
                      <span>{c.name}</span>
                      {c.isDemo && (
                        <StickerBadge color="coral" rotate={0}>
                          Demo
                        </StickerBadge>
                      )}
                    </div>
                  </td>
                  <td className="py-3.5 pr-4 text-[var(--ink-muted)]">{c.category}</td>
                  <td className="py-3.5 pr-4 capitalize font-bold">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full border border-[#25221c] text-[10px] uppercase tracking-[0.08em] ${
                        c.verificationStatus === 'verified'
                          ? 'bg-[#d5a236] text-[#25221c]'
                          : c.verificationStatus === 'rejected'
                            ? 'bg-[#e85d4a] text-[#fefefe]'
                            : 'bg-[#eee1c0] text-[#25221c]'
                      }`}
                    >
                      {c.verificationStatus}
                    </span>
                  </td>
                  <td className="py-3.5 pr-4">
                    <button
                      type="button"
                      onClick={() => runAction('toggle_feature_community', c.id, !c.isFeatured)}
                      className="link-slide text-[11px] uppercase tracking-[0.08em] font-bold text-[#445ee9] cursor-pointer"
                    >
                      {c.isFeatured ? 'Featured' : 'Feature'}
                    </button>
                  </td>
                  <td className="py-3.5 text-right space-x-2 whitespace-nowrap">
                    {c.verificationStatus !== 'verified' && (
                      <button
                        type="button"
                        onClick={() => runAction('verify_community', c.id, 'verified')}
                        className="inline-flex items-center gap-1 h-[32px] px-3 rounded-[100px] bg-[#1c1c1c] text-[#fefefe] border border-[#25221c] text-[11px] uppercase tracking-[0.06em] font-semibold hover:bg-[#d5a236] hover:text-[#25221c] cursor-pointer transition-colors"
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Verify</span>
                      </button>
                    )}
                    {c.verificationStatus !== 'rejected' && (
                      <button
                        type="button"
                        onClick={() => runAction('verify_community', c.id, 'rejected')}
                        className="inline-flex items-center gap-1 h-[32px] px-3 rounded-[100px] border border-[#25221c] bg-[#fefefe] text-[#25221c] text-[11px] uppercase tracking-[0.06em] font-semibold hover:bg-[#eee1c0] cursor-pointer transition-colors"
                      >
                        <XCircle className="w-3 h-3" />
                        <span>Reject</span>
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Moderation Reports & Categories */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 border border-[var(--ink-border)] bg-[var(--bg-page)] rounded-[12px] p-6 md:p-8 space-y-5">
          <div>
            <span className="poster-eyebrow text-[#e85d4a]">Trust &amp; Safety</span>
            <h2 className="poster-statement text-[28px] mt-1">REPORTED CONTENT</h2>
          </div>

          {overview.reports.length === 0 ? (
            <p className="text-[14px] text-[var(--ink-muted)]">No open moderation reports.</p>
          ) : (
            <div className="divide-y divide-[var(--ink-divider)]">
              {overview.reports.map((r) => (
                <div key={r.id} className="py-4 first:pt-0 last:pb-0 space-y-2.5">
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="font-bold uppercase tracking-[0.06em] text-[#e85d4a]">
                      {r.targetType} #{r.targetId} · {r.status}
                    </span>
                    <span className="text-[var(--ink-caption)]">
                      Reported by {r.reporter?.fullName || 'Member'}
                    </span>
                  </div>
                  <p className="text-[14px] text-[var(--ink-muted)]">{r.reason}</p>
                  {r.status === 'open' && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {r.targetType === 'post' && (
                        <button
                          type="button"
                          onClick={async () => {
                            await runAction('delete_post', r.targetId);
                            await runAction('resolve_report', r.id, 'resolved');
                          }}
                          className="h-[34px] px-3.5 rounded-[100px] bg-[#e85d4a] text-[#fefefe] border border-[#25221c] text-[11px] uppercase tracking-[0.06em] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Remove &amp; Resolve</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => runAction('resolve_report', r.id, 'dismissed')}
                        className="h-[34px] px-3.5 rounded-[100px] border border-[var(--ink-border)] text-[11px] uppercase tracking-[0.06em] font-semibold cursor-pointer"
                      >
                        Dismiss
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="lg:col-span-5 bg-[#eee1c0] text-[#25221c] border border-[#25221c] rounded-[12px] p-6 md:p-8 space-y-5">
          <div>
            <span className="poster-eyebrow text-[#445ee9]">Taxonomy</span>
            <h2 className="poster-statement text-[28px] mt-1">TECH CATEGORIES</h2>
          </div>
          <div className="flex gap-2">
            <input
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              placeholder="New category name..."
              className="poster-input flex-1 px-3.5 !h-[44px]"
            />
            <PosterButton
              variant="primary"
              showArrow={false}
              onClick={async () => {
                if (!newCategory.trim()) return;
                await runAction('add_category', undefined, newCategory.trim());
                setNewCategory('');
              }}
              className="!h-[44px] !px-4"
            >
              <Plus className="w-4 h-4" />
              <span>Add</span>
            </PosterButton>
          </div>
          <div className="divide-y divide-[#25221c]/15 text-[13px]">
            {overview.categories.map((cat) => (
              <div key={cat.id} className="py-2.5 font-bold">
                {cat.name}
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* User Management */}
      <section className="border border-[var(--ink-border)] bg-[var(--bg-page)] rounded-[12px] p-6 md:p-8 space-y-5">
        <div>
          <span className="poster-eyebrow text-[#445ee9]">Accounts</span>
          <h2 className="poster-statement text-[28px] mt-1">USER MANAGEMENT</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead>
              <tr className="border-b border-[var(--ink-border)] text-[11px] uppercase tracking-[0.08em] text-[var(--ink-caption)]">
                <th className="py-3 pr-4 font-bold">User</th>
                <th className="py-3 pr-4 font-bold">Department</th>
                <th className="py-3 pr-4 font-bold">Role</th>
                <th className="py-3 pr-4 font-bold">Status</th>
                <th className="py-3 text-right font-bold">Moderation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--ink-divider)]">
              {overview.users.map((u) => (
                <tr key={u.id}>
                  <td className="py-3.5 pr-4">
                    <div className="font-bold">{u.fullName}</div>
                    <div className="text-[11px] text-[var(--ink-caption)]">{u.email}</div>
                  </td>
                  <td className="py-3.5 pr-4 text-[var(--ink-muted)]">{u.department}</td>
                  <td className="py-3.5 pr-4 capitalize">{u.role.replace('_', ' ')}</td>
                  <td className="py-3.5 pr-4">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full border border-[#25221c] text-[10px] uppercase tracking-[0.08em] font-bold ${
                        u.isSuspended
                          ? 'bg-[#e85d4a] text-[#fefefe]'
                          : 'bg-[#eee1c0] text-[#25221c]'
                      }`}
                    >
                      {u.isSuspended ? 'Suspended' : 'Active'}
                    </span>
                  </td>
                  <td className="py-3.5 text-right">
                    {u.role !== 'admin' && (
                      <button
                        type="button"
                        onClick={() => runAction('toggle_suspend_user', u.id, !u.isSuspended)}
                        className="h-[32px] px-3.5 rounded-[100px] border border-[var(--ink-border)] text-[11px] uppercase tracking-[0.06em] font-semibold hover:bg-[#d5a236] hover:text-[#25221c] cursor-pointer transition-colors"
                      >
                        {u.isSuspended ? 'Restore' : 'Suspend'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Audit Logs */}
      <section className="border border-[var(--ink-border)] bg-[var(--bg-page)] rounded-[12px] p-6 md:p-8 space-y-4">
        <div>
          <span className="poster-eyebrow text-[#445ee9]">Traceability</span>
          <h2 className="poster-statement text-[28px] mt-1">AUDIT LOG</h2>
        </div>
        <div className="divide-y divide-[var(--ink-divider)] text-[13px]">
          {overview.auditLogs.map((log) => (
            <div
              key={log.id}
              className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <div>
                <span className="font-mono text-[12px] font-bold text-[#445ee9]">{log.action}</span>{' '}
                · <span className="font-bold">{log.actorName}</span> — {log.details}
              </div>
              <span className="font-mono tabular-nums text-[11px] text-[var(--ink-caption)] shrink-0">
                {new Date(log.createdAt).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
