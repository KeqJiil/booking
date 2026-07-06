export interface IPropertyTypeCreatedPayload {}

export interface IPropertyTypeChangedPayload {}

export interface IPropertyTypeDeletedPayload {}

export type IPropertyTypeEventPayloads =
  | IPropertyTypeCreatedPayload
  | IPropertyTypeChangedPayload
  | IPropertyTypeDeletedPayload;
