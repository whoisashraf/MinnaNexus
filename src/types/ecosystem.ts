export type NavTab =
  | 'home'
  | 'discover'
  | 'communities'
  | 'exchange'
  | 'projects'
  | 'profile'
  | 'events'
  | 'graph'
  | 'analytics'
  | 'admin';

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

export interface PublicUser {
  id: number;
  fullName: string;
  username: string;
  avatarUrl: string | null;
  department: string;
  academicLevel: string;
  bio: string;
  interests: string[];
  skills: string[];
  learning: string[];
  certifications: CertificationItem[];
  collaborationInterests: string[];
  socialLinks: SocialLinks;
  role: string;
  isSuspended: boolean;
  isDemo: boolean;
  createdAt: string;
  communities?: Array<{ id: number; name: string; slug: string }>;
  connectionStatus?: {
    id: number;
    requesterId: number;
    recipientId: number;
    kind: string;
    status: string;
  } | null;
}

export interface NotificationItem {
  id: number;
  kind: string;
  title: string;
  body: string;
  linkTab: NavTab;
  isRead: boolean;
  createdAt: string;
}

export interface ViewerProfile extends PublicUser {
  uid: string;
  email: string;
  notificationPrefs: NotificationPrefs;
  notifications: NotificationItem[];
}

export interface CommunityMember {
  id: number;
  communityId: number;
  userId: number;
  role: string;
  status: string;
  isFollowing: boolean;
  user: PublicUser | null;
}

export interface CommunityCollaboration {
  id: number;
  sourceCommunityId: number;
  targetCommunityId: number;
  sourceName: string;
  targetName: string;
  title: string;
  initiativeType: string;
  description: string;
  status: string;
  createdAt: string;
}

export interface CommunityItem {
  id: number;
  slug: string;
  name: string;
  category: string;
  description: string;
  mission: string;
  logoInitials: string;
  coverUrl: string | null;
  membershipRequirements: string;
  requiresApproval: boolean;
  externalLinks: {
    whatsapp?: string;
    telegram?: string;
    website?: string;
    github?: string;
  };
  learningResources: Array<{ title: string; url: string; type: string }>;
  verificationStatus: string;
  isFeatured: boolean;
  isDemo: boolean;
  memberCount: number;
  followerCount: number;
  pendingCount: number;
  viewerMembership: {
    id: number;
    role: string;
    status: string;
    isFollowing: boolean;
  } | null;
  canManage: boolean;
  members: CommunityMember[];
  pendingRequests: CommunityMember[];
  collaborations: CommunityCollaboration[];
}

export interface PostComment {
  id: number;
  postId: number;
  authorId: number;
  parentCommentId: number | null;
  body: string;
  createdAt: string;
  author: PublicUser | null;
}

export interface PostItem {
  id: number;
  authorId: number;
  communityId: number | null;
  postType: string;
  category: string;
  title: string;
  body: string;
  tags: string[];
  convertedProjectId: number | null;
  isDemo: boolean;
  createdAt: string;
  author: PublicUser | null;
  community: { id: number; name: string; slug: string } | null;
  comments: PostComment[];
  counts: {
    upvotes: number;
    insightful: number;
    bookmarks: number;
    comments: number;
  };
  viewerReactions: string[];
}

export interface ProjectCollaborationItem {
  id: number;
  projectId: number;
  userId: number;
  roleRequested: string;
  pitch: string;
  status: string;
  createdAt: string;
  user: PublicUser | null;
}

export interface ProjectItem {
  id: number;
  ownerId: number;
  communityId: number | null;
  name: string;
  description: string;
  problemStatement: string;
  proposedSolution: string;
  category: string;
  technologies: string[];
  neededSkills: string[];
  repoUrl: string;
  demoUrl: string;
  mediaUrl: string | null;
  status: string;
  seekingContributors: boolean;
  isDemo: boolean;
  createdAt: string;
  owner: PublicUser | null;
  community: { id: number; name: string; slug: string } | null;
  contributors: ProjectCollaborationItem[];
  pendingRequests: ProjectCollaborationItem[];
  pendingCount: number;
  viewerCollaboration: {
    id: number;
    status: string;
    roleRequested: string;
  } | null;
  canManage: boolean;
}

export interface EventItem {
  id: number;
  organizerCommunityId: number | null;
  createdById: number;
  title: string;
  eventType: string;
  category: string;
  description: string;
  venue: string;
  startsAt: string;
  registrationUrl: string;
  isFeatured: boolean;
  isDemo: boolean;
  organizerCommunity: { id: number; name: string; slug: string } | null;
  rsvpCount: number;
  viewerRsvp: {
    id: number;
    status: string;
    reminderEnabled: boolean;
  } | null;
}

export interface EcosystemSnapshot {
  viewer: ViewerProfile | null;
  users: PublicUser[];
  communities: CommunityItem[];
  posts: PostItem[];
  projects: ProjectItem[];
  events: EventItem[];
  categories: Array<{ id: number; name: string; description: string }>;
  collaborations: CommunityCollaboration[];
  recommendations: {
    people: Array<{ user: PublicUser; score: number; reason: string }>;
    communities: Array<{ community: CommunityItem; score: number; reason: string }>;
    projects: Array<{ project: ProjectItem; score: number; reason: string }>;
    events: EventItem[];
    discussions: PostItem[];
  };
  incomingConnections: Array<{
    id: number;
    requesterId: number;
    kind: string;
    status: string;
    requester: PublicUser | null;
  }>;
}

export interface GraphNode {
  id: string;
  entityId: number | string;
  label: string;
  kind: 'person' | 'community' | 'project' | 'technology' | 'interest';
  subtitle: string;
  verified?: boolean;
  isDemo?: boolean;
}

export interface GraphEdge {
  source: string;
  target: string;
  relationship: string;
}

export interface AnalyticsData {
  totals: {
    users: number;
    activeCommunities: number;
    pendingCommunities: number;
    projects: number;
    openProjects: number;
    collaborationRequests: number;
    acceptedCollaborations: number;
    discussions: number;
    totalComments: number;
    events: number;
    eventRsvps: number;
  };
  communityDistribution: Array<{
    id: number;
    name: string;
    category: string;
    members: number;
    verified: boolean;
  }>;
  popularCategories: Array<{ name: string; count: number }>;
  emergingInterests: Array<{ name: string; count: number }>;
  activeDiscussions: Array<{
    id: number;
    title: string;
    category: string;
    postType: string;
    commentCount: number;
  }>;
  departmentBreakdown: Array<{
    department: string;
    builders: number;
  }>;
  skillSupplyVsDemand: Array<{
    skill: string;
    knownBy: number;
    learningBy: number;
    neededByProjects: number;
  }>;
  projectPipeline: Array<{
    status: string;
    count: number;
  }>;
  postActivityByType: Array<{
    postType: string;
    count: number;
  }>;
}
