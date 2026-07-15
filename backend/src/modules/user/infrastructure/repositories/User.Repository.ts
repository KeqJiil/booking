import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/database/prisma.service';
import { PrismaTxContext } from '@/infrastructure/Uow/PrismaTxContext';
import {
  IUserCreate,
  IUserOverrideData,
  IUserSelectData,
} from '@modules/user/types';
import { UserId } from '@modules/auth/domain/typedId/user.id';
import { Themes } from '@prisma/client';

@Injectable()
export class UserRepository {
  constructor(
    private readonly prisma: PrismaService,
    private readonly ctx: PrismaTxContext,
  ) {}

  private get db() {
    return this.ctx.getActiveTransaction() ?? this.prisma;
  }

  public async insert(data: IUserCreate) {
    await this.db.user.create({
      data: {
        id: data.userId.toString(),
        name: data.name,
      },
    });
  }

  public async getUserById<T extends IUserSelectData>(id: UserId, data: T) {
    return this.db.user.findUnique({
      where: {
        id: id.toString(),
      },
      select: {
        ...data,
      },
    });
  }

  public async save(id: UserId, data: IUserOverrideData) {
    await this.db.user.update({
      where: { id: id.toString() },
      data: {
        ...data,
      },
    });
  }

  public async getSettings(id: UserId) {
    return this.db.userSettings.findUnique({
      where: { userId: id.toString() },
    });
  }

  public async updateSettings(id: UserId, theme: Themes) {
    await this.db.userSettings.update({
      where: { id: id.toString() },
      data: { theme },
    });
  }
}
