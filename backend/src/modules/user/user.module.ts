import { Module } from '@nestjs/common';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { PrismaModule } from 'src/database/prisma.module';

// TODO(events): wire outbox here — provide OUTBOX_REPO -> UserOutboxRepository
// (infrastructure/repositories/UserOutbox.repository.ts already exists) and UOW -> UoW,
// same as billing.module.ts. Events are drained by the routing module poller (see modules/routing).
@Module({
  controllers: [UserController],
  providers: [UserService],
  imports: [PrismaModule],
  exports: [UserService],
})
export class UserModule {}
