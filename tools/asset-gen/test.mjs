// node --test tools/asset-gen/test.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import {execFileSync, spawnSync} from 'node:child_process';
import {mkdtempSync, readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname, join, resolve as abs} from 'node:path';
import {fileURLToPath} from 'node:url';
import {addDays, resolve, toUnreal, validateBrief} from './lib/schema.mjs';
import {emit} from './lib/emit.mjs';
import {project, solve} from './lib/camera.js';
import {gate} from './lib/gate.mjs';
import {validate} from '../../js/wildlife/behavior.js';
const HERE = dirname(fileURLToPath(import.meta.url)), REPO = abs(HERE, '../..'), GEN = join(HERE, 'gen.mjs');
const brief = k => JSON.parse(readFileSync(join(HERE, 'briefs', k + '.json'))), all = readdirSync(join(HERE, 'briefs')).map(f => join(HERE, 'briefs', f)), tmp = () => mkdtempSync(join(tmpdir(), 'ag-'));

test('the same briefs give the same ZIP bytes, in any order', () => {
  const [a, b] = [tmp() + '/b', tmp() + '/b'];
  execFileSync('node', [GEN, 'build', ...all, '--out', a]); execFileSync('node', [GEN, 'build', ...[...all].reverse(), '--out', b]);
  assert.deepEqual(readFileSync(a + '.zip'), readFileSync(b + '.zip'));
  execFileSync('python3', ['-I', '-c', 'import sys,zipfile; z=zipfile.ZipFile(sys.argv[1]); assert z.testzip() is None and len(z.namelist())>10', a + '.zip']);
  writeFileSync(join(a, 'specs', 'x.txt'), 'x'); assert.equal(spawnSync('node', [GEN, 'check', a]).status, 1);
});
test('provenance is enforced', () => {
  const b = brief('bigfoottrike'); assert.deepEqual(validateBrief(b), []);
  b.dims.length_mm = [3300, 'PROVIDED', 'I am sure']; assert.match(validateBrief(b).join(), /must cite a reference/);
  b.dims.length_mm = [3300, 'ESTIMATED', '']; assert.match(validateBrief(b).join(), /source is missing/);
  b.dims.length_mm = 3300; assert.match(validateBrief(b).join(), /must be \[value/);
  b.created = '2026-02-30'; assert.match(validateBrief(b).join(), /real YYYY/);
});
test('hold dates cross month and year ends', () => assert.equal(addDays('2026-12-30', 3), '2027-01-02'));
test('gate', () => {
  const ok = {kind: 'VEH', quarantine_until: '2026-12-25', review: {scores: {silhouette: 9, pbr: 8.5, hardware: 9, locomotion: 8.7}, evidence: ['r.png'], approved_by: 'owner'}};
  const go = (o, a = ok) => gate(a, {today: '2026-12-25', modelOk: true, ...o});
  const urgent = {today: '2026-12-22', urgent: true, reason: 'x', rollback: 'git revert'};
  assert.equal(go().verdict, 'PASS'); assert.equal(go({today: '2026-12-24'}).verdict, 'HOLD'); assert.equal(go({modelOk: false}).verdict, 'HOLD');
  assert.equal(go({...urgent, rollback: ''}).verdict, 'HOLD'); assert.equal(go(urgent).override.flag, 'URGENT_CIRCUMSTANCES_ONLY');
  const low = {...ok, review: {...ok.review, scores: {...ok.review.scores, pbr: 8.4}}};
  assert.equal(go({}, low).verdict, 'REJECT_TO_STAGING'); assert.equal(go(urgent, low).verdict, 'REJECT_TO_STAGING');
  assert.equal(go({}, {...ok, review: {scores: {}, evidence: [], approved_by: null}}).verdict, 'HOLD');
});
test('unreal axes: forward +X, right +Y, up +Z, in cm', () => { assert.deepEqual(toUnreal([0, 0, 1]), [100, 0, 0]); assert.deepEqual(toUnreal([-1, 0, 0]), [0, 100, 0]); assert.deepEqual(toUnreal([0, 1, 0]), [0, 0, 100]); });
test('a creature brief yields a preset the game accepts; a weapon brief works', () => {
  const g = JSON.parse(readFileSync(join(REPO, 'assets/wildlife/presets/wild_turkey.json'))), {speciesId, name, massKg, ...preset} = g, f = (v, s = 'test') => [v, 'ESTIMATED', s];
  const dims = {length_mm: f(840), width_mm: f(430), height_mm: f(1120), mass_kg: f(7)}, materials = [{name: 'a', hex: f('#613d25'), rough: f([.7, .9]), metal: f(0)}];
  const base = {num: 1, title: 'T', scope: ['SHARED'], created: '2026-12-22', refs: [], dims, materials};
  const c = {...base, kind: 'CRE', name: 'Test', key: 'test_bird', preset}, w = {...base, kind: 'WPN', name: 'Test', key: 'test_tool'};
  assert.deepEqual([...validateBrief(c), ...validateBrief(w)], []);
  const files = emit([resolve(c), resolve(w)], REPO), p = JSON.parse(files['presets/test_bird.json']);
  assert.equal(p.speciesId, 'test_bird'); assert.ok(validate(p)); assert.ok(files['specs/WPN_NEW_Test_01.txt'].includes('grip_primary'));
});
test('the camera solve recovers a known camera', () => {
  const c = [-2.2, 2.1, 3.1, 2.52, -.43, -.05, 1.7], at = [[0, 0, 1.2], [0, .5, 1.2], [-.3, .4, -.3], [.3, .4, -.3], [0, 1.5, -.1], [-.5, .4, -1.4], [.2, .6, .9], [-.2, 1.1, -.9]];
  const s = solve(at.map(p => ({at: p, px: project(c, p, 942, 910)})), 942, 910); assert.ok(s.mean_px < 3, `off by ${s.mean_px} px`); assert.ok(Math.hypot(...[0, 1, 2].map(i => s.camera[i] - c[i])) < .4);
  assert.throws(() => solve([], 10, 10), /at least 6/);
});
