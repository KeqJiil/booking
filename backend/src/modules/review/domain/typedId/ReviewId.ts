import { TypedId } from '@/common/typedId/typedID.generic';
import { REVIEW_ID } from '@/common/constants/typedId.names';

export class ReviewId extends TypedId<typeof REVIEW_ID> {
  declare protected readonly type: typeof REVIEW_ID;
  constructor(id: string) {
    super(id);
  }
}
