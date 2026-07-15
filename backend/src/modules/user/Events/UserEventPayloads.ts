export interface IUserCreatedPayload {
  name: string;
}

export interface IUserDeletedPayload {
  deletedBy: string;
  reason: string | null;
}

export interface IUserRestoredPayload {
  restoredBy: string;
}

export type IUserEventPayload =
  | IUserCreatedPayload
  | IUserDeletedPayload
  | IUserRestoredPayload;
