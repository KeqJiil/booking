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

  async run(
    task: () => Promise<void>,
    isolationLevel: Prisma.TransactionIsolationLevel = 'ReadCommitted',
  ): Promise<void> {
    await this.db.$transaction(
      async (tx: Prisma.TransactionClient) => {
        await this.txContext.run(tx, task);
      },
      { isolationLevel },
    );
  }
}
