export const userStatuses = {
  DELETED: 'DELETED',
  ALIVE: 'ALIVE',
} as const;

export type IUserStatuses = (typeof userStatuses)[keyof typeof userStatuses];
