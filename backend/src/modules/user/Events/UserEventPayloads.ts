export interface IUserCreatedPayload {}

export interface IUserDeletedPayload {}

export interface IUserUpdatedPayload {}

export interface IUserRestoredPayload {}

export interface IUserSettingsUpdatedPayload {}

export type IUserEventPayload =
  | IUserCreatedPayload
  | IUserDeletedPayload
  | IUserUpdatedPayload
  | IUserRestoredPayload
  | IUserSettingsUpdatedPayload;
