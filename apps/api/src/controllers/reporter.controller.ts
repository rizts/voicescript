import { FastifyReply, FastifyRequest } from 'fastify';
import { ReporterService } from '../services/reporter.service';

export class ReporterController {
  constructor(private reporterService: ReporterService) {}

  async createReporter(
    request: FastifyRequest<{
      Body: {
        name: string;
        city: string;
        rate_per_minute?: number;
        is_available?: boolean;
      };
    }>,
    reply: FastifyReply
  ) {
    const reporter = await this.reporterService.createReporter(request.body);
    return reply.status(201).send({ success: true, data: reporter });
  }

  async listReporters(
    request: FastifyRequest<{
      Querystring: {
        available?: string;
        city?: string;
      };
    }>,
    reply: FastifyReply
  ) {
    const { available, city } = request.query;
    const reporters = await this.reporterService.listReporters({
      available: available === 'true' ? true : available === 'false' ? false : undefined,
      city
    });
    return reply.send({ success: true, data: reporters });
  }

  async getReporter(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    const reporter = await this.reporterService.getReporter(request.params.id);
    if (!reporter) return reply.notFound('Reporter not found');
    return reply.send({ success: true, data: reporter });
  }

  async updateReporter(
    request: FastifyRequest<{
      Params: { id: string };
      Body: {
        name?: string;
        city?: string;
        is_available?: boolean;
        rate_per_minute?: number;
      };
    }>,
    reply: FastifyReply
  ) {
    const reporter = await this.reporterService.updateReporter(request.params.id, request.body);
    return reply.send({ success: true, data: reporter });
  }
}
