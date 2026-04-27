# VoiceScript — Court Reporting Workflow Manager

VoiceScript is a full-stack monorepo application for managing court reporting workflows, featuring smart reporter matching, AI-powered transcription, and automated payment calculation.

## Tech Stack

- **Backend**: Fastify (TypeScript)
- **Frontend**: Next.js 14 (App Router, Tailwind CSS, Lucide React)
- **Database**: SQLite with Prisma ORM
- **AI Integration**: Mock AI processing (ready for Whisper/LLM integration)

## Features

- **Smart Assignment**: Automatically matches reporters to jobs based on location (Physical/Remote) and availability.
- **Workflow State Machine**: Robust job status transitions (NEW → ASSIGNED → TRANSCRIBED → REVIEWED → COMPLETED).
- **AI Transcription**: Mock processing that generates realistic court transcripts and summaries.
- **Payment Engine**: Automatic payout calculation for reporters and editors upon job completion.
- **Modern Dashboard**: Premium UI with glassmorphism, responsive layouts, and real-time status tracking.

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up the database:
   ```bash
   cd apps/api
   npx prisma migrate dev --name init
   npx prisma db seed
   ```
4. Configure environment variables:
   - Create `apps/api/.env` with `DATABASE_URL="file:./dev.db"` and `AI_MOCK_MODE=true`.
   - Create `apps/web/.env.local` with `NEXT_PUBLIC_API_URL=http://localhost:3001/api`.

### Running the Application

In separate terminals:

**Backend:**
```bash
cd apps/api
npm run dev
```

**Frontend:**
```bash
cd apps/web
npm run dev
```

The dashboard will be available at `http://localhost:3000`.

## API Reference

- `GET /api/jobs`: List all jobs
- `POST /api/jobs`: Create a new case
- `POST /api/jobs/:id/assign-reporter`: Smart match a reporter
- `POST /api/jobs/:id/transcribe`: AI processing
- `GET /api/jobs/:id/payment`: Payout breakdown

## License

MIT
