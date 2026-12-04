import { relations } from 'drizzle-orm';
import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export interface CertificationItem {
  title: string;
  issuer: string;
  year: string;
}

export interface SocialLinks {
  github?: string;
  linkedin?: string;
  portfolio?: string;
  x?: string;
}

export interface NotificationPrefs {
  approvals: boolean;
  announcements: boolean;
  discussions: boolean;
  collaborations: boolean;
  events: boolean;
}

export interface ExternalCommunityLinks {
  whatsapp?: string;
  telegram?: string;
  website?: string;
  github?: string;
}

export interface LearningResourceItem {
  title: string;
  url: string;
  type: string;
}

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  fullName: text('full_name').notNull(),
  username: text('username').notNull().unique(),
  avatarUrl: text('avatar_url'),
  department: text('department').default('Computer Science').notNull(),
  academicLevel: text('academic_level').default('400 Level').notNull(),
  bio: text('bio').default('').notNull(),
  interests: jsonb('interests').$type<string[]>().default([]).notNull(),
  skills: jsonb('skills').$type<string[]>().default([]).notNull(),
  learning: jsonb('learning').$type<string[]>().default([]).notNull(),
  certifications: jsonb('certifications').$type<CertificationItem[]>().default([]).notNull(),
  collaborationInterests: jsonb('collaboration_interests').$type<string[]>().default([]).notNull(),
  socialLinks: jsonb('social_links').$type<SocialLinks>().default({}).notNull(),
  role: text('role').default('member').notNull(),
  isSuspended: boolean('is_suspended').default(false).notNull(),
  isDemo: boolean('is_demo').default(false).notNull(),
  notificationPrefs: jsonb('notification_prefs')
    .$type<NotificationPrefs>()
    .default({
      approvals: true,
      announcements: true,
      discussions: true,
      collaborations: true,
      events: true,
    })
    .notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const userConnections = pgTable('user_connections', {
  id: serial('id').primaryKey(),
  requesterId: integer('requester_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  recipientId: integer('recipient_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  kind: text('kind').notNull(),
  status: text('status').default('accepted').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const communities = pgTable('communities', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  category: text('category').notNull(),
  description: text('description').notNull(),
  mission: text('mission').default('').notNull(),
  logoInitials: text('logo_initials').notNull(),
  coverUrl: text('cover_url'),
  membershipRequirements: text('membership_requirements')
    .default('Open to all FUT Minna students and researchers')
    .notNull(),
  requiresApproval: boolean('requires_approval').default(false).notNull(),
  externalLinks: jsonb('external_links').$type<ExternalCommunityLinks>().default({}).notNull(),
  learningResources: jsonb('learning_resources').$type<LearningResourceItem[]>().default([]).notNull(),
  verificationStatus: text('verification_status').default('pending').notNull(),
  isFeatured: boolean('is_featured').default(false).notNull(),
  isDemo: boolean('is_demo').default(false).notNull(),
  createdById: integer('created_by_id').references(() => users.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const communityMemberships = pgTable('community_memberships', {
  id: serial('id').primaryKey(),
  communityId: integer('community_id')
    .references(() => communities.id, { onDelete: 'cascade' })
    .notNull(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  role: text('role').default('member').notNull(),
  status: text('status').default('approved').notNull(),
  isFollowing: boolean('is_following').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const communityCollaborations = pgTable('community_collaborations', {
  id: serial('id').primaryKey(),
  sourceCommunityId: integer('source_community_id')
    .references(() => communities.id, { onDelete: 'cascade' })
    .notNull(),
  targetCommunityId: integer('target_community_id')
    .references(() => communities.id, { onDelete: 'cascade' })
    .notNull(),
  title: text('title').notNull(),
  initiativeType: text('initiative_type').notNull(),
  description: text('description').default('').notNull(),
  status: text('status').default('active').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const posts = pgTable('posts', {
  id: serial('id').primaryKey(),
  authorId: integer('author_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  communityId: integer('community_id').references(() => communities.id, { onDelete: 'set null' }),
  postType: text('post_type').notNull(),
  category: text('category').notNull(),
  title: text('title').notNull(),
  body: text('body').notNull(),
  tags: jsonb('tags').$type<string[]>().default([]).notNull(),
  convertedProjectId: integer('converted_project_id'),
  isDemo: boolean('is_demo').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const postComments = pgTable('post_comments', {
  id: serial('id').primaryKey(),
  postId: integer('post_id')
    .references(() => posts.id, { onDelete: 'cascade' })
    .notNull(),
  authorId: integer('author_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  parentCommentId: integer('parent_comment_id'),
  body: text('body').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const postReactions = pgTable('post_reactions', {
  id: serial('id').primaryKey(),
  postId: integer('post_id')
    .references(() => posts.id, { onDelete: 'cascade' })
    .notNull(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  reactionType: text('reaction_type').default('upvote').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const projects = pgTable('projects', {
  id: serial('id').primaryKey(),
  ownerId: integer('owner_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  communityId: integer('community_id').references(() => communities.id, { onDelete: 'set null' }),
  name: text('name').notNull(),
  description: text('description').notNull(),
  problemStatement: text('problem_statement').notNull(),
  proposedSolution: text('proposed_solution').notNull(),
  category: text('category').notNull(),
  technologies: jsonb('technologies').$type<string[]>().default([]).notNull(),
  neededSkills: jsonb('needed_skills').$type<string[]>().default([]).notNull(),
  repoUrl: text('repo_url').default('').notNull(),
  demoUrl: text('demo_url').default('').notNull(),
  mediaUrl: text('media_url'),
  status: text('status').default('In Progress').notNull(),
  seekingContributors: boolean('seeking_contributors').default(true).notNull(),
  isDemo: boolean('is_demo').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const projectCollaborations = pgTable('project_collaborations', {
  id: serial('id').primaryKey(),
  projectId: integer('project_id')
    .references(() => projects.id, { onDelete: 'cascade' })
    .notNull(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  roleRequested: text('role_requested').notNull(),
  pitch: text('pitch').default('').notNull(),
  status: text('status').default('pending').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const events = pgTable('events', {
  id: serial('id').primaryKey(),
  organizerCommunityId: integer('organizer_community_id').references(() => communities.id, {
    onDelete: 'set null',
  }),
  createdById: integer('created_by_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  title: text('title').notNull(),
  eventType: text('event_type').notNull(),
  category: text('category').notNull(),
  description: text('description').notNull(),
  venue: text('venue').notNull(),
  startsAt: timestamp('starts_at').notNull(),
  registrationUrl: text('registration_url').default('').notNull(),
  isFeatured: boolean('is_featured').default(false).notNull(),
  isDemo: boolean('is_demo').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const eventRsvps = pgTable('event_rsvps', {
  id: serial('id').primaryKey(),
  eventId: integer('event_id')
    .references(() => events.id, { onDelete: 'cascade' })
    .notNull(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  status: text('status').default('going').notNull(),
  reminderEnabled: boolean('reminder_enabled').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const notifications = pgTable('notifications', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  kind: text('kind').notNull(),
  title: text('title').notNull(),
  body: text('body').notNull(),
  linkTab: text('link_tab').default('home').notNull(),
  isRead: boolean('is_read').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const contentReports = pgTable('content_reports', {
  id: serial('id').primaryKey(),
  reporterId: integer('reporter_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  targetType: text('target_type').notNull(),
  targetId: integer('target_id').notNull(),
  reason: text('reason').notNull(),
  status: text('status').default('open').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const auditLogs = pgTable('audit_logs', {
  id: serial('id').primaryKey(),
  actorId: integer('actor_id').references(() => users.id, { onDelete: 'set null' }),
  action: text('action').notNull(),
  targetType: text('target_type').notNull(),
  targetId: integer('target_id'),
  details: text('details').default('').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const platformCategories = pgTable('platform_categories', {
  id: serial('id').primaryKey(),
  name: text('name').notNull().unique(),
  description: text('description').default('').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
  memberships: many(communityMemberships),
  posts: many(posts),
  projects: many(projects),
  notifications: many(notifications),
}));

export const communitiesRelations = relations(communities, ({ many }) => ({
  memberships: many(communityMemberships),
  posts: many(posts),
  projects: many(projects),
  events: many(events),
}));

export const communityMembershipsRelations = relations(communityMemberships, ({ one }) => ({
  community: one(communities, {
    fields: [communityMemberships.communityId],
    references: [communities.id],
  }),
  user: one(users, {
    fields: [communityMemberships.userId],
    references: [users.id],
  }),
}));

export const postsRelations = relations(posts, ({ one, many }) => ({
  author: one(users, {
    fields: [posts.authorId],
    references: [users.id],
  }),
  community: one(communities, {
    fields: [posts.communityId],
    references: [communities.id],
  }),
  comments: many(postComments),
  reactions: many(postReactions),
}));

export const projectsRelations = relations(projects, ({ one, many }) => ({
  owner: one(users, {
    fields: [projects.ownerId],
    references: [users.id],
  }),
  community: one(communities, {
    fields: [projects.communityId],
    references: [communities.id],
  }),
  collaborations: many(projectCollaborations),
}));
