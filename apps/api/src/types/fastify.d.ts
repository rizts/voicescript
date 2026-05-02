import { AuthPayload } from '../services/auth.service';

declare module 'fastify' {
  interface FastifyInstance {
    requireAuth: (request: any, reply: any) => Promise<void>;
  }
}
