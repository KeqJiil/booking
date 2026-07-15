import { Injectable, NestMiddleware } from '@nestjs/common';
import { NextFunction } from 'express';
import { randomUUID } from 'crypto';
import { CorrelationContext } from '@/common/context/CollerationContext';

@Injectable()
export class CorrelationMiddleware implements NestMiddleware {
  constructor(private readonly ctx: CorrelationContext) {}

  use(req: Request, res: Response, next: NextFunction) {
    const id = (req.headers['x-correlation-id'] as string) ?? randomUUID();
    res.headers['x-correlation-id'] = id;
    this.ctx.run(id, () => next());
  }
}
