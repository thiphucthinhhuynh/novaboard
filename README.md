# NovaBoard

[![Tech Stack](https://skillicons.dev/icons?i=ts,react,supabase,tailwind,vercel)](https://skillicons.dev)

A polished, personal Kanban task board. Create tasks, drag them across
workflow stages, and keep track of priority and due dates — all backed by a
real database with per-user data isolation, no account creation required.

## Live demo

🔗 [novaboard-kanban.vercel.app](https://novaboard-kanban.vercel.app)

## Screenshots

<!-- Captured against the live deployment with fictional sample tasks. -->

| Board view                                                                 | Mobile view                                                              |
| --------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| ![NovaBoard desktop view with four columns of sample tasks](docs/screenshots/board-desktop.png) | ![NovaBoard mobile view showing the To Do column](docs/screenshots/board-mobile.png) |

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
| Deployment     | [Vercel](https://vercel.com/)                                                                           |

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

## Security and RLS summary

- Row Level Security is enabled on `public.tasks`, the only user-owned table
- Four explicit policies (`SELECT`, `INSERT`, `UPDATE`, `DELETE`), each
  independently scoped to `auth.uid() = user_id`, rather than one combined
  policy — keeps every operation's authorization intent explicit and
  auditable
- `user_id` defaults to `auth.uid()` at the database level and is never
  included in insert payloads from the client, so there's no
  caller-provided value to spoof in the first place
- The frontend only ever uses the public anon key; a service-role key is
  never generated into client code, committed, or required
- All task input is validated with Zod before it reaches the database
- Verified with two independent anonymous guest sessions: a second guest
  cannot see, update, or delete a task owned by the first, including via
  direct REST calls that bypass the UI entirely

## Testing

67 automated tests (Vitest + React Testing Library), focused on business
logic and regressions rather than coverage percentage:

- Zod form-schema validation (trimming, length limits, required fields)
- Task-to-column mapping and status-update helpers
- Optimistic drag-and-drop update and rollback-on-failure logic
- Due-date classification (overdue / due today / due soon / upcoming /
  completed) with deterministic, mocked dates
- Search and priority filtering, including the combined case and the
  empty-board-vs-no-results decision
- Board statistics
- Form interaction behavior (validation errors, duplicate-submit
  prevention, value preservation on failure)
- Filter bar keyboard/interaction behavior

Run locally with `npm run test`.

## Responsive and accessibility highlights

- Horizontally scrollable columns on narrow screens, with the page itself
  never scrolling horizontally — only the board's column row does
- Dialogs cap their height and scroll internally so they never overflow a
  short mobile viewport
- Every drag-and-drop interaction has a keyboard-operable equivalent (a
  "Move to" select on each task card) — dragging is never required
- Visible focus outlines on every interactive element
- Due-date status is conveyed with an icon and text label, never color
  alone
- Loading and query-failure states are announced to assistive technology
  (`aria-live` / `role="alert"`); the loading skeleton respects
  `prefers-reduced-motion`

## Project structure

```
src/
  app/            App root composition
  components/     Small shared UI primitives (Dialog, Toast)
  features/
    auth/         Guest session bootstrap, loading/error gate
    board/        Column layout, drag-and-drop orchestration, empty states
    tasks/        Types, Zod schema, data access, card, form, due-date logic
    filters/      Search + priority filter logic and UI
    statistics/   Board summary counts and UI
  lib/
    env.ts        Environment variable validation
    supabase/     Supabase client + typed data-access functions
supabase/schema.sql  Database schema, indexes, and RLS policies
```

Each feature is self-contained (types, logic, and UI colocated); Supabase
is only ever imported from `lib/supabase`.

## Future improvements

- Task comments and a per-task activity timeline
- Team members and multi-assignee support
- Custom labels/tags with board filtering
- Realtime multi-tab sync via Supabase Realtime
- Code-splitting the production bundle

## Author

**Thi Phuc Thinh Huynh**

- GitHub: `<github-profile-placeholder>`
- LinkedIn: `<linkedin-profile-placeholder>`

## License

MIT License
