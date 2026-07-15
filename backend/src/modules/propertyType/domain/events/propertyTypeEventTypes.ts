export const propertyTypeEventTypes = {
  PROPERTY_TYPE_CREATED: 'PROPERTY_TYPE_CREATED',
  PROPERTY_TYPE_CHANGED: 'PROPERTY_TYPE_CHANGED',
  PROPERTY_TYPE_DELETED: 'PROPERTY_TYPE_DELETED',
} as const;

export type IPropertyTypeEventNames =
  (typeof propertyTypeEventTypes)[keyof typeof propertyTypeEventTypes];
