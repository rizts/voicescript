import { PrismaClient, UserRole } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash('password123', 10);

  // --- 1. SEED USERS ---
  const users = [
    { id: 'user-admin', email: 'admin@voicescript.com', password: hashedPassword, name: 'Super Admin', role: UserRole.ADMIN },
    { id: 'user-rep-1', email: 'budi@voicescript.com', password: hashedPassword, name: 'Budi Santoso', role: UserRole.REPORTER },
    { id: 'user-rep-2', email: 'siti@voicescript.com', password: hashedPassword, name: 'Siti Aminah', role: UserRole.REPORTER },
    { id: 'user-ed-1', email: 'dewi@voicescript.com', password: hashedPassword, name: 'Dewi Lestari', role: UserRole.EDITOR },
  ];

  console.log('Seeding users...');
  for (const u of users) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: u,
      create: u,
    });
  }

  // --- 2. SEED REPORTERS ---
  const reporters = [
    { id: 'rep-1', name: 'Budi Santoso', city: 'Jakarta', rate_per_minute: 2000, is_available: true, user_id: 'user-rep-1' },
    { id: 'rep-2', name: 'Siti Aminah', city: 'Surabaya', rate_per_minute: 2500, is_available: true, user_id: 'user-rep-2' },
    { id: 'rep-3', name: 'Andi Wijaya', city: 'Bandung', rate_per_minute: 1800, is_available: false },
    { id: 'rep-4', name: 'Dewi Sartika', city: 'Jakarta', rate_per_minute: 2200, is_available: true },
    { id: 'rep-5', name: 'Eko Prasetyo', city: 'Medan', rate_per_minute: 1500, is_available: true },
  ];

  console.log('Seeding reporters...');
  for (const r of reporters) {
    await prisma.reporter.upsert({
      where: { id: r.id },
      update: r,
      create: r,
    });
  }

  // --- 3. SEED EDITORS ---
  const editors = [
    { id: 'ed-1', name: 'Dewi Lestari', fee_per_job: 50000, user_id: 'user-ed-1' },
    { id: 'ed-2', name: 'Bambang Pamungkas', fee_per_job: 60000 },
    { id: 'ed-3', name: 'Sari Indah', fee_per_job: 45000 },
  ];

  console.log('Seeding editors...');
  for (const e of editors) {
    await prisma.editor.upsert({
      where: { id: e.id },
      update: e,
      create: e,
    });
  }

  // --- 4. SEED SAMPLE JOBS ---
  const jobs = [
    {
      id: 'job-1',
      case_name: 'Smith v Jones (Lahan)',
      duration_minutes: 60,
      location_type: 'PHYSICAL',
      city: 'Jakarta',
      status: 'NEW',
    },
    {
      id: 'job-2',
      case_name: 'Perdata: Dunkin v Starbucks',
      duration_minutes: 45,
      location_type: 'REMOTE',
      status: 'ASSIGNED',
    },
    {
      id: 'job-3',
      case_name: 'Pidana: Tipikor No. 12',
      duration_minutes: 120,
      location_type: 'PHYSICAL',
      city: 'Surabaya',
      status: 'COMPLETED',
      transcript: 'TRANSCRIPT MOCK - Case Tipikor...',
      summary: 'Terdakwa terbukti bersalah dalam kasus penyalahgunaan dana.',
    },
  ];

  console.log('Seeding initial jobs...');
  for (const j of jobs) {
    const { id, ...data } = j;
    await prisma.job.upsert({
      where: { id },
      update: data,
      create: j,
    });
  }

  // Special case: link job-2 and job-3 assignments
  await prisma.jobAssignment.upsert({
    where: { job_id: 'job-2' },
    update: { reporter_id: 'rep-1' },
    create: { job_id: 'job-2', reporter_id: 'rep-1', assignment_note: 'remote_assignment' },
  });

  await prisma.jobAssignment.upsert({
    where: { job_id: 'job-3' },
    update: { reporter_id: 'rep-2', editor_id: 'ed-2', reporter_payout: 300000, editor_payout: 60000 },
    create: { 
      job_id: 'job-3', 
      reporter_id: 'rep-2', 
      editor_id: 'ed-2', 
      reporter_payout: 300000, 
      editor_payout: 60000,
      assignment_note: 'same_city' 
    },
  });

  console.log('Seed data created successfully');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
