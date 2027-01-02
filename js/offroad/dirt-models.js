// Dylan's desk only instantiates these models. Keep road-only builders out of its imports.
import {build as sherp} from './sherp.js';
import {build as h1} from './h1.js';
import {build as firetruck} from './firetruck.js';
import {build as landrover} from './landrover.js';
import {build as dumpTruck} from './dump-truck.js';
import {cane,fury} from './new-reference.js';

import {build as manx} from './manx.js';
import {build as greenTruck} from './green-truck.js';
import {build as gasTruck} from './gas-truck.js';
import {build as gulfTruck} from './gulf-transporter.js';

import {lm002} from './lm002-restart.js';
import {build as d130} from './d130.js';

import {build as scgBoot} from './scg-boot.js';
import {build as trophyTruck} from './trophy-truck.js';
import {build as sandBuggy} from './sand-buggy.js';

export const DIRT_MODELS = {
  trophy: {build: trophyTruck, paint: () => 'speedvegas', lamp: [.735,1.03,2.38]},
  beast: {build: trophyTruck, paint: () => 'beast', lamp: [.735,1.03,2.38]},
  baja: {build: sandBuggy, paint: () => 'baja', lamp: [.325,.735,1.79]},
  rail: {build: sandBuggy, paint: () => 'rail', lamp: [.325,.735,1.79]},
  scg: {build: scgBoot, paint: () => 'red', lamp: [.42,1.13,1.0]},
  lm002: {build: lm002, paint: o => o.mp || (o.base === '#e8e0c6' ? 'white' : 'red'), lamp: [.706, .99, 2.2]},
  d130: {build: d130, paint: o => o.mp || 'green', lamp: [.6, .88, 2.2]},
  manx: {build: manx, paint: o => o.mp || 'tangerine', lamp: [.55,.85,1.25]},
  greentruck: {build: greenTruck, paint: () => 'green', lamp: [.8,.85,3.3]},
  gas: {build: gasTruck, paint: () => 'white', lamp: [.8,.65,3.6]},
  gulf: {build: gulfTruck, paint: () => 'closed', lamp: [.85,.8,5.4]},
  sherp: {build: sherp, paint: o => o.base, lamp: [.71, 1.31, 1.72]},
  h1: {build: h1, paint: o => o.mp || 'sand', lamp: [.7, 1.0, 2.2]},
  lr: {build: landrover, paint: o => o.mp || 'green', lamp: [.55, .72, 1.45]},
  dump: {build: dumpTruck, paint: () => 'green', lamp: [.7, .8, 3.1]},
  firetruck: {build: firetruck, paint: () => 'brigade', lamp: [.62,.88,1.5]},
  cane: {build:cane,paint:()=>'reference',lamp:[.88,1.27,5.12]},
  fury: {build:fury,paint:()=>'reference',lamp:[.77,.72,2.83]},
};
