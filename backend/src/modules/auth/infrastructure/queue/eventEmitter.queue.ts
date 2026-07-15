import { Injectable } from '@nestjs/common';
import { IAuthQueue } from '../../application/abstractions/queue.interface';
import { EventEmitter2 } from '@nestjs/event-emitter';

// TODO(events): delete this adapter (and the IAuthQueue abstraction) once all auth
// use-cases publish domain events through the outbox instead of in-process EventEmitter2.
@Injectable()
export class EventEmitterAuthQueue implements IAuthQueue {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  post(eventName: string, payload: unknown): void {
    this.eventEmitter.emit(eventName, payload);
  }
}
