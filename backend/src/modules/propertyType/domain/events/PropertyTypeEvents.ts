import { DomainEvent } from '@/common/domainEvents/BasicDomain.event';
import { PropertyTypeId } from '@modules/propertyType/domain/typedId/PropertyTypeId';
import {
  IPropertyTypeChangedPayload,
  IPropertyTypeCreatedPayload,
  IPropertyTypeDeletedPayload,
} from '@modules/propertyType/domain/events/PropertyTypeEventPayloads';
import {
  IPropertyTypeEventNames,
  propertyTypeEventTypes,
} from '@modules/propertyType/domain/events/propertyTypeEventTypes';

export class PropertyTypeCreatedEvent extends DomainEvent<
  IPropertyTypeCreatedPayload,
  PropertyTypeId,
  IPropertyTypeEventNames
> {
  constructor(
    aggregateId: PropertyTypeId,
    payload: IPropertyTypeCreatedPayload,
  ) {
    super(aggregateId, propertyTypeEventTypes.PROPERTY_TYPE_CREATED, payload);
  }
}

export class PropertyTypeChangedEvent extends DomainEvent<
  IPropertyTypeChangedPayload,
  PropertyTypeId,
  IPropertyTypeEventNames
> {
  constructor(
    aggregateId: PropertyTypeId,
    payload: IPropertyTypeChangedPayload,
  ) {
    super(aggregateId, propertyTypeEventTypes.PROPERTY_TYPE_CHANGED, payload);
  }
}

export class PropertyTypeDeletedEvent extends DomainEvent<
  IPropertyTypeDeletedPayload,
  PropertyTypeId,
  IPropertyTypeEventNames
> {
  constructor(
    aggregateId: PropertyTypeId,
    payload: IPropertyTypeDeletedPayload,
  ) {
    super(aggregateId, propertyTypeEventTypes.PROPERTY_TYPE_DELETED, payload);
  }
}
