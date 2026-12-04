import React, { useMemo, useState } from 'react';
import {
  ArrowUp,
  Bookmark,
  Flag,
  FolderGit2,
  Lightbulb,
  MessageSquare,
  Plus,
  Share2,
  X,
} from 'lucide-react';
import { useEcosystem } from '../context/AuthContext';
import { apiFetch } from '../lib/api';
import { PostItem } from '../types/ecosystem';
import { UserAvatar } from './UserAvatar';

const POST_TYPES = [
  'All',
  'Idea',
  'Technical Question',
  'Research Discussion',
  'Project Proposal',
  'Collaboration Request',
  'Learning Resource',
  'Technical Discovery',
  'Announcement',
];

export const ExchangeView: React.FC = () => {
  const {
    ecosystem,
    requireSignIn,
    refreshEcosystem,
    showToast,
    setSelectedProjectId,
    setActiveTab,
  } = useEcosystem();

  const [typeFilter, setTypeFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [sortBy, setSortBy] = useState<'recent' | 'upvoted' | 'bookmarked'>('recent');
  const [search, setSearch] = useState('');
  const [expandedPostId, setExpandedPostId] = useState<number | null>(null);
  const [commentText, setCommentText] = useState('');
  const [replyToId, setReplyToId] = useState<number | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [postType, setPostType] = useState('Idea');
  const [category, setCategory] = useState('AI & Machine Learning');
  const [communityId, setCommunityId] = useState<string>('');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [tagsRaw, setTagsRaw] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [reportTarget, setReportTarget] = useState<PostItem | null>(null);
  const [reportReason, setReportReason] = useState('');

  const filteredPosts = useMemo(() => {
    if (!ecosystem) return [];
    const q = search.trim().toLowerCase();
    const list = ecosystem.posts.filter((p) => {
      if (typeFilter !== 'All' && p.postType !== typeFilter) return false;
      if (categoryFilter !== 'All' && p.category !== categoryFilter) return false;
      if (sortBy === 'bookmarked' && !p.viewerReactions.includes('bookmark')) return false;
      if (
        q &&
        !p.title.toLowerCase().includes(q) &&
        !p.body.toLowerCase().includes(q) &&
        !p.tags.some((t) => t.toLowerCase().includes(q))
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === 'upvoted') {
      return [...list].sort((a, b) => b.counts.upvotes - a.counts.upvotes);
    }
    return list;
  }, [ecosystem, typeFilter, categoryFilter, sortBy, search]);

  if (!ecosystem) return null;

  const handlePublishPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requireSignIn()) return;
    setSubmitting(true);
    try {
      await apiFetch('/api/posts', {
        method: 'POST',
        body: JSON.stringify({
          postType,
          category,
          communityId: communityId ? Number(communityId) : null,
          title,
          body,
          tags: tagsRaw
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean),
        }),
      });
      setCreateOpen(false);
      setTitle('');
      setBody('');
      setTagsRaw('');
      showToast('Published to Idea Exchange');
      await refreshEcosystem();
    } catch (err: any) {
      showToast(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReaction = async (postId: number, reactionType: 'upvote' | 'insightful' | 'bookmark') => {
    if (!requireSignIn()) return;
    try {
      await apiFetch(`/api/posts/${postId}/reactions`, {
        method: 'POST',
        body: JSON.stringify({ reactionType }),
      });
      await refreshEcosystem();
    } catch (err: any) {
      showToast(err.message);
    }
  };

  const handleComment = async (postId: number) => {
    if (!requireSignIn()) return;
    if (!commentText.trim()) return;
    try {
      await apiFetch(`/api/posts/${postId}/comments`, {
        method: 'POST',
        body: JSON.stringify({ body: commentText, parentCommentId: replyToId }),
      });
      setCommentText('');
      setReplyToId(null);
      showToast('Reply added');
      await refreshEcosystem();
    } catch (err: any) {
      showToast(err.message);
    }
  };

  const handleConvertToProject = async (post: PostItem) => {
    if (!requireSignIn()) return;
    try {
      const proj = await apiFetch<{ id: number }>(`/api/posts/${post.id}/convert-to-project`, {
        method: 'POST',
        body: JSON.stringify({ neededSkills: post.tags }),
      });
      showToast('Converted proposal into an active project');
      await refreshEcosystem();
      setSelectedProjectId(proj.id);
      setActiveTab('projects');
    } catch (err: any) {
      showToast(err.message);
    }
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportTarget) return;
    try {
      await apiFetch('/api/reports', {
        method: 'POST',
        body: JSON.stringify({
          targetType: 'post',
          targetId: reportTarget.id,
          reason: reportReason,
        }),
      });
      setReportTarget(null);
      setReportReason('');
      showToast('Report submitted for moderator review');
    } catch (err: any) {
      showToast(err.message);
    }
  };

  const handleShare = async (post: PostItem) => {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(`${post.title} — MinnaNexus Exchange`);
      showToast('Post title copied to clipboard');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              Idea Exchange &amp; Knowledge Commons
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Permanent, searchable discussions, technical questions, research threads, and proposals.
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
            <span>New Exchange Post</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search discussions, tags, or technical questions..."
            className="md:col-span-5 px-3.5 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-teal-700"
          />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="md:col-span-4 px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm"
          >
            <option value="All">All Categories</option>
            {ecosystem.categories.map((cat) => (
              <option key={cat.id} value={cat.name}>
                {cat.name}
              </option>
            ))}
          </select>
          <div className="md:col-span-3 flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(
              [
                { id: 'recent', label: 'Recent' },
                { id: 'upvoted', label: 'Top' },
                { id: 'bookmarked', label: 'Saved' },
              ] as const
            ).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSortBy(s.id)}
                className={`flex-1 px-2 py-1.5 text-xs font-medium rounded-md ${
                  sortBy === s.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
          {POST_TYPES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${
                typeFilter === t ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Posts Feed */}
      <div className="space-y-4">
        {filteredPosts.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
            No exchange posts match your filters. Start a new discussion or clear filters.
          </div>
        ) : (
          filteredPosts.map((post) => {
            const isExpanded = expandedPostId === post.id;
            const canConvert =
              !post.convertedProjectId &&
              (post.postType === 'Idea' || post.postType === 'Project Proposal') &&
              ecosystem.viewer &&
              (ecosystem.viewer.id === post.authorId || ecosystem.viewer.role === 'admin');

            return (
              <article
                key={post.id}
                className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <UserAvatar
                      name={post.author?.fullName || 'Builder'}
                      avatarUrl={post.author?.avatarUrl}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-slate-900 truncate">
                        {post.author?.fullName}{' '}
                        <span className="text-slate-400 font-normal">
                          · {post.author?.department}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500">
                        <span className="font-medium text-teal-800">{post.postType}</span> ·{' '}
                        {post.category}
                        {post.community ? ` · ${post.community.name}` : ''}
                        {post.isDemo ? ' · Demo' : ''}
                      </div>
                    </div>
                  </div>
                  <span className="text-xs font-mono tabular-nums text-slate-400 shrink-0">
                    {new Date(post.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <div className="space-y-2">
                  <h2 className="font-display text-lg font-semibold text-slate-900">
                    {post.title}
                  </h2>
                  <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                    {post.body}
                  </p>
                  {post.tags.length > 0 && (
                    <div className="text-xs text-slate-500 pt-1">
                      Tags: {post.tags.join(' · ')}
                    </div>
                  )}
                </div>

                {/* Action Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleReaction(post.id, 'upvote')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 border ${
                        post.viewerReactions.includes('upvote')
                          ? 'border-teal-700 bg-teal-50 text-teal-800'
                          : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                      <span className="font-mono tabular-nums">{post.counts.upvotes}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleReaction(post.id, 'insightful')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 border ${
                        post.viewerReactions.includes('insightful')
                          ? 'border-teal-700 bg-teal-50 text-teal-800'
                          : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <Lightbulb className="w-3.5 h-3.5" />
                      <span className="font-mono tabular-nums">{post.counts.insightful}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setExpandedPostId(isExpanded ? null : post.id)}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span className="font-mono tabular-nums">{post.counts.comments}</span>
                      <span>Replies</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleReaction(post.id, 'bookmark')}
                      aria-label="Bookmark post"
                      className={`p-1.5 rounded-lg border ${
                        post.viewerReactions.includes('bookmark')
                          ? 'border-teal-700 bg-teal-50 text-teal-800'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleShare(post)}
                      aria-label="Share post"
                      className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    {post.convertedProjectId && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedProjectId(post.convertedProjectId);
                          setActiveTab('projects');
                        }}
                        className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-800 text-xs font-medium inline-flex items-center gap-1.5"
                      >
                        <FolderGit2 className="w-3.5 h-3.5 text-teal-700" />
                        <span>View Linked Project</span>
                      </button>
                    )}

                    {canConvert && (
                      <button
                        type="button"
                        onClick={() => handleConvertToProject(post)}
                        className="px-3 py-1.5 rounded-lg bg-teal-700 text-white text-xs font-semibold hover:bg-teal-800 inline-flex items-center gap-1.5"
                      >
                        <FolderGit2 className="w-3.5 h-3.5" />
                        <span>Convert to Project</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        if (requireSignIn()) setReportTarget(post);
                      }}
                      aria-label="Report post"
                      title="Report content"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-600"
                    >
                      <Flag className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Threaded Comments */}
                {isExpanded && (
                  <div className="pt-4 border-t border-slate-200 space-y-4">
                    <div className="space-y-3">
                      {post.comments.length === 0 ? (
                        <p className="text-xs text-slate-500">
                          No replies yet. Contribute your insight below.
                        </p>
                      ) : (
                        post.comments.map((cm) => (
                          <div
                            key={cm.id}
                            className={`space-y-1 ${
                              cm.parentCommentId ? 'ml-6 pl-4 border-l border-slate-200' : ''
                            }`}
                          >
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-semibold text-slate-900">
                                {cm.author?.fullName || 'Member'}
                              </span>
                              <div className="flex items-center gap-3 text-slate-400">
                                <button
                                  type="button"
                                  onClick={() => setReplyToId(cm.id)}
                                  className="hover:text-teal-700"
                                >
                                  Reply
                                </button>
                                <span className="font-mono tabular-nums">
                                  {new Date(cm.createdAt).toLocaleDateString()}
                                </span>
                              </div>
                            </div>
                            <p className="text-xs text-slate-700 leading-relaxed">{cm.body}</p>
                          </div>
                        ))
                      )}
                    </div>

                    <div className="space-y-2">
                      {replyToId && (
                        <div className="flex items-center justify-between text-xs text-teal-800">
                          <span>Replying to thread comment</span>
                          <button type="button" onClick={() => setReplyToId(null)}>
                            Cancel reply
                          </button>
                        </div>
                      )}
                      <div className="flex gap-2">
                        <input
                          value={commentText}
                          onChange={(e) => setCommentText(e.target.value)}
                          placeholder="Add a technical reply or feedback..."
                          className="flex-1 px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-teal-700"
                        />
                        <button
                          type="button"
                          onClick={() => handleComment(post.id)}
                          className="px-4 py-2 rounded-lg bg-teal-700 text-white text-xs font-semibold hover:bg-teal-800"
                        >
                          Reply
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>

      {/* Create Post Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/45 flex items-center justify-center p-4">
          <form
            onSubmit={handlePublishPost}
            className="bg-white border border-slate-200 rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-slate-900">
                Publish to Idea Exchange
              </h2>
              <button type="button" onClick={() => setCreateOpen(false)}>
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Post Type</label>
                  <select
                    value={postType}
                    onChange={(e) => setPostType(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white"
                  >
                    {POST_TYPES.filter((t) => t !== 'All').map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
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
                  <option value="">General FUT Minna Ecosystem</option>
                  {ecosystem.communities.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Title</label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Clear, searchable headline..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Content</label>
                <textarea
                  required
                  rows={5}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Share context, technical details, research questions, or collaboration goals..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Tags (comma separated)
                </label>
                <input
                  value={tagsRaw}
                  onChange={(e) => setTagsRaw(e.target.value)}
                  placeholder="e.g. TypeScript, PostgreSQL, Edge AI"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                />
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
                {submitting ? 'Publishing...' : 'Publish'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Report Modal */}
      {reportTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/45 flex items-center justify-center p-4">
          <form
            onSubmit={handleReportSubmit}
            className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-slate-900">
                Report Content
              </h2>
              <button type="button" onClick={() => setReportTarget(null)}>
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>
            <p className="text-xs text-slate-600">
              Reporting: <span className="font-medium text-slate-900">{reportTarget.title}</span>
            </p>
            <textarea
              required
              rows={3}
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              placeholder="Explain why this content violates community guidelines or is spam..."
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReportTarget(null)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700"
              >
                Submit Report
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
