// Asset taxonomy, provenance rules, per-kind defaults and brief validation.
// A "fact" in a brief is [value, TAG, source]. PROVIDED must name a reference id; ESTIMATED and PROPOSED must say why.
export const TAGS = ['PROVIDED', 'ESTIMATED', 'PROPOSED'];
export const SCOPES = ['ALM', 'OFFROAD', '24H', 'SHARED'];
export const KINDS = ['VEH', 'CHR', 'CRE', 'WPN', 'PROP'];
export const AXES = ['silhouette', 'pbr', 'hardware', 'locomotion'];
export const TARGET = 8.5, HOLD_DAYS = 3;
export const BENCHMARK = {VEH: 'js/offroad/k917.js (Porsche 917K)', CRE: 'assets/wildlife/presets/wild_turkey.json (wild turkey)', CHR: 'project hero standard (no in-repo character benchmark named)', WPN: 'project hero standard', PROP: 'project hero standard'};

const pad = (n, w) => String(n).padStart(w, '0');
export const assetId = b => b.kind === 'VEH' ? `VEH_${b.cat}_${b.name}_${pad(b.num, 3)}` : `${b.kind}_NEW_${b.name}_${pad(b.num, 2)}`;
export const isDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) && new Date(s + 'T00:00:00Z').toISOString().slice(0, 10) === s;
export const addDays = (s, n) => new Date(Date.parse(s + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const r3 = x => Math.round(x * 1000) / 1000;
const X = (v, s) => [v, 'PROPOSED', s];

const LODS = {VEH: [[0, 400000], [25, 120000], [70, 30000], [160, 4000]], CRE: [[0, 60000], [20, 20000], [60, 5000], [140, 800]], CHR: [[0, 80000], [15, 25000], [45, 6000], [110, 900]], WPN: [[0, 30000], [8, 10000], [25, 2000], [60, 300]], PROP: [[0, 25000], [15, 8000], [45, 1500], [110, 200]]};
export const VIEWS = {
  VEH: ['front elevation', 'rear elevation', 'side profile', 'cockpit / cutaway callout'],
  CRE: ['front', 'rear', 'side profile', 'locomotion pose'],
  CHR: ['front A-pose', 'rear A-pose', 'side profile', 'action / grip pose'],
  WPN: ['left side', 'right side', 'top + muzzle', 'hand-grip fit with collision clearance'],
  PROP: ['front', 'rear', 'side profile', 'detail callout']};

/** Wheel centres in metres. Without front_overhang_mm (nose to front axle) the wheelbase is centred. +Z is forward, +X is the asset's left, the ground is y = 0 (same frame as js/offroad). */
export function wheelsOf(b) {
  const d = b.dims, wb = d.wheelbase_mm[0] / 1000, zf = d.front_overhang_mm ? d.length_mm[0] / 2000 - d.front_overhang_mm[0] / 1000 : wb / 2, out = [], r = d.wheel_radius_mm[0] / 1000, w = d.wheel_width_mm[0] / 1000;
  const axle = (n, z, t, front) => t === 0 ? out.push({name: `wheel_${n}`, x: 0, y: r, z, r, w, front}) : [1, -1].forEach(s => out.push({name: `wheel_${n}${s > 0 ? 'L' : 'R'}`, x: r3(s * t / 2000), y: r, z, r, w, front}));
  axle('F', r3(zf), d.track_front_mm[0], true); axle('R', r3(zf - wb), d.track_rear_mm[0], false);
  return out;
}

function defaultRig(b) {
  const L = b.dims.length_mm[0] / 1000, W = b.dims.width_mm[0] / 1000, H = b.dims.height_mm[0] / 1000, p = (...v) => v.map(r3);
  if (b.kind === 'VEH') return {
    bones: [['root', null, p(0, 0, 0)], ['chassis', 'root', p(0, H * .35, 0)], ['steer', 'chassis', p(0, H * .55, L * .12)], ...wheelsOf(b).map(w => [w.name, 'root', p(w.x, w.y, w.z)])],
    sockets: [['driver_eye', 'chassis', p(0, H * .8, 0), 60], ['camera_chase', 'root', p(0, H * 1.3, -L * 1.6), 250], ['exhaust_01', 'chassis', p(W * .25, H * .2, -L / 2), 40], ['lamp_front', 'chassis', p(0, H * .4, L / 2), 20]]};
  if (b.kind === 'CHR') { const s = W * .24; return {
    bones: [['root', null, p(0, 0, 0)], ['hips', 'root', p(0, H * .5, 0)], ['spine', 'hips', p(0, H * .6, 0)], ['chest', 'spine', p(0, H * .72, 0)], ['neck', 'chest', p(0, H * .82, 0)], ['head', 'neck', p(0, H * .87, 0)],
      ...[['L', 1], ['R', -1]].flatMap(([k, q]) => [[`upperarm_${k}`, 'chest', p(q * W * .32, H * .78, 0)], [`forearm_${k}`, `upperarm_${k}`, p(q * W * .39, H * .62, 0)], [`hand_${k}`, `forearm_${k}`, p(q * W * .43, H * .47, 0)], [`thigh_${k}`, 'hips', p(q * s, H * .48, 0)], [`shin_${k}`, `thigh_${k}`, p(q * s, H * .26, 0)], [`foot_${k}`, `shin_${k}`, p(q * s, H * .05, 0)]])],
    sockets: [['grip_R', 'hand_R', p(-W * .43, H * .45, L * .1), 8], ['grip_L', 'hand_L', p(W * .43, H * .45, L * .1), 8], ['head_attach', 'head', p(0, H, 0), 10], ['back_attach', 'chest', p(0, H * .72, -L / 2), 15]]}; }
  if (b.kind === 'CRE') return {bones: [['root', null, p(0, 0, 0)], ['torso', 'root', p(0, H * .6, 0)], ['neck', 'torso', p(0, H * .75, L * .3)], ['head', 'neck', p(0, H * .88, L * .42)], ['tail', 'torso', p(0, H * .6, -L * .45)]], sockets: [['mouth', 'head', p(0, H * .84, L / 2), 10], ['back_attach', 'torso', p(0, H * .8, 0), 20]]};
  if (b.kind === 'WPN') return {bones: [['root', null, p(0, H * .4, 0)]], sockets: [['grip_primary', 'root', p(0, H * .3, -L * .2), 8], ['grip_support', 'root', p(0, H * .45, L * .15), 8], ['muzzle', 'root', p(0, H * .7, L / 2), 5]]};
  return {bones: [['root', null, p(0, 0, 0)]], sockets: [['ground', 'root', p(0, 0, 0), 0], ['top', 'root', p(0, H, 0), 10]]};
}

/** @returns {string[]} problems; an empty list means the brief is usable. */
export function validateBrief(b) {
  const e = [], bad = m => e.push(m);
  if (!KINDS.includes(b.kind)) return [`kind must be one of ${KINDS.join(', ')}`];
  if (!/^[A-Z][A-Za-z0-9]+$/.test(b.name || '')) bad('name must be PascalCase letters and digits');
  if (!Number.isInteger(b.num) || b.num < 1 || b.num > (b.kind === 'VEH' ? 999 : 99)) bad('num is out of range');
  if (b.kind === 'VEH' && !/^[A-Z0-9]{2,8}$/.test(b.cat || '')) bad('VEH needs cat, 2-8 capitals or digits');
  if (!/^[a-z][a-z0-9_]*$/.test(b.key || '')) bad('key must be lower-case (letters, digits, _)');
  if (typeof b.title !== 'string' || !b.title) bad('title is missing');
  if (!isDate(b.created || '')) bad('created must be a real YYYY-MM-DD date (it starts the hold, so it is never defaulted)');
  if (!b.scope?.length || b.scope.some(s => !SCOPES.includes(s))) bad(`scope must use ${SCOPES.join(', ')}`);
  const refs = new Set((b.refs || []).map(r => r.id));
  if (refs.size !== (b.refs || []).length) bad('reference ids must be unique');
  const fact = (where, f, num) => {
    if (!Array.isArray(f) || f.length !== 3) return bad(`${where}: must be [value, TAG, source]`);
    if (!TAGS.includes(f[1])) bad(`${where}: tag must be ${TAGS.join(' / ')}`);
    if (typeof f[2] !== 'string' || !f[2].trim()) bad(`${where}: source is missing`);
    else if (f[1] === 'PROVIDED' && ![...refs].some(r => f[2].split(/[\s,:;]+/).includes(r))) bad(`${where}: PROVIDED must cite a reference id from refs`);
    if (num && !(Number.isFinite(f[0]) && f[0] >= 0)) bad(`${where}: must be a number, zero or more`);
  };
  const need = ['length_mm', 'width_mm', 'height_mm', 'mass_kg', ...(b.kind === 'VEH' ? ['wheelbase_mm', 'track_front_mm', 'track_rear_mm', 'wheel_radius_mm', 'wheel_width_mm'] : [])];
  for (const k of need) if (!b.dims?.[k]) bad(`dims.${k} is missing`);
  for (const [k, f] of Object.entries(b.dims || {})) { fact(`dims.${k}`, f, true); if (!k.startsWith('track') && f?.[0] === 0) bad(`dims.${k}: must be above zero`); }
  if (!b.materials?.length) bad('at least one material is needed');
  for (const m of b.materials || []) {
    fact(`material ${m.name}.hex`, m.hex); fact(`material ${m.name}.rough`, m.rough); fact(`material ${m.name}.metal`, m.metal, true);
    if (!/^#[0-9a-f]{6}$/i.test(m.hex?.[0])) bad(`material ${m.name}: hex must be #rrggbb`);
    const r = m.rough?.[0]; if (!Array.isArray(r) || r.length !== 2 || !r.every(Number.isFinite) || r[0] < 0 || r[1] > 1 || r[0] > r[1]) bad(`material ${m.name}: rough must be [low, high] within 0-1`);
    if (m.metal?.[0] > 1) bad(`material ${m.name}: metal must be within 0-1`);
  }
  for (const g of ['markings', 'features', 'states', 'physics']) (b[g] || []).forEach((f, i) => fact(`${g}[${i}]`, f));
  for (const s of b.sockets || []) fact(`socket ${s.name}`, s.pos), (s.pos?.[0]?.length === 3 && s.pos[0].every(Number.isFinite)) || bad(`socket ${s.name}: pos must be three numbers in metres`);
  if (b.kind === 'CRE' && !b.preset) bad('CRE needs preset (the js/wildlife preset fields)');
  for (const [k, v] of Object.entries(b.review?.scores || {})) if (!AXES.includes(k) || !(v === null || (Number.isFinite(v) && v >= 0 && v <= 10))) bad(`review.scores.${k}: must be 0-10 on a known axis`);
  return e;
}

/** Fill every unstated technical field, tagged PROPOSED. The brief itself is not changed. */
export function resolve(b) {
  const rig = defaultRig(b), why = 'generator default, scaled from the envelope', own = new Map((b.sockets || []).map(s => [s.name, s]));
  const sockets = rig.sockets.filter(s => !own.has(s[0])).map(([name, parent, pos, c]) => ({name, parent, pos: X(pos, why), rot_deg: X([0, 0, 0], why), clearance_mm: X(c, why)}))
    .concat([...own.values()].map(s => ({name: s.name, parent: s.parent || 'root', pos: s.pos, rot_deg: s.rot_deg || X([0, 0, 0], why), clearance_mm: s.clearance_mm || X(10, why)})));
  const names = new Set(rig.bones.map(x => x[0])), orphan = sockets.find(s => !names.has(s.parent));
  if (orphan) throw Error(`socket ${orphan.name}: parent bone "${orphan.parent}" does not exist (${[...names].join(', ')})`);
  return {...b, id: assetId(b), bones: rig.bones, sockets, lods: (b.lods || LODS[b.kind]).map(([d, t], i) => ({level: i, from_m: d, max_tris: t, tag: 'PROPOSED'})), quarantine_until: addDays(b.created, HOLD_DAYS)};
}

/** Three.js (m, Y up, +Z forward) to each engine's frame. */
export const toGodot = ([x, y, z]) => [x, y, z];                                     // same frame: metres, Y up, model front = +Z
export const toUnreal = ([x, y, z]) => [z, -x, y].map(v => r3(v * 100) + 0);         // cm, Z up, +X forward, left-handed
