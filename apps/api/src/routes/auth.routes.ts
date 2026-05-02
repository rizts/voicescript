import { FastifyInstance } from 'fastify';
import { AuthController } from '../controllers/auth.controller';
import { AuthService } from '../services/auth.service';

export default async function authRoutes(fastify: FastifyInstance) {
  const authService = new AuthService(fastify.prisma);
  const authController = new AuthController(authService);

  fastify.post('/auth/register', {
    schema: {
      body: {
        type: 'object',
        required: ['email', 'password', 'name'],
        properties: {
          email: { type: 'string', format: 'email' },
          password: { type: 'string', minLength: 6 },
          name: { type: 'string', minLength: 2 },
          role: { type: 'string', enum: ['ADMIN', 'REPORTER', 'EDITOR'] }
        }
      }
    }
  }, authController.register.bind(authController));

  fastify.post('/auth/login', {
    schema: {
      body: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email' },
          password: { type: 'string' }
        }
      }
    }
  }, authController.login.bind(authController));

  fastify.get('/auth/me', {
    preHandler: [fastify.requireAuth]
  }, authController.me.bind(authController));
}
