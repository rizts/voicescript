import { PrismaClient } from '@prisma/client';
import { JOB_STATUS } from '../types/job';

export class AssignmentService {
  constructor(private prisma: PrismaClient) {}

  /**
   * Smart reporter assignment logic
   */
  async assignReporter(jobId: string) {
    // 1. Check job status and existence
    const job = await this.prisma.job.findUnique({
      where: { id: jobId },
      include: { assignments: true }
    });

    if (!job) throw new Error('JOB_NOT_FOUND');
    if (job.status !== JOB_STATUS.NEW) throw new Error('INVALID_JOB_STATUS_FOR_ASSIGNMENT');
    if (job.assignments.length > 0) throw new Error('JOB_ALREADY_ASSIGNED');

    let selectedReporter = null;
    let assignmentNote = '';

    // 2. Matching Logic
    if (job.location_type === 'PHYSICAL') {
      // Find local available reporters
      const jobWithCity = job as any;
      if (jobWithCity.city) {
        selectedReporter = await this.prisma.reporter.findFirst({
          where: {
            city: jobWithCity.city,
            is_available: true
          }
        });
        if (selectedReporter) assignmentNote = 'same_city';
      }

      // No local reporter available → remote fallback
      if (!selectedReporter) {
        selectedReporter = await this.prisma.reporter.findFirst({
          where: { is_available: true }
        });
        if (selectedReporter) assignmentNote = 'remote_fallback';
      }
    } else {
      // Remote job → Find any available reporter
      selectedReporter = await this.prisma.reporter.findFirst({
        where: { is_available: true }
      });
      if (selectedReporter) assignmentNote = 'remote_assignment';
    }

    // 3. Handle no reporters available
    if (!selectedReporter) {
      throw new Error('NO_REPORTER_AVAILABLE');
    }

    // 4. Create assignment and update job status
    const result = await this.prisma.$transaction([
      this.prisma.jobAssignment.create({
        data: {
          job_id: jobId,
          reporter_id: selectedReporter.id,
          assignment_note: assignmentNote
        }
      }),
      this.prisma.job.update({
        where: { id: jobId },
        data: { status: JOB_STATUS.ASSIGNED }
      })
    ]);

    return {
      assignment: result[0],
      job: result[1],
      reporter: selectedReporter,
      assignment_note: assignmentNote
    };
  }

  /**
   * Assign a specific reporter to a job
   */
  async assignReporterById(jobId: string, reporterId: string) {
    const job = await this.prisma.job.findUnique({
      where: { id: jobId },
      include: { assignments: true }
    });

    if (!job) throw new Error('JOB_NOT_FOUND');
    if (job.status !== JOB_STATUS.NEW) throw new Error('INVALID_JOB_STATUS_FOR_ASSIGNMENT');
    if (job.assignments.length > 0) throw new Error('JOB_ALREADY_ASSIGNED');

    const reporter = await this.prisma.reporter.findUnique({
      where: { id: reporterId }
    });

    if (!reporter) throw new Error('REPORTER_NOT_FOUND');

    const assignmentNote = job.city === reporter.city ? 'same_city_manual' : 'manual_assignment';

    return this.prisma.$transaction([
      this.prisma.jobAssignment.create({
        data: {
          job_id: jobId,
          reporter_id: reporterId,
          assignment_note: assignmentNote
        }
      }),
      this.prisma.job.update({
        where: { id: jobId },
        data: { status: JOB_STATUS.ASSIGNED }
      })
    ]);
  }

  /**
   * Assign editor to job
   */
  async assignEditor(jobId: string, editorId: string) {
    const job = await this.prisma.job.findUnique({
      where: { id: jobId },
      include: { assignments: true }
    });

    if (!job) throw new Error('JOB_NOT_FOUND');
    if (job.status !== JOB_STATUS.TRANSCRIBED) throw new Error('INVALID_JOB_STATUS_FOR_EDITOR');
    if (!job.assignments[0]) throw new Error('NO_REPORTER_ASSIGNMENT_FOUND');

    return this.prisma.jobAssignment.update({
      where: { job_id: jobId },
      data: { editor_id: editorId }
    });
  }
}
