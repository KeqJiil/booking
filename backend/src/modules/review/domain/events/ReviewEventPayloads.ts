export interface IReviewCreatedPayload {}

export interface IReviewUpdatedPayload {}

export interface IReviewDeletedPayload {}

export type IReviewEventPayloads =
  | IReviewCreatedPayload
  | IReviewUpdatedPayload
  | IReviewDeletedPayload;
