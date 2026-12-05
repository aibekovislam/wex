import { Controller, Get, Header, Req, UseGuards } from '@nestjs/common';
import {
  ApiCookieAuth,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { SESSION_COOKIE } from '../auth/auth.constants';
import { type AuthenticatedRequest, SessionGuard } from '../auth/session.guard';
import { WorkspaceService } from './workspace.service';

@ApiTags('workspace')
@ApiCookieAuth(SESSION_COOKIE)
@ApiUnauthorizedResponse()
@UseGuards(SessionGuard)
@Controller('workspace')
export class WorkspaceController {
  constructor(private readonly workspace: WorkspaceService) {}

  @Get()
  @Header('Cache-Control', 'no-store')
  today(@Req() req: AuthenticatedRequest) {
    return this.workspace.today(req.user);
  }
}
