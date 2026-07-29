# Roadmap

NovaBoard is built in small, sequential milestones. Each milestone has a
clear Definition of Done and must be reviewed before moving to the next one.
Anything not listed as in-scope is explicitly out of scope for this project
unless scope is deliberately expanded later.

**Overall status:** ✅ All four planned milestones are complete. NovaBoard
is deployed and live-verified at https://novaboard-kanban.vercel.app.

## Milestone 0 — Planning and Foundation

**Goal:** Establish the project plan, documentation, schema, and design
direction before any implementation begins.

**Scope:**
- Project naming and description
- Database schema and security model design
- Frontend architecture and design direction
- Core documentation (README, roadmap, architecture, schema)

**Definition of Done:**
- README, roadmap, architecture docs, and `schema.sql` exist and are
  internally consistent
- No application code or dependencies installed yet

**Status:** ✅ Complete

---

## Milestone 1 — Supabase Authentication and Security

**Goal:** A working Supabase project with anonymous auth and a locked-down
`tasks` table.

**Scope:**
- Create Supabase project and apply `schema.sql`
- Enable anonymous sign-in
- Enable RLS and verify policies with two separate guest sessions
- Centralized Supabase client setup in the frontend project
- Environment variable validation

**Definition of Done:**
- A fresh guest session is created automatically on first load
- Two guest sessions cannot see each other's rows (verified manually)
- No service role key present anywhere in the frontend

**Status:** ✅ Complete — live-verified. The Supabase project is live,
`schema.sql` is applied, anonymous sign-in is enabled, and a guest session
is created and restored automatically. Two-guest row isolation was
confirmed against the live database.

---

## Milestone 2 — Core Task Board

**Goal:** A functional board where tasks can be created, edited, deleted,
and viewed by column, fully persisted in Supabase.

**Scope:**
- Board layout with the four workflow columns
- Task creation and edit forms (title, description, priority, due date)
- Delete with confirmation
- Data fetching, mutation, and basic loading/error states

**Definition of Done:**
- All task CRUD operations persist correctly and reload correctly
- Loading and error states are visible and understandable

**Status:** ✅ Complete — live-verified. The board implements all four
columns (`todo` / `in_progress` / `in_review` / `done`) backed directly by
`public.tasks`, with create, edit, delete (with confirmation), and
dnd-kit drag-and-drop between columns, all persisted through the typed
data-access layer in `lib/supabase/tasks.ts`. Drag-and-drop uses an
optimistic status update with rollback on failure, and every task card
also exposes a keyboard-operable "Move to" select as an accessible
alternative to pointer dragging. Loading (skeleton), empty (board-level
and per-column), query-failure (retryable), and inline success/error
toast states are all implemented. 27 unit/interaction tests cover the Zod
form schema, column-mapping logic, optimistic rollback behavior, and
form/loading/empty states (`npm run test`).

Live-verified end-to-end against the real Supabase project (automated
browser verification): a guest can create, edit, drag between columns,
and delete a task, with every change persisting across a full page
reload; the initial empty-board state and the retryable query-failure
state both render correctly; the browser console showed no unexpected
errors. RLS isolation was verified with two independent guest sessions —
a second guest cannot see the first guest's task in the UI, and direct
REST calls attempting to read, update, or delete the first guest's task
from the second guest's session were rejected (zero rows affected),
leaving the original task unchanged.

---

## Milestone 3 — Polish, Enhancements, and Testing

**Goal:** Turn the functional board into a polished product experience and
add high-value focused enhancements.

**Scope:**
- Drag-and-drop between columns with optimistic updates and rollback
- Search by title, filter by priority
- Due-soon / overdue visual indicators
- Board statistics (total, completed, overdue)
- Empty states, skeleton loading, toast/inline feedback
- High-value unit and interaction tests

**Out of scope (optional, requires explicit approval to add):**
- Comments, activity log, team members/assignees, labels/tags, realtime
  collaboration, custom auth

**Definition of Done:**
- Drag-and-drop feels stable with clear drop targets and no lost updates on
  failure
- Search/filter/indicators/stats all work against real data
- Test suite covers schema validation, filtering logic, and due-date logic

**Status:** ✅ Complete — live-verified. Search (case-insensitive, trimmed,
title-only, no extra Supabase requests) and priority filtering compose
together, with a distinct "no tasks match your search" state separate from
the genuinely-empty-board state, and a per-column "no tasks match your
filters" message when only some columns are affected. Due dates are
classified by a single shared, tested utility
(`features/tasks/dueDate.ts`) into none / overdue / due today / due soon /
upcoming / completed, using `date-fns`'s `parseISO` so date-only values are
read as local midnight rather than shifting a day under UTC parsing;
completed tasks never show as overdue. Board statistics
(`features/statistics/statistics.ts`) always describe the full task
collection — filtering only changes what's visible, not what's counted —
and update immediately on create/edit/delete/status-change since they're
derived from the same canonical task state. 40 new tests were added (67
total) covering due-date classification, search/filter logic (including
the combined case and column mapping), the empty-vs-no-results decision,
statistics, form behavior, and filter-bar keyboard interaction.

A responsive/accessibility pass fixed a real bug found during live
verification: a flexbox `min-width: auto` default let the whole page
become horizontally scrollable (dragging the header and toolbar out of
view) instead of only the board's column row, on any viewport narrower
than the full column layout. Also added: dialogs cap their height and
scroll internally so they never overflow a short mobile viewport, the
loading skeleton respects `prefers-reduced-motion`, the loading state has
an `aria-live` announcement, and the query-failure card is marked
`role="alert"`.

Live-verified end-to-end against the real Supabase project (automated
browser verification) at desktop (1280px), tablet (768px), and mobile
(375px) widths: existing CRUD, drag-and-drop (including dnd-kit's
auto-scroll while dragging to an off-screen column), persistence, and the
keyboard-accessible "Move to" alternative all still work; search and
priority filtering (separately and combined) show the correct tasks;
clearing filters restores everything; due-date badges render correctly
and a completed task with a stale due date never shows an overdue
warning; statistics update after create/edit/delete/status-change; the
no-results and empty-board states are visually distinct; dialogs fit
within the mobile viewport; a real wheel gesture over the header cannot
pan the page horizontally at tablet/mobile widths; and the browser
console showed no unexpected errors. RLS isolation was re-verified with a
second independent guest session — it sees an empty board and direct REST
reads/deletes against the first guest's task are rejected.

---

## Milestone 4 — Deployment and Final Review

**Goal:** A deployed, publicly usable app with finished documentation.

**Scope:**
- Responsive layout pass (horizontal column scroll on small screens)
- Accessibility pass (focus states, contrast, keyboard interaction)
- Deployment to Vercel with environment variables configured
- Final documentation and README pass, screenshots added

**Definition of Done:**
- Live URL works end-to-end for a fresh anonymous visitor
- README and architecture docs reflect the final implementation

**Status:** ✅ Complete — deployed and live-verified. NovaBoard is live on
Vercel at https://novaboard-kanban.vercel.app. Pre-deployment checks all
passed (`typecheck`, `lint`, 67/67 tests, `build`), and the production
build was inspected directly (both the local build and the actual
deployed bundle): only the public Supabase project URL and anon key are
present, no service-role key or other secret is referenced anywhere in
the client, and no `localhost`-only URLs are relied on. No source changes
were required — the project was already Vercel-ready, and the app's
single route (`/`) needs no SPA-rewrite configuration for refresh to
work.

Production verification (automated browser testing against the live URL,
a fresh anonymous session): the app loads over HTTPS with no blank
screen or environment error; anonymous guest sign-in succeeds and a
refresh restores the same guest session; create, edit, delete, pointer
drag-and-drop, and the keyboard-accessible "Move to" alternative all
work, with every change persisting across a full reload; search,
priority filtering, and the combined case all show the correct tasks;
due-date badges are correct and a completed task never shows as overdue;
board statistics update correctly after every change; the no-results and
empty-board states are visually distinct; desktop (1280px), tablet
(768px), and mobile (375px, including dialogs staying within the
viewport and the page itself never scrolling horizontally) all render
correctly; the browser console showed no unexpected errors and no
requests failed. RLS isolation was re-verified against the live database
with a second independent guest session — it sees an empty board, and
direct REST reads, updates, and deletes against the first guest's task
from the second guest's session were all rejected (zero rows affected),
leaving the original task unchanged. All test data created during
verification was deleted afterward, leaving the live app's task
collection empty for real visitors.

README, this roadmap, and the architecture doc are finalized to reflect
the deployed state, including two live-deployment screenshots
(`docs/screenshots/board-desktop.png`, `board-mobile.png`) captured with
fictional sample tasks, with the guest-id badge hidden for the capture.

**Post-deployment URL update:** the canonical production URL later
changed from `novaboard-ashen.vercel.app` to
`https://novaboard-kanban.vercel.app` (same underlying Vercel deployment
and Supabase project — a domain change, not a redeploy). Every public
reference to the old URL was updated. A focused smoke test against the
new domain confirmed: HTTPS load succeeds, no blank screen or
environment-variable error, anonymous guest sign-in succeeds, the board
renders, no unexpected console errors or failed requests, and the domain
resolves to the current production deployment. The full 27-check
production verification above was performed against the original URL and
was not re-run in full against the new domain.
