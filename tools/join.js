#!/usr/bin/env node
'use strict';
// Easy Bridge join helper. Run it in your Homebridge plugin's folder (beside package.json):
//   curl -fsSLO https://raw.githubusercontent.com/Abdulazizruh/easy-bridge-releases/main/tools/join.js && node join.js
// It writes easybridge.json, adds the keyword «easybridge» (and the file to «files» when you list files), and runs the same
// checks the Easy Bridge store runs, so you see the result before you publish. It changes nothing else in your plugin.
const fs = require('node:fs');
const path = require('node:path');
const readline = require('node:readline/promises');

const TYPES = ['outlet', 'switch', 'light', 'ac', 'thermostat', 'fan', 'purifier', 'cover', 'lock', 'sensor', 'air-quality', 'tv', 'washer', 'camera', 'doorbell', 'security', 'valve', 'other'];
const IGNORE = /^(localhost|127\.0\.0\.1|0\.0\.0\.0|example\.(com|org)|[a-z0-9.-]*github(usercontent)?\.com|[a-z0-9.-]*npmjs\.(com|org)|homebridge\.io|developers\.homebridge\.io|json-schema\.org|www\.w3\.org|schema\.org|nodejs\.org|developer\.mozilla\.org|[a-z0-9-]+\.local)$/i;
const dir = process.cwd();
const read = (f) => { try { return JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); } catch { return null; } };

function hosts() {
  const found = new Set();
  const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (['node_modules', '.git', 'test', 'tests'].includes(e.name) || e.name.startsWith('.')) continue; const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.(c|m)?js$/.test(e.name)) for (const m of fs.readFileSync(p, 'utf8').matchAll(/(?:https?|wss?):\/\/([a-z0-9][a-z0-9.-]*\.[a-z]{2,})/gi)) found.add(m[1].toLowerCase()); } };
  walk(dir);
  return [...found].filter((h) => !IGNORE.test(h)).sort();
}

(async () => {
  const pkg = read('package.json');
  if (!pkg) { console.error('Run this in your plugin folder, beside package.json.'); process.exit(1); }
  const schema = read('config.schema.json');
  const old = read('easybridge.json') || {};
  // Answers come from the keyboard, or line by line from a pipe (for scripts).
  const piped = !process.stdin.isTTY ? fs.readFileSync(0, 'utf8').split(/\r?\n/) : null;
  const rl = piped ? { close() {} } : readline.createInterface({ input: process.stdin, output: process.stdout });
  const ask = async (q, def) => {
    const a = piped ? (process.stdout.write(`${q}${def ? ` [${def}]` : ''}: \n`), piped.shift() || '') : await rl.question(`${q}${def ? ` [${def}]` : ''}: `);
    return a.trim() || def || '';
  };
  console.log(`\nEasy Bridge · ${pkg.name}@${pkg.version}\n`);
  const name = await ask('Name in the store', old.name || pkg.displayName || pkg.name);
  const en = await ask('Short description (English)', old.description?.en || pkg.description || '');
  const ar = await ask('Short description (Arabic, optional)', old.description?.ar || '');
  const iconGuess = old.icon || ['assets/icon.png', 'icon.png', 'images/icon.png', 'homebridge-ui/public/icon.png'].find((f) => fs.existsSync(path.join(dir, f))) || '';
  const icon = await ask('Icon (PNG inside the package, up to 300 KB)', iconGuess);
  console.log(`Device types: ${TYPES.join(', ')}`);
  const devices = (await ask('Your device types, comma separated', (old.devices || []).join(', ') || 'other')).split(/[\s,]+/).filter((t) => TYPES.includes(t));
  const behavior = (await ask('Behavior: standard (Easy Bridge standard cards) or own (your own feature names)', old.behavior || 'standard')) === 'own' ? 'own' : 'standard';
  const found = hosts();
  if (found.length) console.log(`Web addresses found in your code: ${found.join(', ')}`);
  const network = (await ask('Web addresses your plugin contacts, comma separated (empty if local only)', (old.network || found).join(', '))).split(/[\s,]+/).filter(Boolean);
  rl.close();

  const manifest = { name, description: { ar, en }, icon, devices: devices.length ? devices : ['other'], behavior, addDevice: 'settings', network };
  if (!schema?.pluginAlias) { console.log('\nYour config.schema.json names no pluginAlias; add "platform" to easybridge.json by hand.'); }
  fs.writeFileSync(path.join(dir, 'easybridge.json'), `${JSON.stringify(manifest, null, 2)}\n`);
  pkg.keywords = [...new Set([...(pkg.keywords || []), 'easybridge'])];
  if (Array.isArray(pkg.files) && !pkg.files.includes('easybridge.json')) pkg.files.push('easybridge.json');
  fs.writeFileSync(path.join(dir, 'package.json'), `${JSON.stringify(pkg, null, 2)}\n`);

  // The store's checks, here before publishing
  const res = [];
  const sc = pkg.scripts || {};
  res.push(['preinstall', 'install', 'postinstall'].some((k) => sc[k]) ? '✗ Runs commands at install (Easy Bridge installs without them)' : '✓ Runs no commands at install');
  res.push(schema?.pluginAlias ? `✓ Platform: ${schema.pluginAlias}` : '✗ No pluginAlias in config.schema.json');
  const iconOk = icon && fs.existsSync(path.join(dir, icon)) && fs.statSync(path.join(dir, icon)).size <= 300 * 1024 && fs.readFileSync(path.join(dir, icon)).slice(1, 4).toString() === 'PNG';
  res.push(iconOk ? '✓ Icon' : '! No PNG icon (the store shows a letter instead)');
  const undeclared = found.filter((h) => !network.some((d) => h === d || h.endsWith(`.${d}`)));
  res.push(undeclared.length ? `! Addresses in your code not in "network": ${undeclared.join(', ')}` : '✓ Only the declared web addresses');
  res.push('i The store lists, for now, plugins verified by Homebridge (and checks known vulnerabilities after you publish)');
  console.log(`\nWrote easybridge.json and the keyword «easybridge».\n${res.join('\n')}\n\nNext: publish a new version on npm. Once your plugin is verified by Homebridge, it shows in the Easy Bridge store within an hour.\nGuide: https://github.com/Abdulazizruh/easy-bridge-releases/blob/main/DEVELOPERS.md\n`);
})().catch((e) => { console.error(e.message); process.exit(1); });
