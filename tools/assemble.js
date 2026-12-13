'use strict';
// Puts the full Windows app together from the published update package (the core), the app window runtime
// and the Node runtime, each checked against its official checksum by the workflow.
//   node tools/assemble.js <core.zip> <electron-win32-x64.zip> <node.exe> <outDir>
const fs = require('node:fs');
const path = require('node:path');
const AdmZip = require('adm-zip');
const PELibrary = require('pe-library');
const ResEdit = require('resedit');

const [coreZip, electronZip, nodeExe, outArg] = process.argv.slice(2);
const out = path.resolve(outArg);
const dir = path.join(out, 'EasyBridge');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });
new AdmZip(electronZip).extractAllTo(dir, true);
const res = path.join(dir, 'resources');
fs.rmSync(path.join(res, 'default_app.asar'), { force: true });
const core = path.join(res, 'core');
new AdmZip(coreZip).extractAllTo(core, true);
const pkg = JSON.parse(fs.readFileSync(path.join(core, 'package.json'), 'utf8'));
fs.mkdirSync(path.join(res, 'runtime'));
fs.copyFileSync(nodeExe, path.join(res, 'runtime', 'node.exe'));
fs.mkdirSync(path.join(res, 'app'));
fs.copyFileSync(path.join(core, 'boot.js'), path.join(res, 'app', 'boot.js'));
fs.writeFileSync(path.join(res, 'app', 'package.json'), JSON.stringify({ name: pkg.name, productName: pkg.productName, version: pkg.version, main: 'boot.js' }, null, 2));
// Name and icon of the program file.
const exePath = path.join(dir, 'electron.exe');
const exe = PELibrary.NtExecutable.from(fs.readFileSync(exePath), { ignoreCert: true });
const rsrc = PELibrary.NtExecutableResource.from(exe);
const ico = ResEdit.Data.IconFile.from(fs.readFileSync(path.join(core, 'ui', 'icon.ico')));
const groups = ResEdit.Resource.IconGroupEntry.fromEntries(rsrc.entries);
ResEdit.Resource.IconGroupEntry.replaceIconsForResource(rsrc.entries, groups[0].id, groups[0].lang, ico.icons.map((i) => i.data));
const vi = ResEdit.Resource.VersionInfo.fromEntries(rsrc.entries)[0];
const [a, b, c] = pkg.version.split('.').map(Number);
vi.setFileVersion(a, b, c, 0); vi.setProductVersion(a, b, c, 0);
vi.setStringValues(vi.getAllLanguagesForStringValues()[0], { ProductName: 'Easy Bridge', FileDescription: 'Easy Bridge', CompanyName: 'Abdulazizruh', LegalCopyright: 'Copyright (c) 2026 Abdulazizruh', OriginalFilename: 'EasyBridge.exe', InternalName: 'EasyBridge' });
vi.outputToResourceEntries(rsrc.entries);
rsrc.outputResource(exe);
fs.writeFileSync(path.join(dir, 'EasyBridge.exe'), Buffer.from(exe.generate()));
fs.rmSync(exePath);
console.log(`assembled Easy Bridge ${pkg.version}`);
