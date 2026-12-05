import {
  type CanActivate,
  type ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';
import { SESSION_COOKIE } from './auth.constants';
import type { SessionUserDto } from './login.dto';
import { SessionsService } from './sessions.service';

export type AuthenticatedRequest = Request & { user: SessionUserDto };

@Injectable()
export class SessionGuard implements CanActivate {
  constructor(private readonly sessions: SessionsService) {}

  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const user = await this.sessions.findUser(
      request.cookies?.[SESSION_COOKIE],
    );
    if (!user) throw new UnauthorizedException();

    request.user = user;
    return true;
  }
}
