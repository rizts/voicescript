import { FastifyInstance } from 'fastify';
import { EditorController } from '../controllers/editor.controller';
import { EditorService } from '../services/editor.service';

export default async function editorRoutes(fastify: FastifyInstance) {
  const editorService = new EditorService(fastify.prisma);
  const editorController = new EditorController(editorService);

  fastify.post('/editors', {
    schema: {
      body: {
        type: 'object',
        required: ['name'],
        properties: {
          name: { type: 'string' },
          fee_per_job: { type: 'number' }
        }
      }
    }
  }, editorController.createEditor.bind(editorController));

  fastify.get('/editors', editorController.listEditors.bind(editorController));
  fastify.get('/editors/:id', editorController.getEditor.bind(editorController));
  fastify.patch('/editors/:id', editorController.updateEditor.bind(editorController));
}
