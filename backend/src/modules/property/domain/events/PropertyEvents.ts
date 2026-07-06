import { DomainEvent } from '@/common/domainEvents/BasicDomain.event';
import { PropertyId } from '@modules/property/domain/typedId/PropertyId';
import {
  IPropertyChangedPayload,
  IPropertyCreatedPayload,
  IPropertyDeletedPayload,
  IPropertyImagesAddedPayload,
  IPropertyImagesDeletedPayload,
} from '@modules/property/domain/events/PropertyEventPayloads';
import {
  IPropertyEventNames,
  propertyEventTypes,
} from '@modules/property/domain/events/propertyEventTypes';

export class PropertyCreatedEvent extends DomainEvent<
  IPropertyCreatedPayload,
  PropertyId,
  IPropertyEventNames
> {
  constructor(aggregateId: PropertyId, payload: IPropertyCreatedPayload) {
    super(aggregateId, propertyEventTypes.PROPERTY_CREATED, payload);
  }
}

export class PropertyChangedEvent extends DomainEvent<
  IPropertyChangedPayload,
  PropertyId,
  IPropertyEventNames
> {
  constructor(aggregateId: PropertyId, payload: IPropertyChangedPayload) {
    super(aggregateId, propertyEventTypes.PROPERTY_CHANGED, payload);
  }
}

export class PropertyDeletedEvent extends DomainEvent<
  IPropertyDeletedPayload,
  PropertyId,
  IPropertyEventNames
> {
  constructor(aggregateId: PropertyId, payload: IPropertyDeletedPayload) {
    super(aggregateId, propertyEventTypes.PROPERTY_DELETED, payload);
  }
}

export class PropertyImagesAddedEvent extends DomainEvent<
  IPropertyImagesAddedPayload,
  PropertyId,
  IPropertyEventNames
> {
  constructor(aggregateId: PropertyId, payload: IPropertyImagesAddedPayload) {
    super(aggregateId, propertyEventTypes.PROPERTY_IMAGES_ADDED, payload);
  }
}

export class PropertyImagesDeletedEvent extends DomainEvent<
  IPropertyImagesDeletedPayload,
  PropertyId,
  IPropertyEventNames
> {
  constructor(aggregateId: PropertyId, payload: IPropertyImagesDeletedPayload) {
    super(aggregateId, propertyEventTypes.PROPERTY_IMAGES_DELETED, payload);
  }
}
