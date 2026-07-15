export const propertyEventTypes = {
  PROPERTY_CREATED: 'PROPERTY_CREATED',
  PROPERTY_CHANGED: 'PROPERTY_CHANGED',
  PROPERTY_DELETED: 'PROPERTY_DELETED',
  PROPERTY_IMAGES_ADDED: 'PROPERTY_IMAGES_ADDED',
  PROPERTY_IMAGES_DELETED: 'PROPERTY_IMAGES_DELETED',
} as const;

export type IPropertyEventNames =
  (typeof propertyEventTypes)[keyof typeof propertyEventTypes];
