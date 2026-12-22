#!/usr/bin/env node
// Draws turnaround sheets in a headless browser and records the measured size. Needs Playwright.
//   node tools/asset-gen/render.mjs --bundle DIR [--glb]              every stub in a bundle -> DIR/renders, DIR/exports
//   node tools/asset-gen/render.mjs --src js/offroad/k917.js --png out.png [--paint red]
//   node tools/asset-gen/render.mjs --src js/offroad/x.js --match tools/asset-gen/briefs/x.json --png out.png    side by side with the photo, scored
// Offline: THREE_DIR=/path/to/node_modules/three serves three.js from disk instead of the CDN.
import {createServer} from 'node:http';
import {createRequire} from 'node:module';
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {dirname, extname, join, resolve, sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {parseArgs} from 'node:util';
import {seal} from './gen.mjs';
const {chromium} = createRequire(import.meta.url)('playwright');
const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../..'), {values: o} = parseArgs({options: {bundle: {type: 'string'}, src: {type: 'string'}, png: {type: 'string'}, paint: {type: 'string'}, match: {type: 'string'}, glb: {type: 'boolean'}}});
if (!o.bundle && !(o.src && o.png)) { console.error('Give --bundle DIR, or --src FILE and --png FILE'); process.exit(2); }
const B = o.bundle && resolve(o.bundle), TYPE = {'.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.json': 'application/json'};
const inside = (root, p) => { const f = resolve(root, '.' + p); return f.startsWith(root + sep) && existsSync(f) ? f : null; };
const server = createServer((q, r) => { const p = decodeURIComponent(new URL(q.url, 'http://x').pathname), f = p.startsWith('/@bundle/') ? B && inside(B, p.slice(8)) : inside(REPO, p); try { const d = readFileSync(f); r.writeHead(200, {'content-type': TYPE[extname(f)] || 'application/octet-stream'}); r.end(d); } catch { r.writeHead(404); r.end(); } });
await new Promise(ok => server.listen(0, '127.0.0.1', ok));
const base = `http://127.0.0.1:${server.address().port}`, browser = await chromium.launch(), page = await browser.newPage({viewport: {width: 1920, height: 1080}});
const T = process.env.THREE_DIR; if (T) await page.route('https://cdn.jsdelivr.net/npm/three@0.165.0/**', r => r.fulfill({contentType: 'text/javascript', body: readFileSync(join(T, new URL(r.request().url()).pathname.split('three@0.165.0/')[1]))}));
let noise = []; page.on('console', m => m.type() === 'error' && !/favicon/.test(m.location().url) && noise.push(m.text())); page.on('pageerror', e => noise.push(e.message));
let lost; page.on('requestfailed', r => lost?.(Error(`could not load ${r.url()} (offline? set THREE_DIR)`)));
async function sheet(params, png, view = 'turnaround') {
  noise = []; const gone = new Promise((_, no) => { lost = no; }); gone.catch(() => {}); await page.goto(`${base}/tools/asset-gen/${view}.html?${new URLSearchParams(params)}`); await Promise.race([gone, page.waitForFunction(() => window.__sheet, null, {timeout: 60000})]);
  const r = await page.evaluate(() => window.__sheet); if (r.error || noise.length) throw Error([r.error, ...noise].filter(Boolean).join('; '));
  mkdirSync(dirname(resolve(png)), {recursive: true}); writeFileSync(png, Buffer.from((await page.evaluate(() => document.querySelectorAll('canvas')[0].toDataURL('image/png'))).split(',')[1], 'base64')); return r;
}
try {
  if (!B) console.log(JSON.stringify(await sheet({src: '/' + o.src.replace(/^\.?\//, ''), ...(o.match && {brief: '/' + o.match.replace(/^\.?\//, '')}), ...(o.paint && {paint: o.paint})}, o.png, o.match ? 'match' : 'turnaround'), null, 2));
  else {
    const ip = join(B, 'images_meta/image_index.json'), idx = JSON.parse(readFileSync(ip)), done = [];
    for (const a of JSON.parse(readFileSync(join(B, 'manifests/manifest.json'))).assets) {
      const f = `renders/${a.id}__blockout.png`, r = await sheet({src: `/@bundle/stubs/${a.key}.js`, manifest: '/@bundle/manifests/manifest.json', id: a.id, sockets: 1}, join(B, f));
      let glb = null; if (o.glb) { glb = a.target_paths.glb; mkdirSync(join(B, 'exports'), {recursive: true}); writeFileSync(join(B, glb), Buffer.from(await page.evaluate(() => window.__glb()), 'base64')); }
      done.push({id: a.id, file: f, glb, art: false, ...r}); console.log(a.id, JSON.stringify(r.compare), r.triangles, 'triangles');
    }
    idx.blockout_renders = done; writeFileSync(ip, JSON.stringify(idx, null, 2) + '\n'); seal(B);
  }
} catch (e) { console.error('Render failed:', e.message); process.exitCode = 1; } finally { await browser.close(); server.close(); }
