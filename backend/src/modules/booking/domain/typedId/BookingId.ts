import { TypedId } from '../../../../common/typedId/typedID.generic';
import { BOOKING_ID } from '../../../../common/constants/typedId.names';

export class BookingId extends TypedId<typeof BOOKING_ID> {
  declare protected readonly type: typeof BOOKING_ID;
  constructor(id: string) {
    super(id);
  }
}
