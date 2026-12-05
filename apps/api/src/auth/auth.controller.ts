import {
  Body,
  Controller,
  Get,
  Header,
  HttpCode,
  HttpStatus,
  Inject,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import {
  ApiCookieAuth,
  ApiOkResponse,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { ThrottlerGuard } from '@nestjs/throttler';
import type { CookieOptions, Request, Response } from 'express';
import { API_ENV, type ApiEnvironment } from '../config/environment';
import { SESSION_COOKIE, SESSION_SECONDS } from './auth.constants';
import { AuthService } from './auth.service';
import { LoginDto, SessionUserDto } from './login.dto';
import { type AuthenticatedRequest, SessionGuard } from './session.guard';
import { SessionsService } from './sessions.service';
import { WebOriginGuard } from './web-origin.guard';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  private readonly cookie: CookieOptions;

  constructor(
    private readonly auth: AuthService,
    private readonly sessions: SessionsService,
    @Inject(API_ENV) env: ApiEnvironment,
  ) {
    this.cookie = {
      httpOnly: true,
      secure: env.secureCookie,
      sameSite: 'lax',
      path: '/',
    };
  }

  @Post('login')
  @UseGuards(WebOriginGuard, ThrottlerGuard)
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  @ApiOkResponse({ type: SessionUserDto })
  @ApiUnauthorizedResponse()
  async login(
    @Body() credentials: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { user, token } = await this.auth.login(credentials);
    res.cookie(SESSION_COOKIE, token, {
      ...this.cookie,
      maxAge: SESSION_SECONDS * 1000,
    });
    return user;
  }

  @Get('me')
  @UseGuards(SessionGuard)
  @Header('Cache-Control', 'no-store')
  @ApiCookieAuth(SESSION_COOKIE)
  @ApiOkResponse({ type: SessionUserDto })
  @ApiUnauthorizedResponse()
  me(@Req() req: AuthenticatedRequest) {
    return req.user;
  }

  @Post('logout')
  @UseGuards(WebOriginGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Header('Cache-Control', 'no-store')
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    await this.sessions.revoke(req.cookies?.[SESSION_COOKIE]);
    res.clearCookie(SESSION_COOKIE, this.cookie);
  }
}
