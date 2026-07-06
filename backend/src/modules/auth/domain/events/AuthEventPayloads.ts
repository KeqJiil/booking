export interface IAuthUserRegisteredPayload {}

export interface IPasswordChangedPayload {}

export interface IAccountVerifiedPayload {}

export interface ISessionRevokedPayload {}

export type IAuthEventPayloads =
  | IAuthUserRegisteredPayload
  | IPasswordChangedPayload
  | IAccountVerifiedPayload
  | ISessionRevokedPayload;
