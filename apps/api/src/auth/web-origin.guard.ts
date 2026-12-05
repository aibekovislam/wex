import {
  type CanActivate,
  type ExecutionContext,
  ForbiddenException,
  Inject,
  Injectable,
} from '@nestjs/common';
import type { Request } from 'express';
import { API_ENV, type ApiEnvironment } from '../config/environment';

@Injectable()
export class WebOriginGuard implements CanActivate {
  constructor(@Inject(API_ENV) private readonly env: ApiEnvironment) {}

  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<Request>();
    const origin = request.get('origin');
    if (origin !== undefined && origin !== this.env.webOrigin) {
      throw new ForbiddenException();
    }

    return true;
  }
}
