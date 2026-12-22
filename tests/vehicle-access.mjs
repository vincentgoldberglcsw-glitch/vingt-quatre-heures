import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {road,dirt,classic,racing,sports} from '../js/vehicle-access.js';
import {DIRT_MODELS} from '../js/offroad/dirt-models.js';
import {OFFROAD} from '../js/offroad/dress.js';
import {head} from '../js/people.js';
const html=readFileSync('inventory.html','utf8');
const entries=[...html.matchAll(/^ \['([^']+)',/gm)].map(m=>m[1]);
assert.equal(new Set(entries).size,entries.length);
assert.equal(road.length,23);
assert.equal(new Set(road).size,23);
assert.deepEqual([...dirt].sort(), ['cane','firetruck','gas','greentruck','gulf','h1','lr','manx','sherp','dump'].sort());
assert.deepEqual(Object.keys(DIRT_MODELS).filter(k=>dirt.includes(k)).sort(), [...dirt].sort());
for (const key of dirt) {
  assert.equal(typeof DIRT_MODELS[key].build, 'function', key);
  assert.equal(OFFROAD[key].build, DIRT_MODELS[key].build, key); // Paint and lamp settings differ between games.
}
for(const key of [...road,...dirt]) assert(entries.includes(key),key);
for(const key of dirt) assert(existsSync('assets/inventory/menu/'+key+'.jpg'),key);
for(const key of ['genesis','p911s','d130','lm002','p911','ac','fury','bmwe9','e24','fleetwood','cad66','conceptc']){
  assert(!road.includes(key) && !dirt.includes(key),key);
}
for(const key of ['k','c9']) assert(racing.includes(key));
for(const key of ['t50','m6gt','xkss']) assert(sports.includes(key));
assert(classic.includes('m1'));
for (const key of ['driver','dylan','debbie','rafe']) {
  assert.equal(head(key).children[0].scale.x,key==='driver'?.01:.01*1.15);
}
console.log('PASS vehicle access and head scales');

assert.equal(typeof DIRT_MODELS.fury.build,'function','Fury builder retained for workshop');
assert.match(readFileSync('js/alameda-game.js','utf8'), /if\(k==='buggy'\)return; \/\* temporary quality hold/);
