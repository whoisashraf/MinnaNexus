import { and, desc, eq, or } from 'drizzle-orm';
import { db } from '../db/index.ts';
import {
  auditLogs,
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
} from '../db/schema.ts';
import { ensureSeeded } from './seedData.ts';

const ADMIN_EMAIL = 'adebayoashraf25a@gmail.com';

export function sanitizeHttpUrl(url: unknown): string {
  if (typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

function makeUsername(email: string, uid: string): string {
  const base = email
    .split('@')[0]
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '_')
    .slice(0, 18);
  const suffix = uid.slice(-4).toLowerCase().replace(/[^a-z0-9]/g, '0');
  return `${base || 'builder'}_${suffix}`;
}

export async function getOrCreateUser(
  uid: string,
  email: string,
  displayName?: string,
  picture?: string
) {
  try {
    await ensureSeeded();
    const existing = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    if (existing.length > 0) {
      const current = existing[0];
      if (email.toLowerCase() === ADMIN_EMAIL && current.role !== 'admin') {
        const updated = await db
          .update(users)
          .set({ role: 'admin' })
          .where(eq(users.id, current.id))
          .returning();
        return updated[0];
      }
      return current;
    }

    const cleanName = (displayName || email.split('@')[0] || 'FUT Minna Builder').slice(0, 80);
    const isInitialAdmin = email.toLowerCase() === ADMIN_EMAIL;
    const username = makeUsername(email, uid);

    const inserted = await db
      .insert(users)
      .values({
        uid,
        email,
        fullName: cleanName,
        username,
        avatarUrl: sanitizeHttpUrl(picture) || null,
        department: 'Computer Science',
        academicLevel: '400 Level',
        bio: 'Member of the FUT Minna digital technology ecosystem.',
        interests: ['Software Engineering', 'AI & Machine Learning'],
        skills: ['TypeScript', 'Python'],
        learning: ['PostgreSQL'],
        collaborationInterests: ['Projects', 'Research'],
        role: isInitialAdmin ? 'admin' : 'member',
        isDemo: false,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: { email },
      })
      .returning();

    const user = inserted[0];

    await db.insert(notifications).values({
      userId: user.id,
      kind: 'welcome',
      title: 'Welcome to MinnaNexus',
      body: 'Complete your technical profile to receive tailored community, project, and collaborator matches.',
      linkTab: 'profile',
    });

    return user;
  } catch (error) {
    console.error('Database error in getOrCreateUser:', error);
    throw new Error('Unable to synchronize user profile.', { cause: error });
  }
}

export function serializePublicUser(u: typeof users.$inferSelect) {
  return {
    id: u.id,
    fullName: u.fullName,
    username: u.username,
    avatarUrl: u.avatarUrl,
    department: u.department,
    academicLevel: u.academicLevel,
    bio: u.bio,
    interests: u.interests,
    skills: u.skills,
    learning: u.learning,
    certifications: u.certifications,
    collaborationInterests: u.collaborationInterests,
    socialLinks: u.socialLinks,
    role: u.role,
    isSuspended: u.isSuspended,
    isDemo: u.isDemo,
    createdAt: u.createdAt,
  };
}

export async function getEcosystemSnapshot(viewerUid?: string) {
  try {
    await ensureSeeded();

    const [
      allUsers,
      allCommunities,
      allMemberships,
      allCollabs,
      allPosts,
      allComments,
      allReactions,
      allProjects,
      allProjCollabs,
      allEvents,
      allRsvps,
      allCategories,
      allConnections,
    ] = await Promise.all([
      db.select().from(users).orderBy(ascOrderUsers()),
      db.select().from(communities).orderBy(desc(communities.isFeatured), desc(communities.createdAt)),
      db.select().from(communityMemberships),
      db.select().from(communityCollaborations).orderBy(desc(communityCollaborations.createdAt)),
      db.select().from(posts).orderBy(desc(posts.createdAt)),
      db.select().from(postComments).orderBy(postComments.createdAt),
      db.select().from(postReactions),
      db.select().from(projects).orderBy(desc(projects.createdAt)),
      db.select().from(projectCollaborations).orderBy(desc(projectCollaborations.createdAt)),
      db.select().from(events).orderBy(events.startsAt),
      db.select().from(eventRsvps),
      db.select().from(platformCategories).orderBy(platformCategories.name),
      db.select().from(userConnections),
    ]);

    const viewer = viewerUid ? allUsers.find((u) => u.uid === viewerUid) ?? null : null;
    const userMap = new Map(allUsers.map((u) => [u.id, serializePublicUser(u)]));
    const commMap = new Map(allCommunities.map((c) => [c.id, c]));

    const enrichedCommunities = allCommunities.map((c) => {
      const members = allMemberships.filter((m) => m.communityId === c.id && m.status === 'approved');
      const pending = allMemberships.filter((m) => m.communityId === c.id && m.status === 'pending');
      const followers = allMemberships.filter((m) => m.communityId === c.id && m.isFollowing);
      const viewerMembership = viewer
        ? allMemberships.find((m) => m.communityId === c.id && m.userId === viewer.id) ?? null
        : null;
      const collabs = allCollabs
        .filter((col) => col.sourceCommunityId === c.id || col.targetCommunityId === c.id)
        .map((col) => ({
          ...col,
          sourceName: commMap.get(col.sourceCommunityId)?.name ?? 'Community',
          targetName: commMap.get(col.targetCommunityId)?.name ?? 'Community',
        }));

      const isCommAdmin =
        !!viewer &&
        (viewer.role === 'admin' ||
          (viewerMembership?.status === 'approved' &&
            (viewerMembership.role === 'lead' || viewerMembership.role === 'admin')));

      return {
        ...c,
        memberCount: members.length,
        followerCount: followers.length,
        pendingCount: pending.length,
        viewerMembership,
        canManage: isCommAdmin,
        members: members.map((m) => ({
          ...m,
          user: userMap.get(m.userId) ?? null,
        })),
        pendingRequests: isCommAdmin
          ? pending.map((m) => ({
              ...m,
              user: userMap.get(m.userId) ?? null,
            }))
          : [],
        collaborations: collabs,
      };
    });

    const enrichedPosts = allPosts.map((p) => {
      const comments = allComments
        .filter((cm) => cm.postId === p.id)
        .map((cm) => ({
          ...cm,
          author: userMap.get(cm.authorId) ?? null,
        }));
      const reactions = allReactions.filter((r) => r.postId === p.id);
      const upvotes = reactions.filter((r) => r.reactionType === 'upvote').length;
      const insightful = reactions.filter((r) => r.reactionType === 'insightful').length;
      const bookmarks = reactions.filter((r) => r.reactionType === 'bookmark').length;
      const viewerReactions = viewer
        ? reactions.filter((r) => r.userId === viewer.id).map((r) => r.reactionType)
        : [];

      return {
        ...p,
        author: userMap.get(p.authorId) ?? null,
        community: p.communityId ? commMap.get(p.communityId) ?? null : null,
        comments,
        counts: { upvotes, insightful, bookmarks, comments: comments.length },
        viewerReactions,
      };
    });

    const enrichedProjects = allProjects.map((pr) => {
      const collabs = allProjCollabs.filter((c) => c.projectId === pr.id);
      const accepted = collabs
        .filter((c) => c.status === 'accepted')
        .map((c) => ({ ...c, user: userMap.get(c.userId) ?? null }));
      const pending =
        viewer && (viewer.id === pr.ownerId || viewer.role === 'admin')
          ? collabs
              .filter((c) => c.status === 'pending')
              .map((c) => ({ ...c, user: userMap.get(c.userId) ?? null }))
          : [];
      const viewerCollab = viewer ? collabs.find((c) => c.userId === viewer.id) ?? null : null;

      return {
        ...pr,
        owner: userMap.get(pr.ownerId) ?? null,
        community: pr.communityId ? commMap.get(pr.communityId) ?? null : null,
        contributors: accepted,
        pendingRequests: pending,
        pendingCount: collabs.filter((c) => c.status === 'pending').length,
        viewerCollaboration: viewerCollab,
        canManage: !!viewer && (viewer.id === pr.ownerId || viewer.role === 'admin'),
      };
    });

    const enrichedEvents = allEvents.map((ev) => {
      const rsvps = allRsvps.filter((r) => r.eventId === ev.id);
      const viewerRsvp = viewer ? rsvps.find((r) => r.userId === viewer.id) ?? null : null;
      return {
        ...ev,
        organizerCommunity: ev.organizerCommunityId ? commMap.get(ev.organizerCommunityId) ?? null : null,
        rsvpCount: rsvps.length,
        viewerRsvp,
      };
    });

    const publicUsers = allUsers
      .filter((u) => !u.isSuspended)
      .map((u) => {
        const joinedCommunities = allMemberships
          .filter((m) => m.userId === u.id && m.status === 'approved')
          .map((m) => commMap.get(m.communityId))
          .filter(Boolean);
        const conn = viewer
          ? allConnections.find(
              (c) =>
                (c.requesterId === viewer.id && c.recipientId === u.id) ||
                (c.requesterId === u.id && c.recipientId === viewer.id)
            ) ?? null
          : null;
        return {
          ...serializePublicUser(u),
          communities: joinedCommunities.map((cm) => ({ id: cm!.id, name: cm!.name, slug: cm!.slug })),
          connectionStatus: conn,
        };
      });

    // Personalized Discovery Engine
    const recommendations = computeRecommendations(
      viewer,
      publicUsers,
      enrichedCommunities,
      enrichedProjects,
      enrichedEvents,
      enrichedPosts
    );

    const viewerNotifications = viewer
      ? await db
          .select()
          .from(notifications)
          .where(eq(notifications.userId, viewer.id))
          .orderBy(desc(notifications.createdAt))
          .limit(30)
      : [];

    const incomingConnections = viewer
      ? allConnections
          .filter((c) => c.recipientId === viewer.id && c.kind === 'connect' && c.status === 'pending')
          .map((c) => ({
            ...c,
            requester: userMap.get(c.requesterId) ?? null,
          }))
      : [];

    return {
      viewer: viewer ? { ...viewer, notifications: viewerNotifications } : null,
      users: publicUsers,
      communities: enrichedCommunities,
      posts: enrichedPosts,
      projects: enrichedProjects,
      events: enrichedEvents,
      categories: allCategories,
      collaborations: allCollabs.map((col) => ({
        ...col,
        sourceName: commMap.get(col.sourceCommunityId)?.name ?? 'Community',
        targetName: commMap.get(col.targetCommunityId)?.name ?? 'Community',
      })),
      recommendations,
      incomingConnections,
    };
  } catch (error) {
    console.error('Database error in getEcosystemSnapshot:', error);
    throw new Error('Unable to load ecosystem data.', { cause: error });
  }
}

function ascOrderUsers() {
  return users.id;
}

function computeRecommendations(
  viewer: typeof users.$inferSelect | null,
  publicUsers: ReturnType<typeof serializePublicUser>[],
  enrichedCommunities: Array<{
    id: number;
    name: string;
    category: string;
    verificationStatus: string;
    isFeatured: boolean;
    memberCount: number;
    viewerMembership: unknown;
  }>,
  enrichedProjects: Array<{
    id: number;
    name: string;
    ownerId: number;
    category: string;
    technologies: string[];
    neededSkills: string[];
    seekingContributors: boolean;
  }>,
  enrichedEvents: Array<{
    id: number;
    title: string;
    category: string;
    startsAt: Date;
    isFeatured: boolean;
  }>,
  enrichedPosts: Array<{
    id: number;
    title: string;
    category: string;
    tags: string[];
    counts: { upvotes: number; comments: number };
  }>
) {
  const viewerTokens = new Set(
    [
      ...(viewer?.interests ?? []),
      ...(viewer?.skills ?? []),
      ...(viewer?.learning ?? []),
      ...(viewer?.collaborationInterests ?? []),
    ].map((t) => t.toLowerCase())
  );

  const scoreTokens = (tokens: string[]) => {
    if (viewerTokens.size === 0) return 1;
    let matches = 0;
    for (const token of tokens) {
      const low = token.toLowerCase();
      for (const vt of viewerTokens) {
        if (low.includes(vt) || vt.includes(low)) {
          matches += 1;
          break;
        }
      }
    }
    return matches;
  };

  const recommendedPeople = publicUsers
    .filter((u) => !viewer || u.id !== viewer.id)
    .map((u) => {
      const sharedInterests = scoreTokens([...u.interests, ...u.skills]);
      const complementary = (u.skills ?? []).filter(
        (s) => !(viewer?.skills ?? []).some((vs) => vs.toLowerCase() === s.toLowerCase())
      );
      const learningOverlap = scoreTokens(u.learning ?? []);
      const score = sharedInterests * 3 + Math.min(complementary.length, 3) + learningOverlap;
      const reason =
        sharedInterests > 0
          ? `Shared focus & complementary skills (${complementary.slice(0, 2).join(', ') || 'cross-discipline'})`
          : `Complementary skills: ${complementary.slice(0, 2).join(', ') || u.department}`;
      return { user: u, score, reason };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);

  const recommendedCommunities = enrichedCommunities
    .filter((c) => !c.viewerMembership)
    .map((c) => {
      const catScore = scoreTokens([c.category, c.name]);
      const score = catScore * 4 + (c.isFeatured ? 2 : 0) + (c.verificationStatus === 'verified' ? 1 : 0);
      return {
        community: c,
        score,
        reason: catScore > 0 ? `Matches your ${c.category} focus` : 'Active verified campus community',
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);

  const recommendedProjects = enrichedProjects
    .filter((p) => p.seekingContributors && (!viewer || p.ownerId !== viewer.id))
    .map((p) => {
      const skillFit = scoreTokens([...p.neededSkills, ...p.technologies, p.category]);
      return {
        project: p,
        score: skillFit * 3 + p.neededSkills.length,
        reason:
          skillFit > 0
            ? `Needs skills aligned with your profile`
            : `Seeking ${p.neededSkills.slice(0, 2).join(', ') || 'contributors'}`,
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);

  const upcomingEvents = enrichedEvents
    .filter((e) => new Date(e.startsAt).getTime() >= Date.now() - 24 * 60 * 60 * 1000)
    .map((e) => ({
      event: e,
      score: scoreTokens([e.category, e.title]) * 3 + (e.isFeatured ? 2 : 0),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);

  const topDiscussions = [...enrichedPosts]
    .sort((a, b) => b.counts.upvotes + b.counts.comments - (a.counts.upvotes + a.counts.comments))
    .slice(0, 4);

  return {
    people: recommendedPeople,
    communities: recommendedCommunities,
    projects: recommendedProjects,
    events: upcomingEvents.map((u) => u.event),
    discussions: topDiscussions,
  };
}

export async function getEcosystemGraphData() {
  try {
    await ensureSeeded();
    const [allUsers, allCommunities, allMemberships, allProjects, allProjCollabs, allCommCollabs] =
      await Promise.all([
        db.select().from(users).where(eq(users.isSuspended, false)),
        db.select().from(communities),
        db.select().from(communityMemberships).where(eq(communityMemberships.status, 'approved')),
        db.select().from(projects),
        db.select().from(projectCollaborations).where(eq(projectCollaborations.status, 'accepted')),
        db.select().from(communityCollaborations),
      ]);

    type GraphNode = {
      id: string;
      entityId: number | string;
      label: string;
      kind: 'person' | 'community' | 'project' | 'technology' | 'interest';
      subtitle: string;
      verified?: boolean;
      isDemo?: boolean;
    };

    type GraphEdge = {
      source: string;
      target: string;
      relationship: string;
    };

    const nodesMap = new Map<string, GraphNode>();
    const edges: GraphEdge[] = [];
    const edgeSeen = new Set<string>();

    const addEdge = (source: string, target: string, relationship: string) => {
      if (!nodesMap.has(source) || !nodesMap.has(target) || source === target) return;
      const key = `${source}->${target}:${relationship}`;
      if (edgeSeen.has(key)) return;
      edgeSeen.add(key);
      edges.push({ source, target, relationship });
    };

    for (const c of allCommunities) {
      nodesMap.set(`comm-${c.id}`, {
        id: `comm-${c.id}`,
        entityId: c.id,
        label: c.name,
        kind: 'community',
        subtitle: c.category,
        verified: c.verificationStatus === 'verified',
        isDemo: c.isDemo,
      });
    }

    for (const u of allUsers) {
      nodesMap.set(`user-${u.id}`, {
        id: `user-${u.id}`,
        entityId: u.id,
        label: u.fullName,
        kind: 'person',
        subtitle: `${u.department} · ${u.academicLevel}`,
        isDemo: u.isDemo,
      });

      for (const skill of (u.skills ?? []).slice(0, 3)) {
        const techId = `tech-${slugify(skill)}`;
        if (!nodesMap.has(techId)) {
          nodesMap.set(techId, {
            id: techId,
            entityId: skill,
            label: skill,
            kind: 'technology',
            subtitle: 'Technology / Skill',
          });
        }
        addEdge(`user-${u.id}`, techId, 'uses skill');
      }

      for (const interest of (u.interests ?? []).slice(0, 2)) {
        const intId = `int-${slugify(interest)}`;
        if (!nodesMap.has(intId)) {
          nodesMap.set(intId, {
            id: intId,
            entityId: interest,
            label: interest,
            kind: 'interest',
            subtitle: 'Domain Interest',
          });
        }
        addEdge(`user-${u.id}`, intId, 'explores');
      }
    }

    for (const m of allMemberships) {
      addEdge(`user-${m.userId}`, `comm-${m.communityId}`, m.role === 'lead' ? 'leads' : 'member of');
    }

    for (const p of allProjects) {
      nodesMap.set(`proj-${p.id}`, {
        id: `proj-${p.id}`,
        entityId: p.id,
        label: p.name,
        kind: 'project',
        subtitle: `${p.category} · ${p.status}`,
        isDemo: p.isDemo,
      });
      addEdge(`user-${p.ownerId}`, `proj-${p.id}`, 'owns project');
      if (p.communityId) {
        addEdge(`comm-${p.communityId}`, `proj-${p.id}`, 'incubates');
      }
      for (const tech of (p.technologies ?? []).slice(0, 3)) {
        const techId = `tech-${slugify(tech)}`;
        if (!nodesMap.has(techId)) {
          nodesMap.set(techId, {
            id: techId,
            entityId: tech,
            label: tech,
            kind: 'technology',
            subtitle: 'Technology / Stack',
          });
        }
        addEdge(`proj-${p.id}`, techId, 'built with');
      }
    }

    for (const pc of allProjCollabs) {
      addEdge(`user-${pc.userId}`, `proj-${pc.projectId}`, `contributes (${pc.roleRequested})`);
    }

    for (const cc of allCommCollabs) {
      addEdge(`comm-${cc.sourceCommunityId}`, `comm-${cc.targetCommunityId}`, cc.initiativeType);
    }

    return {
      nodes: Array.from(nodesMap.values()),
      edges,
    };
  } catch (error) {
    console.error('Database error in getEcosystemGraphData:', error);
    throw new Error('Unable to build ecosystem relationship graph.', { cause: error });
  }
}

export async function getEcosystemAnalytics() {
  try {
    await ensureSeeded();
    const [
      allUsers,
      allCommunities,
      allMemberships,
      allPosts,
      allComments,
      allProjects,
      allProjCollabs,
      allEvents,
      allRsvps,
    ] = await Promise.all([
      db.select().from(users),
      db.select().from(communities),
      db.select().from(communityMemberships).where(eq(communityMemberships.status, 'approved')),
      db.select().from(posts),
      db.select().from(postComments),
      db.select().from(projects),
      db.select().from(projectCollaborations),
      db.select().from(events),
      db.select().from(eventRsvps),
    ]);

    const communityDistribution = allCommunities
      .map((c) => ({
        id: c.id,
        name: c.name,
        category: c.category,
        members: allMemberships.filter((m) => m.communityId === c.id).length,
        verified: c.verificationStatus === 'verified',
      }))
      .sort((a, b) => b.members - a.members);

    const categoryCounts = new Map<string, number>();
    for (const c of allCommunities) {
      categoryCounts.set(c.category, (categoryCounts.get(c.category) ?? 0) + 1);
    }
    for (const p of allProjects) {
      categoryCounts.set(p.category, (categoryCounts.get(p.category) ?? 0) + 1);
    }

    const interestCounts = new Map<string, number>();
    const deptCounts = new Map<string, number>();
    const skillStats = new Map<
      string,
      { skill: string; knownBy: number; learningBy: number; neededByProjects: number }
    >();

    const ensureSkill = (raw: string) => {
      const label = raw.trim();
      const key = label.toLowerCase();
      if (!skillStats.has(key)) {
        skillStats.set(key, { skill: label, knownBy: 0, learningBy: 0, neededByProjects: 0 });
      }
      return skillStats.get(key)!;
    };

    for (const u of allUsers) {
      const dept = (u.department || 'General Computing').trim();
      deptCounts.set(dept, (deptCounts.get(dept) ?? 0) + 1);

      for (const item of [...(u.interests ?? []), ...(u.learning ?? [])]) {
        interestCounts.set(item, (interestCounts.get(item) ?? 0) + 1);
      }
      for (const s of u.skills ?? []) {
        if (s.trim()) ensureSkill(s).knownBy += 1;
      }
      for (const l of u.learning ?? []) {
        if (l.trim()) ensureSkill(l).learningBy += 1;
      }
    }

    const pipelineCounts = new Map<string, number>();
    for (const p of allProjects) {
      const st = p.status || 'In Progress';
      pipelineCounts.set(st, (pipelineCounts.get(st) ?? 0) + 1);
      for (const reqSkill of p.neededSkills ?? []) {
        if (reqSkill.trim()) ensureSkill(reqSkill).neededByProjects += 1;
      }
      for (const tech of p.technologies ?? []) {
        if (tech.trim()) ensureSkill(tech);
      }
    }

    const postTypeCounts = new Map<string, number>();
    for (const post of allPosts) {
      postTypeCounts.set(post.postType, (postTypeCounts.get(post.postType) ?? 0) + 1);
    }

    const activeDiscussions = allPosts
      .map((p) => ({
        id: p.id,
        title: p.title,
        category: p.category,
        postType: p.postType,
        commentCount: allComments.filter((c) => c.postId === p.id).length,
      }))
      .sort((a, b) => b.commentCount - a.commentCount)
      .slice(0, 5);

    const skillSupplyVsDemand = Array.from(skillStats.values())
      .sort(
        (a, b) =>
          b.neededByProjects * 2 +
          b.knownBy +
          b.learningBy -
          (a.neededByProjects * 2 + a.knownBy + a.learningBy)
      )
      .slice(0, 8);

    return {
      totals: {
        users: allUsers.length,
        activeCommunities: allCommunities.filter((c) => c.verificationStatus === 'verified').length,
        pendingCommunities: allCommunities.filter((c) => c.verificationStatus === 'pending').length,
        projects: allProjects.length,
        openProjects: allProjects.filter((p) => p.seekingContributors).length,
        collaborationRequests: allProjCollabs.length,
        acceptedCollaborations: allProjCollabs.filter((c) => c.status === 'accepted').length,
        discussions: allPosts.length,
        totalComments: allComments.length,
        events: allEvents.length,
        eventRsvps: allRsvps.length,
      },
      communityDistribution,
      popularCategories: Array.from(categoryCounts.entries())
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count),
      emergingInterests: Array.from(interestCounts.entries())
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 8),
      activeDiscussions,
      departmentBreakdown: Array.from(deptCounts.entries())
        .map(([department, builders]) => ({ department, builders }))
        .sort((a, b) => b.builders - a.builders),
      skillSupplyVsDemand,
      projectPipeline: Array.from(pipelineCounts.entries())
        .map(([status, count]) => ({ status, count }))
        .sort((a, b) => b.count - a.count),
      postActivityByType: Array.from(postTypeCounts.entries())
        .map(([postType, count]) => ({ postType, count }))
        .sort((a, b) => b.count - a.count),
    };
  } catch (error) {
    console.error('Database error in getEcosystemAnalytics:', error);
    throw new Error('Unable to compute ecosystem analytics.', { cause: error });
  }
}

export async function verifyAdminAndGetOverview(uid: string) {
  const actor = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
  if (actor.length === 0 || actor[0].role !== 'admin') {
    return null;
  }

  const [allUsers, allCommunities, allReports, allLogs, allCategories, allEvents] = await Promise.all([
    db.select().from(users).orderBy(desc(users.createdAt)),
    db.select().from(communities).orderBy(desc(communities.createdAt)),
    db.select().from(contentReports).orderBy(desc(contentReports.createdAt)),
    db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(40),
    db.select().from(platformCategories).orderBy(platformCategories.name),
    db.select().from(events).orderBy(desc(events.createdAt)),
  ]);

  const userMap = new Map(allUsers.map((u) => [u.id, serializePublicUser(u)]));

  return {
    users: allUsers.map((u) => ({ ...serializePublicUser(u), email: u.email })),
    communities: allCommunities,
    reports: allReports.map((r) => ({ ...r, reporter: userMap.get(r.reporterId) ?? null })),
    auditLogs: allLogs.map((l) => ({
      ...l,
      actorName: l.actorId ? userMap.get(l.actorId)?.fullName ?? 'Admin' : 'System',
    })),
    categories: allCategories,
    events: allEvents,
  };
}

export async function logAdminAudit(
  actorId: number | null,
  action: string,
  targetType: string,
  targetId: number | null,
  details: string
) {
  await db.insert(auditLogs).values({ actorId, action, targetType, targetId, details });
}

export async function checkConnectionBetween(userA: number, userB: number) {
  return db
    .select()
    .from(userConnections)
    .where(
      or(
        and(eq(userConnections.requesterId, userA), eq(userConnections.recipientId, userB)),
        and(eq(userConnections.requesterId, userB), eq(userConnections.recipientId, userA))
      )
    );
}
