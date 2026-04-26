import { FastifyInstance } from 'fastify';
import { ReporterController } from '../controllers/reporter.controller';
import { ReporterService } from '../services/reporter.service';

export default async function reporterRoutes(fastify: FastifyInstance) {
  const reporterService = new ReporterService(fastify.prisma);
  const reporterController = new ReporterController(reporterService);

  fastify.post('/reporters', {
    schema: {
      body: {
        type: 'object',
        required: ['name', 'city'],
        properties: {
          name: { type: 'string' },
          city: { type: 'string' },
          rate_per_minute: { type: 'number' },
          is_available: { type: 'boolean' }
        }
      }
    }
  }, reporterController.createReporter.bind(reporterController));

  fastify.get('/reporters', reporterController.listReporters.bind(reporterController));
  fastify.get('/reporters/:id', reporterController.getReporter.bind(reporterController));
  fastify.patch('/reporters/:id', reporterController.updateReporter.bind(reporterController));
}
