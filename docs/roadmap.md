# Roadmap

NovaBoard is built in small, sequential milestones. Each milestone has a
clear Definition of Done and must be reviewed before moving to the next one.
Anything not listed as in-scope is explicitly out of scope for this project
unless scope is deliberately expanded later.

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

**Status:** ✅ In review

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

**Status:** ⬜ Not started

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

**Status:** ⬜ Not started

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

**Status:** ⬜ Not started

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

**Status:** ⬜ Not started

---

## Personal working schedule

This is a self-imposed pacing guide, not a hard commitment — milestones
above are the actual unit of progress and review.

**Day 1**
- Planning, project setup, design foundation
- Supabase schema, anonymous auth, RLS verification

**Day 2**
- Board layout
- Task creation, editing, deletion
- Database persistence

**Day 3**
- Drag-and-drop
- Search and priority filtering
- Due-date indicators
- Board statistics

**Day 4**
- Responsive design
- Loading, empty, and error states
- Accessibility pass
- High-value tests
- Deployment
- Documentation and final QA
