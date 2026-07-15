import { AsyncLocalStorage } from 'node:async_hooks';
import { Injectable } from '@nestjs/common';

@Injectable()
export class CorrelationContext {
  private readonly als = new AsyncLocalStorage<string>();

  run<T>(correlationId: string, fn: () => T): T {
    return this.als.run(correlationId, fn);
  }

  get(): string {
    return this.als.getStore() ?? 'no-correlation';
  }
}
