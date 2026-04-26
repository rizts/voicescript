import { PrismaClient } from '@prisma/client';

export class ReporterService {
  constructor(private prisma: PrismaClient) {}

  async createReporter(data: {
    name: string;
    city: string;
    rate_per_minute?: number;
    is_available?: boolean;
  }) {
    return this.prisma.reporter.create({ data });
  }

  async listReporters(filters: { available?: boolean; city?: string }) {
    const where: any = {};
    if (filters.available !== undefined) {
      where.is_available = filters.available;
    }
    if (filters.city) {
      where.city = { contains: filters.city };
    }
    return this.prisma.reporter.findMany({ where });
  }

  async getReporter(id: string) {
    return this.prisma.reporter.findUnique({ where: { id } });
  }

  async updateReporter(id: string, data: {
    name?: string;
    city?: string;
    is_available?: boolean;
    rate_per_minute?: number;
  }) {
    return this.prisma.reporter.update({
      where: { id },
      data
    });
  }
}
