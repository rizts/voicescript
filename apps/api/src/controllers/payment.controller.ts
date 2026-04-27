import { FastifyReply, FastifyRequest } from 'fastify';
import { PaymentService } from '../services/payment.service';

export class PaymentController {
  constructor(private paymentService: PaymentService) {}

  async getPayment(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply
  ) {
    const { id } = request.params;
    try {
      const breakdown = await this.paymentService.calculatePayment(id);
      return reply.send({
        success: true,
        data: breakdown,
      });
    } catch (error: any) {
      if (error.message === 'JOB_NOT_FOUND') {
        return reply.notFound('Job not found');
      }
      if (error.message === 'NO_ASSIGNMENT_FOUND') {
        return reply.status(404).send({
          success: false,
          error: { code: 'NO_ASSIGNMENT_FOUND', message: 'Job has no reporter assigned yet' }
        });
      }
      throw error;
    }
  }
}
