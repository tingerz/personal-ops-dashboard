# Personal Ops Dashboard

A keyboard-first, full-stack dashboard for managing follow-ups, tasks, and reminders from meetings, emails, and personal life admin.

![Next.js](https://img.shields.io/badge/Next.js-16-black) ![TypeScript](https://img.shields.io/badge/TypeScript-5-blue) ![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-06B6D4) ![SQLite](https://img.shields.io/badge/SQLite-Prisma-2D3748)

## Features

### Quick Capture
Type anything into the capture bar and press Enter. The system automatically:
- **Classifies** the item as a follow-up, task, or reminder
- **Detects priority** (high/medium/low) from context clues
- **Suggests deadlines** based on temporal references ("next week", "tomorrow", "before meeting")
- **Extracts contacts** from "with Sarah", "from John" patterns
- **Identifies source** (email, meeting, calendar, manual)

### Daily Summary
A glanceable "what needs attention today" view showing:
- Overdue items (with pulsing alert)
- Due today / tomorrow counts
- High priority and follow-up counts
- Top items needing attention

### Relationship View
Groups tasks by person and company:
- Auto-created contacts from capture text
- Avatar initials and company grouping
- Per-contact task list with inline actions
- Contact details panel

### Calendar View
Timeline view aligning tasks with your schedule:
- Day-by-day breakdown (7/14/30 day views)
- Calendar events alongside due tasks
- Visual priority indicators
- "Today" highlighting

### Snooze & Resurface
Intelligently manage item timing:
- Quick snooze: 2 hours, tomorrow, 3 days, next week
- Snoozed items automatically resurface when their snooze time expires
- Items re-enter the active queue seamlessly

### Keyboard-First UX
- **⌘K** / **Ctrl+K**: Focus quick capture
- **Enter**: Submit captured item
- **Escape**: Blur capture input
- **1-4**: Filter by category (All / Follow-ups / Tasks / Reminders)

## Architecture

### Tech Stack

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| Framework | Next.js 16 (App Router) | Full-stack in one project, server components, Vercel-native |
| Language | TypeScript | Type safety across full stack |
| Database | SQLite + Prisma 7 | Zero-config, single-file DB, perfect for personal tool |
| Styling | Tailwind CSS 4 | Utility-first, rapid iteration, small bundle |
| Fonts | Geist Sans/Mono | Clean, modern, designed for dashboards |

### Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── items/          # CRUD for items
│   │   │   └── [id]/       # Item-specific operations
│   │   ├── contacts/       # Contact listing
│   │   └── calendar/       # Calendar + item timeline
│   ├── calendar/           # Calendar page
│   ├── relationships/      # People & companies page
│   ├── layout.tsx          # Root layout with sidebar
│   ├── page.tsx            # Dashboard home
│   └── globals.css         # Tailwind + custom animations
├── components/
│   ├── Dashboard.tsx       # Main dashboard with filters
│   ├── DailySummary.tsx    # Today's summary card
│   ├── ItemCard.tsx        # Individual item with actions
│   ├── QuickCapture.tsx    # Capture input with shortcuts
│   └── Sidebar.tsx         # Navigation sidebar
├── lib/
│   ├── actions.ts          # Server actions (create, update, snooze)
│   ├── classifier.ts       # Rules-based NLP classifier
│   ├── db.ts               # Prisma client singleton
│   └── types.ts            # Shared TypeScript types
└── generated/
    └── prisma/             # Generated Prisma client
```

### Classification Engine

The classifier uses a rules-based approach with regex pattern matching:

1. **Category Detection**: Scans for follow-up patterns ("circle back", "check in with"), reminder patterns ("don't forget", "remind me"), defaulting to task
2. **Priority Scoring**: Detects urgency markers ("asap", "critical", "deadline") and low-priority signals ("no rush", "when you can")
3. **Date Extraction**: Parses temporal references ("tomorrow", "next week", "in 3 days", "eod") into concrete dates
4. **Contact Extraction**: Identifies names after prepositions ("with Sarah", "from John Chen")
5. **Source Detection**: Identifies context from keywords ("email", "meeting", "zoom", "calendar")

## Product Decisions & Tradeoffs

### Why SQLite over Postgres?
This is a **personal** tool. SQLite gives you:
- Zero-config setup (no Docker, no connection strings)
- Single-file database (easy backup, easy migration)
- Excellent read performance for a single-user app
- Deployable to Vercel with Turso/LiteFS if needed

**Tradeoff**: No concurrent write optimization. Fine for a personal dashboard.

### Why rules-based classification over LLM?
- **Instant**: No API latency, no rate limits, no cost
- **Predictable**: Users can learn and game the system
- **Offline**: Works without internet
- **Debuggable**: Easy to understand why something was classified a certain way

**Tradeoff**: Less nuanced than GPT-4. Can't handle ambiguous intent like "maybe check if the quarterly report is ready" (classified as task, not follow-up). Extensible — swap in an LLM later without changing the interface.

### Why client-side fetching in Dashboard?
Server components are great for initial page loads, but the dashboard needs:
- Real-time updates after creating items
- Client-side filtering without full page reloads
- Optimistic UI for status changes

**Tradeoff**: Slightly slower initial load vs. server-rendered. Worth it for interaction speed.

### Why no authentication?
Personal tool assumption — runs locally or behind your own auth. Adding NextAuth.js or Clerk is straightforward when needed.

### Keyboard-first design
Every common action is reachable without a mouse:
- Capture → Enter to submit
- Filter → number keys
- Focus → ⌘K

This optimizes for the "quickly dump something from my head" use case.

## Getting Started

### Prerequisites
- Node.js 20+
- npm

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd personal-ops-dashboard

# Install dependencies
npm install

# Set up the database
npx prisma migrate dev

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment Variables

Create a `.env` file:

```env
DATABASE_URL="file:./dev.db"
```

## Deployment

### Vercel

The app is ready for Vercel deployment. For production SQLite, consider:

1. **Turso** (recommended): Hosted SQLite with edge replication
   ```env
   DATABASE_URL="libsql://your-db.turso.io"
   ```

2. **LiteFS**: Distributed SQLite on Fly.io

3. **Switch to Postgres**: Update `prisma/schema.prisma` provider and connection string

### Build

```bash
npm run build
npm start
```

## Future Enhancements

- [ ] ICS calendar feed import (Google Calendar, Outlook)
- [ ] Email integration (Gmail API / IMAP)
- [ ] Meeting notes parser (paste meeting notes → auto-extract action items)
- [ ] LLM-powered classification (OpenAI/Anthropic for ambiguous items)
- [ ] Push notifications for due items
- [ ] Mobile-responsive PWA
- [ ] Data export (JSON, CSV)
- [ ] Recurring tasks
- [ ] Tags and custom categories
- [ ] Search with fuzzy matching

## License

MIT
