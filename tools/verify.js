'use strict';
// Checks downloaded release files against their checksums signed with the Easy Bridge key (keys/easy-bridge.pub):
//   node tools/verify.js <file> [...]   (each file needs <file>.sha256 and <file>.sha256.sig beside it)
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const key = fs.readFileSync(path.join(__dirname, '..', 'keys', 'easy-bridge.pub'), 'utf8');
for (const f of process.argv.slice(2)) {
  const text = fs.readFileSync(`${f}.sha256`, 'utf8');
  const sig = Buffer.from(fs.readFileSync(`${f}.sha256.sig`, 'utf8').trim(), 'base64');
  if (!crypto.verify(null, Buffer.from(text), key, sig)) { console.error(`${f}: not signed by Easy Bridge`); process.exit(1); }
  const [sum, name] = text.trim().split(/\s+/);
  if (name.replace(/^\*/, '') !== path.basename(f)) { console.error(`${f}: signed checksum is for ${name}`); process.exit(1); }
  if (crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex') !== sum) { console.error(`${f}: does not match its signed checksum`); process.exit(1); }
  console.log(`${path.basename(f)}: signed and intact`);
}
