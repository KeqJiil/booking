export const outboxStatuses = {
  PENDING: 'PENDING',
  PROCESSING: 'PROCESSING',
  SUCCEEDED: 'SUCCEEDED',
  FAILED: 'FAILED',
} as const;

export type IOutboxStatuses =
  (typeof outboxStatuses)[keyof typeof outboxStatuses];

export const outboxTypes = {
  REFUND_REQUEST: 'REFUND_REQUEST',
} as const;

export type IOutboxTypes = (typeof outboxTypes)[keyof typeof outboxTypes];

export interface IOutboxData<T, TPayload, TID> {
  itemId: TID;
  type: T;
  payload: TPayload;
  correlationId?: string;
  status?: IOutboxStatuses;
  retries?: number;
  processingAt?: Date | null;
}

export type IOutboxDataView<T, TPayload, TID> = Required<
  IOutboxData<T, TPayload, TID>
> & { id: string };

export interface IOutboxRepository<T, TPayload, TID> {
  createOutbox(data: IOutboxData<T, TPayload, TID>): Promise<void>;
  createBatch(data: IOutboxData<T, TPayload, TID>[]): Promise<void>;
  getOutbox(
    status?: IOutboxStatuses,
  ): Promise<IOutboxDataView<T, TPayload, TID>[]>;
  getExpiredProcessing(): Promise<IOutboxDataView<T, TPayload, TID>[]>;
  markFailed(id: string): Promise<IOutboxDataView<T, TPayload, TID>>;
  markSucceeded(id: string): Promise<IOutboxDataView<T, TPayload, TID>>;
  incrementRetries(id: string): Promise<IOutboxDataView<T, TPayload, TID>>;
}
