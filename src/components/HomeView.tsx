import React, { useState } from 'react';
import { ArrowRight, Calendar, Compass, FolderGit2, Network, Users } from 'lucide-react';
import { useEcosystem } from '../context/AuthContext';
import { UserAvatar } from './UserAvatar';

export const HomeView: React.FC = () => {
  const {
    ecosystem,
    setActiveTab,
    setSelectedCommunityId,
    setSelectedProjectId,
    setSelectedPersonId,
  } = useEcosystem();

  const [heroImgFailed, setHeroImgFailed] = useState(false);

  if (!ecosystem) return null;

  const { users, communities, projects, posts, events, recommendations, viewer } = ecosystem;
  const verifiedCount = communities.filter((c) => c.verificationStatus === 'verified').length;
  const upcomingEventsCount = events.filter(
    (e) => new Date(e.startsAt).getTime() >= Date.now() - 86400000
  ).length;

  return (
    <div className="space-y-10">
      {/* Editorial Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <p className="text-xs font-medium text-teal-800">
              Federal University of Technology, Minna · Gidan Kwano &amp; Bosso
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 leading-[1.15]">
              One connected commons for FUT Minna&apos;s builders, communities, and research.
            </h1>
            <p className="text-base text-slate-600 leading-relaxed max-w-2xl">
              Discover verified student communities beyond scattered group chats, find collaborators with
              complementary skills, preserve technical discussions, and map how innovation connects across
              faculties.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => setActiveTab('discover')}
              className="px-5 py-2.5 rounded-lg bg-teal-700 text-white text-sm font-semibold hover:bg-teal-800 transition-colors inline-flex items-center gap-2 whitespace-nowrap"
            >
              <span>Explore Discover Engine</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('graph')}
              className="px-4 py-2.5 rounded-lg border border-slate-200 bg-white text-slate-800 text-sm font-medium hover:bg-slate-50 transition-colors inline-flex items-center gap-2 whitespace-nowrap"
            >
              <Network className="w-4 h-4 text-teal-700" />
              <span>Open Ecosystem Graph</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 relative rounded-xl overflow-hidden border border-slate-200 min-h-[240px] bg-slate-900">
          {!heroImgFailed ? (
            <img
              src="/src/assets/images/futminna_campus_hub_1796382949420.jpg"
              alt="FUT Minna technology builders collaborating on campus"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="w-full h-full lg:h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-slate-800 to-teal-950 flex items-center justify-center p-8 text-slate-200">
              <span className="font-display text-xl font-semibold">FUT Minna Innovation Commons</span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent flex flex-col justify-end p-5">
            <p className="text-xs text-slate-200">
              Cross-faculty engineering, AI research, cybersecurity, and civic design
            </p>
          </div>
        </div>
      </section>

      {/* Full-Width 4-Column KPI Strip */}
      <section aria-label="Ecosystem Snapshot" className="bg-white border border-slate-200 rounded-xl grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
        <div className="p-5">
          <div className="text-xs text-slate-500">Registered Builders</div>
          <div className="font-mono tabular-nums text-2xl font-semibold text-slate-900 mt-1">
            {users.length}
          </div>
          <div className="text-xs text-slate-500 mt-1">Across departments &amp; levels</div>
        </div>
        <div className="p-5">
          <div className="text-xs text-slate-500">Verified Communities</div>
          <div className="font-mono tabular-nums text-2xl font-semibold text-slate-900 mt-1">
            {verifiedCount}
          </div>
          <div className="text-xs text-slate-500 mt-1">{communities.length} total directories</div>
        </div>
        <div className="p-5">
          <div className="text-xs text-slate-500">Active Projects</div>
          <div className="font-mono tabular-nums text-2xl font-semibold text-slate-900 mt-1">
            {projects.length}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {projects.filter((p) => p.seekingContributors).length} seeking contributors
          </div>
        </div>
        <div className="p-5">
          <div className="text-xs text-slate-500">Upcoming Events</div>
          <div className="font-mono tabular-nums text-2xl font-semibold text-slate-900 mt-1">
            {upcomingEventsCount}
          </div>
          <div className="text-xs text-slate-500 mt-1">Workshops, hackathons &amp; grants</div>
        </div>
      </section>

      {/* Personalized Discovery Recommendations */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-slate-900">
              {viewer ? `Recommended for ${viewer.fullName.split(' ')[0]}` : 'Recommended across the ecosystem'}
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Matched from shared interests, complementary skills, and active collaboration needs.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('discover')}
            className="text-xs font-semibold text-teal-700 hover:text-teal-800 whitespace-nowrap shrink-0"
          >
            View all discovery
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* People */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900">Complementary Builders</h3>
                <Compass className="w-4 h-4 text-slate-400" />
              </div>
              <div className="divide-y divide-slate-100">
                {recommendations.people.slice(0, 3).map(({ user, reason }) => (
                  <button
                    key={user.id}
                    type="button"
                    onClick={() => {
                      setSelectedPersonId(user.id);
                      setActiveTab('discover');
                    }}
                    className="w-full py-3 first:pt-0 last:pb-0 flex items-start gap-3 text-left hover:opacity-80 transition-opacity"
                  >
                    <UserAvatar name={user.fullName} avatarUrl={user.avatarUrl} size="sm" />
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-900 truncate">{user.fullName}</div>
                      <div className="text-xs text-slate-500 truncate">
                        {user.department} · {user.academicLevel}
                      </div>
                      <div className="text-xs text-teal-700 mt-0.5 line-clamp-1">{reason}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('discover')}
              className="text-xs font-medium text-slate-600 hover:text-slate-900 text-left pt-2 border-t border-slate-100"
            >
              Find collaborators →
            </button>
          </div>

          {/* Communities */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900">Communities to Explore</h3>
                <Users className="w-4 h-4 text-slate-400" />
              </div>
              <div className="divide-y divide-slate-100">
                {recommendations.communities.slice(0, 3).map(({ community, reason }) => (
                  <button
                    key={community.id}
                    type="button"
                    onClick={() => {
                      setSelectedCommunityId(community.id);
                      setActiveTab('communities');
                    }}
                    className="w-full py-3 first:pt-0 last:pb-0 text-left hover:opacity-80 transition-opacity"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium text-slate-900 truncate">
                        {community.name}
                      </span>
                      <span className="text-xs font-mono tabular-nums text-slate-500 shrink-0">
                        {community.memberCount} members
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {community.category} ·{' '}
                      {community.verificationStatus === 'verified' ? 'Verified' : 'Pending'}
                      {community.isDemo ? ' · Demo' : ''}
                    </div>
                    <div className="text-xs text-teal-700 mt-0.5">{reason}</div>
                  </button>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('communities')}
              className="text-xs font-medium text-slate-600 hover:text-slate-900 text-left pt-2 border-t border-slate-100"
            >
              Browse community directory →
            </button>
          </div>

          {/* Projects */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900">Projects Seeking Contributors</h3>
                <FolderGit2 className="w-4 h-4 text-slate-400" />
              </div>
              <div className="divide-y divide-slate-100">
                {recommendations.projects.slice(0, 3).map(({ project, reason }) => (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => {
                      setSelectedProjectId(project.id);
                      setActiveTab('projects');
                    }}
                    className="w-full py-3 first:pt-0 last:pb-0 text-left hover:opacity-80 transition-opacity"
                  >
                    <div className="text-sm font-medium text-slate-900 truncate">{project.name}</div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {project.category} · {project.technologies.slice(0, 3).join(', ')}
                    </div>
                    <div className="text-xs text-teal-700 mt-0.5">{reason}</div>
                  </button>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('projects')}
              className="text-xs font-medium text-slate-600 hover:text-slate-900 text-left pt-2 border-t border-slate-100"
            >
              Explore project showcase →
            </button>
          </div>
        </div>
      </section>

      {/* Activity Feed & Upcoming Events Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900">
                Recent Knowledge Exchange
              </h2>
              <p className="text-xs text-slate-500">
                Questions, project proposals, and technical notes preserved for search
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('exchange')}
              className="text-xs font-semibold text-teal-700 hover:text-teal-800 whitespace-nowrap"
            >
              Open Exchange
            </button>
          </div>

          <div className="divide-y divide-slate-200">
            {posts.slice(0, 4).map((post) => (
              <div key={post.id} className="py-4 first:pt-1 last:pb-1 space-y-1.5">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-medium text-teal-800">{post.postType}</span>
                  <span aria-hidden="true">·</span>
                  <span>{post.category}</span>
                  {post.community && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{post.community.name}</span>
                    </>
                  )}
                  {post.isDemo && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>Demo</span>
                    </>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('exchange')}
                  className="text-left text-sm font-semibold text-slate-900 hover:text-teal-800 transition-colors"
                >
                  {post.title}
                </button>
                <p className="text-xs text-slate-600 line-clamp-2">{post.body}</p>
                <div className="text-xs text-slate-500 font-mono tabular-nums pt-0.5">
                  {post.author?.fullName} · {post.counts.upvotes} upvotes · {post.counts.comments} replies
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900">
                Upcoming Events &amp; Opportunities
              </h2>
              <p className="text-xs text-slate-500">Workshops, hackathons, grants, and fellowships</p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('events')}
              className="text-xs font-semibold text-teal-700 hover:text-teal-800 whitespace-nowrap"
            >
              All Events
            </button>
          </div>

          <div className="divide-y divide-slate-200">
            {recommendations.events.slice(0, 4).map((ev) => (
              <div key={ev.id} className="py-3.5 first:pt-1 last:pb-1 space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="font-medium text-slate-700">{ev.eventType}</span>
                  <span className="font-mono tabular-nums">
                    {new Date(ev.startsAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('events')}
                  className="text-left text-sm font-semibold text-slate-900 hover:text-teal-800 transition-colors"
                >
                  {ev.title}
                </button>
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <Calendar className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{ev.venue}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
