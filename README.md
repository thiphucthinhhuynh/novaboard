# NovaBoard

![Status](https://img.shields.io/badge/status-in%20development-blue)

[![Tech Stack](https://skillicons.dev/icons?i=ts,react,supabase,tailwind)](https://skillicons.dev)

A polished, personal Kanban task board. Create tasks, drag them across
workflow stages, and keep track of priority and due dates — all backed by a
real database with per-user data isolation, no account creation required.

## Status

🚧 **In development.** Anonymous guest authentication, the core task board,
and a polish/enhancements pass — search, priority filtering, due-date
indicators, and board statistics — are implemented and live-verified.
Deployment is the only milestone left. See
[docs/roadmap.md](docs/roadmap.md) for milestone-by-milestone progress.

## Feature highlights

- Instant anonymous guest session — no sign-up, no password, your board is
  private to you from the first visit
- Drag-and-drop board across **To Do → In Progress → In Review → Done**,
  with a keyboard-accessible "Move to" alternative to pointer dragging
- Create, edit, and delete tasks with title, description, priority, and due
  date
- Optimistic status updates that roll back automatically if a save fails
- Search by title and filter by priority, combinable, with a distinct
  "no results" state separate from a genuinely empty board
- Due-date indicators (overdue, due today, due soon, upcoming) using an
  icon-plus-text badge so status never depends on color alone; completed
  tasks never show as overdue
- At-a-glance board summary — total, completed, and overdue counts — that
  always reflects your full task collection, independent of active filters
- Clear loading, empty (board-level and per-column), and error states
  throughout, with retry on failed queries and inline success/error toasts
- Responsive layout — horizontally scrollable columns on small screens,
  with dialogs that stay within the viewport on short mobile screens

## Tech stack

| Category       | Technology                                                                                              |
| -------------- | ------------------------------------------------------------------------------------------------------- |
| Frontend       | [React](https://react.dev/), [TypeScript](https://www.typescriptlang.org/), [Vite](https://vitejs.dev/) |
| Styling        | [Tailwind CSS](https://tailwindcss.com/)                                                                |
| Backend & data | [Supabase](https://supabase.com/) — Postgres, anonymous auth, Row Level Security                        |
| Icons          | [Lucide React](https://lucide.dev/)                                                                     |
| Validation     | [Zod](https://zod.dev/)                                                                                 |
| Testing        | [Vitest](https://vitest.dev/), [React Testing Library](https://testing-library.com/react)               |
| Forms          | [React Hook Form](https://react-hook-form.com/)                                                        |
| Drag & drop    | [dnd-kit](https://dndkit.com/)                                                                          |
| Dates          | [date-fns](https://date-fns.org/)                                                                       |
| Deployment     | [Vercel](https://vercel.com/) — planned                                                                 |

## Screenshots

_Screenshots will be added once the UI is implemented._

| Board view    | Task detail   | Mobile view   |
| ------------- | ------------- | ------------- |
| _placeholder_ | _placeholder_ | _placeholder_ |

## Local setup

Requires Node.js 20+ (see `.nvmrc`).

```bash
# 1. Clone the repository
git clone <this-repo-url>
cd novaboard

# 2. Install dependencies
npm install

# 3. Configure environment variables (see below)
cp .env.example .env

# 4. Run the dev server
npm run dev
```

### Environment variables

Create a Supabase project, then copy `.env.example` to `.env` and fill in
your project's public values:

```bash
VITE_SUPABASE_URL=your-project-url
VITE_SUPABASE_ANON_KEY=your-anon-public-key
```

Only the public **anon** key is ever used by the frontend. The service role
key is never required and must never be committed or exposed.

Apply the database schema in [supabase/schema.sql](supabase/schema.sql) via
the Supabase SQL editor before running the app.

## Available scripts

| Script              | Description                                    |
| ------------------- | ---------------------------------------------- |
| `npm run dev`       | Start the local development server             |
| `npm run build`     | Type-check and build for production            |
| `npm run lint`      | Run ESLint                                     |
| `npm run typecheck` | Run the TypeScript compiler in check-only mode |
| `npm run test`      | Run the test suite with Vitest                 |
| `npm run format`    | Format the codebase with Prettier              |

## Architecture summary

NovaBoard is a single-page React app that talks to Supabase directly from
the client — there is no custom backend server. Supabase handles anonymous
authentication, Postgres storage, and Row Level Security, which keeps the
architecture small while still enforcing per-user data isolation at the
database layer. See [docs/architecture.md](docs/architecture.md) for the
full breakdown of data flow, component boundaries, and tradeoffs.

## Security summary

- Row Level Security is enabled on every user-owned table
- Explicit `SELECT` / `INSERT` / `UPDATE` / `DELETE` policies scope every row
  to `auth.uid()`
- The frontend only ever uses the public anon key; the service role key is
  never generated into client code or committed
- All task input is validated with Zod before it reaches the database

## Live deployment

_Link will be added once the app is deployed: `<deployment-url-placeholder>`_

## Future improvements

- Task comments and a per-task activity timeline
- Team members and multi-assignee support
- Custom labels/tags with board filtering
- Realtime multi-tab sync via Supabase Realtime

## License

MIT License
