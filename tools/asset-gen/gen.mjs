#!/usr/bin/env node
// Asset bundle generator. Node 22.2 or later, no packages to install. See README.md.
import {existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync} from 'node:fs';
import {dirname, join, relative, resolve as abs} from 'node:path';
import {fileURLToPath} from 'node:url';
import {parseArgs} from 'node:util';
import {KINDS, isDate, resolve, validateBrief} from './lib/schema.mjs';
import {emit, readme, sha} from './lib/emit.mjs';
import {gate} from './lib/gate.mjs';
import {zip} from './lib/zip.mjs';

const HERE = dirname(fileURLToPath(import.meta.url)), REPO = abs(HERE, '../..');
const die = m => { console.error(m); process.exit(2); };
const read = p => { try { return JSON.parse(readFileSync(p, 'utf8')); } catch (e) { die(`${p}: ${e.message}`); } };

export function tree(dir) {
  const out = {}; const walk = d => { for (const n of readdirSync(d).sort()) { const p = join(d, n); statSync(p).isDirectory() ? walk(p) : out[relative(dir, p).replaceAll('\\', '/')] = readFileSync(p); } };
  walk(dir); return out;
}
/** Rewrite the README checksums and the ZIP next to the folder. */
export function seal(dir) {
  const f = tree(dir); delete f['README.md']; f['README.md'] = readme(f); writeFileSync(join(dir, 'README.md'), f['README.md']);
  writeFileSync(dir + '.zip', zip(f)); return Object.keys(f).length;
}
export function check(dir) {
  const f = tree(dir), bad = [], want = new Map([...String(f['README.md'] || '').matchAll(/^([0-9a-f]{64})  (.+)$/gm)].map(m => [m[2], m[1]]));
  if (!want.size) return ['README.md has no checksums'];
  for (const [k, h] of want) if (!f[k]) bad.push(`missing: ${k}`); else if (sha(f[k]) !== h) bad.push(`changed: ${k}`);
  for (const k of Object.keys(f)) if (k !== 'README.md' && !want.has(k)) bad.push(`not listed: ${k}`);
  return bad;
}
export function load(paths) {
  const list = [], bad = [];
  for (const p of paths) { const b = read(p), e = validateBrief(b); if (e.length) bad.push(...e.map(m => `${p}: ${m}`)); else try { list.push(resolve(b)); } catch (x) { bad.push(`${p}: ${x.message}`); } }
  for (const k of ['id', 'key']) { const seen = new Set(); for (const a of list) seen.has(a[k]) ? bad.push(`two briefs share the ${k} ${a[k]}`) : seen.add(a[k]); }
  for (const a of list) if (['blockout', 'new-assets'].includes(a.key)) bad.push(`key "${a.key}" is reserved`);
  return {list: list.sort((a, b) => a.id < b.id ? -1 : 1), bad};
}

const HELP = `node tools/asset-gen/gen.mjs <command>
  init KIND Name --created YYYY-MM-DD   write a blank brief (${KINDS.join(', ')})
  build brief.json... --out DIR         make the bundle folder and DIR.zip
  check DIR                             compare every file with its checksum
  seal DIR                              redo checksums and the ZIP after a deliberate change
  gate DIR ID --today YYYY-MM-DD        may this be merged? exit 0 = yes, 1 = no
       [--urgent --reason "..." --rollback "..."]   waives the 3-day hold only`;

function main() {
  const {values: o, positionals: [cmd, ...a]} = parseArgs({allowPositionals: true, options: {out: {type: 'string'}, today: {type: 'string'}, created: {type: 'string'}, urgent: {type: 'boolean'}, reason: {type: 'string'}, rollback: {type: 'string'}}});
  if (cmd === 'init') {
    const [kind, name] = a; if (!KINDS.includes(kind) || !name || !isDate(o.created || '')) die(HELP);
    const t = ['', '', ''], dim = [0, '', ''], key = name.toLowerCase(), p = join(HERE, 'briefs', key + '.json');
    if (existsSync(p)) die(`${p} already exists`);
    const dims = ['length_mm', 'width_mm', 'height_mm', 'mass_kg', ...(kind === 'VEH' ? ['wheelbase_mm', 'track_front_mm', 'track_rear_mm', 'wheel_radius_mm', 'wheel_width_mm'] : [])];
    writeFileSync(p, JSON.stringify({kind, ...(kind === 'VEH' && {cat: ''}), name, num: 1, key, title: '', scope: [], created: o.created, refs: [{id: 'R1', path: '', note: ''}], dims: Object.fromEntries(dims.map(k => [k, dim])), materials: [{name: '', hex: t, rough: [[0, 1], '', ''], metal: dim}], features: [], markings: [], states: [], physics: [], sockets: [], open: [], ...(kind === 'CRE' && {preset: {}})}, null, 2) + '\n');
    console.log('Wrote', p);
  } else if (cmd === 'build') {
    if (!a.length || !o.out) die(HELP);
    const {list, bad} = load(a); if (bad.length) die(bad.join('\n'));
    const out = abs(o.out), files = emit(list, REPO);
    if (existsSync(out)) { if (readdirSync(out).length && !existsSync(join(out, 'manifests/manifest.json'))) die(`${out} is not a bundle folder; choose another --out`); rmSync(out, {recursive: true}); }
    for (const [k, v] of Object.entries(files)) { mkdirSync(dirname(join(out, k)), {recursive: true}); writeFileSync(join(out, k), v); }
    console.log(`${list.map(x => `${x.id}  NEW, hold until ${x.quarantine_until}`).join('\n')}\n${seal(out)} files, plus ${out}.zip`);
  } else if (cmd === 'check') {
    if (!a[0]) die(HELP); const bad = check(abs(a[0])); console.log(bad.length ? bad.join('\n') : 'OK: every file matches'); process.exitCode = bad.length ? 1 : 0;
  } else if (cmd === 'seal') { if (!a[0]) die(HELP); console.log(seal(abs(a[0])), 'files sealed'); }
  else if (cmd === 'gate') {
    if (a.length < 2 || !isDate(o.today || '')) die(HELP);
    const bad = check(abs(a[0])); if (bad.length) die('Bundle does not match its checksums:\n' + bad.join('\n'));
    const e = read(join(a[0], 'manifests/manifest.json')).assets.find(x => x.id === a[1]); if (!e) die(`${a[1]} is not in this bundle`);
    const m = join(REPO, e.target_paths.preset || e.target_paths.module), modelOk = existsSync(m) && !readFileSync(m, 'utf8').includes('BLOCKOUT');
    const r = gate(e, {today: o.today, urgent: o.urgent, reason: o.reason, rollback: o.rollback, modelOk});
    console.log(JSON.stringify({id: e.id, ...r}, null, 2)); process.exitCode = r.verdict === 'PASS' ? 0 : 1;
  } else { console.log(HELP); process.exitCode = cmd ? 2 : 0; }
}
if (process.argv[1] && abs(process.argv[1]) === fileURLToPath(import.meta.url)) main();
