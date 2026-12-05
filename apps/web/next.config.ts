import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parse } from 'dotenv';
import type { NextConfig } from 'next';

export default function nextConfig(): NextConfig {
  const envPath = resolve(process.cwd(), '../../.env');
  const local = existsSync(envPath) ? parse(readFileSync(envPath)) : {};
  process.env.API_URL ??= local.API_URL ?? 'http://127.0.0.1:3001';
  const apiOrigin = new URL(process.env.API_URL).origin;

  return {
    poweredByHeader: false,
    devIndicators: false,
    async rewrites() {
      return [
        { source: '/api/:path*', destination: `${apiOrigin}/api/:path*` },
      ];
    },
  };
}
