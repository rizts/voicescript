import Fastify from 'fastify';
import cors from '@fastify/cors';
import sensible from '@fastify/sensible';
import dotenv from 'dotenv';
import prismaPlugin from './plugins/prisma';
import multipartPlugin from './plugins/multipart.plugin';
import net from 'net';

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
fastify.register(multipartPlugin);

// Register Routes
import jobRoutes from './routes/job.routes';
import reporterRoutes from './routes/reporter.routes';
import editorRoutes from './routes/editor.routes';
import authRoutes from './routes/auth.routes';
import userRoutes from './routes/user.routes';

fastify.register(authRoutes, { prefix: '/api' });
fastify.register(userRoutes, { prefix: '/api' });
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

// Auth Middleware
import { requireAuth } from './middleware/auth.middleware';
fastify.decorate('requireAuth', requireAuth);

const isPortAvailable = (port: number): Promise<boolean> => {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.once('error', () => resolve(false));
    server.once('listening', () => {
      server.close();
      resolve(true);
    });
    server.listen(port, '0.0.0.0');
  });
};

const findAvailablePort = async (startPort: number, maxAttempts = 10): Promise<number> => {
  let currentPort = startPort;
  for (let i = 0; i < maxAttempts; i++) {
    if (await isPortAvailable(currentPort)) {
      return currentPort;
    }
    console.log(`Port ${currentPort} is busy, trying next one...`);
    currentPort++;
  }
  throw new Error(`Could not find an available port after ${maxAttempts} attempts`);
};

const start = async () => {
  try {
    const defaultPort = parseInt(process.env.PORT || '3001');
    const port = await findAvailablePort(defaultPort);
    
    await fastify.listen({ port, host: '0.0.0.0' });
    console.log(`🚀 Server ready at http://0.0.0.0:${port}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
