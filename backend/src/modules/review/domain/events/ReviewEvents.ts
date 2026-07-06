import { DomainEvent } from '@/common/domainEvents/BasicDomain.event';
import { ReviewId } from '@modules/review/domain/typedId/ReviewId';
import {
  IReviewCreatedPayload,
  IReviewDeletedPayload,
  IReviewUpdatedPayload,
} from '@modules/review/domain/events/ReviewEventPayloads';
import {
  IReviewEventNames,
  reviewEventTypes,
} from '@modules/review/domain/events/reviewEventTypes';

export class ReviewCreatedEvent extends DomainEvent<
  IReviewCreatedPayload,
  ReviewId,
  IReviewEventNames
> {
  constructor(aggregateId: ReviewId, payload: IReviewCreatedPayload) {
    super(aggregateId, reviewEventTypes.REVIEW_CREATED, payload);
  }
}

export class ReviewUpdatedEvent extends DomainEvent<
  IReviewUpdatedPayload,
  ReviewId,
  IReviewEventNames
> {
  constructor(aggregateId: ReviewId, payload: IReviewUpdatedPayload) {
    super(aggregateId, reviewEventTypes.REVIEW_UPDATED, payload);
  }
}

export class ReviewDeletedEvent extends DomainEvent<
  IReviewDeletedPayload,
  ReviewId,
  IReviewEventNames
> {
  constructor(aggregateId: ReviewId, payload: IReviewDeletedPayload) {
    super(aggregateId, reviewEventTypes.REVIEW_DELETED, payload);
  }
}
