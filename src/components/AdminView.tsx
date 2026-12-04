import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Plus, ShieldAlert, Trash2, XCircle } from 'lucide-react';
import { useEcosystem } from '../context/AuthContext';
import { apiFetch } from '../lib/api';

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
      <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-2">
        <ShieldAlert className="w-8 h-8 text-slate-400 mx-auto" />
        <h1 className="font-display text-lg font-semibold text-slate-900">
          Platform Administrator Access Required
        </h1>
        <p className="text-xs text-slate-600">
          This area is restricted to verified platform administrators.
        </p>
      </div>
    );
  }

  if (loading || !overview) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
        Loading administration console...
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <h1 className="font-display text-2xl font-bold text-slate-900">
          Administration &amp; Verification
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Verify legitimate FUT Minna communities, moderate reported content, manage categories, and
          inspect platform audit trails.
        </p>
      </div>

      {/* Community Verification & Featured Queue */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold text-slate-900">
          Community Verification &amp; Featured Directory
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2.5 pr-4 font-semibold">Community</th>
                <th className="py-2.5 pr-4 font-semibold">Category</th>
                <th className="py-2.5 pr-4 font-semibold">Status</th>
                <th className="py-2.5 pr-4 font-semibold">Featured</th>
                <th className="py-2.5 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {overview.communities.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50">
                  <td className="py-3 pr-4 font-medium text-slate-900">
                    {c.name}
                    {c.isDemo ? <span className="text-slate-400 ml-1.5">(Demo)</span> : null}
                  </td>
                  <td className="py-3 pr-4 text-slate-600">{c.category}</td>
                  <td className="py-3 pr-4 capitalize font-medium">
                    <span
                      className={
                        c.verificationStatus === 'verified'
                          ? 'text-emerald-700'
                          : c.verificationStatus === 'rejected'
                            ? 'text-red-600'
                            : 'text-amber-700'
                      }
                    >
                      {c.verificationStatus}
                    </span>
                  </td>
                  <td className="py-3 pr-4">
                    <button
                      type="button"
                      onClick={() => runAction('toggle_feature_community', c.id, !c.isFeatured)}
                      className="text-teal-700 hover:underline font-medium"
                    >
                      {c.isFeatured ? 'Featured' : 'Feature'}
                    </button>
                  </td>
                  <td className="py-3 text-right space-x-2 whitespace-nowrap">
                    {c.verificationStatus !== 'verified' && (
                      <button
                        type="button"
                        onClick={() => runAction('verify_community', c.id, 'verified')}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-teal-700 text-white font-semibold"
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Verify</span>
                      </button>
                    )}
                    {c.verificationStatus !== 'rejected' && (
                      <button
                        type="button"
                        onClick={() => runAction('verify_community', c.id, 'rejected')}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-200 text-slate-700"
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
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Reported Content Queue
          </h2>
          {overview.reports.length === 0 ? (
            <p className="text-xs text-slate-500">No open moderation reports.</p>
          ) : (
            <div className="divide-y divide-slate-200">
              {overview.reports.map((r) => (
                <div key={r.id} className="py-3 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-900 capitalize">
                      {r.targetType} #{r.targetId} · {r.status}
                    </span>
                    <span className="text-slate-500">
                      Reported by {r.reporter?.fullName || 'Member'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-700">{r.reason}</p>
                  {r.status === 'open' && (
                    <div className="flex items-center gap-2">
                      {r.targetType === 'post' && (
                        <button
                          type="button"
                          onClick={async () => {
                            await runAction('delete_post', r.targetId);
                            await runAction('resolve_report', r.id, 'resolved');
                          }}
                          className="px-2.5 py-1 rounded bg-red-600 text-white text-xs font-semibold inline-flex items-center gap-1"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Remove Post &amp; Resolve</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => runAction('resolve_report', r.id, 'dismissed')}
                        className="px-2.5 py-1 rounded border border-slate-200 text-xs"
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

        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Technology Categories
          </h2>
          <div className="flex gap-2">
            <input
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              placeholder="New category name..."
              className="flex-1 px-3 py-2 rounded-lg border border-slate-200 text-xs"
            />
            <button
              type="button"
              onClick={async () => {
                if (!newCategory.trim()) return;
                await runAction('add_category', undefined, newCategory.trim());
                setNewCategory('');
              }}
              className="px-3 py-2 rounded-lg bg-teal-700 text-white text-xs font-semibold inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>
          <div className="divide-y divide-slate-100 text-xs">
            {overview.categories.map((cat) => (
              <div key={cat.id} className="py-2 text-slate-800 font-medium">
                {cat.name}
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* User Management */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold text-slate-900">User Management</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2.5 pr-4 font-semibold">User</th>
                <th className="py-2.5 pr-4 font-semibold">Department</th>
                <th className="py-2.5 pr-4 font-semibold">Role</th>
                <th className="py-2.5 pr-4 font-semibold">Account Status</th>
                <th className="py-2.5 text-right font-semibold">Moderation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {overview.users.map((u) => (
                <tr key={u.id}>
                  <td className="py-3 pr-4">
                    <div className="font-medium text-slate-900">{u.fullName}</div>
                    <div className="text-slate-500">{u.email}</div>
                  </td>
                  <td className="py-3 pr-4 text-slate-600">{u.department}</td>
                  <td className="py-3 pr-4 capitalize text-slate-700">{u.role}</td>
                  <td className="py-3 pr-4">
                    <span className={u.isSuspended ? 'text-red-600 font-medium' : 'text-emerald-700'}>
                      {u.isSuspended ? 'Suspended' : 'Active'}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    {u.role !== 'admin' && (
                      <button
                        type="button"
                        onClick={() => runAction('toggle_suspend_user', u.id, !u.isSuspended)}
                        className="px-2.5 py-1 rounded border border-slate-200 text-xs font-medium hover:bg-slate-50"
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
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold text-slate-900">
          Administrative Audit Log
        </h2>
        <div className="divide-y divide-slate-100 text-xs">
          {overview.auditLogs.map((log) => (
            <div key={log.id} className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="font-mono text-teal-800">{log.action}</span> ·{' '}
                <span className="font-medium text-slate-900">{log.actorName}</span> — {log.details}
              </div>
              <span className="font-mono tabular-nums text-slate-400 shrink-0">
                {new Date(log.createdAt).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
