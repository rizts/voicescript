import { FastifyInstance } from 'fastify';
import { UserController } from '../controllers/user.controller';
import { UserService } from '../services/user.service';
import { requireRole } from '../middleware/auth.middleware';

export default async function userRoutes(fastify: FastifyInstance) {
  const userService = new UserService(fastify.prisma);
  const userController = new UserController(userService);

  fastify.get('/users', {
    preHandler: [fastify.requireAuth, requireRole(['ADMIN'])]
  }, userController.listUsers.bind(userController));

  fastify.post<{ Body: any }>('/users', {
    preHandler: [fastify.requireAuth, requireRole(['ADMIN'])]
  }, userController.createUser.bind(userController));

  fastify.patch<{ Params: { id: string }; Body: any }>('/users/:id', {
    preHandler: [fastify.requireAuth, requireRole(['ADMIN'])]
  }, userController.updateUser.bind(userController));

  fastify.delete<{ Params: { id: string } }>('/users/:id', {
    preHandler: [fastify.requireAuth, requireRole(['ADMIN'])]
  }, userController.deleteUser.bind(userController));
}
