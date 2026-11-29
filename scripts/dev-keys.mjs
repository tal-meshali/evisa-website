// Prints random dev-only keys for .env. Never use these in production (production uses a managed KMS).
import { randomBytes } from 'node:crypto';
for (const k of ['ANSWERS_MASTER_KEY', 'PASSPORT_HMAC_KEY', 'FILE_LINK_SIGNING_KEY']) {
  console.log(`${k}=${randomBytes(32).toString('base64')}`);
}
