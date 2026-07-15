import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { ICacheReturnValue } from '../domain/interfaces/review.interfaces';
import { CreateReviewDto } from './dto/createReview.dto';
import type { IReviewRepo } from '../domain/interfaces/repo.interface';
import { randomUUID } from 'crypto';
import { ChangeReviewDto } from './dto/changeReview.dto';
import { SearchParamsReviewsDto } from './dto/searchParams.dto';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { eventNames } from 'src/common/constants/eventnames';
import { RedisService } from 'src/infrastructure/redis/redis.service';
import { REDIS } from 'src/common/constants/providerConstants';

@Injectable()
export class ReviewService {
  constructor(
    @Inject(REDIS) private readonly cache: RedisService,
    @Inject('ReviewRepo') private readonly repo: IReviewRepo,
    private readonly eventEmmiter: EventEmitter2,
  ) {}

  private async dataInCache(userId: string) {
    const data = await this.cache.get<ICacheReturnValue>(`review:${userId}`);
    if (!data) throw new NotFoundException();
    return data;
  }

  // TODO(events): replace EventEmitter2 with outbox like BillingService — wrap save +
  // ReviewCreatedEvent (domain/events/ReviewEvents.ts) in uow.run(), using
  // DomainEventOutboxMapper + OUTBOX_REPO (ReviewOutboxRepository — needs to be created).
  public async createReview(data: CreateReviewDto, userId: string) {
    const cache = await this.dataInCache(userId);
    await this.repo.save({
      ...data,
      bookingId: cache.bookingId,
      userId,
      id: randomUUID(),
    });
    this.eventEmmiter.emit(eventNames.new_review_created, { ...data, userId });
    this.eventEmmiter.emit(eventNames.new_review_received, { ...data, userId });
  }

  // TODO(events): ReviewUpdatedEvent -> outbox in uow.run() instead of EventEmitter2.
  public async changeReview(id: string, data: ChangeReviewDto, userId: string) {
    await this.repo.changeReveiew({ id, ...data }, userId);
    this.eventEmmiter.emit(eventNames.review_edited, { ...data, userId });
  }

  // TODO(events): no event is emitted at all — add ReviewDeletedEvent -> outbox in uow.run().
  public async deleteReview(id: string, userId: string) {
    await this.repo.deleteReview(id, userId);
  }

  public async getMyReviews(
    userId: string,
    searchParams: SearchParamsReviewsDto,
  ) {
    return await this.repo.getMyReviews(userId, searchParams);
  }

  public async getReviewsByProperty(
    propertyId: string,
    searchParams: SearchParamsReviewsDto,
  ) {
    return await this.repo.getReviewsByProperty(propertyId, searchParams);
  }
}
