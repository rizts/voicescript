# AGENTS.md — Build Plan: Court Reporting Workflow Manager

## Overview

This file defines the **exact build sequence** for the project.
Each step must be completed and confirmed before the next begins.

Total Steps: **10**

---

## Step Index

| # | Step | Key Output |
|---|------|------------|
| 1 | Project Scaffolding | Monorepo, deps, Prisma init |
| 2 | Database Schema | All models, migrations, seed |
| 3 | Fastify Core Setup | Server, plugins, error handler |
| 4 | Job API | CRUD + status machine |
| 5 | Reporter & Editor APIs | CRUD + availability |
| 6 | Assignment Logic | Smart reporter matching |
| 7 | Payment Calculation | Per-job earnings endpoint |
| 8 | AI Integration | Mock transcription + summarization |
| 9 | Next.js Dashboard | Job list, status, assignment UI |
| 10 | Polish & Integration | Connect frontend ↔ backend, final test |

---

## Step 1 — Project Scaffolding

**Goal:** Initialize monorepo with all dependencies installed and TypeScript configured.

### Tasks
- [ ] Create root `package.json` with workspaces: `apps/api`, `apps/web`
- [ ] Scaffold `apps/api`: Fastify + TypeScript + Prisma
- [ ] Scaffold `apps/web`: Next.js 14 (App Router) + TypeScript + TailwindCSS
- [ ] Configure `tsconfig.json` for both apps
- [ ] Create root `.env.example`
- [ ] Create `.gitignore`
- [ ] Verify: `npm install` runs without errors in root

### Expected File Tree After Step 1
```
/
├── package.json              ← workspaces config
├── .gitignore
├── .env.example
├── apps/
│   ├── api/
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── src/
│   │       └── index.ts      ← placeholder
│   └── web/
│       ├── package.json
│       ├── tsconfig.json
│       └── src/app/
│           └── page.tsx      ← placeholder
```

### Test Checklist
- `cd apps/api && npx tsc --noEmit` — no errors
- `cd apps/web && npx tsc --noEmit` — no errors

---

## Step 2 — Database Schema

**Goal:** Define all Prisma models, run migration, and seed with sample data.

### Tasks
- [ ] Write `apps/api/prisma/schema.prisma` with models:
  - `Job` (id, case_name, duration_minutes, location_type, status, transcript, summary, created_at, updated_at)
  - `Reporter` (id, name, city, is_available, rate_per_minute)
  - `Editor` (id, name, fee_per_job)
  - `JobAssignment` (id, job_id, reporter_id, editor_id nullable, assigned_at, reporter_payout, editor_payout nullable, assignment_note)
- [ ] Run `prisma migrate dev --name init`
- [ ] Write `apps/api/prisma/seed.ts`:
  - 3 reporters (different cities, different rates)
  - 2 editors
  - 2 sample jobs (one NEW, one ASSIGNED)
- [ ] Add `prisma db seed` script to `package.json`

### Enum Values
```prisma
enum JobStatus {
  NEW
  ASSIGNED
  TRANSCRIBED
  REVIEWED
  COMPLETED
}

enum LocationType {
  PHYSICAL
  REMOTE
}
```

### Test Checklist
- `npx prisma studio` opens with all tables visible
- Seed data appears correctly in all tables
- Re-running seed does not duplicate data (use `upsert`)

---

## Step 3 — Fastify Core Setup

**Goal:** Running Fastify server with plugins, error handling, and health check.

### Tasks
- [ ] Set up `apps/api/src/index.ts` — Fastify instance + start
- [ ] Register plugins:
  - `@fastify/cors` — allow all origins (dev)
  - `@fastify/sensible` — httpErrors helper
  - Custom `prisma.plugin.ts` — attach Prisma to `fastify.prisma`
- [ ] Create global error handler — always return standard error envelope
- [ ] Create `GET /api/health` route → `{ status: "ok", timestamp }` 
- [ ] Create auth middleware placeholder (`requireAuth` — passthrough for now)
- [ ] Setup folder structure: `routes/`, `controllers/`, `services/`, `middleware/`, `plugins/`

### Test Checklist
- `npm run dev` starts server on port 3001
- `GET http://localhost:3001/api/health` returns `200 { status: "ok" }`
- Hitting unknown route returns `404` with standard error envelope
- TypeScript compiles without errors

---

## Step 4 — Job API

**Goal:** Full CRUD for jobs + status transition endpoint.

### Tasks
- [ ] `POST /api/jobs` — create job (status defaults to NEW)
- [ ] `GET /api/jobs` — list with filters: `?status=&page=1&limit=20`
- [ ] `GET /api/jobs/:id` — detail with assignment info
- [ ] `PATCH /api/jobs/:id/status` — update status with validation:
  - Only allow valid transitions (see flow in CLAUDE.md)
  - Return 422 if transition is invalid
- [ ] Validate request bodies with JSON Schema (Fastify built-in)
- [ ] Implement `JobService` with methods:
  - `createJob(data)`
  - `listJobs(filters)`
  - `getJob(id)`
  - `updateStatus(id, newStatus)`

### Validation Rules
```
create job:
  - case_name: required, string, min 3 chars
  - duration_minutes: required, integer, min 1
  - location_type: required, enum [PHYSICAL, REMOTE]

update status:
  - status: required, enum [valid JobStatus values]
  - must follow valid transition graph
```

### Test Checklist
- Create a job → returns `201` with full job object
- List jobs with `?status=NEW` → only returns NEW jobs
- Invalid status transition (e.g. NEW → COMPLETED) → returns `422`
- Get non-existent job → returns `404`
- Pagination: `?page=1&limit=2` returns max 2 results + meta

---

## Step 5 — Reporter & Editor APIs

**Goal:** CRUD for reporters and editors.

### Tasks

#### Reporters
- [ ] `POST /api/reporters` — create reporter
- [ ] `GET /api/reporters` — list (filter: `?available=true&city=`)
- [ ] `GET /api/reporters/:id` — detail
- [ ] `PATCH /api/reporters/:id` — update (name, city, is_available, rate_per_minute)

#### Editors
- [ ] `POST /api/editors` — create editor
- [ ] `GET /api/editors` — list all
- [ ] `GET /api/editors/:id` — detail
- [ ] `PATCH /api/editors/:id` — update (name, fee_per_job)

### Test Checklist
- Create reporter with custom rate → saved correctly
- Filter `GET /api/reporters?available=true` → only available reporters
- Filter `GET /api/reporters?city=Jakarta` → only Jakarta reporters
- Update reporter availability → reflected in list
- Create editor with custom fee → saved correctly

---

## Step 6 — Assignment Logic

**Goal:** Smart reporter assignment with city matching + editor assignment.

### Tasks
- [ ] `POST /api/jobs/:id/assign-reporter`
  - Implement tiered matching (see CLAUDE.md)
  - Create `JobAssignment` record
  - Auto-transition: `NEW → ASSIGNED`
  - Return `assignment_note` in response
- [ ] `POST /api/jobs/:id/assign-editor`
  - Only allowed if status = `TRANSCRIBED`
  - Update `JobAssignment.editor_id`
  - Return 422 if job not in correct status
- [ ] Block re-assignment if already assigned (return `409`)
- [ ] Implement `AssignmentService`:
  - `assignReporter(jobId)`
  - `assignEditor(jobId, editorId)`
  - `findBestReporter(job)` — matching logic

### Test Checklist
- Assign reporter to PHYSICAL job in Jakarta → prefers Jakarta reporter
- No Jakarta reporters available → assigns from another city with `remote_fallback` note
- Assign reporter to already-ASSIGNED job → 409
- Assign editor to NEW job (not TRANSCRIBED) → 422
- Assign editor after TRANSCRIBED → success, editor_id saved

---

## Step 7 — Payment Calculation

**Goal:** Calculate and display payment for completed jobs.

### Tasks
- [ ] `GET /api/jobs/:id/payment` — return payment breakdown
- [ ] Calculate on-the-fly if status = `COMPLETED`, preview if not
- [ ] When job transitions to `COMPLETED`:
  - Auto-calculate `reporter_payout = duration_minutes × rate_per_minute`
  - Auto-calculate `editor_payout = fee_per_job` (if editor assigned)
  - Save both to `JobAssignment`
- [ ] Implement `PaymentService`:
  - `calculatePayment(jobId)` → returns breakdown object
  - `finalizePayment(jobId)` → persists to DB

### Response Shape
```json
{
  "job_id": "...",
  "case_name": "...",
  "duration_minutes": 60,
  "reporter": {
    "name": "Budi",
    "rate_per_minute": 2000,
    "payout": 120000
  },
  "editor": {
    "name": "Sari",
    "fee_per_job": 50000,
    "payout": 50000
  },
  "total_payout": 170000,
  "currency": "IDR",
  "is_finalized": true
}
```

### Test Checklist
- Get payment for COMPLETED job → shows finalized amounts
- Get payment for IN-PROGRESS job → shows preview with `is_finalized: false`
- Job without editor → editor field null, total = reporter only
- Completing a job → auto-saves payout amounts to DB

---

## Step 8 — AI Integration

**Goal:** Mock AI transcription + LLM summarization endpoints.

### Tasks
- [ ] `POST /api/jobs/:id/transcribe`
  - If `AI_MOCK_MODE=true` → return fake transcript after 1s delay
  - If `AI_MOCK_MODE=false` → call real Whisper/Deepgram API
  - Save transcript to `Job.transcript`
  - Auto-transition: `ASSIGNED → TRANSCRIBED`
- [ ] `POST /api/jobs/:id/summarize`
  - If `AI_MOCK_MODE=true` → return fake LLM summary
  - If `AI_MOCK_MODE=false` → call real OpenAI/Anthropic API
  - Save summary to `Job.summary`
- [ ] Implement `AIService`:
  - `transcribeJob(jobId)` — abstract over mock/real
  - `summarizeTranscript(jobId)` — abstract over mock/real
- [ ] Mock responses must be realistic (proper court reporting language)

### Mock Transcript Example
```
TRANSCRIPT — Case: [case_name]
Duration: [X] minutes
Date: [date]

EXAMINATION BY COUNSEL:
Q: Please state your full name for the record.
A: [Generated witness name]
Q: Were you present at the incident on [date]?
A: Yes, I was present...
[continues for realistic length]
```

### Test Checklist
- Transcribe ASSIGNED job → transcript saved, status → TRANSCRIBED
- Transcribe NEW job → 422 (wrong status)
- Summarize job with no transcript → 422
- Summarize job with transcript → summary saved
- Mock mode creates realistic-looking output
- Response time under 2s for mock mode

---

## Step 9 — Next.js Dashboard

**Goal:** Functional frontend dashboard connected to the API.

### Tasks

#### Pages / Routes
- [ ] `/` — redirect to `/dashboard`
- [ ] `/dashboard` — main job list view
- [ ] `/dashboard/jobs/new` — create job form
- [ ] `/dashboard/jobs/[id]` — job detail page

#### Components
- [ ] `JobTable` — list jobs with status badge, reporter, editor columns
- [ ] `StatusBadge` — color-coded by status
- [ ] `JobDetailCard` — full job info + assignment info
- [ ] `AssignReporterButton` — trigger assignment, show result note
- [ ] `AssignEditorForm` — dropdown select from available editors
- [ ] `PaymentSummary` — display payment breakdown
- [ ] `TranscribeButton` — trigger mock AI transcription
- [ ] `SummarizeButton` — trigger mock AI summarization

#### API Client
- [ ] Create `apps/web/src/lib/api.ts` — typed fetch wrapper
- [ ] Export typed functions: `getJobs()`, `createJob()`, `assignReporter()`, etc.
- [ ] Handle errors gracefully — show toast/alert on failure

### Test Checklist
- Dashboard loads and shows all jobs from API
- Status filter buttons filter the list
- Create job form validates and submits
- Job detail page shows all info including assignment
- Assign Reporter button works and shows assignment_note
- Payment tab shows breakdown for completed jobs
- Transcribe button works and updates status to TRANSCRIBED
- No console errors on any page

---

## Step 10 — Polish & Integration Test

**Goal:** Final wiring, edge cases, and end-to-end test of the full workflow.

### Tasks
- [ ] Add loading states to all async UI actions
- [ ] Add empty states (no jobs, no reporters)
- [ ] Ensure all 422/409/404 errors show human-readable messages in UI
- [ ] Add `README.md` with:
  - Project overview
  - Setup instructions
  - API endpoint reference
  - How to run in dev mode
- [ ] Run full end-to-end workflow test (see below)
- [ ] Fix any TypeScript errors: `tsc --noEmit` must pass in both apps

### End-to-End Workflow Test
```
1. Create reporter (Jakarta, 2000/min)
2. Create editor (50000 flat)
3. Create PHYSICAL job (case: "Smith v Jones", 60 min, Jakarta)
4. Assign reporter → check assignment_note = "same_city"
5. Transcribe job → status = TRANSCRIBED, transcript saved
6. Summarize job → summary saved
7. Assign editor
8. Update status → REVIEWED
9. Update status → COMPLETED
10. GET /api/jobs/:id/payment → verify total = 170,000 IDR
```

### Final Test Checklist
- Full workflow above completes without errors
- All API responses use standard envelope format
- TypeScript: zero errors in both apps
- No hardcoded values — all rates come from DB
- README is complete and accurate

---

## Confirmation Protocol

After each step, Claude will output:

```
✅ Step [N] complete: [Step Name]

🧪 Please test:
• [specific thing to check]
• [specific thing to check]

➡️ Reply "ok" or "next" to continue to Step [N+1]: [Next Step Name]
   Or describe any issues and I'll fix them first.
```

**Do not proceed to the next step until the user explicitly confirms.**
