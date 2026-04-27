# VoiceScript — Court Reporting Workflow Manager

VoiceScript is a full-stack monorepo application for managing court reporting workflows, featuring smart reporter matching, AI-powered transcription, and automated payment calculation.

## Tech Stack

- **Backend**: Fastify (TypeScript)
- **Frontend**: Next.js 14 (App Router, Tailwind CSS, Lucide React)
- **Database**: PostgreSQL (Prisma ORM)
- **Deployment**: Docker & Docker Compose
- **AI Integration**: Mock AI processing (ready for Whisper/LLM integration)

## Features

- **Smart Assignment**: Secara otomatis mencocokkan reporter dengan pekerjaan berdasarkan lokasi (Fisik/Remote) dan ketersediaan.
- **Workflow State Machine**: Transisi status pekerjaan yang aman (NEW → ASSIGNED → TRANSCRIBED → REVIEWED → COMPLETED).
- **AI Transcription**: Pemrosesan mock yang menghasilkan transkrip dan ringkasan sidang yang realistis.
- **Payment Engine**: Kalkulasi pembayaran otomatis untuk reporter dan editor setelah pekerjaan selesai.
- **Modern Dashboard**: UI premium dengan efek glassmorphism, tata letak responsif, dan pelacakan status waktu nyata.

## Docker Setup (Recommended)

Proyek ini sepenuhnya mendukung Docker Compose untuk kemudahan instalasi.

1.  **Persyaratan**: Docker dan Docker Compose.
2.  **Jalankan Aplikasi**:
    ```bash
    docker compose up --build
    ```
3.  **Inisialisasi Data (Seeder)**:
    Buka terminal baru di root directory dan jalankan:
    ```bash
    npm run seed
    ```
4.  **Akses**:
    - **Dashboard**: [http://localhost:4010](http://localhost:4010)
    - **API**: [http://localhost:3010/api](http://localhost:3010/api)

## Local Development (Tanpa Docker)

### Prerequisites

- Node.js 18+
- PostgreSQL (Database layer sekarang menggunakan Postgres)

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure environment variables:
   - Buat `.env` di root untuk Docker.
   - Buat `apps/api/.env` dengan `PORT=3010` dan `DATABASE_URL` mengarah ke Postgres Anda.
   - Buat `apps/web/.env.local` dengan `NEXT_PUBLIC_API_URL=http://localhost:3010/api`.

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

Dashboard akan tersedia di `http://localhost:4010` (atau port berikutnya jika bentrok).

## API Reference

- `GET /api/jobs`: List all jobs
- `POST /api/jobs`: Create a new case
- `POST /api/jobs/:id/assign-reporter`: Smart match a reporter
- `POST /api/jobs/:id/transcribe`: AI processing
- `GET /api/jobs/:id/payment`: Payout breakdown

## License

MIT
