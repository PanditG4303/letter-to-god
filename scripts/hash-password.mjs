import { createHash } from 'node:crypto';

const password = process.argv[2];

if (!password) {
  console.error('Usage: npm run hash-password -- "your password"');
  process.exit(1);
}

const normalized = password.trim().toLowerCase();
console.log(createHash('sha256').update(normalized, 'utf8').digest('hex'));
