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
   * Streams the multipart file directly to disk and saves the absolute path in DB
   */
  async uploadAudio(id: string, fileData: any) {
    const job = await this.prisma.job.findUnique({ where: { id } });
    if (!job) throw new Error('JOB_NOT_FOUND');

    // Ensure uploads directory exists
    const uploadsDir = path.join(process.cwd(), 'uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    // Sanitize filename: use job ID + original extension
    const originalExt = path.extname(fileData.filename || '.mp3') || '.mp3';
    const fileName = `${id}${originalExt}`;
    const filePath = path.join(uploadsDir, fileName);

    // Remove old file if exists (re-upload scenario)
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    // Stream file to disk
    const writeStream = fs.createWriteStream(filePath);
    await pump(fileData.file, writeStream);

    // Verify the file was actually written
    if (!fs.existsSync(filePath)) {
      throw new Error('FILE_WRITE_FAILED');
    }

    const stats = fs.statSync(filePath);
    if (stats.size === 0) {
      fs.unlinkSync(filePath);
      throw new Error('EMPTY_FILE_UPLOADED');
    }

    // Save absolute path to DB so AI service can read it directly
    const updatedJob = await this.prisma.job.update({
      where: { id },
      data: { audio_url: filePath }
    });

    return { job: updatedJob, filePath, fileSize: stats.size };
  }
}
