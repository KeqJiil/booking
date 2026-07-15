import {BadRequestException, Inject, Injectable} from '@nestjs/common';
import {UserSettingsDto} from './dto/settings.dto';
import {Logger} from 'nestjs-pino';
import {IUserCreationData, IUserOverrideData, IUserSelectData} from './types';
import type {IUoW} from '@/infrastructure/Uow/UoW.interface';
import {UOW} from '@/common/constants/providerConstants';
import {UserRepository} from '@modules/user/infrastructure/repositories/User.Repository';
import {UserId} from '@modules/auth/domain/typedId/user.id';
import {IUserStatuses, userStatuses,} from '@/common/constants/User/UserStatuses';
import {roles} from '@/common/constants/User/roleLevels';

// TODO(events): integrate User domain events (Events/User.events.ts) with outbox,
// same as BillingService: inject OUTBOX_REPO (UserOutboxRepository) and write events
// via DomainEventOutboxMapper inside uow.run() together with the state change.
@Injectable()
export class UserService {
  constructor(
    @Inject(UOW) private readonly uow: IUoW,
    private readonly logger: Logger,
    private readonly repo: UserRepository,
  ) {}

  async createUser(user: IUserCreationData) {
    const userId = new UserId(user.userId);
    await this.repo.insert({ name: user.name, userId });
    // TODO(events): emit UserCreatedEvent -> outbox (must run in the same tx as insert,
    // caller (auth register handler) has to wrap the whole flow in uow.run()).
  }

  async hasValidStatus(userId: string) {
    const data = await this.getUserById(userId, { status: true });
    if (!data) return false;
    return this.checkStatus(data.status);
  }

  async getUserById<T extends IUserSelectData>(userId: string, data: T) {
    const id = new UserId(userId);
    return await this.repo.getUserById(id, data);
  }

  async updateAvatar(userId: string, url: string) {
    const override: IUserOverrideData = {
      avatarUrl: url,
    };
    const id = new UserId(userId);
    await this.repo.save(id, override);
  }

  async getSettings(userId: string) {
    const id = new UserId(userId);
    return this.repo.getSettings(id);
  }

  async changeSettings(userId: string, settings: UserSettingsDto) {
    const id = new UserId(userId);
    await this.repo.updateSettings(id, settings.theme);
  }

  async deleteUser(userId: string, adminId: string) {
    const usId = new UserId(userId);
    const adId = new UserId(adminId);
    await this.uow.run(async () => {
      const admin = await this.repo.getUserById(adId, {
        role: true,
        status: true,
      });
      if (
        !admin ||
        this.checkStatus(admin.status) ||
        admin.role !== roles.ADMIN
      )
        throw new BadRequestException();
      await this.repo.save(usId, { status: userStatuses.DELETED });
      // TODO(events): emit UserDeletedEvent -> outbox inside this uow.run()
    });
    this.logger.log(`User id:${userId} was deleted`);
  }

  public async deleteMyAccount(userId: string) {
    const id = new UserId(userId);
    // TODO(events): wrap in uow.run() and emit UserDeletedEvent -> outbox
    await this.repo.save(id, { status: userStatuses.DELETED });
  }

  async restoreUser(userId: string, adminId: string) {
    const usId = new UserId(userId);
    const adId = new UserId(adminId);
    await this.uow.run(async () => {
      const admin = await this.repo.getUserById(adId, {
        role: true,
        status: true,
      });
      if (
        !admin ||
        this.checkStatus(admin.status) ||
        admin.role !== roles.ADMIN
      )
        throw new BadRequestException();
      await this.repo.save(usId, { status: userStatuses.ALIVE });
      // TODO(events): emit UserRestoredEvent -> outbox inside this uow.run()
    });
    this.logger.log(`User id:${userId} was restored`);
  }

  async addPaymentAccount(userId: string, paymentAccountId: string) {
    const id = new UserId(userId);
    await this.repo.save(id, { paymentAccountId });
  }

  private checkStatus(status: IUserStatuses) {
    return status === userStatuses.ALIVE;
  }
}
