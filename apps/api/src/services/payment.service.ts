import { PrismaClient } from '@prisma/client';

export interface PaymentBreakdown {
  job_id: string;
  case_name: string;
  duration_minutes: number;
  reporter: {
    name: string;
    rate_per_minute: number;
    payout: number;
  } | null;
  editor: {
    name: string;
    fee_per_job: number;
    payout: number;
  } | null;
  total_payout: number;
  currency: string;
  is_finalized: boolean;
}

export class PaymentService {
  constructor(private prisma: PrismaClient) {}

  /**
   * Calculate payment breakdown for a job
   */
  async calculatePayment(jobId: string): Promise<PaymentBreakdown> {
    const job = await this.prisma.job.findUnique({
      where: { id: jobId },
      include: {
        assignments: {
          include: {
            reporter: true,
            editor: true,
          },
        },
      },
    });

    if (!job) {
      throw new Error('JOB_NOT_FOUND');
    }

    const assignment = job.assignments[0];
    if (!assignment) {
      throw new Error('NO_ASSIGNMENT_FOUND');
    }

    const reporterPayout = assignment.reporter_payout ?? (job.duration_minutes * assignment.reporter.rate_per_minute);
    const editorPayout = assignment.editor_id 
      ? (assignment.editor_payout ?? assignment.editor?.fee_per_job ?? 0)
      : 0;

    return {
      job_id: job.id,
      case_name: job.case_name,
      duration_minutes: job.duration_minutes,
      reporter: {
        name: assignment.reporter.name,
        rate_per_minute: assignment.reporter.rate_per_minute,
        payout: reporterPayout,
      },
      editor: assignment.editor ? {
        name: assignment.editor.name,
        fee_per_job: assignment.editor.fee_per_job,
        payout: editorPayout,
      } : null,
      total_payout: reporterPayout + editorPayout,
      currency: 'IDR', // Default as per requirements
      is_finalized: job.status === 'COMPLETED' && !!assignment.reporter_payout,
    };
  }

  /**
   * Finalize payment by persisting calculated payouts to the database
   */
  async finalizePayment(jobId: string) {
    const breakdown = await this.calculatePayment(jobId);

    return this.prisma.jobAssignment.update({
      where: { job_id: jobId },
      data: {
        reporter_payout: breakdown.reporter?.payout,
        editor_payout: breakdown.editor?.payout,
      },
    });
  }
}
