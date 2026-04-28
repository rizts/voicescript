import { PrismaClient } from '@prisma/client';
import { JOB_STATUS, JobStatus, VALID_TRANSITIONS } from '../types/job';
import { PaymentService } from './payment.service';
import path from 'path';
import fs from 'fs';
import { pipeline } from 'stream';
import { promisify } from 'util';

const pump = promisify(pipeline);

export class JobService {
  private paymentService: PaymentService;

  constructor(private prisma: PrismaClient) {
    this.paymentService = new PaymentService(prisma);
  }

  /**
   * Create a new job
   */
  async createJob(data: {
    case_name: string;
    duration_minutes: number;
    city?: string;
    location_type: string;
  }) {
    return this.prisma.job.create({
      data: {
        ...data,
        status: JOB_STATUS.NEW
      }
    });
  }

  /**
   * List jobs with filters and pagination
   */
  async listJobs(filters: {
    status?: string;
    page?: number;
    limit?: number;
  }) {
    const { status, page = 1, limit = 20 } = filters;
    const skip = (page - 1) * limit;

    const where = status ? { status } : {};

    const [items, total] = await Promise.all([
      this.prisma.job.findMany({
        where,
        skip,
        take: limit,
        orderBy: { created_at: 'desc' },
        include: {
          assignments: {
            include: {
              reporter: true,
              editor: true
            }
          }
        }
      }),
      this.prisma.job.count({ where })
    ]);

    return {
      items,
      meta: {
        page,
        limit,
        total
      }
    };
  }

  /**
   * Get a single job by ID
   */
  async getJob(id: string) {
    return this.prisma.job.findUnique({
      where: { id },
      include: {
        assignments: {
          include: {
            reporter: true,
            editor: true
          }
        }
      }
    });
  }

  /**
   * Update job status with validation
   */
  async updateStatus(id: string, newStatus: JobStatus) {
    const job = await this.prisma.job.findUnique({
      where: { id }
    });

    if (!job) {
      throw new Error('JOB_NOT_FOUND');
    }

    const currentStatus = job.status as JobStatus;
    const allowedTransitions = VALID_TRANSITIONS[currentStatus];

    if (!allowedTransitions.includes(newStatus)) {
      throw new Error('INVALID_STATUS_TRANSITION');
    }

    const updatedJob = await this.prisma.job.update({
      where: { id },
      data: { status: newStatus }
    });

    // Auto-calculate and finalize payment when COMPLETED
    if (newStatus === JOB_STATUS.COMPLETED) {
      await this.paymentService.finalizePayment(id);
    }

    return updatedJob;
  }

  /**
   * Update job metadata
   */
  async updateJob(id: string, data: any) {
    return this.prisma.job.update({
      where: { id },
      data
    });
  }

  /**
   * Upload audio file and associate with job
   */
  async uploadAudio(id: string, fileData: any) {
    const job = await this.prisma.job.findUnique({ where: { id } });
    if (!job) throw new Error('JOB_NOT_FOUND');

    const uploadsDir = path.join(process.cwd(), 'uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir);
    }

    const fileName = `${id}${path.extname(fileData.filename)}`;
    const filePath = path.join(uploadsDir, fileName);

    await pump(fileData.file, fs.createWriteStream(filePath));

    // Update job with local file path (or URL)
    const updatedJob = await this.prisma.job.update({
      where: { id },
      data: { audio_url: filePath }
    });

    return { job: updatedJob, filePath };
  }
}
