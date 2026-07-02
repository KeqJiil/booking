export const userEventTypes = {
  USER_CREATED: 'USER_CREATED',
  USER_UPDATED: 'USER_UPDATED',
  USER_DELETED: 'USER_DELETED',
  SETTINGS_UPDATED: 'SETTINGS_UPDATED',
  USER_RESTORED: 'USER_RESTORED',
} as const;

export type IUserEventTypes =
  (typeof userEventTypes)[keyof typeof userEventTypes];
