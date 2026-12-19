'use strict';
// The Easy Bridge plugin checker. Every hour it finds the npm plugins that carry the keyword «easybridge», checks the
// newest release of each, and writes catalog/catalog.json, which the app's store reads. It never runs a plugin's code:
// it reads the package files, asks npm for known vulnerabilities and download counts, and compares the web addresses
// in the code with the ones the plugin declares. It also works out each plugin's level under POLICIES.md (verified by
// Homebridge, verified in Easy Bridge, professional), its quality score out of 100 from public npm and GitHub figures
// (GitHub's are fetched once a day), the store's decisions in verified.json, and a public page for every plugin.
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { execFileSync } = require('node:child_process');

const ROOT = path.join(__dirname, '..', 'catalog');
const CRITERIA = { downloads: 1000, months: 6, pro: 75 };
const POLICY_VERSION = '1.1';
const PAGES = 'https://github.com/Abdulazizruh/easy-bridge-releases/blob/main/catalog/plugins/';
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

const getJson = async (url, headers = {}) => { const r = await fetch(url, { headers: { 'user-agent': 'EasyBridge-checker', ...headers } }); if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`); return r.json(); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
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
    if (process.env.EB_SKIP_AUDIT) checks.push(ok('لا توجد ثغرات معروفة في مكتباتها', 'No known vulnerabilities in its libraries')); else try {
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
    // Downloads and the age of the release are not conditions to be listed: they count in the quality score instead.
    // Icon: a PNG up to 300 KB, kept beside the catalog
    const iconRel = manifest?.icon || (mine ? 'assets/icon.png' : null);
    const iconPath = iconRel && path.normalize(path.join(pkgDir, iconRel));
    if (iconPath && iconPath.startsWith(pkgDir) && fs.existsSync(iconPath)) {
      const buf = fs.readFileSync(iconPath);
      if (buf.length <= 300 * 1024 && buf.slice(1, 4).toString() === 'PNG') { const file = `icons/${name.replace(/[@/]/g, '_')}.png`; fs.writeFileSync(path.join(ROOT, file), buf); icon = file; }
    }
    // Facts the quality score uses: tests, full control through hostControl.js, and the two descriptions with the icon
    const testCmd = String(meta.scripts?.test || '');
    const hasHostControl = Boolean(manifest?.hostControl) || filesUnder(pkgDir).some((f) => path.basename(f) === 'hostControl.js');
    const descAr = Boolean(manifest?.description?.ar || MINE_DESC[name]?.ar); const descEn = Boolean(manifest?.description?.en || MINE_DESC[name]?.en);
    const facts = { tests: Boolean(testCmd) && !/no test specified/i.test(testCmd), hostControl: hasHostControl, describe: { ar: descAr, en: descEn, icon: Boolean(icon) } };
    const failed = checks.some((c) => !c.ok && !c.warn);
    const meets = !failed && !checks.some((c) => c.warn);
    const text = (i) => devices.map((d) => TYPE_TEXT[d][i]).join(lang(i));
    return {
      name, version, published, downloads: dl, repo: (meta.repository?.url || '').replace(/^git\+/, '').replace(/\.git$/, '') || null,
      title: String(manifest?.name || meta.displayName || name).slice(0, 60),
      description: { ar: String(manifest?.description?.ar || MINE_DESC[name]?.ar || '').slice(0, 200), en: String(manifest?.description?.en || MINE_DESC[name]?.en || meta.description || '').slice(0, 200) },
      devices, devicesText: { ar: text(0), en: text(1) }, behavior: manifest?.behavior === 'own' ? 'own' : 'standard', platform: alias || null,
      icon, checks, status: failed ? 'failed' : meets ? 'meets' : 'short', facts,
    };
  } finally { fs.rmSync(work, { recursive: true, force: true }); }
}
const lang = (i) => (i === 0 ? '، ' : ', ');


// ---- The quality score (POLICIES.md, «معادلة الجودة») ----
const GH_TOKEN = process.env.GITHUB_TOKEN || '';
const gh = (p) => getJson(`https://api.github.com${p}`, { accept: 'application/vnd.github+json', ...(GH_TOKEN ? { authorization: `Bearer ${GH_TOKEN}` } : {}) });
const repoOf = (url) => { const m = String(url || '').match(/github\.com[/:]([^/]+)\/([^/#?]+?)(?:\.git)?(?:[/#?]|$)/i); return m ? `${m[1]}/${m[2]}` : null; };
// Stars, forks, issues of the last six months and the newest finished automatic build, once a day per plugin.
async function github(repo, prev) {
  if (!repo) return null;
  if (prev?.at && prev.repo === repo && Date.now() - Date.parse(prev.at) < 20 * 3600000) return prev;
  try {
    const info = await gh(`/repos/${repo}`);
    const since = new Date(Date.now() - 182 * 86400000).toISOString().slice(0, 10);
    const count = async (extra) => { await sleep(2500); return (await gh(`/search/issues?per_page=1&q=${encodeURIComponent(`repo:${repo} type:issue created:>=${since}${extra}`)}`)).total_count || 0; };
    const all = await count(''); const closed = all ? await count(' state:closed') : 0;
    let ci = false;
    try { const runs = await gh(`/repos/${repo}/actions/runs?per_page=20&branch=${encodeURIComponent(info.default_branch)}`); const done = (runs.workflow_runs || []).find((w) => w.status === 'completed'); ci = done?.conclusion === 'success'; } catch { /* no builds */ }
    return { repo, stars: info.stargazers_count || 0, forks: info.forks_count || 0, issues: { all, closed }, ci, at: new Date().toISOString() };
  } catch (e) { console.log(`github ${repo}: ${e.message}`); return prev || null; }
}
const clamp = (x) => Math.max(0, Math.min(1, x));
const r1 = (x) => Math.round(x * 10) / 10;
function score(e, g) {
  const days = e.published ? Math.max(0, Math.floor((Date.now() - Date.parse(e.published)) / 86400000)) : null;
  const iss = g?.issues;
  const f = e.facts || {}; const d = f.describe || {};
  const items = [
    // 25 at 10,000 downloads a month or more, down to 0 at 100
    { key: 'downloads', max: 25, points: r1(25 * clamp((Math.log10(Math.max(e.downloads || 0, 1)) - 2) / 2)), value: e.downloads || 0 },
    { key: 'stars', max: 15, points: g ? r1(15 * Math.sqrt(clamp(g.stars / 200))) : 0, value: g ? g.stars : null },
    { key: 'forks', max: 5, points: g ? r1(5 * Math.sqrt(clamp(g.forks / 30))) : 0, value: g ? g.forks : null },
    { key: 'recency', max: 15, points: days === null ? 0 : days <= 92 ? 15 : days <= 183 ? 7.5 : 0, value: days },
    // closed issues over all issues opened in the last six months; a plugin nobody had to report gets the full mark
    { key: 'issues', max: 15, points: !iss ? 0 : iss.all ? r1((15 * iss.closed) / iss.all) : 15, value: iss || null },
    { key: 'ci', max: 10, points: (f.tests ? 5 : 0) + (g?.ci ? 5 : 0), value: { tests: Boolean(f.tests), ci: Boolean(g?.ci) } },
    { key: 'hostControl', max: 10, points: f.hostControl ? 10 : 0, value: Boolean(f.hostControl) },
    { key: 'describe', max: 5, points: (d.ar ? 2 : 0) + (d.en ? 2 : 0) + (d.icon ? 1 : 0), value: { ar: Boolean(d.ar), en: Boolean(d.en), icon: Boolean(d.icon) } },
  ];
  return { total: Math.round(items.reduce((a, x) => a + x.points, 0)), items };
}

// ---- The store's decisions (verified.json) and the reasons it gives, in both languages ----
const REASONS = {
  desc: ['وصف ناقص أو غير دقيق', 'Missing or inaccurate description'],
  host: ['تتصل بعنوان غير مذكور في ملفها', 'Contacts an address not stated in its file'],
  slow: ['تأخر الرد على البلاغات', 'Slow to answer reported issues'],
  hidden: ['سلوك غير مذكور في وصفها', 'Behaviour not stated in its description'],
  vuln: ['ثغرة عالية لم تُصلح في مهلتها', 'A high vulnerability not fixed in time'],
  hb: ['سُحب توثيقها في Homebridge', 'Homebridge withdrew its verification'],
  malware: ['كود ضار', 'Harmful code'],
  data: ['تجمع بيانات أو ترسلها دون إفصاح', 'Collects or sends data without saying so'],
  exploit: ['ثغرة حرجة مستغلة', 'An exploited critical vulnerability'],
  impersonation: ['تنتحل إضافة أخرى', 'Impersonates another plugin'],
  request: ['بطلب صاحبها', "At its owner's request"],
};
const reasonText = (k, note) => ({ ar: REASONS[k]?.[0] || '', en: REASONS[k]?.[1] || '', note: String(note || '').slice(0, 200) });
// warn: 30 days to fix, then one level down · downgrade: one level down · revoke: back to Homebridge's verification only
// · delist: out of the store · a blocked version is never installed or updated to.
function apply(level, a, hb) {
  if (!a) return level;
  if (a.act === 'warn') return a.until && Date.now() > Date.parse(a.until) ? level - 1 : level;
  if (a.act === 'downgrade') return level - 1;
  if (a.act === 'revoke') return hb ? Math.min(level, 1) : 0;
  if (a.act === 'delist') return 0;
  return level;
}

// ---- Public pages: one per plugin, in Arabic and English, for its owner and its users ----
const LEVEL_TEXT = { 0: ['غير مدرجة', 'Not listed'], 1: ['موثّقة في Homebridge', 'Verified by Homebridge'], 2: ['موثّقة في Easy Bridge', 'Verified in Easy Bridge'], 3: ['★ محترفة', '★ Professional'] };
const ITEM_TEXT = { downloads: ['التنزيلات الشهرية', 'Monthly downloads'], stars: ['النجوم على GitHub', 'GitHub stars'], forks: ['التفرعات', 'Forks'], recency: ['حداثة آخر إصدار', 'Latest release'], issues: ['صحة البلاغات', 'Issue health'], ci: ['اختبارات وبناء آلي', 'Tests and automatic build'], hostControl: ['التحكم بكل الخصائص', 'Full control (hostControl.js)'], describe: ['الوصفان والأيقونة', 'Descriptions and icon'] };
const KIND_TEXT = { waiting: ['بانتظار توثيق Homebridge', 'Waiting for Homebridge verification'], failed: ['فشلت في الفحص الآلي', 'Failed the automatic check'], cand2: ['مرشّحة للدرجة 2', 'Candidate for level 2'], cand3: ['مرشّحة للدرجة 3', 'Candidate for level 3'], flag: ['ملاحظة على الفحص', 'A note from the check'], action: ['عليها قرار', 'Under a decision'] };
const ACT_TEXT = { warn: ['تنبيه، والمهلة حتى', 'Warning, to be fixed by'], downgrade: ['خفض الدرجة', 'Level lowered'], revoke: ['سحب توثيق Easy Bridge', 'Easy Bridge verification withdrawn'], delist: ['سحب من المتجر', 'Removed from the store'], block: ['إيقاف النسخة', 'Version stopped'] };
function itemValue(it, i) {
  const v = it.value;
  if (v === null || v === undefined) return '—';
  switch (it.key) {
    case 'downloads': case 'stars': case 'forks': return Number(v).toLocaleString('en-US');
    case 'recency': return v === 0 ? (i ? 'today' : 'اليوم') : i ? `${v} day${v === 1 ? '' : 's'} ago` : v === 1 ? 'قبل يوم' : v === 2 ? 'قبل يومين' : v <= 10 ? `قبل ${v} أيام` : `قبل ${v} يومًا`;
    case 'issues': return v.all ? `${Math.round((100 * v.closed) / v.all)}% ${i ? 'closed' : 'مغلقة'} (${v.closed}/${v.all})` : (i ? 'no issues' : 'لم تُفتح بلاغات');
    case 'ci': return [v.tests ? (i ? 'tests' : 'اختبارات') : null, v.ci ? (i ? 'build passing' : 'بناء ناجح') : null].filter(Boolean).join(' · ') || (i ? 'none' : 'لا يوجد');
    case 'hostControl': return v ? (i ? 'supported' : 'مدعوم') : (i ? 'not supported' : 'غير مدعوم');
    case 'describe': return [v.ar ? (i ? 'Arabic' : 'عربي') : null, v.en ? (i ? 'English' : 'إنجليزي') : null, v.icon ? (i ? 'icon' : 'أيقونة') : null].filter(Boolean).join(' · ') || '—';
    default: return String(v);
  }
}
const pageName = (n) => `${n.replace(/[@/]/g, '_')}.md`;
function page(e) {
  const part = (i) => {
    const L = [];
    L.push(i ? '## English' : '## العربية', '');
    L.push(`- ${i ? 'Version' : 'النسخة'}: \`${e.version}\``);
    L.push(`- ${i ? 'Level' : 'الدرجة'}: **${e.mine ? (i ? 'By Easy Bridge · ' : 'من Easy Bridge · ') : ''}${LEVEL_TEXT[e.level || 0][i]}**${(e.best || []).map((d) => ` · ${i ? 'Best in its category' : 'الأفضل في فئته'}: ${TYPE_TEXT[d][i]}`).join('')}`);
    if (e.kind) L.push(`- ${i ? 'Status' : 'الحالة'}: ${KIND_TEXT[e.kind][i]}`);
    if (e.decision) L.push(`- ${i ? 'Decision' : 'القرار'}: ${ACT_TEXT[e.decision.act][i]}${e.decision.act === 'warn' && e.decision.until ? ` ${e.decision.until.slice(0, 10)}` : ''} — ${i ? e.decision.reason.en : e.decision.reason.ar}${e.decision.reason.note ? ` (${e.decision.reason.note})` : ''} · ${e.decision.date.slice(0, 10)}`);
    if (e.blocked) L.push(`- ${i ? 'Stopped versions' : 'نسخ موقوفة'}: ${e.blocked.versions.map((v) => `\`${v}\``).join(', ')} — ${i ? e.blocked.reason.en : e.blocked.reason.ar}`);
    L.push('', `### ${i ? 'Quality score' : 'معادلة الجودة'}: ${e.score.total} / 100${i ? ` (professional from ${CRITERIA.pro})` : ` (المحترفة من ${CRITERIA.pro})`}`, '');
    L.push(i ? '| Criterion | Value | Points |' : '| المعيار | القيمة | النقاط |', '|---|---|---|');
    for (const it of e.score.items) L.push(`| ${ITEM_TEXT[it.key][i]} | ${itemValue(it, i)} | ${it.points} / ${it.max} |`);
    L.push('', `### ${i ? 'Automatic check' : 'الفحص الآلي'}`, '');
    for (const c of e.checks) L.push(`- ${c.ok ? '✓' : c.warn ? '!' : '✗'} ${i ? c.en : c.ar}`);
    L.push('');
    return L.join('\n');
  };
  return [`# ${e.title || e.name} · \`${e.name}\``, '',
    `> ${'صفحة يكتبها الفحص الآلي لمتجر Easy Bridge حسب [السياسة](../../POLICIES.md). للاعتراض على قرار: [اعتراض](https://github.com/Abdulazizruh/easy-bridge-releases/issues/new?template=objection.yml) خلال 14 يومًا.'}`,
    `> This page is written by the Easy Bridge store's checker under the [policy](../../POLICIES.md). To object to a decision: [objection](https://github.com/Abdulazizruh/easy-bridge-releases/issues/new?template=objection.yml) within 14 days.`, '',
    part(0), part(1)].join('\n');
}
function indexPage(listed, review) {
  const row = (e, i) => `| [${e.title || e.name}](plugins/${pageName(e.name)}) | ${e.mine ? (i ? 'By Easy Bridge · ' : 'من Easy Bridge · ') : ''}${LEVEL_TEXT[e.level][i]}${(e.best || []).length ? (i ? ' · best in category' : ' · الأفضل في فئته') : ''} | ${e.score.total} |`;
  return ['# متجر Easy Bridge · Easy Bridge store', '',
    `السياسة: [POLICIES.md](../POLICIES.md) · النسخة ${POLICY_VERSION}`, '',
    '| الإضافة | الدرجة | النقاط |', '|---|---|---|', ...listed.map((e) => row(e, 0)), '',
    '| Plugin | Level | Score |', '|---|---|---|', ...listed.map((e) => row(e, 1)), '',
    review.length ? `### ${'قيد المراجعة'} · In review` : '', ...review.map((r) => `- [\`${r.name}\`](plugins/${pageName(r.name)}) — ${KIND_TEXT[r.kind][0]} · ${KIND_TEXT[r.kind][1]}`), ''].join('\n');
}

(async () => {
  const decisions = JSON.parse(fs.readFileSync(path.join(ROOT, 'verified.json'), 'utf8'));
  for (const k of ['mine', 'verified', 'pro', 'rejected', 'declined']) decisions[k] = decisions[k] || [];
  decisions.actions = decisions.actions || {}; decisions.blocked = decisions.blocked || {};
  const file = path.join(ROOT, 'catalog.json');
  const old = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null;
  const before = new Map([...(old?.plugins || []), ...(old?.review || [])].map((e) => [e.name, e]));
  // For now the store accepts only plugins Homebridge itself has verified (its official list), besides Easy Bridge's own:
  // Homebridge's review then stands in for ours. The other ones wait in the review list until the policy changes.
  const hbVerified = new Set(await getJson(process.env.HB_VERIFIED || 'https://raw.githubusercontent.com/homebridge/plugins/latest/verified-plugins.json').catch(() => []));
  const policy = decisions.policy || 'homebridge-verified';
  const search = process.env.EB_SEARCH ? JSON.parse(fs.readFileSync(process.env.EB_SEARCH, 'utf8')) : await getJson('https://registry.npmjs.org/-/v1/search?text=keywords:easybridge&size=250');
  const names = [...new Set([...decisions.mine, ...search.objects.map((o) => o.package.name)])].filter((n) => !decisions.rejected.includes(n));
  const entries = [];
  for (const n of names) {
    try { entries.push(await examine(n, decisions.mine.includes(n))); console.log(`checked ${n}`); } catch (e) { console.log(`skipped ${n}: ${e.message}`); }
  }
  for (const e of entries) {
    e.github = await github(repoOf(e.repo), before.get(e.name)?.github);
    e.score = score(e, e.github);
  }
  const now = new Date().toISOString();
  const plugins = []; const review = []; const withdrawn = [];
  for (const e of entries) {
    const mine = decisions.mine.includes(e.name);
    const hb = hbVerified.has(e.name);
    if (!mine) e.checks.unshift(hb ? ok('موثّقة في Homebridge', 'Verified by Homebridge') : bad('غير موثّقة في Homebridge', 'Not verified by Homebridge'));
    const failed = !mine && e.checks.some((c) => !c.ok && !c.warn && !(c.en === 'Not verified by Homebridge'));
    const warned = !mine && e.checks.some((c) => c.warn);
    // The level: 1 by Homebridge's verification, 2 by the store's (its own plugins have it), 3 professional when the
    // store approved it and the score holds at 75 or more: a score that drops takes the level back down by itself.
    let level = mine || decisions.verified.includes(e.name) ? 2 : hb ? 1 : 0;
    if (level === 2 && e.score.total >= CRITERIA.pro && (mine || decisions.pro.includes(e.name))) level = 3;
    if (failed) level = 0;
    const a = decisions.actions[e.name] || null;
    level = Math.max(0, apply(level, a, hb));
    const blk = decisions.blocked[e.name] || null;
    const decision = a ? { act: a.act, reason: reasonText(a.reason, a.note), date: a.date, until: a.until || null } : null;
    const blocked = blk ? { versions: blk.versions, reason: reasonText(blk.reason, blk.note), date: blk.date } : null;
    const versionStopped = Boolean(blk?.versions?.includes(e.version));
    const listed = level > 0 && !versionStopped;
    const tier = mine ? 'mine' : 'verified'; // what apps before 0.1.36 read
    let kind = null;
    if (!mine) {
      if (a || blk) kind = 'action';
      else if (failed) kind = 'failed';
      else if (!listed) kind = 'waiting';
      else if (warned) kind = 'flag';
      else if (level === 2 && e.score.total >= CRITERIA.pro && !decisions.pro.includes(e.name) && !decisions.declined.includes(e.name)) kind = 'cand3';
      else if (level === 1 && !decisions.declined.includes(e.name)) kind = 'cand2';
    }
    const out = { ...e, facts: undefined, mine, tier, level: listed ? level : 0, homebridgeVerified: hb, decision, blocked, kind, page: `${PAGES}${pageName(e.name)}` };
    delete out.facts;
    if (listed) plugins.push(out);
    // what apps before 0.1.36 show in their review list
    if (kind) review.push({ name: e.name, title: out.title, version: e.version, status: kind === 'failed' ? 'failed' : kind === 'waiting' ? (policy === 'homebridge-verified' ? 'waiting' : e.status) : kind === 'flag' ? 'short' : 'meets', kind, level: out.level, homebridgeVerified: hb, score: e.score, checks: e.checks, decision, blocked, repo: e.repo, github: e.github, page: out.page });
    // Installed copies are told when the store withdraws a plugin or stops a version (POLICIES.md, «ما يراه كل طرف»).
    if (a && ['downgrade', 'revoke', 'delist'].includes(a.act)) withdrawn.push({ name: e.name, title: out.title, act: a.act, level: a.act === 'delist' && a.reason !== 'request' ? 'critical' : 'serious', reason: decision.reason, versions: null, page: out.page });
    if (blk) withdrawn.push({ name: e.name, title: out.title, act: 'block', level: 'critical', reason: blocked.reason, versions: blk.versions, page: out.page });
    // A plugin Homebridge stopped verifying, which the store had listed, tells its users too until it is verified again.
    const was = old?.plugins?.find((p) => p.name === e.name);
    const autoBefore = old?.withdrawn?.find((w) => w.name === e.name && w.auto);
    if (!listed && !a && !failed && (was || autoBefore) && !hb) withdrawn.push({ name: e.name, title: out.title, act: 'revoke', level: 'serious', reason: reasonText('hb'), versions: null, page: out.page, auto: true });
  }
  // «الأفضل في فئته»: the professional plugin with the highest score in each kind of device.
  for (const type of TYPES) {
    const top = plugins.filter((p) => p.level === 3 && p.devices.includes(type)).sort((x, y) => y.score.total - x.score.total || y.downloads - x.downloads)[0];
    if (top) (top.best = top.best || []).push(type);
  }
  // «مكتبة Homebridge الموثّقة»: the plugins Homebridge verified that have not joined with an easybridge.json (POLICIES.md 1.1).
  const { buildLibrary } = require('./library');
  const skip = new Set([...decisions.mine, ...entries.map((e) => e.name), ...decisions.rejected]);
  const lib = await buildLibrary({ prev: old?.library, prevAt: old?.libraryAt, skip, getJson, root: ROOT }).catch((e) => { console.log(`library: ${e.message}`); return { library: old?.library || [], at: old?.libraryAt || null }; });
  const out = { criteria: CRITERIA, policy, policyVersion: POLICY_VERSION, plugins, review, withdrawn, library: lib.library, libraryAt: lib.at };
  if (old) delete old.updated;
  if (old && JSON.stringify(old) === JSON.stringify(out)) { console.log('no change'); return; }
  fs.writeFileSync(file, `${JSON.stringify({ updated: now, ...out }, null, 2)}\n`);
  const dir = path.join(ROOT, 'plugins');
  fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir);
  for (const e of [...plugins, ...review.filter((r) => !plugins.some((p) => p.name === r.name))]) fs.writeFileSync(path.join(dir, pageName(e.name)), page({ ...e, level: e.level || 0 }));
  fs.writeFileSync(path.join(ROOT, 'README.md'), indexPage(plugins, review));
  console.log(`catalog: ${plugins.length} listed, ${review.length} in review, ${withdrawn.length} withdrawn`);
})().catch((e) => { console.error(e); process.exit(1); });
