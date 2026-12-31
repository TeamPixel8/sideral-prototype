/*
  Changes the password of the Vercel preview site.
  Usage: npm run password -- "the new password"
  It writes a one-way fingerprint of the password into middleware.js. The password itself is not saved anywhere.
  Use a long password (16 characters or more): the repository is public, so a short one could be guessed from the fingerprint.
*/
import crypto from 'node:crypto';
import fs from 'node:fs';

const password = (process.argv[2] || '').trim();
if (password.length < 12) {
  console.error('Give a password of at least 12 characters: npm run password -- "the new password"');
  process.exit(1);
}
const sha = (text) => crypto.createHash('sha256').update(text).digest('hex');
const lock = sha('sideral-preview-lock:' + sha('sideral-preview-key:' + password));
const file = new URL('../middleware.js', import.meta.url);
const source = fs.readFileSync(file, 'utf8');
if (!/const LOCK = '[0-9a-f]{64}';/.test(source)) {
  console.error('Could not find the LOCK line in middleware.js.');
  process.exit(1);
}
fs.writeFileSync(file, source.replace(/const LOCK = '[0-9a-f]{64}';/, `const LOCK = '${lock}';`));
console.log('Password changed. Commit middleware.js and push to put it live.');
