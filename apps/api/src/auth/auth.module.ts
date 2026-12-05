import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ThrottlerModule } from '@nestjs/throttler';
import { API_ENV, type ApiEnvironment } from '../config/environment';
import { SESSION_SECONDS } from './auth.constants';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { SessionsService } from './sessions.service';

@Module({
  imports: [
    JwtModule.registerAsync({
      inject: [API_ENV],
      useFactory: (env: ApiEnvironment) => ({
        secret: env.jwtSecret,
        signOptions: {
          algorithm: 'HS256',
          issuer: 'istasker',
          audience: 'istasker-web',
          expiresIn: SESSION_SECONDS,
        },
        verifyOptions: {
          algorithms: ['HS256'],
          issuer: 'istasker',
          audience: 'istasker-web',
        },
      }),
    }),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 10 }]),
  ],
  controllers: [AuthController],
  providers: [AuthService, SessionsService],
  exports: [SessionsService],
})
export class AuthModule {}
