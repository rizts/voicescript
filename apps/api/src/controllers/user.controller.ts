import { FastifyReply, FastifyRequest } from 'fastify';
import { UserService } from '../services/user.service';

export class UserController {
  constructor(private userService: UserService) {}

  async listUsers(request: FastifyRequest, reply: FastifyReply) {
    const users = await this.userService.listUsers();
    return reply.send({
      success: true,
      data: users
    });
  }

  async createUser(request: FastifyRequest<{ Body: any }>, reply: FastifyReply) {
    const user = await this.userService.createUser(request.body);
    return reply.status(201).send({
      success: true,
      data: user
    });
  }

  async updateUser(request: FastifyRequest<{ Params: { id: string }; Body: any }>, reply: FastifyReply) {
    const user = await this.userService.updateUser(request.params.id, request.body);
    return reply.send({
      success: true,
      data: user
    });
  }

  async deleteUser(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    await this.userService.deleteUser(request.params.id);
    return reply.send({
      success: true,
      message: 'User deleted'
    });
  }
}
