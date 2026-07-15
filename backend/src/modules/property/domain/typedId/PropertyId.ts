import { TypedId } from '@/common/typedId/typedID.generic';
import { PROPERTY_ID } from '@/common/constants/typedId.names';

export class PropertyId extends TypedId<typeof PROPERTY_ID> {
  declare protected readonly type: typeof PROPERTY_ID;
  constructor(id: string) {
    super(id);
  }
}
