import Fastify from 'fastify';
import cors from '@fastify/cors';
import sensible from '@fastify/sensible';
import dotenv from 'dotenv';
import prismaPlugin from './plugins/prisma';

dotenv.config();

const fastify = Fastify({
  logger: true
});

// Fastify Plugins
fastify.register(cors, {
  origin: '*' // In production, replace with specific origins
});
fastify.register(sensible);
fastify.register(prismaPlugin);

// Register Routes
import jobRoutes from './routes/job.routes';
import reporterRoutes from './routes/reporter.routes';
import editorRoutes from './routes/editor.routes';

fastify.register(jobRoutes, { prefix: '/api' });
fastify.register(reporterRoutes, { prefix: '/api' });
fastify.register(editorRoutes, { prefix: '/api' });

// Global Error Handler
fastify.setErrorHandler((error, request, reply) => {
  fastify.log.error(error);

  const statusCode = error.statusCode || 500;
  const message = statusCode >= 500 ? 'Internal Server Error' : error.message;

  reply.status(statusCode).send({
    success: false,
    error: {
      code: error.code || 'INTERNAL_SERVER_ERROR',
      message: message
    }
  });
});

// Health Check
fastify.get('/api/health', async () => {
  return { status: 'ok', timestamp: new Date().toISOString() };
});

// 404 Handler
fastify.setNotFoundHandler((request, reply) => {
  reply.status(404).send({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: `Route ${request.method}:${request.url} not found`
    }
  });
});

// Auth Middleware Placeholder
fastify.decorate('requireAuth', async (request: any, reply: any) => {
  // TODO: Implement actual auth
  return;
});

const start = async () => {
  try {
    const port = parseInt(process.env.PORT || '3001');
    await fastify.listen({ port, host: '0.0.0.0' });
    console.log(`Server listening on port ${port}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
