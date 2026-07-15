export const reviewEventTypes = {
  REVIEW_CREATED: 'REVIEW_CREATED',
  REVIEW_UPDATED: 'REVIEW_UPDATED',
  REVIEW_DELETED: 'REVIEW_DELETED',
} as const;

export type IReviewEventNames =
  (typeof reviewEventTypes)[keyof typeof reviewEventTypes];
