import { Global, Module } from '@nestjs/common';
import { CorrelationContext } from '@/common/context/CollerationContext';

@Global()
@Module({
  providers: [CorrelationContext],
  exports: [CorrelationContext],
})
export class CorrelationModule {}
