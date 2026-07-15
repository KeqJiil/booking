import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { TransactionRepo } from 'src/infrastructure/repo/transactions/repo/Transaction.repository';
import { PRISMA_TRANSACTION_CLIENT } from 'src/common/constants/providerConstants';
import { UoW } from '../infrastructure/Uow/UoW';
import { PrismaTxContext } from '../infrastructure/Uow/PrismaTxContext';

@Global()
@Module({
  providers: [
    PrismaService,
    TransactionRepo,
    { provide: PRISMA_TRANSACTION_CLIENT, useExisting: TransactionRepo },
    UoW,
    PrismaTxContext,
  ],
  exports: [PrismaService, PRISMA_TRANSACTION_CLIENT, UoW, PrismaTxContext],
})
export class PrismaModule {}
