import 'dotenv/config';
import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { and, desc, eq } from 'drizzle-orm';
import { db } from './src/db/index.ts';
import {
  communities,
  communityCollaborations,
  communityMemberships,
  contentReports,
  eventRsvps,
  events,
  notifications,
  platformCategories,
  postComments,
  postReactions,
  posts,
  projectCollaborations,
  projects,
  userConnections,
  users,
} from './src/db/schema.ts';
import { type AuthRequest, optionalAuth, requireAuth } from './src/middleware/auth.ts';
import {
  getEcosystemAnalytics,
  getEcosystemGraphData,
  getEcosystemSnapshot,
  getOrCreateUser,
  logAdminAudit,
  sanitizeHttpUrl,
  slugify,
  verifyAdminAndGetOverview,
} from './src/server/dbHelpers.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '1mb' }));

async function resolveCurrentUser(req: AuthRequest) {
  if (!req.user) return null;
  const email = req.user.email || `${req.user.uid}@futminna.local`;
  return getOrCreateUser(req.user.uid, email, req.user.name, req.user.picture);
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/ecosystem', optionalAuth, async (req: AuthRequest, res) => {
  try {
    if (req.user) {
      await resolveCurrentUser(req);
    }
    const snapshot = await getEcosystemSnapshot(req.user?.uid);
    res.json(snapshot);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to load ecosystem' });
  }
});

app.get('/api/graph', async (_req, res) => {
  try {
    const graph = await getEcosystemGraphData();
    res.json(graph);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to load ecosystem graph' });
  }
});

app.get('/api/analytics', async (_req, res) => {
  try {
    const analytics = await getEcosystemAnalytics();
    res.json(analytics);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to load analytics' });
  }
});

app.get('/api/me', requireAuth, async (req: AuthRequest, res) => {
  try {
    const user = await resolveCurrentUser(req);
    if (!user) return res.status(401).json({ error: 'Unauthorized' });
    const myNotifications = await db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, user.id))
      .orderBy(desc(notifications.createdAt))
      .limit(30);
    res.json({ ...user, notifications: myNotifications });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to fetch profile' });
  }
});

app.patch('/api/me', requireAuth, async (req: AuthRequest, res) => {
  try {
    const user = await resolveCurrentUser(req);
    if (!user) return res.status(401).json({ error: 'Unauthorized' });
    if (user.isSuspended) return res.status(403).json({ error: 'Account suspended' });

    const body = req.body ?? {};
    const cleanStringArray = (val: unknown, max = 16) =>
      Array.isArray(val)
        ? val
            .map((v) => String(v).trim().slice(0, 48))
            .filter(Boolean)
            .slice(0, max)
        : undefined;

    const cleanCerts = Array.isArray(body.certifications)
      ? body.certifications
          .filter((c: any) => c && typeof c.title === 'string' && c.title.trim())
          .slice(0, 12)
          .map((c: any) => ({
            title: String(c.title).trim().slice(0, 100),
            issuer: String(c.issuer || '').trim().slice(0, 80),
            year: String(c.year || '').trim().slice(0, 10),
          }))
      : undefined;

    const cleanSocial =
      body.socialLinks && typeof body.socialLinks === 'object'
        ? {
            github: sanitizeHttpUrl(body.socialLinks.github),
            linkedin: sanitizeHttpUrl(body.socialLinks.linkedin),
            portfolio: sanitizeHttpUrl(body.socialLinks.portfolio),
            x: sanitizeHttpUrl(body.socialLinks.x),
          }
        : undefined;

    const cleanUsername =
      typeof body.username === 'string' && body.username.trim().length >= 3
        ? body.username
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9_]/g, '_')
            .slice(0, 28)
        : undefined;

    const updated = await db
      .update(users)
      .set({
        fullName:
          typeof body.fullName === 'string' && body.fullName.trim()
            ? body.fullName.trim().slice(0, 80)
            : user.fullName,
        username: cleanUsername ?? user.username,
        department:
          typeof body.department === 'string' && body.department.trim()
            ? body.department.trim().slice(0, 80)
            : user.department,
        academicLevel:
          typeof body.academicLevel === 'string' && body.academicLevel.trim()
            ? body.academicLevel.trim().slice(0, 40)
            : user.academicLevel,
        bio: typeof body.bio === 'string' ? body.bio.trim().slice(0, 600) : user.bio,
        interests: cleanStringArray(body.interests) ?? user.interests,
        skills: cleanStringArray(body.skills) ?? user.skills,
        learning: cleanStringArray(body.learning) ?? user.learning,
        collaborationInterests:
          cleanStringArray(body.collaborationInterests) ?? user.collaborationInterests,
        certifications: cleanCerts ?? user.certifications,
        socialLinks: cleanSocial ?? user.socialLinks,
        notificationPrefs:
          body.notificationPrefs && typeof body.notificationPrefs === 'object'
            ? {
                approvals: Boolean(body.notificationPrefs.approvals),
                announcements: Boolean(body.notificationPrefs.announcements),
                discussions: Boolean(body.notificationPrefs.discussions),
                collaborations: Boolean(body.notificationPrefs.collaborations),
                events: Boolean(body.notificationPrefs.events),
              }
            : user.notificationPrefs,
      })
      .where(eq(users.id, user.id))
      .returning();

    res.json(updated[0]);
  } catch (error: any) {
    res.status(400).json({ error: error.message || 'Could not update profile' });
  }
});

app.post('/api/users/:id/connect', requireAuth, async (req: AuthRequest, res) => {
  try {
    const user = await resolveCurrentUser(req);
    if (!user) return res.status(401).json({ error: 'Unauthorized' });
    if (user.isSuspended) return res.status(403).json({ error: 'Account suspended' });

    const recipientId = Number(req.params.id);
    const kind = req.body?.kind === 'follow' ? 'follow' : 'connect';
    if (!Number.isInteger(recipientId) || recipientId === user.id) {
      return res.status(400).json({ error: 'Invalid target user' });
    }

    const existing = await db
      .select()
      .from(userConnections)
      .where(
        and(
          eq(userConnections.requesterId, user.id),
          eq(userConnections.recipientId, recipientId),
          eq(userConnections.kind, kind)
        )
      )
      .limit(1);

    if (existing.length > 0) {
      await db.delete(userConnections).where(eq(userConnections.id, existing[0].id));
      return res.json({ removed: true });
    }

    const status = kind === 'follow' ? 'accepted' : 'pending';
    const created = await db
      .insert(userConnections)
      .values({ requesterId: user.id, recipientId, kind, status })
      .returning();

    await db.insert(notifications).values({
      userId: recipientId,
      kind: 'connection',
      title: kind === 'follow' ? 'New follower' : 'New connection request',
      body: `${user.fullName} (${user.department}) ${
        kind === 'follow' ? 'started following your work.' : 'sent you a collaboration connection request.'
      }`,
      linkTab: 'discover',
    });

    res.status(201).json(created[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Connection action failed' });
  }
});

app.patch('/api/connections/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const user = await resolveCurrentUser(req);
    if (!user) return res.status(401).json({ error: 'Unauthorized' });
    const connId = Number(req.params.id);
    const status = req.body?.status === 'accepted' ? 'accepted' : 'rejected';

    const existing = await db
      .select()
      .from(userConnections)
      .where(and(eq(userConnections.id, connId), eq(userConnections.recipientId, user.id)))
      .limit(1);

    if (existing.length === 0) return res.status(404).json({ error: 'Connection request not found' });

    const updated = await db
      .update(userConnections)
      .set({ status })
      .where(eq(userConnections.id, connId))
      .returning();

    if (status === 'accepted') {
      await db.insert(notifications).values({
        userId: existing[0].requesterId,
        kind: 'connection',
        title: 'Connection accepted',
        body: `${user.fullName} accepted your connection request.`,
        linkTab: 'discover',
      });
    }

    res.json(updated[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to respond to connection' });
  }
});

app.post('/api/communities', requireAuth, async (req: AuthRequest, res) => {
  try {
    const user = await resolveCurrentUser(req);
    if (!user) return res.status(401).json({ error: 'Unauthorized' });
    if (user.isSuspended) return res.status(403).json({ error: 'Account suspended' });

    const { name, category, description, mission, membershipRequirements, requiresApproval, externalLinks } =
      req.body ?? {};
    if (!name || typeof name !== 'string' || name.trim().length < 3) {
      return res.status(400).json({ error: 'Community name must be at least 3 characters' });
    }
    if (!description || typeof description !== 'string' || description.trim().length < 15) {
      return res.status(400).json({ error: 'Please provide a meaningful community description' });
    }

    const cleanName = name.trim().slice(0, 90);
    const slug = `${slugify(cleanName)}-${Date.now().toString().slice(-4)}`;
    const words = cleanName.split(/\s+/).filter(Boolean);
    const logoInitials = words
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || '')
      .join('')
      .slice(0, 2) || 'FM';

    const created = await db
      .insert(communities)
      .values({
        slug,
        name: cleanName,
        category: String(category || 'Web & Cloud Engineering').slice(0, 60),
        description: description.trim().slice(0, 1000),
        mission: String(mission || '').trim().slice(0, 600),
        logoInitials,
        membershipRequirements:
          String(membershipRequirements || 'Open to all FUT Minna students').trim().slice(0, 240),
        requiresApproval: Boolean(requiresApproval),
        externalLinks: {
          whatsapp: sanitizeHttpUrl(externalLinks?.whatsapp),
          telegram: sanitizeHttpUrl(externalLinks?.telegram),
          website: sanitizeHttpUrl(externalLinks?.website),
          github: sanitizeHttpUrl(externalLinks?.github),
        },
        verificationStatus: user.role === 'admin' ? 'verified' : 'pending',
        isDemo: false,
        createdById: user.id,
      })
      .returning();

    const comm = created[0];
    await db.insert(communityMemberships).values({
      communityId: comm.id,
      userId: user.id,
      role: 'lead',
      status: 'approved',
      isFollowing: true,
    });

    res.status(201).json(comm);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to register community' });
  }
});

app.patch('/api/communities/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const user = await resolveCurrentUser(req);
    if (!user) return res.status(401).json({ error: 'Unauthorized' });

    const commId = Number(req.params.id);
    const membership = await db
      .select()
      .from(communityMemberships)
      .where(and(eq(communityMemberships.communityId, commId), eq(communityMemberships.userId, user.id)))
      .limit(1);

    const isAllowed =
      user.role === 'admin' ||
      (membership.length > 0 &&
        membership[0].status === 'approved' &&
        (membership[0].role === 'lead' || membership[0].role === 'admin'));

    if (!isAllowed) return res.status(403).json({ error: 'Community admin permissions required' });

    const existing = await db.select().from(communities).where(eq(communities.id, commId)).limit(1);
    if (existing.length === 0) return res.status(404).json({ error: 'Community not found' });

    const body = req.body ?? {};
    const cleanResources = Array.isArray(body.learningResources)
      ? body.learningResources
          .filter((r: any) => r && r.title && sanitizeHttpUrl(r.url))
          .slice(0, 12)
          .map((r: any) => ({
            title: String(r.title).trim().slice(0, 120),
            url: sanitizeHttpUrl(r.url),
            type: String(r.type || 'Resource').trim().slice(0, 30),
          }))
      : existing[0].learningResources;

    const updated = await db
      .update(communities)
      .set({
        description:
          typeof body.description === 'string' && body.description.trim()
            ? body.description.trim().slice(0, 1000)
            : existing[0].description,
        mission:
          typeof body.mission === 'string' ? body.mission.trim().slice(0, 600) : existing[0].mission,
        membershipRequirements:
          typeof body.membershipRequirements === 'string'
            ? body.membershipRequirements.trim().slice(0, 240)
            : existing[0].membershipRequirements,
        requiresApproval:
          typeof body.requiresApproval === 'boolean'
            ? body.requiresApproval
            : existing[0].requiresApproval,
        externalLinks:
          body.externalLinks && typeof body.externalLinks === 'object'
            ? {
                whatsapp: sanitizeHttpUrl(body.externalLinks.whatsapp),
                telegram: sanitizeHttpUrl(body.externalLinks.telegram),
                website: sanitizeHttpUrl(body.externalLinks.website),
                github: sanitizeHttpUrl(body.externalLinks.github),
              }
            : existing[0].externalLinks,
        learningResources: cleanResources,
      })
      .where(eq(communities.id, commId))
      .returning();

    res.json(updated[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to update community' });
  }
});

app.post('/api/communities/:id/membership', requireAuth, async (req: AuthRequest, res) => {
  try {
    const user = await resolveCurrentUser(req);
    if (!user) return res.status(401).json({ error: 'Unauthorized' });
    if (user.isSuspended) return res.status(403).json({ error: 'Account suspended' });

    const commId = Number(req.params.id);
    const action = req.body?.action; // 'join' | 'leave' | 'toggle_follow'
    const commRows = await db.select().from(communities).where(eq(communities.id, commId)).limit(1);
    if (commRows.length === 0) return res.status(404).json({ error: 'Community not found' });
    const comm = commRows[0];

    const existing = await db
      .select()
      .from(communityMemberships)
      .where(and(eq(communityMemberships.communityId, commId), eq(communityMemberships.userId, user.id)))
      .limit(1);

    if (action === 'leave') {
      if (existing.length > 0) {
        await db.delete(communityMemberships).where(eq(communityMemberships.id, existing[0].id));
      }
      return res.json({ left: true });
    }

    if (action === 'toggle_follow') {
      if (existing.length > 0) {
        const updated = await db
          .update(communityMemberships)
          .set({ isFollowing: !existing[0].isFollowing })
          .where(eq(communityMemberships.id, existing[0].id))
          .returning();
        return res.json(updated[0]);
      }
      const created = await db
        .insert(communityMemberships)
        .values({
          communityId: commId,
          userId: user.id,
          role: 'member',
          status: 'following_only',
          isFollowing: true,
        })
        .returning();
      return res.status(201).json(created[0]);
    }

    const nextStatus = comm.requiresApproval ? 'pending' : 'approved';
    if (existing.length > 0) {
      const updated = await db
        .update(communityMemberships)
        .set({ status: existing[0].status === 'approved' ? 'approved' : nextStatus, isFollowing: true })
        .where(eq(communityMemberships.id, existing[0].id))
        .returning();
      return res.json(updated[0]);
    }

    const created = await db
      .insert(communityMemberships)
      .values({
        communityId: commId,
        userId: user.id,
        role: 'member',
        status: nextStatus,
        isFollowing: true,
      })
      .returning();

    if (nextStatus === 'pending' && comm.createdById) {
      await db.insert(notifications).values({
        userId: comm.createdById,
        kind: 'membership_request',
        title: 'Community membership request',
        body: `${user.fullName} requested to join ${comm.name}.`,
        linkTab: 'communities',
      });
    }

    res.status(201).json(created[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Membership action failed' });
  }
});

app.patch('/api/communities/:id/members/:memberId', requireAuth, async (req: AuthRequest, res) => {
  try {
    const user = await resolveCurrentUser(req);
    if (!user) return res.status(401).json({ error: 'Unauthorized' });

    const commId = Number(req.params.id);
    const memberId = Number(req.params.memberId);

    const actorMem = await db
      .select()
      .from(communityMemberships)
      .where(and(eq(communityMemberships.communityId, commId), eq(communityMemberships.userId, user.id)))
      .limit(1);

    const canManage =
      user.role === 'admin' ||
      (actorMem.length > 0 &&
        actorMem[0].status === 'approved' &&
        (actorMem[0].role === 'lead' || actorMem[0].role === 'admin'));
    if (!canManage) return res.status(403).json({ error: 'Not authorized to manage members' });

    const target = await db
      .select()
      .from(communityMemberships)
      .where(and(eq(communityMemberships.id, memberId), eq(communityMemberships.communityId, commId)))
      .limit(1);
    if (target.length === 0) return res.status(404).json({ error: 'Membership record not found' });

    const nextStatus =
      req.body?.status === 'approved' || req.body?.status === 'rejected'
        ? req.body.status
        : target[0].status;
    const nextRole =
      req.body?.role === 'admin' || req.body?.role === 'member' ? req.body.role : target[0].role;

    const updated = await db
      .update(communityMemberships)
      .set({ status: nextStatus, role: nextRole })
      .where(eq(communityMemberships.id, memberId))
      .returning();

    const comm = await db.select().from(communities).where(eq(communities.id, commId)).limit(1);
    if (nextStatus === 'approved' && comm[0]) {
      await db.insert(notifications).values({
        userId: target[0].userId,
        kind: 'approval',
        title: 'Membership approved',
        body: `Your request to join ${comm[0].name} was approved.`,
        linkTab: 'communities',
      });
    }

    res.json(updated[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Member update failed' });
  }
});

app.post('/api/communities/:id/collaborations', requireAuth, async (req: AuthRequest, res) => {
  try {
    const user = await resolveCurrentUser(req);
    if (!user) return res.status(401).json({ error: 'Unauthorized' });

    const sourceId = Number(req.params.id);
    const targetId = Number(req.body?.targetCommunityId);
    const title = String(req.body?.title || '').trim().slice(0, 120);
    const initiativeType = String(req.body?.initiativeType || 'Joint Workshop').slice(0, 60);
    const description = String(req.body?.description || '').trim().slice(0, 500);

    if (!Number.isInteger(targetId) || targetId === sourceId || title.length < 4) {
      return res.status(400).json({ error: 'Provide a valid partner community and initiative title' });
    }

    const actorMem = await db
      .select()
      .from(communityMemberships)
      .where(and(eq(communityMemberships.communityId, sourceId), eq(communityMemberships.userId, user.id)))
      .limit(1);

    const allowed =
      user.role === 'admin' ||
      (actorMem.length > 0 &&
        actorMem[0].status === 'approved' &&
        (actorMem[0].role === 'lead' || actorMem[0].role === 'admin'));
    if (!allowed) return res.status(403).json({ error: 'Only community admins can initiate partnerships' });

    const created = await db
      .insert(communityCollaborations)
      .values({
        sourceCommunityId: sourceId,
        targetCommunityId: targetId,
        title,
        initiativeType,
        description,
        status: 'active',
      })
      .returning();

    res.status(201).json(created[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to create collaboration' });
  }
});

app.post('/api/posts', requireAuth, async (req: AuthRequest, res) => {
  try {
    const user = await resolveCurrentUser(req);
    if (!user) return res.status(401).json({ error: 'Unauthorized' });
    if (user.isSuspended) return res.status(403).json({ error: 'Account suspended' });

    const { postType, category, title, body, tags, communityId } = req.body ?? {};
    if (!title || typeof title !== 'string' || title.trim().length < 5) {
      return res.status(400).json({ error: 'Title must be at least 5 characters' });
    }
    if (!body || typeof body !== 'string' || body.trim().length < 15) {
      return res.status(400).json({ error: 'Body must be at least 15 characters' });
    }

    const cleanTags = Array.isArray(tags)
      ? tags.map((t) => String(t).trim().slice(0, 30)).filter(Boolean).slice(0, 6)
      : [];

    const created = await db
      .insert(posts)
      .values({
        authorId: user.id,
        communityId: communityId ? Number(communityId) : null,
        postType: String(postType || 'Idea').slice(0, 50),
        category: String(category || 'AI & Machine Learning').slice(0, 60),
        title: title.trim().slice(0, 140),
        body: body.trim().slice(0, 3000),
        tags: cleanTags,
        isDemo: false,
      })
      .returning();

    res.status(201).json(created[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to publish post' });
  }
});

app.post('/api/posts/:id/comments', requireAuth, async (req: AuthRequest, res) => {
  try {
    const user = await resolveCurrentUser(req);
    if (!user) return res.status(401).json({ error: 'Unauthorized' });
    if (user.isSuspended) return res.status(403).json({ error: 'Account suspended' });

    const postId = Number(req.params.id);
    const body = String(req.body?.body || '').trim().slice(0, 1200);
    const parentCommentId = req.body?.parentCommentId ? Number(req.body.parentCommentId) : null;
    if (!body) return res.status(400).json({ error: 'Comment cannot be empty' });

    const postRows = await db.select().from(posts).where(eq(posts.id, postId)).limit(1);
    if (postRows.length === 0) return res.status(404).json({ error: 'Post not found' });

    const created = await db
      .insert(postComments)
      .values({
        postId,
        authorId: user.id,
        parentCommentId,
        body,
      })
      .returning();

    if (postRows[0].authorId !== user.id) {
      await db.insert(notifications).values({
        userId: postRows[0].authorId,
        kind: 'discussion',
        title: 'New response on your exchange post',
        body: `${user.fullName} replied to "${postRows[0].title}".`,
        linkTab: 'exchange',
      });
    }

    res.status(201).json(created[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to post comment' });
  }
});

app.post('/api/posts/:id/reactions', requireAuth, async (req: AuthRequest, res) => {
  try {
    const user = await resolveCurrentUser(req);
    if (!user) return res.status(401).json({ error: 'Unauthorized' });

    const postId = Number(req.params.id);
    const reactionType = ['upvote', 'insightful', 'bookmark'].includes(req.body?.reactionType)
      ? req.body.reactionType
      : 'upvote';

    const existing = await db
      .select()
      .from(postReactions)
      .where(
        and(
          eq(postReactions.postId, postId),
          eq(postReactions.userId, user.id),
          eq(postReactions.reactionType, reactionType)
        )
      )
      .limit(1);

    if (existing.length > 0) {
      await db.delete(postReactions).where(eq(postReactions.id, existing[0].id));
      return res.json({ active: false });
    }

    await db.insert(postReactions).values({ postId, userId: user.id, reactionType });
    res.status(201).json({ active: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to toggle reaction' });
  }
});

app.post('/api/posts/:id/convert-to-project', requireAuth, async (req: AuthRequest, res) => {
  try {
    const user = await resolveCurrentUser(req);
    if (!user) return res.status(401).json({ error: 'Unauthorized' });

    const postId = Number(req.params.id);
    const postRows = await db.select().from(posts).where(eq(posts.id, postId)).limit(1);
    if (postRows.length === 0) return res.status(404).json({ error: 'Post not found' });
    const post = postRows[0];

    if (post.authorId !== user.id && user.role !== 'admin') {
      return res.status(403).json({ error: 'Only the author can convert this post into a project' });
    }
    if (post.convertedProjectId) {
      return res.status(400).json({ error: 'This post is already linked to an active project' });
    }

    const neededSkills = Array.isArray(req.body?.neededSkills)
      ? req.body.neededSkills.map((s: unknown) => String(s).trim()).filter(Boolean).slice(0, 6)
      : post.tags.slice(0, 4);

    const createdProject = await db
      .insert(projects)
      .values({
        ownerId: post.authorId,
        communityId: post.communityId,
        name: post.title,
        description: post.body.slice(0, 300),
        problemStatement: post.body,
        proposedSolution:
          String(req.body?.proposedSolution || 'Collaborative solution hatched from the Idea Exchange.').slice(0, 1000),
        category: post.category,
        technologies: post.tags.slice(0, 6),
        neededSkills,
        status: 'Concept',
        seekingContributors: true,
        isDemo: false,
      })
      .returning();

    await db
      .update(posts)
      .set({ convertedProjectId: createdProject[0].id })
      .where(eq(posts.id, post.id));

    res.status(201).json(createdProject[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to convert post to project' });
  }
});

app.post('/api/projects', requireAuth, async (req: AuthRequest, res) => {
  try {
    const user = await resolveCurrentUser(req);
    if (!user) return res.status(401).json({ error: 'Unauthorized' });
    if (user.isSuspended) return res.status(403).json({ error: 'Account suspended' });

    const {
      name,
      description,
      problemStatement,
      proposedSolution,
      category,
      technologies,
      neededSkills,
      repoUrl,
      demoUrl,
      communityId,
      status,
      seekingContributors,
    } = req.body ?? {};

    if (!name || typeof name !== 'string' || name.trim().length < 3) {
      return res.status(400).json({ error: 'Project name is required' });
    }
    if (!description || typeof description !== 'string' || description.trim().length < 10) {
      return res.status(400).json({ error: 'Project description is required' });
    }

    const cleanArr = (arr: unknown) =>
      Array.isArray(arr)
        ? arr.map((x) => String(x).trim().slice(0, 40)).filter(Boolean).slice(0, 8)
        : [];

    const created = await db
      .insert(projects)
      .values({
        ownerId: user.id,
        communityId: communityId ? Number(communityId) : null,
        name: name.trim().slice(0, 110),
        description: description.trim().slice(0, 500),
        problemStatement: String(problemStatement || description).trim().slice(0, 1200),
        proposedSolution: String(proposedSolution || description).trim().slice(0, 1200),
        category: String(category || 'Web & Cloud Engineering').slice(0, 60),
        technologies: cleanArr(technologies),
        neededSkills: cleanArr(neededSkills),
        repoUrl: sanitizeHttpUrl(repoUrl),
        demoUrl: sanitizeHttpUrl(demoUrl),
        status: ['Concept', 'In Progress', 'Beta', 'Completed'].includes(status)
          ? status
          : 'In Progress',
        seekingContributors: seekingContributors !== false,
        isDemo: false,
      })
      .returning();

    res.status(201).json(created[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to create project' });
  }
});

app.post('/api/projects/:id/collaborate', requireAuth, async (req: AuthRequest, res) => {
  try {
    const user = await resolveCurrentUser(req);
    if (!user) return res.status(401).json({ error: 'Unauthorized' });
    if (user.isSuspended) return res.status(403).json({ error: 'Account suspended' });

    const projectId = Number(req.params.id);
    const projRows = await db.select().from(projects).where(eq(projects.id, projectId)).limit(1);
    if (projRows.length === 0) return res.status(404).json({ error: 'Project not found' });
    const proj = projRows[0];

    if (proj.ownerId === user.id) {
      return res.status(400).json({ error: 'You are already the owner of this project' });
    }

    const roleRequested = String(req.body?.roleRequested || 'Contributor').trim().slice(0, 60);
    const pitch = String(req.body?.pitch || '').trim().slice(0, 600);

    const existing = await db
      .select()
      .from(projectCollaborations)
      .where(
        and(eq(projectCollaborations.projectId, projectId), eq(projectCollaborations.userId, user.id))
      )
      .limit(1);

    if (existing.length > 0) {
      return res.status(400).json({ error: 'You have already submitted a collaboration request' });
    }

    const created = await db
      .insert(projectCollaborations)
      .values({
        projectId,
        userId: user.id,
        roleRequested,
        pitch,
        status: 'pending',
      })
      .returning();

    await db.insert(notifications).values({
      userId: proj.ownerId,
      kind: 'collaboration',
      title: 'New project collaboration request',
      body: `${user.fullName} applied as ${roleRequested} on ${proj.name}.`,
      linkTab: 'projects',
    });

    res.status(201).json(created[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to apply for collaboration' });
  }
});

app.patch('/api/projects/:id/collaborations/:collabId', requireAuth, async (req: AuthRequest, res) => {
  try {
    const user = await resolveCurrentUser(req);
    if (!user) return res.status(401).json({ error: 'Unauthorized' });

    const projectId = Number(req.params.id);
    const collabId = Number(req.params.collabId);
    const projRows = await db.select().from(projects).where(eq(projects.id, projectId)).limit(1);
    if (projRows.length === 0) return res.status(404).json({ error: 'Project not found' });

    if (projRows[0].ownerId !== user.id && user.role !== 'admin') {
      return res.status(403).json({ error: 'Only the project owner can review applicants' });
    }

    const status = req.body?.status === 'accepted' ? 'accepted' : 'rejected';
    const updated = await db
      .update(projectCollaborations)
      .set({ status })
      .where(and(eq(projectCollaborations.id, collabId), eq(projectCollaborations.projectId, projectId)))
      .returning();

    if (updated.length === 0) return res.status(404).json({ error: 'Request not found' });

    await db.insert(notifications).values({
      userId: updated[0].userId,
      kind: 'collaboration',
      title: status === 'accepted' ? 'Accepted onto project team' : 'Collaboration update',
      body: `Your request for ${projRows[0].name} was ${status}.`,
      linkTab: 'projects',
    });

    res.json(updated[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to review collaboration request' });
  }
});

app.post('/api/events', requireAuth, async (req: AuthRequest, res) => {
  try {
    const user = await resolveCurrentUser(req);
    if (!user) return res.status(401).json({ error: 'Unauthorized' });
    if (user.isSuspended) return res.status(403).json({ error: 'Account suspended' });

    const { title, eventType, category, description, venue, startsAt, registrationUrl, organizerCommunityId } =
      req.body ?? {};
    if (!title || typeof title !== 'string' || title.trim().length < 4) {
      return res.status(400).json({ error: 'Event title is required' });
    }
    const parsedDate = new Date(startsAt);
    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({ error: 'Valid event date and time are required' });
    }

    if (organizerCommunityId && user.role !== 'admin') {
      const mem = await db
        .select()
        .from(communityMemberships)
        .where(
          and(
            eq(communityMemberships.communityId, Number(organizerCommunityId)),
            eq(communityMemberships.userId, user.id)
          )
        )
        .limit(1);
      if (mem.length === 0 || (mem[0].role !== 'lead' && mem[0].role !== 'admin')) {
        return res.status(403).json({ error: 'Community admin permission required to publish under this community' });
      }
    }

    const created = await db
      .insert(events)
      .values({
        organizerCommunityId: organizerCommunityId ? Number(organizerCommunityId) : null,
        createdById: user.id,
        title: title.trim().slice(0, 140),
        eventType: String(eventType || 'Workshop').slice(0, 40),
        category: String(category || 'Web & Cloud Engineering').slice(0, 60),
        description: String(description || '').trim().slice(0, 1500),
        venue: String(venue || 'Gidan Kwano Campus').trim().slice(0, 140),
        startsAt: parsedDate,
        registrationUrl: sanitizeHttpUrl(registrationUrl),
        isDemo: false,
      })
      .returning();

    res.status(201).json(created[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to publish event' });
  }
});

app.post('/api/events/:id/rsvp', requireAuth, async (req: AuthRequest, res) => {
  try {
    const user = await resolveCurrentUser(req);
    if (!user) return res.status(401).json({ error: 'Unauthorized' });

    const eventId = Number(req.params.id);
    const status = req.body?.status === 'interested' ? 'interested' : 'going';
    const reminderEnabled = req.body?.reminderEnabled !== false;

    const existing = await db
      .select()
      .from(eventRsvps)
      .where(and(eq(eventRsvps.eventId, eventId), eq(eventRsvps.userId, user.id)))
      .limit(1);

    if (existing.length > 0 && req.body?.remove) {
      await db.delete(eventRsvps).where(eq(eventRsvps.id, existing[0].id));
      return res.json({ removed: true });
    }

    if (existing.length > 0) {
      const updated = await db
        .update(eventRsvps)
        .set({ status, reminderEnabled })
        .where(eq(eventRsvps.id, existing[0].id))
        .returning();
      return res.json(updated[0]);
    }

    const created = await db
      .insert(eventRsvps)
      .values({ eventId, userId: user.id, status, reminderEnabled })
      .returning();

    res.status(201).json(created[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to update RSVP' });
  }
});

app.patch('/api/notifications/read', requireAuth, async (req: AuthRequest, res) => {
  try {
    const user = await resolveCurrentUser(req);
    if (!user) return res.status(401).json({ error: 'Unauthorized' });

    await db
      .update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.userId, user.id));

    res.json({ ok: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to mark notifications read' });
  }
});

app.post('/api/reports', requireAuth, async (req: AuthRequest, res) => {
  try {
    const user = await resolveCurrentUser(req);
    if (!user) return res.status(401).json({ error: 'Unauthorized' });

    const targetType = ['post', 'user', 'community', 'project'].includes(req.body?.targetType)
      ? req.body.targetType
      : 'post';
    const targetId = Number(req.body?.targetId);
    const reason = String(req.body?.reason || '').trim().slice(0, 500);

    if (!Number.isInteger(targetId) || reason.length < 5) {
      return res.status(400).json({ error: 'Please provide a clear moderation reason' });
    }

    const created = await db
      .insert(contentReports)
      .values({ reporterId: user.id, targetType, targetId, reason })
      .returning();

    res.status(201).json(created[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to submit report' });
  }
});

app.get('/api/admin/overview', requireAuth, async (req: AuthRequest, res) => {
  try {
    await resolveCurrentUser(req);
    const overview = await verifyAdminAndGetOverview(req.user!.uid);
    if (!overview) return res.status(403).json({ error: 'Platform administrator access required' });
    res.json(overview);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to load admin overview' });
  }
});

app.post('/api/admin/action', requireAuth, async (req: AuthRequest, res) => {
  try {
    const actor = await resolveCurrentUser(req);
    if (!actor || actor.role !== 'admin') {
      return res.status(403).json({ error: 'Platform administrator access required' });
    }

    const { action, targetId, value } = req.body ?? {};

    if (action === 'verify_community') {
      const status = value === 'rejected' ? 'rejected' : 'verified';
      await db
        .update(communities)
        .set({ verificationStatus: status })
        .where(eq(communities.id, Number(targetId)));
      await logAdminAudit(actor.id, `COMMUNITY_${status.toUpperCase()}`, 'community', Number(targetId), `Set verification status to ${status}`);
      return res.json({ ok: true });
    }

    if (action === 'toggle_feature_community') {
      await db
        .update(communities)
        .set({ isFeatured: Boolean(value) })
        .where(eq(communities.id, Number(targetId)));
      await logAdminAudit(actor.id, 'FEATURE_COMMUNITY', 'community', Number(targetId), `Featured: ${Boolean(value)}`);
      return res.json({ ok: true });
    }

    if (action === 'toggle_feature_event') {
      await db
        .update(events)
        .set({ isFeatured: Boolean(value) })
        .where(eq(events.id, Number(targetId)));
      await logAdminAudit(actor.id, 'FEATURE_EVENT', 'event', Number(targetId), `Featured: ${Boolean(value)}`);
      return res.json({ ok: true });
    }

    if (action === 'toggle_suspend_user') {
      if (Number(targetId) === actor.id) {
        return res.status(400).json({ error: 'Cannot suspend your own administrator account' });
      }
      await db
        .update(users)
        .set({ isSuspended: Boolean(value) })
        .where(eq(users.id, Number(targetId)));
      await logAdminAudit(actor.id, value ? 'SUSPEND_USER' : 'RESTORE_USER', 'user', Number(targetId), `Suspended: ${Boolean(value)}`);
      return res.json({ ok: true });
    }

    if (action === 'resolve_report') {
      const status = value === 'dismissed' ? 'dismissed' : 'resolved';
      await db
        .update(contentReports)
        .set({ status })
        .where(eq(contentReports.id, Number(targetId)));
      await logAdminAudit(actor.id, `REPORT_${status.toUpperCase()}`, 'report', Number(targetId), `Marked report ${status}`);
      return res.json({ ok: true });
    }

    if (action === 'add_category') {
      const name = String(value || '').trim().slice(0, 60);
      if (!name) return res.status(400).json({ error: 'Category name required' });
      await db.insert(platformCategories).values({ name, description: '' }).onConflictDoNothing();
      await logAdminAudit(actor.id, 'ADD_CATEGORY', 'category', null, `Added category: ${name}`);
      return res.json({ ok: true });
    }

    if (action === 'delete_post') {
      await db.delete(posts).where(eq(posts.id, Number(targetId)));
      await logAdminAudit(actor.id, 'MODERATE_DELETE_POST', 'post', Number(targetId), 'Removed reported or moderated post');
      return res.json({ ok: true });
    }

    res.status(400).json({ error: 'Unknown administrative action' });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Administrative action failed' });
  }
});

async function startServer() {
  const PORT = Number(process.env.PORT || 3000);
  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`MinnaNexus server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
