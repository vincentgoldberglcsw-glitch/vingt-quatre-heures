// Turns resolved briefs into the bundle's files: {path: string | Buffer}. No clock and no randomness.
import {readFileSync, existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {AXES, BENCHMARK, HOLD_DAYS, TARGET, VIEWS, toGodot, toUnreal, wheelsOf} from './schema.mjs';

export const sha = b => createHash('sha256').update(b).digest('hex');
const json = o => JSON.stringify(o, null, 2) + '\n', show = v => Array.isArray(v) ? v.join(', ') : typeof v === 'object' ? JSON.stringify(v) : String(v);
const line = (k, [v, t, s], unit = '') => `  ${k.padEnd(20)} ${show(v)}${unit}  [${t}] ${s}`;
const unitOf = k => /_mm$/.test(k) ? ' mm' : /_kg$/.test(k) ? ' kg' : '';

export const targets = a => ({
  staging: `js/new/${a.key}.js`,
  module: {VEH: `js/offroad/${a.key}.js`, CRE: 'js/wildlife/rig.js', CHR: `js/characters/${a.key}.js`, WPN: `js/world/${a.key}.js`, PROP: `js/world/${a.key}.js`}[a.kind],
  ...(a.kind === 'CRE' && {preset: `assets/wildlife/presets/${a.key}.json`}),
  glb: `exports/${a.id}.glb`, picture: a.kind === 'CRE' ? `assets/wildlife/${a.key}.jpg` : `assets/inventory/${a.key}.jpg`,
  godot: `res://assets/${a.kind.toLowerCase()}/${a.id}.glb`, unreal: `/Game/Assets/${a.kind}/${a.id}`});

function spec(a) {
  const t = targets(a), o = [`${a.id}: ${a.title}`, '='.repeat(a.id.length + a.title.length + 2),
    `Scope: ${a.scope.map(s => `[${s}]`).join(' ')}   Status: NEW   Hold until: ${a.quarantine_until}`,
    `Quality target: ${TARGET}/10 on ${AXES.join(', ')}. Benchmark: ${BENCHMARK[a.kind]}`,
    'Tags: [PROVIDED] seen in a reference · [ESTIMATED] approximated · [PROPOSED] a design default. Frame: metres, Y up, +Z forward, +X = left.', '', 'DIMENSIONS'];
  for (const [k, f] of Object.entries(a.dims)) o.push(line(k, f, unitOf(k)));
  o.push('', 'REFERENCES', ...(a.refs?.length ? a.refs.map(r => `  ${r.id.padEnd(8)} ${r.path || '(no file)'}: ${r.note}`) : ['  none supplied']));
  o.push('', 'MATERIALS');
  for (const m of a.materials) o.push(`  ${m.name}`, '  ' + line('albedo', m.hex), '  ' + line('roughness', m.rough), '  ' + line('metalness', m.metal));
  for (const g of ['markings', 'features', 'states', 'physics']) if (a[g]?.length) o.push('', g.toUpperCase(), ...a[g].map(([v, tag, s]) => `  - ${show(v)}  [${tag}] ${s}`));
  if (a.kind === 'VEH') o.push('', 'WHEELS (centre x, y, z in m) [derived from the wheelbase, track and radius above]', ...wheelsOf(a).map(w => `  ${w.name.padEnd(10)} ${w.x}, ${w.y}, ${w.z}`));
  o.push('', 'BONES (parent, rest position in m) [PROPOSED]', ...a.bones.map(([n, p, v]) => `  ${n.padEnd(12)} < ${(p || '-').padEnd(12)} ${v.join(', ')}`));
  o.push('', 'SOCKETS (asset space, m)', ...a.sockets.map(s => `  ${s.name.padEnd(14)} on ${s.parent.padEnd(10)} ${s.pos[0].join(', ')} [${s.pos[1]}]  clearance ${s.clearance_mm[0]} mm [${s.clearance_mm[1]}]`));
  o.push('', 'LODS [PROPOSED]', ...a.lods.map(l => `  LOD${l.level}  from ${l.from_m} m  up to ${l.max_tris} triangles`));
  o.push('', 'OPEN QUESTIONS', ...(a.open?.length ? a.open.map(q => '  - ' + q) : ['  none recorded']));
  o.push('', 'PATHS', ...Object.entries(t).map(([k, v]) => `  ${k.padEnd(10)} ${v}`), '');
  return o.join('\n');
}

const prompt = a => `${a.id}: turnaround render prompt (render id ${a.id}__turnaround)
Attach: ${a.refs?.filter(r => r.path).map(r => r.path).join(', ') || 'no reference file available'}

16:9 model turnaround sheet, 2x2 grid, one subject: ${a.title}.
Panels: ${VIEWS[a.kind].map((v, i) => `(${i + 1}) ${v}`).join(' ')}
Orthographic projection for the elevations. Same scale and ground line in every panel. Neutral grey studio, soft even light, no motion blur.
Envelope L x W x H: ${['length_mm', 'width_mm', 'height_mm'].map(k => a.dims[k][0]).join(' x ')} mm.
Materials: ${a.materials.map(m => `${m.name} ${m.hex[0]} roughness ${m.rough[0].join('-')}`).join('; ')}.
Features to keep: ${(a.features || []).filter(f => f[1] === 'PROVIDED').map(f => show(f[0])).join('; ') || 'match the reference'}.
Markings, exactly as in the reference: ${(a.markings || []).map(f => show(f[0])).join('; ') || 'none; add no text or logos'}.
Do not invent: ${(a.open || []).join(' ') || 'anything the reference does not show.'} Leave unseen areas plain.
Accept only at ${TARGET}/10 or better on ${AXES.join(', ')}; anything lower is REJECT_TO_STAGING.
`;

function sequence(a) {
  const L = a.dims.length_mm[0] / 1000, W = a.dims.width_mm[0] / 1000, H = a.dims.height_mm[0] / 1000, R = Math.max(L, W, H) * 1.9, n = x => x.toFixed(3), y = H * .5;
  const pts = Array.from({length: 9}, (_, i) => { const t = i / 8 * Math.PI * 2; return `  ${(i * 1).toFixed(2)}s  pos ${n(Math.sin(t) * R)} ${n(H * .75)} ${n(Math.cos(t) * R)}  look 0.000 ${n(y)} 0.000  fov 32`; });
  return [`${a.id}: camera and montage sequence [PROPOSED]`, 'Frame: metres, Y up, +Z forward. Closed Catmull-Rom spline, 8 s.', '', 'SPLINE turntable', ...pts, '',
    'MONTAGE reveal', `  0.00s  low front, pos 0.000 ${n(H * .15)} ${n(R * .8)}, look at ${n(H * .4)} high`, `  1.60s  cut: side profile, pos ${n(R)} ${n(y)} 0.000`, '  3.20s  cut: join the turntable at its 2.00s key', '',
    'TRIGGERS', ...(a.triggers?.length ? a.triggers.map(t => '  ' + t) : ['  none: no dialogue was supplied, so none is invented']), ''].join('\n');
}

function stub(a) {
  const S = {id: a.id, kind: a.kind, title: a.title, size: {w: a.dims.width_mm[0] / 1000, h: a.dims.height_mm[0] / 1000, l: a.dims.length_mm[0] / 1000},
    materials: a.materials.map(m => ({name: m.name, hex: m.hex[0], rough: (m.rough[0][0] + m.rough[0][1]) / 2, metal: m.metal[0]})),
    wheels: a.kind === 'VEH' ? wheelsOf(a) : [], bones: a.bones, sockets: a.sockets.map(s => ({name: s.name, parent: s.parent, pos: s.pos[0], rot: s.rot_deg[0], clearance: s.clearance_mm[0] / 1000}))};
  const row = v => JSON.stringify(v), list = v => v.length ? `[\n    ${v.map(row).join(',\n    ')}]` : '[]';
  return `// ${a.id}: ${a.title}. NEW, on hold until ${a.quarantine_until}. Sources and tags: specs/${a.id}.txt
// BLOCKOUT: right size, wheels, bones and sockets; not final art. The real model keeps this build() signature.
import {blockout} from './blockout.js';

export const SPEC = {
  id: ${row(S.id)}, kind: ${row(S.kind)}, title: ${row(S.title)}, size: ${row(S.size)},
  materials: ${list(S.materials)},
  wheels: ${list(S.wheels)},
  bones: ${list(S.bones)},
  sockets: ${list(S.sockets)}};

/** Same contract as js/offroad/*.js: build(materials, {paint}) gives {root, wheels, name, sub, length, height, centre, cockpit}. */
export function build(_materials, _options) { return blockout(SPEC); }
`;
}

const registry = list => `// Staged assets behind a flag. Nothing loads unless the page address carries ?new=<id or key>.
export const NEW_ASSETS = {
${list.map(a => `  ${a.key}: {id: '${a.id}', until: '${a.quarantine_until}', load: () => import('./${a.key}.js')},`).join('\n')}
};

/**
 * Build a staged asset if the flag asks for it.
 * @param {string} key @param {object} [materials] baseMats() from js/offroad/kit.js
 * @param {{search?: string, fallback?: () => any}} [o] fallback runs when the module cannot load
 * @returns {Promise<object|null>} the build() result, the fallback's result, or null when the flag is off
 */
export async function loadNew(key, materials, {search = globalThis.location?.search || '', fallback = () => null} = {}) {
  const a = NEW_ASSETS[key]; if (!a) return null;
  const on = new URLSearchParams(search).getAll('new').flatMap(s => s.split(','));
  if (!on.includes(key) && !on.includes(a.id)) return null;
  try { return (await a.load()).build(materials, {}); } catch (e) { console.warn('Staged asset unavailable:', a.id, e.message); return fallback(); }
}
`;

function entry(a) {
  return {id: a.id, kind: a.kind, key: a.key, title: a.title, scope: a.scope, status: 'NEW', created: a.created, quarantine_until: a.quarantine_until, hold_days: HOLD_DAYS,
    integration_policy: 'URGENT_CIRCUMSTANCES_ONLY until quarantine_until; needs a reason and a rollback note', quality_score_target: TARGET, benchmark: BENCHMARK[a.kind],
    review: {scores: Object.fromEntries(AXES.map(k => [k, a.review?.scores?.[k] ?? null])), evidence: a.review?.evidence || [], approved_by: a.review?.approved_by || null},
    source_refs: (a.refs || []).map(r => r.id), dims: Object.fromEntries(Object.entries(a.dims).map(([k, [v, tag, source]]) => [k, {value: v, tag, source}])),
    materials: a.materials.map(m => ({name: m.name, ...Object.fromEntries(['hex', 'rough', 'metal'].map(k => [k, {value: m[k][0], tag: m[k][1]}]))})),
    bones: a.bones.map(([name, parent, pos_m]) => ({name, parent, pos_m, tag: 'PROPOSED'})),
    sockets: a.sockets.map(s => ({name: s.name, parent: s.parent, tag: s.pos[1], rot_deg: s.rot_deg[0], clearance_mm: s.clearance_mm[0], three_m: s.pos[0], godot_m: toGodot(s.pos[0]), unreal_cm: toUnreal(s.pos[0])})),
    lods: a.lods, stub: {file: `stubs/${a.key}.js`, blockout: true}, target_paths: targets(a)};
}

/** @param {object[]} list resolved briefs @param {string} repo the repo root, for reading reference files */
export function emit(list, repo) {
  const f = {}, refs = {}, queue = [];
  for (const a of list) {
    f[`specs/${a.id}.txt`] = spec(a); f[`specs/${a.id}.prompt.txt`] = prompt(a); f[`sequences/${a.id}.txt`] = sequence(a); f[`stubs/${a.key}.js`] = stub(a);
    if (a.kind === 'CRE') f[`presets/${a.key}.json`] = json({speciesId: a.key, name: a.title, massKg: a.dims.mass_kg[0], ...a.preset});
    for (const r of a.refs || []) {
      const p = r.path && join(repo, r.path), has = !!p && existsSync(p), old = refs[r.path || `${a.id}/${r.id}`];
      if (old) { old.used_by.push(`${a.id}:${r.id}`); continue; }
      refs[r.path || `${a.id}/${r.id}`] = {path: r.path || null, note: r.note, present: has, sha256: has ? sha(readFileSync(p)) : null, bundled: false, used_by: [`${a.id}:${r.id}`]};
    }
    queue.push({render_id: `${a.id}__turnaround`, status: 'QUEUED', layout: '16:9 2x2', views: VIEWS[a.kind], ref_ids: (a.refs || []).map(r => r.id), prompt: `specs/${a.id}.prompt.txt`, quality_gate: TARGET});
  }
  f['manifests/manifest.json'] = json({schema: 'asset-bundle/1', frame: 'metres, Y up, +Z forward, +X left', targets: ['three r165+', 'godot 4', 'unreal 5'], assets: list.map(entry)});
  f['images_meta/image_index.json'] = json({note: 'Reference photos are indexed by path and hash, and are not copied into the bundle.', references: Object.values(refs), render_queue: queue});
  f['stubs/blockout.js'] = readFileSync(new URL('./blockout.js', import.meta.url), 'utf8'); f['stubs/new-assets.js'] = registry(list);
  return f;
}

/** README with a checksum for every other file. */
export function readme(files) {
  const m = JSON.parse(files['manifests/manifest.json']), x = JSON.parse(files['images_meta/image_index.json']), gone = x.references.filter(r => !r.present);
  return `# Asset bundle: ${m.assets.length} asset${m.assets.length === 1 ? '' : 's'}

| ID | Title | Scope | Status | Hold until |
|---|---|---|---|---|
${m.assets.map(a => `| ${a.id} | ${a.title} | ${a.scope.join(', ')} | ${a.status} | ${a.quarantine_until} |`).join('\n')}

## Images
- Reference photos are **not** in this archive. \`images_meta/image_index.json\` gives each one's repo path and SHA-256.${gone.length ? `\n- Missing here: ${gone.map(r => r.path || r.used_by[0]).join(', ')}.` : ''}
- Finished turnaround art is **not** made yet: ${x.render_queue.length} queued, prompts in \`specs/*.prompt.txt\`.${x.blockout_renders ? '\n- `renders/` holds pictures of the blockout stubs. They check size and sockets; they are not art.' : ''}

## Use it
1. Stage: \`mkdir -p js/new && cp stubs/*.js js/new/\`
2. Load behind the flag: \`import {loadNew} from './new/new-assets.js'\`, then open the page with \`?new=${m.assets[0].key}\`.
3. Check: \`node tools/asset-gen/gen.mjs gate <this folder> <ID> --today YYYY-MM-DD\`
4. Roll back: \`git rm -r js/new\` and remove the \`loadNew\` import, or \`git revert <commit>\`.

## Checksums (SHA-256)
\`\`\`
${Object.keys(files).sort().map(k => `${sha(files[k])}  ${k}`).join('\n')}
\`\`\`
`;
}
