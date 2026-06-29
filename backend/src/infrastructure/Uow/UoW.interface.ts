import { Prisma } from '@prisma/client';

export interface IUoW {
  run(
    task: () => Promise<void>,
    isolationLevel?: Prisma.TransactionIsolationLevel,
  ): Promise<void>;
}
