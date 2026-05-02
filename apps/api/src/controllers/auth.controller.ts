import { FastifyReply, FastifyRequest } from 'fastify';
import { AuthService } from '../services/auth.service';

export class AuthController {
  constructor(private authService: AuthService) {}

  async register(
    request: FastifyRequest<{
      Body: { email: string; password: string; name: string; role?: any };
    }>,
    reply: FastifyReply
  ) {
    try {
      const result = await this.authService.register(request.body);
      return reply.status(201).send({
        success: true,
        data: result,
      });
    } catch (error: any) {
      if (error.code === 'P2002') {
        return reply.badRequest('Email already exists');
      }
      throw error;
    }
  }

  async login(
    request: FastifyRequest<{
      Body: { email: string; password: string };
    }>,
    reply: FastifyReply
  ) {
    try {
      const { email, password } = request.body;
      const result = await this.authService.login(email, password);
      return reply.send({
        success: true,
        data: result,
      });
    } catch (error: any) {
      if (error.message === 'INVALID_CREDENTIALS') {
        return reply.unauthorized('Invalid email or password');
      }
      throw error;
    }
  }

  async me(request: FastifyRequest, reply: FastifyReply) {
    const user = await this.authService.me((request as any).user.id);
    return reply.send({
      success: true,
      data: user,
    });
  }
}
