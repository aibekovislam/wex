import { defineConfig } from 'prisma/config';
import { loadRootEnvironment } from './src/config/root-env';

loadRootEnvironment();

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations', seed: 'tsx prisma/seed.ts' },
  datasource: { url: process.env.DATABASE_URL },
});
