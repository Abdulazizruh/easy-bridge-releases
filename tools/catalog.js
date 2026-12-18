'use strict';
// The Easy Bridge plugin checker. Every hour it finds the npm plugins that carry the keyword «easybridge», checks the
// newest release of each, and writes catalog/catalog.json, which the app's store reads. It never runs a plugin's code:
// it reads the package files, asks npm for known vulnerabilities and download counts, and compares the web addresses
// in the code with the ones the plugin declares.
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { execFileSync } = require('node:child_process');

const ROOT = path.join(__dirname, '..', 'catalog');
const CRITERIA = { downloads: 1000, months: 6 };
const TYPES = new Set(['outlet', 'switch', 'light', 'ac', 'thermostat', 'fan', 'purifier', 'cover', 'lock', 'sensor', 'air-quality', 'tv', 'washer', 'camera', 'doorbell', 'security', 'valve', 'other']);
const TYPE_TEXT = { outlet: ['مقابس', 'Plugs'], switch: ['مفاتيح', 'Switches'], light: ['إضاءة', 'Lights'], ac: ['مكيفات', 'Air conditioners'], thermostat: ['ثرموستات', 'Thermostats'], fan: ['مراوح', 'Fans'], purifier: ['منقيات هواء', 'Purifiers'], cover: ['ستائر', 'Covers'], lock: ['أقفال', 'Locks'], sensor: ['حساسات', 'Sensors'], 'air-quality': ['جودة الهواء', 'Air quality'], tv: ['تلفزيونات', 'TVs'], washer: ['غسالات', 'Washers'], camera: ['كاميرات', 'Cameras'], doorbell: ['أجراس', 'Doorbells'], security: ['أنظمة أمان', 'Security'], valve: ['محابس', 'Valves'], other: ['أجهزة أخرى', 'Other devices'] };
// The built-in plugins carry no easybridge.json yet; what they cover is written here until they do.
const MINE_DEVICES = { 'homebridge-samsung-local': ['ac', 'washer', 'tv'], 'homebridge-tuya-easy': ['outlet', 'switch', 'light'], 'homebridge-sensibo-easy': ['ac', 'purifier', 'air-quality'] };
const MINE_DESC = {
  'homebridge-samsung-local': { ar: 'مكيفات وغسالات وتلفزيونات Samsung، محليًا بدون سحابة.', en: 'Samsung air conditioners, washers and TVs, locally without the cloud.' },
  'homebridge-tuya-easy': { ar: 'مقابس ومفاتيح وإضاءة Tuya، مع ربط الحساب مرة واحدة.', en: 'Tuya plugs, switches and lights, with a one-time account link.' },
  'homebridge-sensibo-easy': { ar: 'Sensibo Air و Pure و Elements، مع قراءات جودة الهواء.', en: 'Sensibo Air, Pure and Elements, with air-quality readings.' },
};
const IGNORE_HOSTS = /^(localhost|127\.0\.0\.1|0\.0\.0\.0|example\.(com|org)|[a-z0-9.-]*github(usercontent)?\.com|[a-z0-9.-]*npmjs\.(com|org)|homebridge\.io|developers\.homebridge\.io|json-schema\.org|www\.w3\.org|schema\.org|nodejs\.org|developer\.mozilla\.org|[a-z0-9-]+\.local)$/i;

const getJson = async (url) => { const r = await fetch(url, { headers: { 'user-agent': 'EasyBridge-checker' } }); if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`); return r.json(); };
const ok = (ar, en) => ({ ok: true, ar, en });
const warn = (ar, en) => ({ ok: false, warn: true, ar, en });
const bad = (ar, en) => ({ ok: false, ar, en });

function filesUnder(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name.startsWith('.')) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) filesUnder(p, out); else if (/\.(c|m)?js$/.test(e.name)) out.push(p);
  }
  return out;
}

async function examine(name, mine) {
  const doc = await getJson(`https://registry.npmjs.org/${name.replace('/', '%2F')}`);
  const version = doc['dist-tags']?.latest; const meta = doc.versions?.[version];
  if (!meta) throw new Error('no latest version');
  const published = doc.time?.[version] || null;
  const dl = await getJson(`https://api.npmjs.org/downloads/point/last-month/${name}`).then((d) => d.downloads || 0).catch(() => 0);
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'ebc-'));
  const checks = []; let manifest = null; let schema = null; let icon = null;
  try {
    const tgz = Buffer.from(await (await fetch(meta.dist.tarball)).arrayBuffer());
    fs.writeFileSync(path.join(work, 'p.tgz'), tgz);
    execFileSync('tar', ['-xzf', 'p.tgz'], { cwd: work });
    const pkgDir = path.join(work, 'package');
    try { manifest = JSON.parse(fs.readFileSync(path.join(pkgDir, 'easybridge.json'), 'utf8')); } catch { manifest = null; }
    try { schema = JSON.parse(fs.readFileSync(path.join(pkgDir, 'config.schema.json'), 'utf8')); } catch { schema = null; }
    // 1. The plugin's file for Easy Bridge
    const devices = Array.isArray(manifest?.devices) ? manifest.devices.filter((d) => TYPES.has(d)) : (MINE_DEVICES[name] || []);
    if (mine && !manifest) checks.push(ok('إضافة من Easy Bridge', 'A plugin by Easy Bridge'));
    else if (!manifest || typeof manifest.name !== 'string' || !devices.length) checks.push(bad('ملف easybridge.json ناقص أو غير صحيح', 'easybridge.json is missing or incomplete'));
    else checks.push(ok('ملف easybridge.json صحيح', 'easybridge.json is valid'));
    // 2. Nothing runs at install (Easy Bridge installs with scripts off, so a plugin that needs them would break)
    const sc = meta.scripts || {};
    if (['preinstall', 'install', 'postinstall'].some((k) => sc[k])) checks.push(bad('تشغّل أوامر عند التثبيت', 'Runs commands at install'));
    else checks.push(ok('لا تشغّل أوامر عند التثبيت', 'Runs no commands at install'));
    // 3. A Homebridge platform or accessory it names
    const alias = manifest?.platform || schema?.pluginAlias;
    if (!alias) checks.push(bad('لا تذكر اسم منصتها في config.schema.json', 'Names no platform in config.schema.json'));
    // 4. Known vulnerabilities in what it installs
    try {
      fs.mkdirSync(path.join(work, 'audit'));
      fs.writeFileSync(path.join(work, 'audit', 'package.json'), JSON.stringify({ name: 'x', version: '1.0.0', dependencies: { [name]: version } }));
      execFileSync('npm', ['install', '--package-lock-only', '--ignore-scripts', '--no-fund', '--loglevel=error'], { cwd: path.join(work, 'audit'), stdio: 'ignore' });
      let out = '';
      try { out = execFileSync('npm', ['audit', '--json'], { cwd: path.join(work, 'audit'), encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { out = e.stdout || '{}'; }
      const v = JSON.parse(out).metadata?.vulnerabilities || {};
      if (v.critical) checks.push(bad(`ثغرات حرجة معروفة في مكتباتها: ${v.critical}`, `Known critical vulnerabilities: ${v.critical}`));
      else if (v.high) checks.push(warn(`ثغرات عالية معروفة في مكتباتها: ${v.high}`, `Known high vulnerabilities: ${v.high}`));
      else checks.push(ok('لا توجد ثغرات معروفة في مكتباتها', 'No known vulnerabilities in its libraries'));
    } catch { checks.push(warn('تعذّر فحص الثغرات', 'The vulnerability check could not run')); }
    // 5. Web addresses in the code against the ones it declares
    const declared = (Array.isArray(manifest?.network) ? manifest.network : []).map((h) => String(h).toLowerCase());
    const found = new Set();
    for (const f of filesUnder(pkgDir)) for (const m of fs.readFileSync(f, 'utf8').matchAll(/(?:https?|wss?):\/\/([a-z0-9][a-z0-9.-]*\.[a-z]{2,})/gi)) found.add(m[1].toLowerCase());
    const undeclared = [...found].filter((h) => !IGNORE_HOSTS.test(h) && !declared.some((d) => h === d || h.endsWith(`.${d}`)));
    if (mine) { /* the built-in plugins are reviewed with the app */ } else if (undeclared.length) checks.push(warn(`تتصل بعناوين غير مذكورة في ملفها: ${undeclared.slice(0, 4).join('، ')}`, `Contacts addresses not in its file: ${undeclared.slice(0, 4).join(', ')}`));
    else checks.push(ok('تتصل فقط بالعناوين المذكورة في ملفها', 'Contacts only the addresses in its file'));
    // 6. Popularity and upkeep
    const recent = published && (Date.now() - Date.parse(published)) < CRITERIA.months * 31 * 86400000;
    checks.push(dl >= CRITERIA.downloads ? ok(`${dl.toLocaleString('en-US')} تنزيل شهريًا`, `${dl.toLocaleString('en-US')} downloads a month`) : warn(`${dl.toLocaleString('en-US')} تنزيل شهريًا، أقل من حد التوثيق`, `${dl.toLocaleString('en-US')} downloads a month, under the verification bar`));
    checks.push(recent ? ok('آخر إصدار حديث', 'Recent release') : warn(`آخر إصدار أقدم من ${CRITERIA.months} أشهر`, `No release in ${CRITERIA.months} months`));
    // Icon: a PNG up to 300 KB, kept beside the catalog
    const iconRel = manifest?.icon || (mine ? 'assets/icon.png' : null);
    const iconPath = iconRel && path.normalize(path.join(pkgDir, iconRel));
    if (iconPath && iconPath.startsWith(pkgDir) && fs.existsSync(iconPath)) {
      const buf = fs.readFileSync(iconPath);
      if (buf.length <= 300 * 1024 && buf.slice(1, 4).toString() === 'PNG') { const file = `icons/${name.replace(/[@/]/g, '_')}.png`; fs.writeFileSync(path.join(ROOT, file), buf); icon = file; }
    }
    const failed = checks.some((c) => !c.ok && !c.warn);
    const meets = !failed && !checks.some((c) => c.warn);
    const text = (i) => devices.map((d) => TYPE_TEXT[d][i]).join(lang(i));
    return {
      name, version, published, downloads: dl, repo: (meta.repository?.url || '').replace(/^git\+/, '').replace(/\.git$/, '') || null,
      title: String(manifest?.name || meta.displayName || name).slice(0, 60),
      description: { ar: String(manifest?.description?.ar || MINE_DESC[name]?.ar || '').slice(0, 200), en: String(manifest?.description?.en || MINE_DESC[name]?.en || meta.description || '').slice(0, 200) },
      devices, devicesText: { ar: text(0), en: text(1) }, behavior: manifest?.behavior === 'own' ? 'own' : 'standard', platform: alias || null,
      icon, checks, status: failed ? 'failed' : meets ? 'meets' : 'short',
    };
  } finally { fs.rmSync(work, { recursive: true, force: true }); }
}
const lang = (i) => (i === 0 ? '، ' : ', ');

(async () => {
  const decisions = JSON.parse(fs.readFileSync(path.join(ROOT, 'verified.json'), 'utf8'));
  // For now the store accepts only plugins Homebridge itself has verified (its official list), besides Easy Bridge's own:
  // Homebridge's review then stands in for ours. The other ones wait in the review list until the policy changes.
  const hbVerified = new Set(await getJson('https://raw.githubusercontent.com/homebridge/verified/latest/verified-plugins.json').catch(() => []));
  const policy = decisions.policy || 'homebridge-verified';
  const search = await getJson('https://registry.npmjs.org/-/v1/search?text=keywords:easybridge&size=250');
  const names = [...new Set([...decisions.mine, ...search.objects.map((o) => o.package.name)])].filter((n) => !decisions.rejected.includes(n));
  const entries = [];
  for (const n of names) {
    try { entries.push(await examine(n, decisions.mine.includes(n))); console.log(`checked ${n}`); } catch (e) { console.log(`skipped ${n}: ${e.message}`); }
  }
  const plugins = []; const review = [];
  for (const e of entries) {
    const mine = decisions.mine.includes(e.name);
    const hb = hbVerified.has(e.name);
    if (!mine) e.checks.unshift(hb ? ok('موثّقة في Homebridge', 'Verified by Homebridge') : bad('غير موثّقة في Homebridge', 'Not verified by Homebridge'));
    const failed = e.checks.some((c) => !c.ok && !c.warn && !(c.en === 'Not verified by Homebridge'));
    let tier;
    if (mine) tier = 'mine';
    else if (failed) tier = 'failed';
    else if (policy === 'homebridge-verified') tier = hb || decisions.verified.includes(e.name) ? 'verified' : 'waiting';
    else tier = decisions.verified.includes(e.name) || hb ? 'verified' : 'scanned';
    if (tier === 'mine' || tier === 'verified' || tier === 'scanned') plugins.push({ ...e, tier, homebridgeVerified: hb });
    if (!mine && tier !== 'verified') review.push({ name: e.name, version: e.version, status: failed ? 'failed' : tier === 'waiting' ? 'waiting' : e.status, checks: e.checks });
  }
  const out = { criteria: CRITERIA, policy, plugins, review };
  const file = path.join(ROOT, 'catalog.json');
  const old = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null;
  if (old) delete old.updated;
  if (old && JSON.stringify(old) === JSON.stringify(out)) { console.log('no change'); return; }
  fs.writeFileSync(file, `${JSON.stringify({ updated: new Date().toISOString(), ...out }, null, 2)}\n`);
  console.log(`catalog: ${plugins.length} listed, ${review.length} in review`);
})().catch((e) => { console.error(e); process.exit(1); });
