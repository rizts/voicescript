import { FastifyReply, FastifyRequest } from 'fastify';
import { AIService } from '../services/ai.service';

export class AIController {
  constructor(private aiService: AIService) {}

  async transcribe(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply
  ) {
    const { id } = request.params;
    try {
      const job = await this.aiService.transcribeJob(id);
      return reply.send({
        success: true,
        data: job,
      });
    } catch (error: any) {
      if (error.message === 'JOB_NOT_FOUND') {
        return reply.notFound('Job not found');
      }
      if (error.message === 'INVALID_JOB_STATUS_FOR_TRANCRIPTION') {
        return reply.status(422).send({
          success: false,
          error: { code: 'INVALID_JOB_STATUS', message: 'Job must be in ASSIGNED status to transcribe' }
        });
      }
      if (error.message === 'NO_AUDIO_FILE') {
        return reply.status(422).send({
          success: false,
          error: { code: 'NO_AUDIO_FILE', message: 'Audio source file is not available. Please upload the recording first.' }
        });
      }
      throw error;
    }
  }

  async summarize(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply
  ) {
    const { id } = request.params;
    try {
      const job = await this.aiService.summarizeTranscript(id);
      return reply.send({
        success: true,
        data: job,
      });
    } catch (error: any) {
      if (error.message === 'JOB_NOT_FOUND') {
        return reply.notFound('Job not found');
      }
      if (error.message === 'NO_TRANSCRIPT_FOUND') {
        return reply.status(422).send({
          success: false,
          error: { code: 'NO_TRANSCRIPT_FOUND', message: 'Job must have a transcript to summarize' }
        });
      }
      throw error;
    }
  }
}
