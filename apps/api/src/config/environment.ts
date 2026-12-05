import { Global, Module } from '@nestjs/common';
import { loadRootEnvironment } from './root-env';

function required(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`Required environment variable: ${name}`);
  return value;
}

function readEnvironment() {
  loadRootEnvironment();
  const databaseUrl = required('DATABASE_URL');
  const jwtSecret = required('JWT_SECRET');
  if (jwtSecret.length < 32 || jwtSecret.startsWith('replace-')) {
    throw new Error(
      'JWT_SECRET must be a random secret of at least 32 characters',
    );
  }

  const webUrl = new URL(required('WEB_ORIGIN'));
  if (
    !['https:', 'http:'].includes(webUrl.protocol) ||
    webUrl.pathname !== '/' ||
    webUrl.search ||
    webUrl.hash ||
    webUrl.username ||
    webUrl.password
  ) {
    throw new Error('WEB_ORIGIN must be an HTTP(S) origin, without a path');
  }

  const port = Number(process.env.PORT ?? 3001);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer from 1 to 65535');
  }

  return {
    databaseUrl,
    jwtSecret,
    port,
    host: process.env.NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1',
    webOrigin: webUrl.origin,
    secureCookie: webUrl.protocol === 'https:',
  };
}

export const API_ENV = Symbol('API_ENV');
export type ApiEnvironment = ReturnType<typeof readEnvironment>;

@Global()
@Module({
  providers: [{ provide: API_ENV, useFactory: readEnvironment }],
  exports: [API_ENV],
})
export class EnvironmentModule {}
