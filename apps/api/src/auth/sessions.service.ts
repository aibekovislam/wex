import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { randomUUID } from 'node:crypto';
import { PrismaService } from '../database/prisma.service';
import { OWNER_ID, SESSION_SECONDS } from './auth.constants';

export const sessionUserSelect = {
  id: true,
  email: true,
  timeZone: true,
} as const;

@Injectable()
export class SessionsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async create(userId: number) {
    const id = randomUUID();
    const now = new Date();
    const expiresAt = new Date(now.getTime() + SESSION_SECONDS * 1000);
    const token = await this.jwt.signAsync(
      { sub: String(userId) },
      { jwtid: id },
    );
    await this.prisma.$transaction([
      this.prisma.authSession.deleteMany({
        where: { userId, expiresAt: { lte: now } },
      }),
      this.prisma.authSession.create({ data: { id, userId, expiresAt } }),
    ]);
    return token;
  }

  async findUser(token: unknown) {
    const id = await this.sessionId(token);
    if (!id) return null;

    const session = await this.prisma.authSession.findUnique({
      where: { id, userId: OWNER_ID, expiresAt: { gt: new Date() } },
      select: { user: { select: sessionUserSelect } },
    });
    return session?.user ?? null;
  }

  async revoke(token: unknown) {
    const id = await this.sessionId(token);
    if (id)
      await this.prisma.authSession.deleteMany({
        where: { id, userId: OWNER_ID },
      });
  }

  private async sessionId(token: unknown) {
    if (typeof token !== 'string') return null;

    try {
      const payload = await this.jwt.verifyAsync<{
        sub?: string;
        jti?: string;
      }>(token);
      return payload.sub === String(OWNER_ID) && payload.jti
        ? payload.jti
        : null;
    } catch {
      return null;
    }
  }
}
