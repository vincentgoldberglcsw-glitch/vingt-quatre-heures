// Full road-game registry, including the models shared with Dylan's track.
import {dressVehicle} from './dress-core.js';
import {DIRT_MODELS} from './dirt-models.js';
export {tyreLettering} from './dress-core.js';
import {lpi800Restart} from './lpi800-restart.js';
import {boxer512,bravo,jaguarXKSS} from './studio-wedges.js';   // 27 Dec 2026: rebuilt; the old files are kept, unused
import {m1Restart} from './m1-restart.js';
import {lm002} from './lm002-restart.js';
import {build as manx} from './manx.js';
import {build as f400} from './f400.js';
import {b507} from './b507-restart.js';
import {p911Restart} from './p911-restart.js';
import {build as p911film} from './p911-film.js';
import {p904Restart} from './p904-restart.js';
import {transporter} from './transporter.js';
import {m250f} from './m250f.js';
import {gullwing} from './gullwing.js';
import {modulo} from './modulo.js';
import {porsche550} from './p550.js';
import {vwpickup} from './vwpickup.js';
import {fiat1100} from './fiat1100.js';
import {enzo} from './enzo.js';
import {miura} from './miura.js';
import {etype} from './etype.js';
import {mclarenf1} from './mclarenf1.js';
import {mazda787b} from './mazda787b.js';
import {w12} from './w12.js';
import {birdcage} from './birdcage.js';
import {sl280} from './sl280.js';
import {c111} from './c111.js';
import {f400a} from './f400a.js';
import {f40} from './f40.js';
import {p4} from './p4.js';
import {xj13} from './xj13.js';
import {dtype} from './dtype.js';
import {stratoszero} from './stratoszero.js';
import {chap2d} from './chap2d.js';
import {p918} from './p918.js';
import {autounion} from './autounion.js';
import {nuvolari} from './nuvolari.js';
import {p330} from './p330.js';
import {gto} from './gto.js';
import {isdera} from './isdera.js';
import {p908} from './p908.js';
import {p906Restart} from './p906-restart.js';
import {carabo} from './carabo-restart.js';
import {c9Restart} from './c9-restart.js';
import {cad66} from './cad66-restart.js';
import {espritRestart} from './esprit-restart.js';
import {e24Restart} from './e24-restart.js';
import {w100Restart} from './w100-restart.js';
import {xk120} from './xk120.js';
import {t87} from './t87-restart.js';
import {db5} from './db5.js';
import {build as phantom} from './phantom.js';
import {conceptc} from './conceptc-restart.js';
import {cw311} from './cw311-restart.js';
import {build as d130} from './d130.js';
import {build as gulf} from './gulf-transporter.js';
import {build as gasTruck} from './gas-truck.js';
import {fleetwood, osceola} from './cadillacs.js';
import {build as greenTruck} from './green-truck.js';
import {swing} from './new-reference.js';
import {bmwe9} from './bmwe9-restart.js';
import {ghibli} from './ghibli-restart.js';
import {bizzarrini as bz} from './bizzarrini.js';
import {lm250} from './f250lm.js';
import {f512s as f512, f512mm as f512m} from './f512-restart.js';
import {gt40Restart} from './gt40-restart.js';
import {p917 as k917} from './p917.js';
import {countachRestart} from './lp400-restart.js';
import {build as toy} from './toy.js';
import {t50} from './t50-restart.js';
import {build as genesis} from './genesis.js';
import {m6gtRestart} from './m6gt-restart.js';

// paint: the model's paint option for one of the game's colour choices. lamp: [x, y, z] of the night glow.
const livery = o => JSON.stringify({base: o.base, factoryGreen: o.factoryGreen, band: o.band, stripe: o.stripe, pin: o.pin, twin: o.twin, nose: o.nose, edge: o.edge, num: o.num, rim: o.rim, gulf6: o.gulf6, helmet: o.helmet, swoop: o.swoop, austria: o.austria, roof: o.roof, sideF: o.sideF, martini: o.martini, logos: o.logos, swirl: o.swirl, bare: o.bare, tail: o.tail, filip: o.filip, aged: o.aged, mouth: o.mouth});   // the racers carry the whole colour scheme
export const OFFROAD = {
  ...DIRT_MODELS,
  lpi800:{build:lpi800Restart,paint:o=>o.mp||'white',lamp:[.66,.46,2.03]},
  lp400:{build:countachRestart,paint:o=>o.mp||'giallo',lamp:[.365,.29,2.10]},
  bravo:{build:bravo,paint:()=>'verde',lamp:[.60,.34,1.94]},
  t50:{build:t50,paint:o=>o.mp||'gelb',lamp:[.72,.57,2.0]},
  genesis:{build:genesis,paint:o=>o.mp||'livery',lamp:[.80,.54,2.12]},
  xkss:{build:jaguarXKSS,paint:o=>({'#0d0e10':'black','#151f3e':'blue'})[o.base]||'brg',lamp:[.49,.62,1.88]},
  m6gt:{build:m6gtRestart,paint:o=>o.base||'cream',lamp:[.64,.42,1.98]},
  m1: {build: m1Restart, paint: o => o.mp || 'orange', lamp: [.53, .407, 2.10]},
  manx: {build: manx, paint: o => o.mp || 'tangerine', lamp: [.437, .83, 1.2]},
  lm002: {build: lm002, paint: o => o.mp || (o.base === '#e8e0c6' ? 'white' : 'red'), lamp: [.706, .99, 2.2]},
  f400: {build: f400, paint: o => o.mp || (o.base === '#5e1418' ? 'rosso' : 'navy'), lamp: [.58, .66, 2.2]},
  p911: {build: p911Restart, paint: o => o.mp || 'yellow', lamp: [.622, .655, 1.80]},
  p911film: {build: p911film, paint: o => o.mp || 'slate', lamp: [.55, .72, 2.05]},   // the storyboard's 911, seen only in the opening film
  b507: {build: b507, paint: o => o.mp || 'navy', lamp: [.63, .64, 1.94]},
  p904: {build: p904Restart, paint: o => o.mp || (o.base === '#c4231a' ? 'red35' : 'olive63'), lamp: [.6, .5, 1.85]},
  transporter: {build: transporter, paint: o => o.mp || 'ferrari', lamp: [.80, .86, 3.95]},
  stratoszero: {build: stratoszero, paint: o => o.mp || 'rame', lamp: [.55, .257, 1.98]},
  gullwing: {build: gullwing, paint: o => o.mp || 'silver', lamp: [.655, .562, 1.90]},
  modulo: {build: modulo, paint: o => o.mp || 'bianco', lamp: [.36, .50, 2.05]},
  p550: {build: porsche550, paint: o => o.mp || 'n17', lamp: [.592, .548, 1.56]},
  vwpickup: {build: vwpickup, paint: o => o.mp || 'cream', lamp: [.560, .775, 2.52]},
  fiat1100: {build: fiat1100, paint: o => o.mp || 'green', lamp: [.565, .775, 1.66]},
  enzo: {build: enzo, paint: o => o.mp || 'rosso', lamp: [.82, .60, 1.95]},
  miura: {build: miura, paint: o => o.mp || 'rosso', lamp: [.62, .62, 1.92]},
  etype: {build: etype, paint: o => o.mp || 'cream', lamp: [.59, .60, 1.80]},
  mclarenf1: {build: mclarenf1, paint: o => o.mp || 'silver', lamp: [.62, .50, 2.02]},
  mazda787b: {build: mazda787b, paint: o => o.mp || 'winner', lamp: [.72, .42, 1.95]},
  w12: {build: w12, paint: o => o.mp || 'black', lamp: [.70, .50, 1.98]},
  birdcage: {build: birdcage, paint: o => o.mp || 'red', lamp: [.57, .50, 1.72]},
  sl280: {build: sl280, paint: o => o.mp || 'grey', lamp: [.700, .614, 2.0]},
  c111: {build: c111, paint: o => o.mp || 'orange', lamp: [.485, .275, 2.23]},
  f400a: {build: f400a, paint: o => o.mp || 'red', lamp: [.55, .62, 2.12]},
  f40: {build: f40, paint: o => o.mp || 'red', lamp: [.74, .56, 1.95]},
  p4: {build: p4, paint: o => o.mp || 'red3', lamp: [.71, .50, 1.80]},
  xj13: {build: xj13, paint: o => o.mp || 'green', lamp: [.71, .56, 1.95]},
  dtype: {build: dtype, paint: o => o.mp || 'ecosse', lamp: [.61, .59, 1.80]},
  m250f: {build: m250f, paint: o => o.mp || 'red', lamp: [.16, .36, 1.90]},
  nuvolari: {build: nuvolari, paint: o => o.mp || 'titan', lamp: [.56, .555, 2.10]},
  autounion: {build: autounion, paint: o => o.mp || 'silver', lamp: [.16, .40, 2.06]},
  p918: {build: p918, paint: o => o.mp || 'hot4', lamp: [.63, .62, 1.88]},
  chap2d: {build: chap2d, paint: o => o.mp || 'white7', lamp: [.66, .51, 1.62]},
  p330: {build: p330, paint: o => o.mp || 'red27', lamp: [.69, .50, 1.80]},
  gto: {build: gto, paint: o => o.mp || 'red', lamp: [.565, .505, 1.86]},
  isdera: {build: isdera, paint: o => o.mp || 'white', lamp: [.59, .60, 1.80]},
  p908: {build: p908, paint: o => o.mp || 'white', lamp: [.69, .43, 1.80]},
  p906: {build: p906Restart, paint: o => o.mp || 'white34', lamp: [.6, .5, 1.9]},
  carabo: {build: carabo, paint: o => o.mp || 'verde', lamp: [.60, .32, 2.15]},
  c9: {build: c9Restart, paint: o => o.mp || 'silver', lamp: [.73, .385, 1.96]},
  p911s: {build: p911Restart, paint: o => o.mp || 'classic', lamp: [.622, .655, 1.80]},
  esprit: {build: espritRestart, paint: o => o.mp || 'yellow', lamp: [.575, .470, 2.08]},
  e24: {build: e24Restart, paint: o => o.mp || 'graphite', lamp: [.49, .604, 2.21]},
  db5: {build: db5, paint: o => o.mp || 'silver', lamp: [.655, .688, 1.90]},
  t87: {build: t87, paint: o => o.mp || 'silver', lamp: [.604, .695, 1.98]},
  xk120: {build: xk120, paint: o => o.mp || 'black', lamp: [.388, .665, 1.77]},
  w100: {build: w100Restart, paint: o => o.mp || 'black', lamp: [.806, .835, 2.56]},
  cad66: {build: cad66, paint: o => o.mp || 'black', lamp: [.812, .68, 2.5]},
  phantom: {build: phantom, paint: () => 'burgundy', lamp: [.45, 1.0, 2.3]},
  conceptc: {build: conceptc, paint: o => o.mp || 'titan', lamp: [.55, .57, 2.12]},
  bb: {build: boxer512, paint: o => o.mp || 'rosso', lamp: [.46, .34, 2.30]},
  cw311: {build: cw311, paint: o => o.mp || 'weiss', lamp: [.56, .5, 1.92]},
  gulf: {build: gulf, paint: () => 'gulf', lamp: [.8, 1.0, 5.3]},
  gas: {build: gasTruck, paint: () => 'white', lamp: [.8, .9, 4.2]},
  fleetwood: {build:fleetwood,paint:()=> 'jet-black',lamp:[.825,.71,2.86]},
  osceola: {build:osceola,paint:()=> 'forest-green',lamp:[.595,1.20,.39]},
  swing: {build:swing,paint:()=>'reference',lamp:[.566,.775,1.75]},
  bmwe9: {build:bmwe9,paint:o=>o.mp||'turkis',lamp:[.57,.55,2.04]},
  greentruck: {build: greenTruck, paint: () => 'green-silver', lamp: [.78,1.03,3.20]},
  d130: {build: d130, paint: o => o.mp || 'green', lamp: [.6, .88, 2.2]},
  ghibli: {build: ghibli, paint: o => o.mp || 'oro', lamp: [.57, .40, 2.12]},
  bz: {build: bz, paint: o => o.mp || 'notte', lamp: [.64, .55, 1.98]},
  lm250: {build: lm250, paint: o => o.mp || (o.stripe ? 'stripe' : o.base === '#e8c21e' ? 'giallo' : 'corsa'), lamp: [.59, .45, 1.88]},
  f512m: {build: f512m, paint: livery, lamp: [.74, .50, 1.86]},
  f512: {build: f512, paint: livery, lamp: [.76, .52, 1.86]},
  gt40: {build: gt40Restart, paint: o => o.mp || 'gulf', lamp: [.625, .49, 1.86]},
  k: {build: k917, paint: livery, lamp: [.74, .43, 1.88]},
  o: {build: k917, paint: o => livery({...o, tail: 'o'}), lamp: [.74, .43, 1.88]},
  lh: {build: k917, paint: o => livery({...o, tail: 'lh'}), lamp: [.74, .43, 1.88]},
  toy: {build: toy, paint: o => o.mp || 'cast', lamp: [.3, .55, 2.0]},
  lhs: {build: k917, paint: o => livery({...o, tail: 'lhs'}), lamp: [.74, .43, 1.88]},
};

export function dressOffroad(key, o, env) {
  return dressVehicle(key, OFFROAD[key], o, env);
}
