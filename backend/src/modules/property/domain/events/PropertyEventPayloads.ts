export interface IPropertyCreatedPayload {}

export interface IPropertyChangedPayload {}

export interface IPropertyDeletedPayload {}

export interface IPropertyImagesAddedPayload {}

export interface IPropertyImagesDeletedPayload {}

export type IPropertyEventPayloads =
  | IPropertyCreatedPayload
  | IPropertyChangedPayload
  | IPropertyDeletedPayload
  | IPropertyImagesAddedPayload
  | IPropertyImagesDeletedPayload;
