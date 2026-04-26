# CLAUDE.md — Court Reporting Workflow Manager

## Project Context

This is a fullstack assessment project: a **Court Reporting Workflow Manager** built with:
- **Frontend**: Next.js + TypeScript + TailwindCSS
- **Backend**: Fastify + TypeScript
- **ORM**: Prisma
- **Database**: SQLite (dev) / PostgreSQL (prod-ready)
- **AI Integration**: Mock AI transcription + LLM summarization (OpenAI/Claude-compatible)

---

## How You Must Behave

### Step-by-Step Execution
- Build the project **one step at a time**, as defined in `AGENTS.md`
- After completing each step, **stop and wait for confirmation** before proceeding
- End every step with this exact block:

```
✅ Step [N] complete: [Step Name]

🧪 Please test:
[bullet list of what to verify]

➡️ Reply "ok" or "next" to continue to Step [N+1]: [Next Step Name]
   Or describe any issues and I'll fix them first.
```

### Code Quality Rules
- Always use **TypeScript** — no `any` types unless absolutely necessary
- Follow **RESTful conventions** for all API endpoints
- Use **Prisma** for all DB operations — no raw SQL
- Separate concerns: routes → controllers → services
- Never skip error handling — always return proper HTTP status codes
- Add **JSDoc comments** on all service functions

### File Structure Convention
```
/
├── apps/
│   ├── api/          ← Fastify backend
│   │   ├── src/
│   │   │   ├── routes/
│   │   │   ├── controllers/
│   │   │   ├── services/
│   │   │   ├── middleware/
│   │   │   └── plugins/
│   │   └── prisma/
│   └── web/          ← Next.js frontend
│       └── src/
│           ├── app/
│           ├── components/
│           ├── lib/
│           └── types/
└── packages/
    └── shared/       ← Shared types (optional)
```

### Naming Conventions
- Files: `kebab-case.ts`
- Components: `PascalCase.tsx`
- Functions/variables: `camelCase`
- DB models: `PascalCase` (Prisma convention)
- API routes: `/kebab-case`
- Env vars: `SCREAMING_SNAKE_CASE`

---

## Business Logic Reference

### Job Status Flow
```
NEW → ASSIGNED → TRANSCRIBED → REVIEWED → COMPLETED
```

| Transition | Trigger |
|------------|---------|
| NEW → ASSIGNED | Reporter assigned via API |
| ASSIGNED → TRANSCRIBED | Admin marks as transcribed (or AI mock) |
| TRANSCRIBED → REVIEWED | Editor assigned + admin marks reviewed |
| REVIEWED → COMPLETED | Admin completes job → payment calculated |

### Reporter Assignment Logic
```
Physical job:
  1. Find reporters in same city + available → assign first match
  2. No match → find any available reporter (remote fallback)
  3. No one available → 409 Conflict

Remote job:
  → Find any available reporter
```

Always include `assignment_note` in response:
- `"same_city"` — matched by location
- `"remote_fallback"` — no local reporter available
- `"remote_assignment"` — job is remote type

### Payment Rules
- Reporter: `duration_minutes × rate_per_minute` (default: 2,000 IDR/min)
- Editor: flat `fee_per_job` (default: 50,000 IDR)
- Payment only finalized when status = `COMPLETED`

---

## API Design Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/jobs` | Create new job |
| GET | `/api/jobs` | List jobs (filter: `?status=&page=&limit=`) |
| GET | `/api/jobs/:id` | Get job detail |
| PATCH | `/api/jobs/:id/status` | Update job status |
| POST | `/api/jobs/:id/assign-reporter` | Assign reporter |
| POST | `/api/jobs/:id/assign-editor` | Assign editor |
| GET | `/api/jobs/:id/payment` | Get payment summary |
| POST | `/api/jobs/:id/transcribe` | Mock AI transcription |
| POST | `/api/jobs/:id/summarize` | Mock LLM summarization |
| GET | `/api/reporters` | List reporters |
| POST | `/api/reporters` | Create reporter |
| GET | `/api/editors` | List editors |
| POST | `/api/editors` | Create editor |

### Standard Response Envelope
```json
{
  "success": true,
  "data": {},
  "meta": { "page": 1, "limit": 20, "total": 45 }
}
```

### Standard Error Envelope
```json
{
  "success": false,
  "error": {
    "code": "REPORTER_NOT_AVAILABLE",
    "message": "No available reporters for this job location"
  }
}
```

---

## Environment Variables

```env
# apps/api/.env
DATABASE_URL="file:./dev.db"
PORT=3001
NODE_ENV=development
OPENAI_API_KEY=sk-...       # optional, for real AI integration
AI_MOCK_MODE=true            # true = use mock, false = call real API

# apps/web/.env.local
NEXT_PUBLIC_API_URL=http://localhost:3001
```

---

## Do Not

- Do not skip the confirmation checkpoint at the end of each step
- Do not generate all steps at once — build one step, then wait
- Do not use `any` in TypeScript
- Do not use raw SQL — always use Prisma
- Do not hardcode payment rates — read from DB records
- Do not proceed if there's a TypeScript compile error
