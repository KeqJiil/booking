import { TypedId } from '@/common/typedId/typedID.generic';
import { PROPERTY_TYPE_ID } from '@/common/constants/typedId.names';

export class PropertyTypeId extends TypedId<typeof PROPERTY_TYPE_ID> {
  declare protected readonly type: typeof PROPERTY_TYPE_ID;
  constructor(id: string) {
    super(id);
  }
}
