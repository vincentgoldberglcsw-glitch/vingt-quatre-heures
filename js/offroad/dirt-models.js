// Dylan's desk only instantiates these models. Keep road-only builders out of its imports.
import {build as sherp} from './sherp.js';
import {build as h1} from './h1.js';
import {build as firetruck} from './firetruck.js';
import {build as landrover} from './landrover.js';
import {build as dumpTruck} from './dump-truck.js';
import {cane,fury} from './new-reference.js';

export const DIRT_MODELS = {
  sherp: {build: sherp, paint: o => o.base, lamp: [.71, 1.31, 1.72]},
  h1: {build: h1, paint: o => o.mp || 'sand', lamp: [.7, 1.0, 2.2]},
  lr: {build: landrover, paint: o => o.mp || 'green', lamp: [.55, .72, 1.45]},
  dump: {build: dumpTruck, paint: () => 'green', lamp: [.7, .8, 3.1]},
  firetruck: {build: firetruck, paint: () => 'brigade', lamp: [.62,.88,1.5]},
  cane: {build:cane,paint:()=>'reference',lamp:[.88,1.27,5.12]},
  fury: {build:fury,paint:()=>'reference',lamp:[.77,.72,2.83]},
};
