import React, { useMemo, useState } from 'react';
import { BellRing, Calendar, ExternalLink, MapPin, Plus, Share2, X } from 'lucide-react';
import { useEcosystem } from '../context/AuthContext';
import { apiFetch } from '../lib/api';

const EVENT_TYPES = [
  'All',
  'Workshop',
  'Hackathon',
  'Conference',
  'Seminar',
  'Meetup',
  'Bootcamp',
  'Competition',
  'Scholarship',
  'Internship',
  'Research Opportunity',
];

export const EventsView: React.FC = () => {
  const { ecosystem, requireSignIn, refreshEcosystem, showToast } = useEcosystem();

  const [timeScope, setTimeScope] = useState<'upcoming' | 'past'>('upcoming');
  const [typeFilter, setTypeFilter] = useState('All');
  const [createOpen, setCreateOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [eventType, setEventType] = useState('Workshop');
  const [category, setCategory] = useState('Web & Cloud Engineering');
  const [organizerCommunityId, setOrganizerCommunityId] = useState('');
  const [venue, setVenue] = useState('Gidan Kwano Campus');
  const [startsAt, setStartsAt] = useState('');
  const [description, setDescription] = useState('');
  const [registrationUrl, setRegistrationUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const filteredEvents = useMemo(() => {
    if (!ecosystem) return [];
    const now = Date.now() - 86400000;
    return ecosystem.events.filter((e) => {
      const ts = new Date(e.startsAt).getTime();
      if (timeScope === 'upcoming' && ts < now) return false;
      if (timeScope === 'past' && ts >= now) return false;
      if (typeFilter !== 'All' && e.eventType !== typeFilter) return false;
      return true;
    });
  }, [ecosystem, timeScope, typeFilter]);

  if (!ecosystem) return null;

  const manageableCommunities = ecosystem.communities.filter((c) => c.canManage);
  const canPublishEvent =
    ecosystem.viewer?.role === 'admin' || manageableCommunities.length > 0;

  const handleRsvp = async (eventId: number, status: 'going' | 'interested', remove = false) => {
    if (!requireSignIn()) return;
    try {
      await apiFetch(`/api/events/${eventId}/rsvp`, {
        method: 'POST',
        body: JSON.stringify({ status, remove, reminderEnabled: true }),
      });
      showToast(remove ? 'RSVP removed' : `Marked as ${status}`);
      await refreshEcosystem();
    } catch (err: any) {
      showToast(err.message);
    }
  };

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requireSignIn()) return;
    setSubmitting(true);
    try {
      await apiFetch('/api/events', {
        method: 'POST',
        body: JSON.stringify({
          title,
          eventType,
          category,
          organizerCommunityId: organizerCommunityId ? Number(organizerCommunityId) : null,
          venue,
          startsAt,
          description,
          registrationUrl,
        }),
      });
      setCreateOpen(false);
      setTitle('');
      setDescription('');
      setRegistrationUrl('');
      showToast('Event published to hub');
      await refreshEcosystem();
    } catch (err: any) {
      showToast(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              Events &amp; Opportunities Hub
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Workshops, hackathons, fellowships, scholarships, and research calls across FUT Minna.
            </p>
          </div>
          {canPublishEvent && (
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="px-4 py-2.5 rounded-lg bg-teal-700 text-white text-xs font-semibold hover:bg-teal-800 inline-flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Publish Event</span>
            </button>
          )}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
            <button
              type="button"
              onClick={() => setTimeScope('upcoming')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md ${
                timeScope === 'upcoming' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Upcoming
            </button>
            <button
              type="button"
              onClick={() => setTimeScope('past')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md ${
                timeScope === 'past' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Previous Events
            </button>
          </div>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm"
          >
            {EVENT_TYPES.map((t) => (
              <option key={t} value={t}>
                {t === 'All' ? 'All Event & Opportunity Types' : t}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filteredEvents.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
          No events found for this filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredEvents.map((ev) => (
            <div
              key={ev.id}
              className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span>
                    <span className="font-medium text-teal-800">{ev.eventType}</span> ·{' '}
                    {ev.category}
                    {ev.isFeatured ? ' · Featured' : ''}
                    {ev.isDemo ? ' · Demo' : ''}
                  </span>
                  <span className="font-mono tabular-nums">
                    {new Date(ev.startsAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </span>
                </div>

                <h2 className="font-display text-lg font-semibold text-slate-900">{ev.title}</h2>
                <p className="text-xs text-slate-600 leading-relaxed">{ev.description}</p>

                <div className="pt-2 space-y-1 text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{ev.venue}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="font-mono tabular-nums">
                      {new Date(ev.startsAt).toLocaleString(undefined, {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </span>
                  </div>
                  {ev.organizerCommunity && (
                    <div className="text-xs text-slate-500">
                      Organized by {ev.organizerCommunity.name}
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-mono tabular-nums text-slate-500">
                  {ev.rsvpCount} registered
                </span>
                <div className="flex items-center gap-2">
                  {ev.registrationUrl && (
                    <a
                      href={ev.registrationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1"
                    >
                      <span>Link</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={async () => {
                      if (navigator.clipboard) {
                        await navigator.clipboard.writeText(`${ev.title} — ${ev.venue}`);
                        showToast('Event details copied');
                      }
                    }}
                    aria-label="Share event"
                    className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                  </button>
                  {ev.viewerRsvp ? (
                    <button
                      type="button"
                      onClick={() => handleRsvp(ev.id, 'going', true)}
                      className="px-3 py-1.5 rounded-lg bg-teal-50 text-teal-800 border border-teal-200 text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <BellRing className="w-3.5 h-3.5" />
                      <span className="capitalize">{ev.viewerRsvp.status}</span>
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => handleRsvp(ev.id, 'interested')}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        Interested
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRsvp(ev.id, 'going')}
                        className="px-3 py-1.5 rounded-lg bg-teal-700 text-white text-xs font-semibold hover:bg-teal-800"
                      >
                        RSVP
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Publish Event Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/45 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateEvent}
            className="bg-white border border-slate-200 rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-slate-900">
                Publish Event or Opportunity
              </h2>
              <button type="button" onClick={() => setCreateOpen(false)}>
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Title</label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Type</label>
                  <select
                    value={eventType}
                    onChange={(e) => setEventType(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white"
                  >
                    {EVENT_TYPES.filter((t) => t !== 'All').map((t) => (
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
                  Organizing Community
                </label>
                <select
                  value={organizerCommunityId}
                  onChange={(e) => setOrganizerCommunityId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white"
                >
                  <option value="">Platform-Wide Event</option>
                  {(ecosystem.viewer?.role === 'admin'
                    ? ecosystem.communities
                    : manageableCommunities
                  ).map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Venue</label>
                  <input
                    required
                    value={venue}
                    onChange={(e) => setVenue(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Date &amp; Time
                  </label>
                  <input
                    required
                    type="datetime-local"
                    value={startsAt}
                    onChange={(e) => setStartsAt(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Description
                </label>
                <textarea
                  required
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  External Registration URL (Optional)
                </label>
                <input
                  type="url"
                  value={registrationUrl}
                  onChange={(e) => setRegistrationUrl(e.target.value)}
                  placeholder="https://..."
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
                {submitting ? 'Publishing...' : 'Publish Event'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
