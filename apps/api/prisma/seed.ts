import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Seed Reporters
  const reporter1 = await prisma.reporter.upsert({
    where: { id: 'rep-1' },
    update: {},
    create: {
      id: 'rep-1',
      name: 'Budi Santoso',
      city: 'Jakarta',
      rate_per_minute: 2000,
    },
  });

  const reporter2 = await prisma.reporter.upsert({
    where: { id: 'rep-2' },
    update: {},
    create: {
      id: 'rep-2',
      name: 'Siti Aminah',
      city: 'Surabaya',
      rate_per_minute: 2500,
    },
  });

  const reporter3 = await prisma.reporter.upsert({
    where: { id: 'rep-3' },
    update: {},
    create: {
      id: 'rep-3',
      name: 'Andi Wijaya',
      city: 'Bandung',
      rate_per_minute: 1800,
      is_available: false,
    },
  });

  // Seed Editors
  const editor1 = await prisma.editor.upsert({
    where: { id: 'ed-1' },
    update: {},
    create: {
      id: 'ed-1',
      name: 'Dewi Lestari',
      fee_per_job: 50000,
    },
  });

  const editor2 = await prisma.editor.upsert({
    where: { id: 'ed-2' },
    update: {},
    create: {
      id: 'ed-2',
      name: 'Bambang Pamungkas',
      fee_per_job: 60000,
    },
  });

  // Seed Jobs
  const job1 = await prisma.job.upsert({
    where: { id: 'job-1' },
    update: {},
    create: {
      id: 'job-1',
      case_name: 'Smith v Jones',
      duration_minutes: 60,
      location_type: 'PHYSICAL',
      status: 'NEW',
    },
  });

  const job2 = await prisma.job.upsert({
    where: { id: 'job-2' },
    update: {},
    create: {
      id: 'job-2',
      case_name: 'Dunkin v Starbucks',
      duration_minutes: 45,
      location_type: 'REMOTE',
      status: 'ASSIGNED',
      assignments: {
        create: {
          reporter_id: reporter1.id,
          assignment_note: 'remote_assignment',
        },
      },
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
