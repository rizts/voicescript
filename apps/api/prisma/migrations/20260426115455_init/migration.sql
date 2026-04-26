-- CreateTable
CREATE TABLE "Job" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "case_name" TEXT NOT NULL,
    "duration_minutes" INTEGER NOT NULL,
    "location_type" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'NEW',
    "transcript" TEXT,
    "summary" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Reporter" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "is_available" BOOLEAN NOT NULL DEFAULT true,
    "rate_per_minute" REAL NOT NULL DEFAULT 2000
);

-- CreateTable
CREATE TABLE "Editor" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "fee_per_job" REAL NOT NULL DEFAULT 50000
);

-- CreateTable
CREATE TABLE "JobAssignment" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "job_id" TEXT NOT NULL,
    "reporter_id" TEXT NOT NULL,
    "editor_id" TEXT,
    "assigned_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reporter_payout" REAL,
    "editor_payout" REAL,
    "assignment_note" TEXT,
    CONSTRAINT "JobAssignment_job_id_fkey" FOREIGN KEY ("job_id") REFERENCES "Job" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "JobAssignment_reporter_id_fkey" FOREIGN KEY ("reporter_id") REFERENCES "Reporter" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "JobAssignment_editor_id_fkey" FOREIGN KEY ("editor_id") REFERENCES "Editor" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "JobAssignment_job_id_key" ON "JobAssignment"("job_id");
