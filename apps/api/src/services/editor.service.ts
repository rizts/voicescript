import { PrismaClient } from '@prisma/client';

export class EditorService {
  constructor(private prisma: PrismaClient) {}

  async createEditor(data: { name: string; fee_per_job?: number }) {
    return this.prisma.editor.create({ data });
  }

  async listEditors() {
    return this.prisma.editor.findMany();
  }

  async getEditor(id: string) {
    return this.prisma.editor.findUnique({ where: { id } });
  }

  async updateEditor(id: string, data: { name?: string; fee_per_job?: number }) {
    return this.prisma.editor.update({
      where: { id },
      data
    });
  }
}
