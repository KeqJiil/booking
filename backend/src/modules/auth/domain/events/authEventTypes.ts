export const authEventTypes = {
  AUTH_USER_REGISTERED: 'AUTH_USER_REGISTERED',
  PASSWORD_CHANGED: 'PASSWORD_CHANGED',
  ACCOUNT_VERIFIED: 'ACCOUNT_VERIFIED',
  SESSION_REVOKED: 'SESSION_REVOKED',
} as const;

export type IAuthEventNames =
  (typeof authEventTypes)[keyof typeof authEventTypes];
