import { Injectable } from '@nestjs/common';
import { IIdempotencyRepo } from '../interfaces/idempotencyRepo.interface';
import { PrismaService } from 'src/database/prisma.service';
import { PrismaTxContext } from '@/infrastructure/Uow/PrismaTxContext';

@Injectable()
export class PrismaIdempotencyRepo implements IIdempotencyRepo {
  constructor(
    private readonly prisma: PrismaService,
    private readonly ctx: PrismaTxContext,
  ) {}

  private get db() {
    return this.ctx.getActiveTransaction() ?? this.prisma;
  }

  async find(key: string): Promise<any> {
    const { userId, response } = await this.db.idempotencyKey.findFirstOrThrow({
      where: {
        key,
      },
    });
    return { userId, response };
  }

  async create(key: string, userId: string): Promise<string> {
    const { id } = await this.db.idempotencyKey.create({
      data: {
        key,
        userId,
        expiredAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      },
    });
    return id;
  }

  async addInfo(key: string, statusCode: number, data: any): Promise<void> {
    await this.db.idempotencyKey.updateMany({
      where: { key },
      data: {
        statusCode,
        response: data,
      },
    });
  }

  async delete(): Promise<void> {
    await this.db.idempotencyKey.deleteMany({
      where: {
        expiredAt: {
          lte: new Date(),
        },
      },
    });
  }
}
