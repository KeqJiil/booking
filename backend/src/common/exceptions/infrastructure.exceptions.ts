import { UNEXPECTED_INFRA_DATA } from '@/common/constants/errorConsts';

export abstract class InfrastructureExceptions extends Error {
  abstract readonly code: symbol;

  protected constructor(message: string) {
    super(message);
    this.name = this.constructor.name;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class UnexpectedInfrastructureDataError extends Error {
  readonly code = UNEXPECTED_INFRA_DATA;
  constructor(message: string) {
    super(`Unexpected data: ${message}`);
  }
}
