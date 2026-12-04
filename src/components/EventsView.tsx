import React, { useMemo, useState } from 'react';
import { BellRing, Calendar, ExternalLink, MapPin, Plus, Share2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEcosystem } from '../context/AuthContext';
import { apiFetch } from '../lib/api';
import { EyebrowTag, PLAYFUL_EASE, PosterButton, PosterReveal, StickerBadge } from './PosterPrimitives';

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
  const [formError, setFormError] = useState(false);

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
    if (!title.trim() || !venue.trim() || !startsAt || !description.trim()) {
      setFormError(true);
      setTimeout(() => setFormError(false), 400);
      return;
    }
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
      setFormError(true);
      setTimeout(() => setFormError(false), 400);
      showToast(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-10">
      {/* Header Poster Band */}
      <section className="bg-[#eee1c0] text-[#25221c] border border-[#25221c] rounded-[12px] p-6 md:p-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <EyebrowTag fill="white">Events &amp; Opportunities</EyebrowTag>
            <h1 className="poster-h2 text-[#25221c]">CAMPUS CALENDAR</h1>
            <p className="text-[14px] md:text-[15px] text-[#25221c]/80 max-w-[58ch]">
              Workshops, hackathons, fellowships, scholarships, and research calls across FUT Minna.
            </p>
          </div>
          {canPublishEvent && (
            <PosterButton
              variant="primary"
              onClick={() => setCreateOpen(true)}
              className="!h-[48px] !px-6"
            >
              <Plus className="w-4 h-4" />
              <span>Publish Event</span>
            </PosterButton>
          )}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {(
              [
                { id: 'upcoming', label: 'Upcoming' },
                { id: 'past', label: 'Previous Events' },
              ] as const
            ).map((tab) => {
              const active = timeScope === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setTimeScope(tab.id)}
                  className={`relative h-[40px] px-5 rounded-[100px] border border-[#25221c] text-[12px] uppercase tracking-[0.06em] font-semibold transition-colors cursor-pointer overflow-hidden ${
                    active
                      ? 'text-[#25221c]'
                      : 'bg-[#fefefe] text-[#25221c] hover:bg-[#1c1c1c] hover:text-[#fefefe]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="events-time-pill"
                      transition={{ duration: 0.22, ease: PLAYFUL_EASE }}
                      className="absolute inset-0 bg-[#d5a236] -z-0"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <select
            aria-label="Filter by event type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="poster-input px-4 sm:min-w-[260px]"
          >
            {EVENT_TYPES.map((t) => (
              <option key={t} value={t}>
                {t === 'All' ? 'All Event & Opportunity Types' : t}
              </option>
            ))}
          </select>
        </div>
      </section>

      {filteredEvents.length === 0 ? (
        <div className="border border-[var(--ink-border)] rounded-[12px] p-12 text-center space-y-3">
          <p className="text-[14px] text-[var(--ink-muted)]">
            No events match this timeframe or category.
          </p>
          <button
            type="button"
            onClick={() => {
              setTimeScope('upcoming');
              setTypeFilter('All');
            }}
            className="h-[40px] px-5 rounded-[100px] border border-[var(--ink-border)] text-[12px] uppercase tracking-[0.06em] font-semibold cursor-pointer"
          >
            Show all upcoming
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredEvents.map((ev, idx) => (
            <PosterReveal key={ev.id} delay={Math.min(idx * 0.05, 0.25)}>
              <article
                className={`border border-[var(--ink-border)] rounded-[12px] p-6 md:p-7 flex flex-col justify-between gap-5 h-full ${
                  ev.isFeatured
                    ? 'bg-[#eee1c0] text-[#25221c] border-[#25221c]'
                    : 'bg-[var(--bg-page)]'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="poster-eyebrow text-[#445ee9]">{ev.eventType}</span>
                      <span
                        className={`text-[11px] ${
                          ev.isFeatured ? 'text-[#25221c]/65' : 'text-[var(--ink-caption)]'
                        }`}
                      >
                        · {ev.category}
                      </span>
                      {ev.isFeatured && (
                        <StickerBadge color="gold" rotate={-2}>
                          Featured
                        </StickerBadge>
                      )}
                      {ev.isDemo && (
                        <StickerBadge color="coral" rotate={2}>
                          Demo
                        </StickerBadge>
                      )}
                    </div>
                    <span className="px-3 py-1 rounded-full border border-[#25221c] bg-[#fefefe] text-[#25221c] text-[11px] font-mono tabular-nums font-bold shrink-0">
                      {new Date(ev.startsAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  </div>

                  <h2 className="poster-statement text-[28px]">{ev.title}</h2>
                  <p
                    className={`text-[14px] leading-[1.6] max-w-[56ch] ${
                      ev.isFeatured ? 'text-[#25221c]/80' : 'text-[var(--ink-muted)]'
                    }`}
                  >
                    {ev.description}
                  </p>

                  <div
                    className={`pt-2 space-y-1.5 text-[13px] ${
                      ev.isFeatured ? 'text-[#25221c]/80' : 'text-[var(--ink-muted)]'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      <span>{ev.venue}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 shrink-0" />
                      <span className="font-mono tabular-nums text-[12px]">
                        {new Date(ev.startsAt).toLocaleString(undefined, {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}
                      </span>
                    </div>
                    {ev.organizerCommunity && (
                      <div
                        className={`text-[11px] uppercase tracking-[0.08em] font-semibold pt-1 ${
                          ev.isFeatured ? 'text-[#25221c]/70' : 'text-[var(--ink-caption)]'
                        }`}
                      >
                        Hosted by {ev.organizerCommunity.name}
                      </div>
                    )}
                  </div>
                </div>

                <div
                  className={`pt-4 border-t flex flex-wrap items-center justify-between gap-3 ${
                    ev.isFeatured ? 'border-[#25221c]/15' : 'border-[var(--ink-divider)]'
                  }`}
                >
                  <span
                    className={`text-[11px] font-mono tabular-nums uppercase tracking-[0.06em] ${
                      ev.isFeatured ? 'text-[#25221c]/70' : 'text-[var(--ink-caption)]'
                    }`}
                  >
                    {ev.rsvpCount} registered
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    {ev.registrationUrl && (
                      <a
                        href={ev.registrationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="h-[36px] px-3.5 rounded-[100px] border border-[#25221c] bg-[#fefefe] text-[#25221c] text-[11px] uppercase tracking-[0.06em] font-semibold hover:bg-[#d5a236] inline-flex items-center gap-1.5 transition-colors"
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
                      className="w-[36px] h-[36px] rounded-full border border-[#25221c] bg-[#fefefe] text-[#25221c] hover:bg-[#d5a236] inline-flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                    </button>
                    {ev.viewerRsvp ? (
                      <button
                        type="button"
                        onClick={() => handleRsvp(ev.id, 'going', true)}
                        className="h-[36px] px-4 rounded-[100px] bg-[#d5a236] text-[#25221c] border border-[#25221c] text-[11px] uppercase tracking-[0.06em] font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <BellRing className="w-3.5 h-3.5" />
                        <span>{ev.viewerRsvp.status}</span>
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => handleRsvp(ev.id, 'interested')}
                          className="h-[36px] px-3.5 rounded-[100px] border border-[#25221c] bg-[#fefefe] text-[#25221c] text-[11px] uppercase tracking-[0.06em] font-semibold hover:bg-[#eee1c0] cursor-pointer transition-colors"
                        >
                          Interested
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRsvp(ev.id, 'going')}
                          className="h-[36px] px-4 rounded-[100px] bg-[#1c1c1c] text-[#fefefe] border border-[#25221c] text-[11px] uppercase tracking-[0.06em] font-semibold hover:bg-[#d5a236] hover:text-[#25221c] cursor-pointer transition-colors"
                        >
                          RSVP
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </article>
            </PosterReveal>
          ))}
        </div>
      )}

      {/* Publish Event Modal */}
      <AnimatePresence>
        {createOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#25221c]/65 flex items-center justify-center p-4"
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.28, ease: PLAYFUL_EASE }}
              onSubmit={handleCreateEvent}
              className={`bg-[#eee1c0] text-[#25221c] border border-[#25221c] rounded-[12px] max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 md:p-8 space-y-5 ${
                formError ? 'animate-error-shake' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="poster-eyebrow text-[#e85d4a]">Calendar Submission</span>
                  <h2 className="poster-statement text-[28px] mt-1">PUBLISH EVENT</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  aria-label="Close modal"
                  className="w-9 h-9 rounded-full border border-[#25221c] bg-[#fefefe] inline-flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4 text-[#25221c]" />
                </button>
              </div>

              <div className="space-y-3.5">
                <div>
                  <label className="block poster-eyebrow text-[#25221c] mb-1.5">Title</label>
                  <input
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="poster-input w-full px-3.5"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block poster-eyebrow text-[#25221c] mb-1.5">Type</label>
                    <select
                      value={eventType}
                      onChange={(e) => setEventType(e.target.value)}
                      className="poster-input w-full px-3"
                    >
                      {EVENT_TYPES.filter((t) => t !== 'All').map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block poster-eyebrow text-[#25221c] mb-1.5">Category</label>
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
                </div>

                <div>
                  <label className="block poster-eyebrow text-[#25221c] mb-1.5">
                    Organizing Community
                  </label>
                  <select
                    value={organizerCommunityId}
                    onChange={(e) => setOrganizerCommunityId(e.target.value)}
                    className="poster-input w-full px-3"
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
                    <label className="block poster-eyebrow text-[#25221c] mb-1.5">Venue</label>
                    <input
                      required
                      value={venue}
                      onChange={(e) => setVenue(e.target.value)}
                      className="poster-input w-full px-3.5"
                    />
                  </div>
                  <div>
                    <label className="block poster-eyebrow text-[#25221c] mb-1.5">
                      Date &amp; Time
                    </label>
                    <input
                      required
                      type="datetime-local"
                      value={startsAt}
                      onChange={(e) => setStartsAt(e.target.value)}
                      className="poster-input w-full px-3.5"
                    />
                  </div>
                </div>

                <div>
                  <label className="block poster-eyebrow text-[#25221c] mb-1.5">Description</label>
                  <textarea
                    required
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="poster-textarea w-full p-3.5"
                  />
                </div>

                <div>
                  <label className="block poster-eyebrow text-[#25221c] mb-1.5">
                    External Registration URL (Optional)
                  </label>
                  <input
                    type="url"
                    value={registrationUrl}
                    onChange={(e) => setRegistrationUrl(e.target.value)}
                    placeholder="https://..."
                    className="poster-input w-full px-3.5"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="h-[46px] px-5 rounded-[100px] border border-[#25221c] bg-[#fefefe] text-[#25221c] text-[12px] uppercase tracking-[0.06em] font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <PosterButton
                  type="submit"
                  variant="primary"
                  disabled={submitting}
                  className="!h-[46px] !px-6"
                >
                  <span>{submitting ? 'Publishing...' : 'Publish Event'}</span>
                </PosterButton>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
