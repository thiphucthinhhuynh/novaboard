# Architecture

## High-level architecture

NovaBoard is a single-page React application built with Vite. There is no
custom backend server — the frontend talks directly to Supabase, which
provides authentication, Postgres storage, and authorization via Row Level
Security (RLS).

```
Browser (React + TypeScript)
   │
   ├── Supabase Auth  (anonymous sign-in, session persistence)
   │
   └── Supabase Postgres  (tasks table, RLS-enforced access)
```

## Deployment topology

NovaBoard is deployed to Vercel as a static build (`vite build` → the
`dist/` directory) — there is no server-rendering, serverless function, or
edge middleware layer. `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
are supplied as Vercel project environment variables and inlined into the
client bundle at build time, the same mechanism as local development's
`.env` file. Because the app has a single route (`/`) with no
client-side router, there's no SPA-fallback rewrite configuration to
maintain — a refresh always re-requests `/`, which always resolves to
`index.html`.

## Why the frontend talks directly to Supabase

For a solo, small-scope project, an intermediary API would duplicate logic
that Postgres and Supabase already provide (auth, per-row authorization,
validation via constraints) without adding meaningful capability. A custom
backend would only be justified by requirements this project doesn't have:
server-side business logic that can't live in the database, third-party
integrations requiring secret credentials, or multi-service composition.
Skipping it keeps the codebase small and the security model easier to
reason about — the database itself is the enforcement boundary, not a
server layer that could be bypassed or misconfigured.

## Authentication flow

1. On first load, the app checks for an existing Supabase session.
2. If none exists, it calls Supabase's anonymous sign-in, creating a guest
   user and persisting the session (via Supabase's client storage) so
   returning visits reuse the same guest identity.
3. The resulting `auth.uid()` is the only identity used to scope data —
   there is no separate application-level user table.

## Data flow

1. UI components call a small set of typed functions in `lib/supabase`
   (e.g. `fetchTasks`, `createTask`, `updateTaskStatus`, `deleteTask`).
2. Those functions call the Supabase client directly; Supabase attaches the
   current session automatically.
3. Postgres RLS policies filter/authorize every read and write against
   `auth.uid()` before the query result ever reaches the client.
4. React state (via React Query-style local hooks or component state) is
   updated from the response; optimistic updates are reconciled or rolled
   back based on the actual result.

## Component boundaries

- `features/auth` — session bootstrap only; no UI beyond a loading gate.
- `features/board` — column layout, drag-and-drop orchestration.
- `features/tasks` — task card, task form, task detail/edit, delete
  confirmation.
- `features/filters` — pure `filterTasks`/`hasActiveFilters` logic plus the
  `FilterBar` search + priority UI, operating entirely on already-fetched
  task state; no independent data fetching.
- `features/statistics` — `computeBoardStats` plus the `StatsBar` UI;
  derived counts (total / completed / overdue) from the full task
  collection, not a filtered subset.
- `lib/supabase` — single centralized client instance and typed data-access
  functions; the only place Supabase is imported directly.
- Zod schemas are colocated with the feature that owns them (e.g.
  `features/tasks/schemas.ts`) rather than a separate top-level `schemas`
  directory, consistent with the feature-oriented folder structure.
- `features/tasks/dueDate.ts` holds the single due-date classification
  utility (`classifyDueDate`), used by both `features/tasks/TaskCard.tsx`
  (per-card badge) and `features/statistics/statistics.ts` (overdue count)
  — kept in `tasks` rather than duplicated per consumer, since both need
  the exact same overdue/today/soon/upcoming/completed rules.

## Database ownership model

Every row in `tasks` has a `user_id` set to the creating guest's
`auth.uid()`. There is no sharing, no team ownership, and no admin
override — ownership is strictly one row, one guest user. This keeps the
authorization model reducible to a single predicate everywhere:
`auth.uid() = user_id`.

The frontend's insert calls never include `user_id` in the payload at
all — the column defaults to `auth.uid()` in `schema.sql`, so there is no
caller-provided value to spoof in the first place, not just one that gets
overwritten.

## RLS security model

RLS is enabled on `tasks` with four explicit policies (`SELECT`, `INSERT`,
`UPDATE`, `DELETE`), each independently scoped to `auth.uid() = user_id`
rather than one combined `ALL` policy — this keeps each operation's
authorization intent explicit and auditable. Full policy definitions live
in [supabase/schema.sql](../supabase/schema.sql). The frontend never relies
on filtering query results client-side for isolation; RLS is the only
enforcement boundary.

## Drag-and-drop update strategy

Dragging a task to a new column updates local UI state immediately
(optimistic update) and fires the corresponding Supabase update in the
background. If the write fails, the UI reverts the task to its previous
column and surfaces an inline error/toast. This keeps the interaction
feeling instant while avoiding silent, permanent state drift between the UI
and the database.

## Filtering and statistics strategy

Search and priority filtering are client-side only over the guest's
already-fetched task collection — no additional Supabase requests are
fired per keystroke or filter change. `Board` derives `filteredTasks` and
`stats` from the single canonical `tasks` array with `useMemo`, rather
than keeping separate filtered/derived state in sync by hand:

- `filteredTasks = filterTasks(tasks, filters)` feeds the column grouping
  and per-column counts — filtering only changes what's *visible*.
- `stats = computeBoardStats(tasks)` is computed from the full, unfiltered
  `tasks` array — statistics intentionally never reflect the active
  filters, so they update on every create/edit/delete/status-change (all
  of which mutate `tasks`) but stay constant while the user is only
  typing into search or changing the priority filter.

The board distinguishes two empty states via `getBoardEmptyState`: a
genuinely empty task collection ("no-tasks") versus filters matching
nothing in an otherwise non-empty board ("no-results") — same underlying
`tasks.length === 0` vs `filteredTasks.length === 0` check, but different
copy and a different call to action (create a task vs. clear filters).

## Layout: horizontal board scroll without page-level overflow

The column row is the only element meant to scroll horizontally (via
`overflow-x-auto`); the header and toolbar above it must stay fixed-width
even on narrow viewports where the four columns don't fit. This requires
two things working together, both easy to accidentally regress:

- Every flex ancestor between the page root and the scrolling row needs
  `min-width: 0` (Tailwind `min-w-0`) — flex items default to
  `min-width: auto`, which refuses to shrink below the content's
  min-content size and silently widens the whole page instead of letting
  the inner `overflow-x-auto` element clip/scroll its own content.
- `html, body { overflow-x: hidden }` (in `index.css`) is a defensive
  backstop: even with `min-width: 0` set correctly, a nested
  `overflow-x-auto` region's internal `scrollWidth` can still make
  `documentElement.scrollWidth` read as wider than the viewport in some
  cases, and this guarantees the page itself can never be panned
  horizontally by a real user gesture regardless.

## Error-handling strategy

- Network/database errors from Supabase calls are caught at the data-access
  layer and surfaced as typed results rather than thrown across the UI
  boundary.
- Each async UI action (fetch, create, update, delete) has explicit
  loading, success, and error states — no bare/unhandled promise chains.
- Optimistic mutations always define a rollback path before they're
  considered done.

## Major tradeoffs

- **No custom backend** simplifies the architecture but means all business
  rules must be expressible as Postgres constraints/RLS — acceptable given
  the project's scope.
- **Anonymous auth only** avoids account-management complexity but means a
  cleared browser/storage loses access to a guest's board; acceptable for a
  personal/demo project, called out as a future improvement.
- **Optimistic drag-and-drop** improves perceived performance at the cost
  of needing careful rollback handling, which is treated as a hard
  requirement rather than a nice-to-have.
