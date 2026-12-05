import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { OWNER_ID } from './auth.constants';
import type { LoginDto } from './login.dto';
import { verifyPassword } from './password';
import { sessionUserSelect, SessionsService } from './sessions.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly sessions: SessionsService,
  ) {}

  async login({ email, password }: LoginDto) {
    const account = await this.prisma.user.findUnique({
      where: { id: OWNER_ID, email },
      select: { ...sessionUserSelect, passwordHash: true },
    });
    const valid = await verifyPassword(password, account?.passwordHash);
    if (!account || !valid)
      throw new UnauthorizedException('Неверная почта или пароль');

    const user = {
      id: account.id,
      email: account.email,
      timeZone: account.timeZone,
    };
    return { user, token: await this.sessions.create(user.id) };
  }
}
