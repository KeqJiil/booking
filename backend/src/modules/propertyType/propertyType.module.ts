import { Module } from '@nestjs/common';
import { PropertyTypeController } from './propertyType.controller';
import { PrismaPropertyTypeRepository } from './infrastructure/repo/PrismaPropertyType.repository';
import { PropertyTypeService } from './application/propertyType.service';
import { PrismaModule } from 'src/database/prisma.module';

// TODO(events): create PropertyTypeOutboxRepository and provide OUTBOX_REPO + UOW here
// (see billing.module.ts) once the service starts emitting PropertyType events.
@Module({
  imports: [PrismaModule],
  controllers: [PropertyTypeController],
  providers: [
    { provide: 'IPropertyTypeRepo', useClass: PrismaPropertyTypeRepository },
    PropertyTypeService,
  ],
})
export class PropertyTypeModule {}
