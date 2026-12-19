// «مكتبة Homebridge الموثّقة»: every plugin the Homebridge team verified, shown in the store at level 1 even without an
// easybridge.json (POLICIES.md 1.1). The list and its flags come from Homebridge's own file (homebridge/plugins,
// assets/plugins.json): hidden ones are left out, unmaintained ones are marked, and a plugin that moved to a new name
// is listed under the new one. Each plugin gets a light check from its npm data, once a day: no install commands, not
// deprecated. Its kinds of device are guessed from its words until an override in catalog/overrides says otherwise;
// the override also holds its Arabic description. No icon is copied: the app shows the icon of the kind of device.
'use strict';
const fs = require('fs');
const path = require('path');

const SOURCE = process.env.HB_PLUGINS || 'https://raw.githubusercontent.com/homebridge/plugins/latest/assets/plugins.json';
const DAY = 20 * 3600000;
const BATCH = Number(process.env.EB_LIBRARY_BATCH) || 150;

// Words in a plugin's name, keywords and description, to the kinds of device of the device standard.
const GUESS = [
  ['ac', /\b(air ?con\w*|aircon|a\/c|hvac|daikin|mitsubishi|fujitsu|midea|gree|toshiba ac|lg ?thinq|sensibo|tado|ac)\b/i],
  ['thermostat', /\b(thermostat|heating|heater|boiler|radiator|ecobee|nest|honeywell|netatmo energy|trv)\b/i],
  ['light', /\b(light|lights|lamp|bulb|led|hue|lifx|nanoleaf|dimmer|govee|wled|yeelight)\b/i],
  ['outlet', /\b(plug|plugs|outlet|socket|power ?strip|kasa|tp-?link|meross|wemo|tapo)\b/i],
  ['switch', /\b(switch|switches|relay|button|scene|shelly|sonoff|ewelink)\b/i],
  ['fan', /\b(fan|fans|ceiling fan)\b/i],
  ['purifier', /\b(purifier|humidifier|dehumidifier|air ?cleaner)\b/i],
  ['cover', /\b(blind|blinds|shade|shades|curtain|shutter|garage|gate|awning|window covering|somfy)\b/i],
  ['lock', /\b(lock|locks|nuki|august|yale|smart ?lock)\b/i],
  ['sensor', /\b(sensor|sensors|temperature|humidity|motion|contact|leak|occupancy|weather|presence)\b/i],
  ['air-quality', /\b(air ?quality|pm2\.?5|co2|voc|aqi|airthings|awair|purpleair)\b/i],
  ['tv', /\b(tv|television|webos|tizen|bravia|android ?tv|roku|apple ?tv|receiver|denon|yamaha|onkyo|soundbar)\b/i],
  ['washer', /\b(washer|washing|dryer|dishwasher|appliance|appliances)\b/i],
  ['camera', /\b(camera|cameras|cctv|rtsp|ffmpeg|nvr|unifi protect|ring|arlo|eufy|blink|wyze)\b/i],
  ['doorbell', /\b(doorbell|intercom)\b/i],
  ['security', /\b(alarm|security|siren|panel|ademco|ajax|paradox|risco|verisure)\b/i],
  ['valve', /\b(valve|sprinkler|irrigation|water|rachio|faucet)\b/i],
];
function guessDevices(text) {
  const found = GUESS.filter(([, re]) => re.test(text)).map(([t]) => t);
  return (found.length ? found : ['other']).slice(0, 4);
}
const safe = (n) => n.replace(/[@/]/g, '_');
const prettyName = (n) => n.replace(/^@[^/]+\//, '').replace(/^homebridge-/i, '').split(/[-_]/).filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');
const installHook = (scripts = {}) => ['preinstall', 'install', 'postinstall'].some((k) => scripts[k]);

async function pool(items, n, fn) {
  const out = []; let i = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) { const k = i++; out[k] = await fn(items[k]); } }));
  return out;
}

// prev: the library of the last catalog (entries not read this run stay as they were). skip: names already in the store's own section.
// Not device plugins: the Homebridge web UI, which Easy Bridge replaces.
const NOT_DEVICES = new Set(['homebridge-config-ui-x']);
async function buildLibrary({ prev, prevAt, skip, getJson: get, root }) {
  // npm answers many requests from one runner with «too many requests» now and then: each one is tried again, slower.
  const getJson = async (url) => { for (let i = 0; ; i += 1) { try { return await get(url); } catch (e) { if (i >= 4 || /HTTP 404/.test(e.message)) throw e; await new Promise((r) => setTimeout(r, 1500 * 2 ** i)); } } };
  const flags = await getJson(SOURCE);
  // The names that moved: Homebridge keeps the old name with { from, to, switch }; the store lists only the new one.
  const moved = {};
  for (const [name, f] of Object.entries(flags)) if (f?.newScope && typeof f.newScope === 'object' && f.newScope.to && f.newScope.to !== name) moved[name] = f.newScope;
  const names = new Set();
  for (const [name, f] of Object.entries(flags)) {
    if (!f?.verified && !f?.verifiedPlus) continue;
    if (f.hidden) continue;
    names.add(moved[name] ? moved[name].to : name);
  }
  for (const n of [...skip, ...NOT_DEVICES]) names.delete(n);
  // npm limits how many plugins one runner may read at a time, so each hourly run reads at most BATCH of them: the ones
  // not known yet first, then those checked longest ago, each about once a day. The rest keep their last known entry.
  const prevBy = new Map((prev || []).map((p) => [p.name, p]));
  const due = [...names].filter((n) => !prevBy.has(n) || !prevBy.get(n).checkedAt || Date.now() - Date.parse(prevBy.get(n).checkedAt) > DAY)
    .sort((x, y) => Number(prevBy.has(x)) - Number(prevBy.has(y)) || (prevBy.get(x)?.checkedAt || '').localeCompare(prevBy.get(y)?.checkedAt || '')).slice(0, BATCH);
  const dueSet = new Set(due);
  const overrides = path.join(root, 'overrides');
  const stats = { verified: names.size, read: due.length, deprecated: 0, installHook: 0, missing: 0 };
  const rows = await pool([...names], 4, async (name) => {
    if (!dueSet.has(name)) return prevBy.get(name) || null;
    try {
      const meta = await getJson(`https://registry.npmjs.org/${name.replace('/', '%2f')}/latest`);
      if (meta.deprecated) { stats.deprecated += 1; return null; }
      if (installHook(meta.scripts)) { stats.installHook += 1; return null; }
      const f = flags[name] || Object.values(flags).find((x) => x?.newScope?.to === name) || {};
      const ov = (() => { try { return JSON.parse(fs.readFileSync(path.join(overrides, `${safe(name)}.json`), 'utf8')); } catch { return {}; } })();
      const words = [name, meta.displayName, meta.description, ...(meta.keywords || [])].filter(Boolean).join(' ');
      const repo = String(meta.repository?.url || meta.repository || '').replace(/^git\+/, '').replace(/\.git$/, '').replace(/^git:\/\//, 'https://') || null;
      return {
        name,
        title: String(ov.title || f.name || meta.displayName || prettyName(name)).slice(0, 60),
        description: { ar: ov.description?.ar || null, en: String(ov.description?.en || meta.description || '').slice(0, 240) },
        devices: Array.isArray(ov.devices) && ov.devices.length ? ov.devices : guessDevices(words),
        guessed: !(Array.isArray(ov.devices) && ov.devices.length),
        version: meta.version,
        license: meta.license || null,
        repo: /^https:\/\//.test(repo || '') ? repo : null,
        author: f.author || (typeof meta.author === 'string' ? meta.author : meta.author?.name) || null,
        unmaintained: Boolean(f.unmaintained),
        movedFrom: Object.entries(moved).filter(([, m]) => m.to === name).map(([from, m]) => ({ from, switch: m.switch || null })),
        downloads: 0,
        checkedAt: new Date().toISOString(),
      };
    } catch { stats.missing += 1; return prevBy.get(name) || null; } // unreachable now: the last known entry stays
  });
  const library = rows.filter(Boolean);
  // Monthly downloads, to rank the list: npm answers up to 128 unscoped names at once, and scoped ones one by one.
  const byName = new Map(library.map((p) => [p.name, p]));
  const plain = library.filter((p) => !p.name.startsWith('@')).map((p) => p.name);
  for (let i = 0; i < plain.length; i += 128) {
    try { const r = await get(`https://api.npmjs.org/downloads/point/last-month/${plain.slice(i, i + 128).join(',')}`); for (const [n, v] of Object.entries(r)) if (byName.has(n)) byName.get(n).downloads = v?.downloads || 0; } catch { /* ranked without it */ }
  }
  await pool(library.filter((p) => p.name.startsWith('@')), 4, async (p) => { try { p.downloads = (await get(`https://api.npmjs.org/downloads/point/last-month/${p.name}`)).downloads || 0; } catch { /* none */ } });
  library.sort((a, b) => Number(a.unmaintained) - Number(b.unmaintained) || b.downloads - a.downloads || a.name.localeCompare(b.name));
  console.log(`library: ${library.length} of ${stats.verified} verified, ${stats.read} read this run (deprecated ${stats.deprecated}, install commands ${stats.installHook}, not found ${stats.missing})`);
  return { library, at: new Date().toISOString(), reused: false };
}

module.exports = { buildLibrary, guessDevices };
