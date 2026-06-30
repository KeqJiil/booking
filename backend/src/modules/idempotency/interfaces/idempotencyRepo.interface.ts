export interface IIdempotencyRepo {
  find(key: string): Promise<any>;
  create(key: string, userId: string): Promise<string>;
  addInfo(key: string, statusCode: number, data: any): Promise<void>;
  delete(): Promise<void>;
}
