import { resolve } from 'node:path';
import { config } from 'dotenv';

export function loadRootEnvironment() {
  config({ path: resolve(__dirname, '../../../../.env'), quiet: true });
}
