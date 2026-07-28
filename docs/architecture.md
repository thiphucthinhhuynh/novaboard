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
- `features/filters` — search input and priority filter, operating on
  already-fetched task state.
- `features/statistics` — derived counts (total / completed / overdue)
  from task state; no independent data fetching.
- `lib/supabase` — single centralized client instance and typed data-access
  functions; the only place Supabase is imported directly.
- Zod schemas are colocated with the feature that owns them (e.g.
  `features/tasks/schemas.ts`) rather than a separate top-level `schemas`
  directory, consistent with the feature-oriented folder structure.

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
