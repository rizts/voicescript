import { FastifyReply, FastifyRequest } from 'fastify';
import { AssignmentService } from '../services/assignment.service';

export class AssignmentController {
  constructor(private assignmentService: AssignmentService) {}

  async assignReporter(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply
  ) {
    const { id } = request.params;
    try {
      const result = await this.assignmentService.assignReporter(id);
      return reply.send({
        success: true,
        data: result
      });
    } catch (error: any) {
      if (error.message === 'JOB_NOT_FOUND') {
        return reply.notFound('Job not found');
      }
      if (error.message === 'JOB_ALREADY_ASSIGNED') {
        return reply.status(409).send({
          success: false,
          error: { code: 'JOB_ALREADY_ASSIGNED', message: 'Job already has a reporter' }
        });
      }
      if (error.message === 'NO_REPORTER_AVAILABLE') {
        return reply.status(409).send({
          success: false,
          error: { code: 'NO_REPORTER_AVAILABLE', message: 'No available reporters found' }
        });
      }
      if (error.message === 'INVALID_JOB_STATUS_FOR_ASSIGNMENT') {
        return reply.status(422).send({
          success: false,
          error: { code: 'INVALID_JOB_STATUS', message: 'Job must be in NEW status' }
        });
      }
      throw error;
    }
  }

  async assignReporterById(
    request: FastifyRequest<{ Params: { id: string }; Body: { reporter_id: string } }>,
    reply: FastifyReply
  ) {
    const { id } = request.params;
    const { reporter_id } = request.body;
    try {
      const result = await this.assignmentService.assignReporterById(id, reporter_id);
      return reply.send({
        success: true,
        data: result
      });
    } catch (error: any) {
      if (error.message === 'JOB_NOT_FOUND') return reply.notFound('Job not found');
      if (error.message === 'REPORTER_NOT_FOUND') return reply.notFound('Reporter not found');
      if (error.message === 'JOB_ALREADY_ASSIGNED') return reply.status(409).send({ success: false, error: { message: 'Job already assigned' } });
      throw error;
    }
  }

  async assignEditor(
    request: FastifyRequest<{
      Params: { id: string };
      Body: { editor_id: string };
    }>,
    reply: FastifyReply
  ) {
    const { id } = request.params;
    const { editor_id } = request.body;

    try {
      const assignment = await this.assignmentService.assignEditor(id, editor_id);
      return reply.send({
        success: true,
        data: assignment
      });
    } catch (error: any) {
      if (error.message === 'JOB_NOT_FOUND') {
        return reply.notFound('Job not found');
      }
      if (error.message === 'INVALID_JOB_STATUS_FOR_EDITOR') {
        return reply.status(422).send({
          success: false,
          error: { code: 'INVALID_JOB_STATUS', message: 'Job must be in TRANSCRIBED status' }
        });
      }
      throw error;
    }
  }
}
