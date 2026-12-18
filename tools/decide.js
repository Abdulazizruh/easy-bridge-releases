#!/usr/bin/env node
// The store owner's decisions from anywhere, without the app: the same decisions and checks as the app's owner mode
// (src/catalog.js decide), written to catalog/verified.json. The checker applies them on the next run (POLICIES.md).
//   node tools/decide.js <plugin> <decision> [--reason <key>] [--note "<text>"] [--version <x.y.z>]
// decisions: verify · pro · decline · reject · clear · warn · downgrade · revoke · delist · block · lift
'use strict';
const fs = require('fs');
const path = require('path');

const FILE = path.join(__dirname, '..', 'catalog', 'verified.json');
const REASONS = {
  warn: ['desc', 'host', 'slow'],
  downgrade: ['desc', 'host', 'slow', 'hidden', 'vuln', 'hb'],
  revoke: ['desc', 'host', 'slow', 'hidden', 'vuln', 'hb'],
  delist: ['malware', 'data', 'exploit', 'impersonation', 'request'],
  block: ['malware', 'data', 'exploit', 'vuln'],
};
const DECISIONS = ['verify', 'pro', 'decline', 'reject', 'clear', 'warn', 'downgrade', 'revoke', 'delist', 'block', 'lift'];

function decide(doc, name, decision, opts = {}) {
  if (!DECISIONS.includes(decision)) throw new Error(`Bad decision: ${decision}`);
  if (!/^(@[a-z0-9-~][a-z0-9-._~]*\/)?[a-z0-9-~][a-z0-9-._~]*$/.test(name)) throw new Error(`Bad package: ${name}`);
  const reason = String(opts.reason || ''); const note = String(opts.note || '').slice(0, 200);
  if (REASONS[decision] && !REASONS[decision].includes(reason)) throw new Error(`Choose a reason: ${REASONS[decision].join(', ')}`);
  const version = String(opts.version || '');
  if (decision === 'block' && !/^\d+\.\d+\.\d+/.test(version)) throw new Error('Give the version to stop: --version x.y.z');
  for (const k of ['verified', 'pro', 'rejected', 'declined']) doc[k] = doc[k] || [];
  doc.actions = doc.actions || {}; doc.blocked = doc.blocked || {};
  const drop = (k) => { doc[k] = doc[k].filter((n) => n !== name); };
  const date = new Date().toISOString();
  if (['verify', 'pro', 'reject', 'clear'].includes(decision)) ['verified', 'pro', 'rejected', 'declined'].forEach(drop);
  if (decision === 'verify') doc.verified.push(name);
  if (decision === 'pro') doc.verified.push(name), doc.pro.push(name);
  if (decision === 'reject') doc.rejected.push(name);
  if (decision === 'decline') { drop('declined'); doc.declined.push(name); }
  if (['warn', 'downgrade', 'revoke', 'delist'].includes(decision)) {
    doc.actions[name] = { act: decision, reason, note, date, ...(decision === 'warn' ? { until: new Date(Date.now() + 30 * 86400000).toISOString() } : {}) };
  }
  if (decision === 'block') { const b = doc.blocked[name] || { versions: [] }; doc.blocked[name] = { versions: [...new Set([...b.versions, version])], reason, note, date }; }
  if (decision === 'lift') { delete doc.actions[name]; delete doc.blocked[name]; }
  return doc;
}

if (require.main === module) {
  const [name, decision, ...rest] = process.argv.slice(2);
  const opts = {};
  for (let i = 0; i < rest.length; i += 2) opts[rest[i].replace(/^--/, '')] = rest[i + 1];
  try {
    const doc = decide(JSON.parse(fs.readFileSync(FILE, 'utf8')), name || '', decision || '', opts);
    fs.writeFileSync(FILE, `${JSON.stringify(doc, null, 2)}\n`);
    console.log(`${decision} ${name}${opts.version ? ` ${opts.version}` : ''}: written to catalog/verified.json`);
  } catch (e) { console.error(e.message); process.exit(1); }
}
module.exports = { decide };
