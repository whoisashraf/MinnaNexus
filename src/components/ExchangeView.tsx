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
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEcosystem } from '../context/AuthContext';
import { apiFetch } from '../lib/api';
import { PostItem } from '../types/ecosystem';
import { EyebrowTag, PLAYFUL_EASE, PosterButton, PosterReveal } from './PosterPrimitives';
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
  const [formError, setFormError] = useState<string | null>(null);

  const [reportTarget, setReportTarget] = useState<PostItem | null>(null);
  const [reportReason, setReportReason] = useState('');
  const reduced = useReducedMotion();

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
    setFormError(null);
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
      showToast('Published to Exchange');
      await refreshEcosystem();
    } catch (err: any) {
      setFormError(err.message || 'Check your title and body length before publishing.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReaction = async (
    postId: number,
    reactionType: 'upvote' | 'insightful' | 'bookmark'
  ) => {
    if (!requireSignIn()) return;
    try {
      await apiFetch(`/api/posts/${postId}/reactions`, {
        method: 'POST',
        body: JSON.stringify({ reactionType }),
      });
      showToast(
        reactionType === 'bookmark'
          ? 'Bookmark updated'
          : reactionType === 'insightful'
            ? 'Insightful mark updated'
            : 'Vote recorded'
      );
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
      showToast('Reply posted');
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
      showToast('Promoted to active project');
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
      showToast('Report logged for moderators');
    } catch (err: any) {
      showToast(err.message);
    }
  };

  return (
    <div className="space-y-10">
      <section className="bg-[#eee1c0] text-[#25221c] border border-[#25221c] rounded-[12px] p-6 md:p-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <EyebrowTag fill="white">Knowledge Commons</EyebrowTag>
            <h1 className="poster-h2 text-[#25221c]">IDEA EXCHANGE</h1>
            <p className="text-[14px] md:text-[15px] text-[#25221c]/80 max-w-[58ch]">
              Searchable technical questions, research threads, and project proposals that convert
              directly into build teams.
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
            <span>Publish Post</span>
          </PosterButton>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search discussions, tags, or technical questions..."
            className="poster-input md:col-span-5 px-4"
          />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="poster-input md:col-span-4 px-3"
          >
            <option value="All">All Categories</option>
            {ecosystem.categories.map((cat) => (
              <option key={cat.id} value={cat.name}>
                {cat.name}
              </option>
            ))}
          </select>
          <div className="md:col-span-3 flex items-center gap-1.5">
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
                className={`flex-1 h-[48px] rounded-[12px] border border-[#25221c] text-[11px] uppercase tracking-[0.06em] font-semibold cursor-pointer ${
                  sortBy === s.id ? 'bg-[#d5a236] text-[#25221c]' : 'bg-[#fefefe] text-[#25221c]'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {POST_TYPES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`h-[36px] px-3.5 rounded-[100px] border border-[#25221c] text-[11px] uppercase tracking-[0.05em] font-semibold cursor-pointer ${
                typeFilter === t ? 'bg-[#1c1c1c] text-[#fefefe]' : 'bg-[#fefefe] text-[#25221c]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </section>

      <div className="space-y-5">
        {filteredPosts.map((post, idx) => {
          const isExpanded = expandedPostId === post.id;
          const canConvert =
            !post.convertedProjectId &&
            (post.postType === 'Idea' || post.postType === 'Project Proposal') &&
            ecosystem.viewer &&
            (ecosystem.viewer.id === post.authorId || ecosystem.viewer.role === 'admin');

          return (
            <PosterReveal key={post.id} delay={Math.min(idx * 0.04, 0.2)}>
              <article className="border border-[var(--ink-border)] rounded-[12px] p-6 md:p-7 bg-[var(--bg-page)] space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <UserAvatar
                      name={post.author?.fullName || 'Builder'}
                      avatarUrl={post.author?.avatarUrl}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <div className="text-[13px] font-bold truncate">
                        {post.author?.fullName}{' '}
                        <span className="font-normal text-[var(--ink-caption)]">
                          · {post.author?.department}
                        </span>
                      </div>
                      <div className="text-[11px] uppercase tracking-[0.06em] font-semibold">
                        <span className="text-[#445ee9]">{post.postType}</span> ·{' '}
                        <span className="text-[var(--ink-caption)]">{post.category}</span>
                        {post.community ? ` · ${post.community.name}` : ''}
                        {post.isDemo ? ' · Demo' : ''}
                      </div>
                    </div>
                  </div>
                  <span className="text-[11px] font-mono tabular-nums text-[var(--ink-caption)] shrink-0">
                    {new Date(post.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <div className="space-y-2">
                  <h2 className="poster-statement">{post.title}</h2>
                  <p className="text-[14px] md:text-[15px] text-[var(--ink-muted)] leading-[1.6] max-w-[65ch] whitespace-pre-line">
                    {post.body}
                  </p>
                  {post.tags.length > 0 && (
                    <div className="text-[11px] uppercase tracking-[0.08em] text-[#e85d4a] font-bold pt-1">
                      {post.tags.join(' · ')}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[var(--ink-divider)]">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleReaction(post.id, 'upvote')}
                      className={`h-[36px] px-3.5 rounded-[100px] border text-[12px] font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                        post.viewerReactions.includes('upvote')
                          ? 'bg-[#d5a236] text-[#25221c] border-[#25221c]'
                          : 'border-[var(--ink-border)] hover:bg-[#eee1c0] hover:text-[#25221c]'
                      }`}
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                      <span className="font-mono tabular-nums">{post.counts.upvotes}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleReaction(post.id, 'insightful')}
                      className={`h-[36px] px-3.5 rounded-[100px] border text-[12px] font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                        post.viewerReactions.includes('insightful')
                          ? 'bg-[#d5a236] text-[#25221c] border-[#25221c]'
                          : 'border-[var(--ink-border)] hover:bg-[#eee1c0] hover:text-[#25221c]'
                      }`}
                    >
                      <Lightbulb className="w-3.5 h-3.5" />
                      <span className="font-mono tabular-nums">{post.counts.insightful}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setExpandedPostId(isExpanded ? null : post.id)}
                      className="h-[36px] px-4 rounded-[100px] border border-[var(--ink-border)] text-[12px] font-semibold inline-flex items-center gap-1.5 hover:bg-[#eee1c0] hover:text-[#25221c] cursor-pointer"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span className="font-mono tabular-nums">{post.counts.comments}</span>
                      <span>Replies</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleReaction(post.id, 'bookmark')}
                      aria-label="Bookmark"
                      className={`w-9 h-9 rounded-full border flex items-center justify-center cursor-pointer ${
                        post.viewerReactions.includes('bookmark')
                          ? 'bg-[#d5a236] text-[#25221c] border-[#25221c]'
                          : 'border-[var(--ink-border)]'
                      }`}
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={async () => {
                        if (navigator.clipboard) {
                          await navigator.clipboard.writeText(`${post.title} — MinnaNexus`);
                          showToast('Post title copied');
                        }
                      }}
                      aria-label="Share"
                      className="w-9 h-9 rounded-full border border-[var(--ink-border)] flex items-center justify-center cursor-pointer"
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
                        className="h-[36px] px-4 rounded-[100px] bg-[#eee1c0] text-[#25221c] border border-[#25221c] text-[11px] uppercase font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <FolderGit2 className="w-3.5 h-3.5" />
                        <span>View Project</span>
                      </button>
                    )}
                    {canConvert && (
                      <button
                        type="button"
                        onClick={() => handleConvertToProject(post)}
                        className="h-[36px] px-4 rounded-[100px] bg-[#1c1c1c] text-[#fefefe] hover:bg-[#d5a236] hover:text-[#25221c] border border-[#25221c] text-[11px] uppercase font-semibold inline-flex items-center gap-1.5 cursor-pointer"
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
                      aria-label="Report"
                      className="w-9 h-9 rounded-full border border-[var(--ink-border)] flex items-center justify-center text-[#e85d4a] cursor-pointer"
                    >
                      <Flag className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      initial={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
                      animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                      exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                      transition={{ duration: 0.2, ease: PLAYFUL_EASE }}
                      className="pt-4 border-t border-[var(--ink-divider)] space-y-4"
                    >
                      <div className="space-y-3">
                        {post.comments.length === 0 ? (
                          <p className="text-[13px] text-[var(--ink-caption)]">
                            No replies yet. Add the first response below.
                          </p>
                        ) : (
                          post.comments.map((cm) => (
                            <div
                              key={cm.id}
                              className={`space-y-1 ${
                                cm.parentCommentId
                                  ? 'ml-6 pl-4 border-l border-[var(--ink-border)]'
                                  : ''
                              }`}
                            >
                              <div className="flex items-center justify-between text-[12px]">
                                <span className="font-bold">{cm.author?.fullName || 'Member'}</span>
                                <div className="flex items-center gap-3 text-[var(--ink-caption)]">
                                  <button
                                    type="button"
                                    onClick={() => setReplyToId(cm.id)}
                                    className="text-[#445ee9] font-semibold cursor-pointer"
                                  >
                                    Reply
                                  </button>
                                  <span className="font-mono tabular-nums">
                                    {new Date(cm.createdAt).toLocaleDateString()}
                                  </span>
                                </div>
                              </div>
                              <p className="text-[13px] text-[var(--ink-muted)]">{cm.body}</p>
                            </div>
                          ))
                        )}
                      </div>

                      <div className="space-y-2">
                        {replyToId && (
                          <div className="flex items-center justify-between text-[12px] text-[#445ee9] font-semibold">
                            <span>Replying to thread comment</span>
                            <button
                              type="button"
                              onClick={() => setReplyToId(null)}
                              className="cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        )}
                        <div className="flex gap-2">
                          <input
                            value={commentText}
                            onChange={(e) => setCommentText(e.target.value)}
                            placeholder="Write a reply..."
                            className="poster-input flex-1 px-4"
                          />
                          <PosterButton
                            variant="primary"
                            showArrow={false}
                            onClick={() => handleComment(post.id)}
                            className="!h-[48px] !px-6"
                          >
                            Reply
                          </PosterButton>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </article>
            </PosterReveal>
          );
        })}
      </div>

      {/* Publish Post Modal */}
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
              onSubmit={handlePublishPost}
              className={`bg-[#eee1c0] text-[#25221c] border-[1.5px] border-[#25221c] rounded-[12px] max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 ${
                formError ? 'animate-error-shake' : ''
              }`}
            >
            <div className="flex items-center justify-between">
              <h2 className="poster-statement">PUBLISH TO EXCHANGE</h2>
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select
                  value={postType}
                  onChange={(e) => setPostType(e.target.value)}
                  className="poster-input w-full px-3"
                >
                  {POST_TYPES.filter((t) => t !== 'All').map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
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
              </div>
              <select
                value={communityId}
                onChange={(e) => setCommunityId(e.target.value)}
                className="poster-input w-full px-3"
              >
                <option value="">General FUT Minna Ecosystem</option>
                {ecosystem.communities.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Headline (min 5 characters)"
                className="poster-input w-full px-3"
              />
              <textarea
                required
                rows={5}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Write context, research findings, or collaboration requirements (min 15 characters)..."
                className="poster-textarea w-full p-3"
              />
              <input
                value={tagsRaw}
                onChange={(e) => setTagsRaw(e.target.value)}
                placeholder="Tags (comma separated)"
                className="poster-input w-full px-3"
              />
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
                {submitting ? 'Publishing...' : 'Publish'}
              </PosterButton>
            </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Report Modal */}
      <AnimatePresence>
        {reportTarget && (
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
              onSubmit={handleReportSubmit}
              className="bg-[#eee1c0] text-[#25221c] border-[1.5px] border-[#25221c] rounded-[12px] max-w-md w-full p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="poster-statement">REPORT CONTENT</h2>
                <button type="button" onClick={() => setReportTarget(null)} className="cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-[13px] font-medium">{reportTarget.title}</p>
              <textarea
                required
                rows={3}
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                placeholder="Explain why moderators should review this thread..."
                className="poster-textarea w-full p-3"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setReportTarget(null)}
                  className="h-[44px] px-5 rounded-[100px] border border-[#25221c] text-[12px] uppercase font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-[44px] px-6 rounded-[100px] bg-[#e85d4a] text-[#fefefe] border border-[#25221c] text-[12px] uppercase font-semibold cursor-pointer"
                >
                  Send Report
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
