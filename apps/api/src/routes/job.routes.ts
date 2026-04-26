import { FastifyInstance } from 'fastify';
import { JobController } from '../controllers/job.controller';
import { JobService } from '../services/job.service';

export default async function jobRoutes(fastify: FastifyInstance) {
  const jobService = new JobService(fastify.prisma);
  const jobController = new JobController(jobService);

  // POST /api/jobs
  fastify.post('/jobs', {
    schema: {
      body: {
        type: 'object',
        required: ['case_name', 'duration_minutes', 'location_type'],
        properties: {
          case_name: { type: 'string', minLength: 3 },
          duration_minutes: { type: 'integer', minimum: 1 },
          location_type: { type: 'string', enum: ['PHYSICAL', 'REMOTE'] }
        }
      }
    }
  }, jobController.createJob.bind(jobController));

  // GET /api/jobs
  fastify.get('/jobs', {
    schema: {
      querystring: {
        type: 'object',
        properties: {
          status: { type: 'string' },
          page: { type: 'string', pattern: '^[0-9]+$' },
          limit: { type: 'string', pattern: '^[0-9]+$' }
        }
      }
    }
  }, jobController.listJobs.bind(jobController));

  // GET /api/jobs/:id
  fastify.get('/jobs/:id', jobController.getJob.bind(jobController));

  // PATCH /api/jobs/:id/status
  fastify.patch('/jobs/:id/status', {
    schema: {
      body: {
        type: 'object',
        required: ['status'],
        properties: {
          status: { type: 'string' }
        }
      }
    }
  }, jobController.updateStatus.bind(jobController));
}
