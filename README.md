# MinnaNexus — FUT Minna Digital Technology Ecosystem & Collaboration Platform

MinnaNexus is a centralized, intelligent, and interactive digital ecosystem built for the **Federal University of Technology, Minna (FUT Minna)**. It brings together technology enthusiasts, developers, designers, researchers, innovators, and student tech communities across Gidan Kwano and Bosso into one interconnected environment.

## Vision & Problem Statement

Technology activity across campus is often fragmented across disconnected WhatsApp groups, Telegram channels, and ad-hoc social threads—causing valuable discussions, projects, events, and collaboration opportunities to get lost.

MinnaNexus unifies these communities without forcing them to abandon their existing chat channels:

- **Eliminate Fragmentation**: Provide a single verified directory of FUT Minna tech communities with direct links to their active WhatsApp, Telegram, and GitHub channels.
- **Intelligent Discovery**: Surface relevant communities, complementary builders, open projects, discussions, and upcoming events based on skills, interests, and affiliations.
- **Ideas to Active Projects**: Preserve technical discussions and research questions in a searchable Knowledge Exchange, and convert proposals directly into collaborative projects.
- **Interactive Ecosystem Graph**: Visualize verified relationships across people, communities, projects, technologies, and domain interests using a force-directed network map.

## Core Capabilities

- **Builder Identities & Profiles**: Customizable profiles communicating what each member knows, is currently learning, is building, certifications, social links, and collaboration interests.
- **Community Directory & Management**: Dedicated community workspaces with mission statements, membership requirements, approval workflows, learning resources, external channel links, and cross-community joint initiatives.
- **Ecosystem Discovery Engine**: Search and filter across people, communities, projects, discussions, and events, paired with personalized recommendations.
- **Idea Exchange & Knowledge Commons**: Structured posts (`Idea`, `Technical Question`, `Research Discussion`, `Project Proposal`, `Collaboration Request`, `Learning Resource`, `Technical Discovery`, `Announcement`) with threaded replies, reactions, bookmarks, reporting, and one-click conversion into active projects.
- **Project Showcase & Team Formation**: Problem/solution breakdowns, technology stacks, open contributor skill needs, collaboration applications, and owner applicant review.
- **Events & Opportunities Hub**: Workshops, hackathons, seminars, bootcamps, competitions, scholarships, internships, and research calls with RSVP tracking.
- **Interactive Ecosystem Graph**: D3-powered force-directed relationship explorer with entity filtering, search highlighting, zoom/pan, and node-to-profile navigation.
- **Analytics & Administration**: Live ecosystem metrics, community verification queue, content moderation, category management, and administrative audit logs.

> **Demonstration Data Notice**: Initial seeded listings are clearly labeled as demonstration data to distinguish sample records from verified live community entries.

## Architecture & Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Lucide Icons, D3.js
- **Backend**: Express (`server.ts`) serving REST API routes and Vite middleware in development
- **Database & ORM**: PostgreSQL (Cloud SQL) with Drizzle ORM (`src/db/schema.ts`)
- **Authentication**: Firebase Authentication (Google Sign-In) with server-side ID token verification (`firebase-admin`)

## Project Structure

```text
├── server.ts                  # Express server, API routes, and Vite/static entry point
├── src/
│   ├── db/
│   │   ├── schema.ts          # PostgreSQL relational schema (Drizzle ORM)
│   │   ├── index.ts           # Connection pool and Drizzle instance
│   │   └── drizzle.config.ts  # Drizzle Kit migration configuration
│   ├── lib/
│   │   ├── firebase.ts        # Client-side Firebase Auth setup
│   │   ├── firebase-admin.ts  # Server-side token verification
│   │   └── api.ts             # Authenticated API client wrapper
│   ├── middleware/
│   │   └── auth.ts            # Express auth verification middlewares
│   ├── server/
│   │   ├── dbHelpers.ts       # Queries, recommendations, graph builder, analytics
│   │   └── seedData.ts        # Idempotent demonstration dataset
│   ├── context/
│   │   └── AuthContext.tsx    # Auth and ecosystem state provider
│   └── components/            # Modular UI views (Home, Discover, Communities, Exchange, Projects, Events, Graph, Analytics, Admin, Profile)
└── package.json
```

## Running Locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables for Cloud SQL PostgreSQL (`SQL_HOST`, `SQL_DB_NAME`, `SQL_USER`, `SQL_PASSWORD`, `SQL_ADMIN_USER`, `SQL_ADMIN_PASSWORD`) and Firebase config (`firebase-applet-config.json`).
3. Start the development server on port `3000`:
   ```bash
   npm run dev
   ```
4. Build for production and start:
   ```bash
   npm run build
   npm run start
   ```
