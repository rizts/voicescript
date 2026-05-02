# VoiceScript — Court Reporting Workflow Manager

VoiceScript is a full-stack monorepo application for managing court reporting workflows, featuring smart reporter matching, AI-powered transcription, and automated payment calculation.

## Tech Stack

- **Backend**: Fastify (TypeScript)
- **Frontend**: Next.js 14 (App Router, Tailwind CSS, Lucide React)
- **Database**: PostgreSQL (Prisma ORM)
- **Deployment**: Docker & Docker Compose
- **AI Integration**: Groq SDK (Whisper-large-v3 for transcription, Llama-3.3-70b for summarization)

## Features

- **Smart Assignment**: Automatically matches reporters to jobs based on location (Physical/Remote) and availability.
- **Workflow State Machine**: Robust and secure job status transitions (NEW → ASSIGNED → TRANSCRIBED → REVIEWED → COMPLETED).
- **AI Transcription**: Groq-powered processing that generates realistic court transcripts and summaries (supports both live Groq and Mock modes).
- **Payment Engine**: Automatic payout calculation for reporters and editors upon job completion.
- **Modern Dashboard**: Premium UI with glassmorphism effects, responsive layouts, and real-time status tracking.

## Docker Setup (Recommended)

This project fully supports Docker Compose for an easy and consistent setup.

1.  **Prerequisites**: Docker and Docker Compose.
2.  **Run the Application**:
    ```bash
    docker compose up --build
    ```
3.  **Initialize Data (Seeder)**:
    Open a new terminal in the root directory and run:
    ```bash
    npm run seed
    ```
4.  **Access the services**:
    - **Dashboard**: [http://localhost:4010](http://localhost:4010)
    - **API Health**: [http://localhost:3010/api/health](http://localhost:3010/api/health)

## Local Development (Without Docker)

### Prerequisites

- Node.js 18+
- PostgreSQL (The database layer uses Postgres)

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure environment variables:
   - Create a `.env` file in the root directory (refer to `.env.example`).
   - Create `apps/api/.env` with `PORT=3010` and your PostgreSQL `DATABASE_URL`.
   - Create `apps/web/.env.local` with `NEXT_PUBLIC_API_URL=http://localhost:3010/api`.

### Running the Application

Run the following commands in separate terminals:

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

The dashboard will be available at `http://localhost:4010` (or the next available port if conflict occurs).

## API Reference

- `GET /api/jobs`: List all jobs
- `POST /api/jobs`: Create a new case
- `POST /api/jobs/:id/assign-reporter`: Smart match a reporter
- `POST /api/jobs/:id/transcribe`: AI processing
- `GET /api/jobs/:id/payment`: Payout breakdown

## License

MIT
