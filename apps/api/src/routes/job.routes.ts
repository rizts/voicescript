import { FastifyInstance } from 'fastify';
import { JobController } from '../controllers/job.controller';
import { JobService } from '../services/job.service';
import { AssignmentService } from '../services/assignment.service';
import { AssignmentController } from '../controllers/assignment.controller';
import { PaymentService } from '../services/payment.service';
import { PaymentController } from '../controllers/payment.controller';
import { AIService } from '../services/ai.service';
import { AIController } from '../controllers/ai.controller';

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
          city: { type: 'string' },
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

  // PATCH /api/jobs/:id (generic update)
  fastify.patch('/jobs/:id', jobController.updateJob.bind(jobController));

  // Assignment Routes
  const assignmentService = new AssignmentService(fastify.prisma);
  const assignmentController = new AssignmentController(assignmentService);

  fastify.post('/jobs/:id/assign-reporter', assignmentController.assignReporter.bind(assignmentController));
  fastify.post('/jobs/:id/assign-reporter-manual', {
    schema: {
      body: {
        type: 'object',
        required: ['reporter_id'],
        properties: {
          reporter_id: { type: 'string' }
        }
      }
    }
  }, assignmentController.assignReporterById.bind(assignmentController));
  fastify.post('/jobs/:id/assign-editor', {
    schema: {
      body: {
        type: 'object',
        required: ['editor_id'],
        properties: {
          editor_id: { type: 'string' }
        }
      }
    }
  }, assignmentController.assignEditor.bind(assignmentController));

  // Payment Routes
  const paymentService = new PaymentService(fastify.prisma);
  const paymentController = new PaymentController(paymentService);

  fastify.get('/jobs/:id/payment', paymentController.getPayment.bind(paymentController));

  // AI Routes
  const aiService = new AIService(fastify.prisma);
  const aiController = new AIController(aiService);

  fastify.post('/jobs/:id/transcribe', aiController.transcribe.bind(aiController));
  fastify.post('/jobs/:id/summarize', aiController.summarize.bind(aiController));
  fastify.post('/jobs/:id/upload', jobController.uploadAudio.bind(jobController));
}
