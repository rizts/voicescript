import { FastifyReply, FastifyRequest } from 'fastify';
import { EditorService } from '../services/editor.service';

export class EditorController {
  constructor(private editorService: EditorService) {}

  async createEditor(
    request: FastifyRequest<{
      Body: {
        name: string;
        fee_per_job?: number;
      };
    }>,
    reply: FastifyReply
  ) {
    const editor = await this.editorService.createEditor(request.body);
    return reply.status(201).send({ success: true, data: editor });
  }

  async listEditors(request: FastifyRequest, reply: FastifyReply) {
    const editors = await this.editorService.listEditors();
    return reply.send({ success: true, data: editors });
  }

  async getEditor(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    const editor = await this.editorService.getEditor(request.params.id);
    if (!editor) return reply.notFound('Editor not found');
    return reply.send({ success: true, data: editor });
  }

  async updateEditor(
    request: FastifyRequest<{
      Params: { id: string };
      Body: {
        name?: string;
        fee_per_job?: number;
      };
    }>,
    reply: FastifyReply
  ) {
    const editor = await this.editorService.updateEditor(request.params.id, request.body);
    return reply.send({ success: true, data: editor });
  }
}
