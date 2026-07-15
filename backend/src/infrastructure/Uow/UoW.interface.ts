import { Prisma } from '@prisma/client';

export interface IUoW {
  run<T>(
    task: () => Promise<T>,
    isolationLevel?: Prisma.TransactionIsolationLevel,
  ): Promise<T>;
}
