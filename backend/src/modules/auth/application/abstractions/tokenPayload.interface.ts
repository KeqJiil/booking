import { Roles } from '@/common/constants/User/roleLevels';

export interface IAccessTokenPayload {
  userId: string;
  role: Roles;
}

export interface IRefreshTokenPayload {
  userId: string;
  role: Roles;
  sessionId: string;
}
