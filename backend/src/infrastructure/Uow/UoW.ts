import { IUoW } from './UoW.interface';
import { PrismaService } from '../../database/prisma.service';
import { PrismaTxContext } from './PrismaTxContext';
import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

@Injectable()
export class UoW implements IUoW {
  constructor(
    private readonly db: PrismaService,
    private readonly txContext: PrismaTxContext,
  ) {}

  async run<T>(
    task: () => Promise<T>,
    isolationLevel: Prisma.TransactionIsolationLevel = 'ReadCommitted',
  ): Promise<T> {
    return this.db.$transaction(
      async (tx: Prisma.TransactionClient) => {
        return this.txContext.run(tx, task);
      },
      { isolationLevel },
    );
  }
}
