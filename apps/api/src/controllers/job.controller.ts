import { FastifyReply, FastifyRequest } from 'fastify';
import { JobService } from '../services/job.service';
import { JobStatus } from '../types/job';

export class JobController {
  constructor(private jobService: JobService) {}

  async createJob(
    request: FastifyRequest<{
      Body: {
        case_name: string;
        duration_minutes: number;
        city?: string;
        location_type: string;
      };
    }>,
    reply: FastifyReply
  ) {
    const job = await this.jobService.createJob(request.body);
    return reply.status(201).send({
      success: true,
      data: job
    });
  }

  async listJobs(
    request: FastifyRequest<{
      Querystring: {
        status?: string;
        page?: string;
        limit?: string;
      };
    }>,
    reply: FastifyReply
  ) {
    const { status, page, limit } = request.query;
    const result = await this.jobService.listJobs({
      status,
      page: page ? parseInt(page) : undefined,
      limit: limit ? parseInt(limit) : undefined
    });

    return reply.send({
      success: true,
      data: {
        items: result.items,
        meta: result.meta
      }
    });
  }

  async getJob(
    request: FastifyRequest<{
      Params: { id: string };
    }>,
    reply: FastifyReply
  ) {
    const { id } = request.params;
    const job = await this.jobService.getJob(id);

    if (!job) {
      return reply.notFound('Job not found');
    }

    return reply.send({
      success: true,
      data: job
    });
  }

  async updateStatus(
    request: FastifyRequest<{
      Params: { id: string };
      Body: { status: string };
    }>,
    reply: FastifyReply
  ) {
    const { id } = request.params;
    const { status } = request.body;

    try {
      const job = await this.jobService.updateStatus(id, status as JobStatus);
      return reply.send({
        success: true,
        data: job
      });
    } catch (error: any) {
      if (error.message === 'JOB_NOT_FOUND') {
        return reply.notFound('Job not found');
      }
      if (error.message === 'INVALID_STATUS_TRANSITION') {
        return reply.status(422).send({
          success: false,
          error: {
            code: 'INVALID_STATUS_TRANSITION',
            message: 'Invalid status transition'
          }
        });
      }
      throw error;
    }
  }

  async updateJob(
    request: FastifyRequest<{
      Params: { id: string };
      Body: Partial<any>;
    }>,
    reply: FastifyReply
  ) {
    const { id } = request.params;
    const job = await this.jobService.updateJob(id, request.body);
    return reply.send({
      success: true,
      data: job
    });
  }

  async uploadAudio(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply
  ) {
    const { id } = request.params;
    const data = await request.file();

    if (!data) {
      return reply.badRequest('No file uploaded');
    }

    try {
      const { job, filePath, fileSize } = await this.jobService.uploadAudio(id, data);
      return reply.send({
        success: true,
        data: {
          ...job,
          upload: {
            path: filePath,
            size_bytes: fileSize,
          }
        }
      });
    } catch (error: any) {
      if (error.message === 'JOB_NOT_FOUND') {
        return reply.notFound('Job not found');
      }
      if (error.message === 'EMPTY_FILE_UPLOADED') {
        return reply.badRequest('Uploaded file is empty. Please upload a valid audio file.');
      }
      if (error.message === 'FILE_WRITE_FAILED') {
        return reply.internalServerError('Failed to save the uploaded file. Please try again.');
      }
      throw error;
    }
  }
}
