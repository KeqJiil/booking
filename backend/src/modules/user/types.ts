import { UserId } from '@modules/auth/domain/typedId/user.id';
import { Roles } from '@/common/constants/User/roleLevels';
import { IUserStatuses } from '@/common/constants/User/UserStatuses';
import { Optional } from '@prisma/client/runtime/client';

export interface IUserCreate {
  userId: UserId;
  name: string;
}

export interface IUserCreationData {
  userId: string;
  name: string;
}

interface IUserSaveData {
  name: string;
  role: Roles;
  paymentAccountId: string | null;
  avatarUrl: string | null;
  status: IUserStatuses;
}

export type IUserOverrideData = Optional<IUserSaveData>;

export interface IUserSelectData {
  name?: boolean;
  role?: boolean;
  paymentAccountId?: boolean;
  avatarUrl?: boolean;
  status?: boolean;
}
