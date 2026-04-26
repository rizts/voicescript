# PROMPT.md — Opening Prompt for Build Session

> Copy-paste prompt ini di awal sesi Claude Code / AI coding assistant untuk memulai build.

---

## 🚀 Prompt

```
I want you to build a Court Reporting Workflow Manager — a fullstack web application.

Read these two files before doing anything else:
- CLAUDE.md — project rules, conventions, and business logic
- AGENTS.md — step-by-step build plan with confirmation checkpoints

---

Tech stack:
- Backend: Fastify + TypeScript + Prisma + SQLite
- Frontend: Next.js 14 (App Router) + TypeScript + TailwindCSS
- AI: Mock transcription + LLM summarization (AI_MOCK_MODE=true by default)

---

Rules you must follow:
1. Build ONE step at a time, exactly as defined in AGENTS.md
2. After finishing each step, STOP and wait for my confirmation before continuing
3. Always end each step with the confirmation block defined in AGENTS.md
4. Never skip steps or batch multiple steps together
5. Fix any issues I report before moving to the next step

---

Start with Step 1: Project Scaffolding.

After completing Step 1, show me the confirmation block and wait for my "ok" before proceeding.
```

---

## 📋 Mid-Session Resume Prompt

> Gunakan ini jika sesi terputus dan ingin melanjutkan dari step tertentu.

```
We are building a Court Reporting Workflow Manager.

Context files are in this repo:
- CLAUDE.md — project rules and conventions
- AGENTS.md — full step-by-step build plan

We have already completed Steps 1 through [N].

Please continue from Step [N+1]: [Step Name].

Same rules apply:
- Build one step at a time
- Stop after each step and wait for my confirmation
- Follow all conventions in CLAUDE.md
```

---

## 🐛 Issue Report Prompt

> Gunakan ini ketika ada error atau test gagal di step tertentu.

```
Step [N] has an issue:

[Describe the error / what's failing]

Error message:
[paste error here]

Please fix this before we continue to Step [N+1].
Do not move to the next step until I confirm the fix works.
```

---

## ⚡ Quick Reference: Step Names

| Command to use | Means |
|----------------|-------|
| `"ok"` / `"next"` | Confirm current step, proceed to next |
| `"fix: [description]"` | Fix an issue before continuing |
| `"skip to step [N]"` | Jump to a specific step (use carefully) |
| `"show step [N]"` | Show what will be built in that step |
| `"explain [thing]"` | Explain a decision without building |

---

## 📁 Files to Place in Project Root

Before starting the session, place these files in the project root:

```
your-project/
├── CLAUDE.md     ← Claude's behavior rules
├── AGENTS.md     ← Build plan with steps
└── PROMPT.md     ← This file (reference only)
```

Then open Claude Code in `your-project/` and use the Opening Prompt above.

---

## 💡 Tips

- **Claude Code**: Run `claude` in your terminal inside the project folder. CLAUDE.md is auto-loaded.
- **Cursor / Windsurf**: Paste the Opening Prompt into the chat. Reference CLAUDE.md and AGENTS.md explicitly.
- **ChatGPT / Gemini**: Paste both CLAUDE.md and AGENTS.md content into the system prompt, then use the Opening Prompt.
- If the AI tries to build multiple steps at once, remind it: *"Only build one step at a time. Stop after Step [N] and wait for confirmation."*
