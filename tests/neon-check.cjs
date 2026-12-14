/* JAZZ BOULEVARD (neon) playability checks: plunger launch, all 5 primary targets reachable and return cleanly,
   plus real left & right flipper shots. Usage: node tests/neon-check.cjs */
require('../engine.js'); require('../tables.js'); require('../tables/quest.js'); require('../tables/spy.js'); require('../tables/frenzy.js'); require('../tables/bionic.js'); require('../tables/classicblue.js'); require('../tables/skydeck.js'); require('../designs.js');
const P = globalThis.Pin, def = P.TABLES.find((d) => d.id === 'neon');
let fail = 0;
const report = (ok, msg) => { if (!ok) fail++; console.log((ok ? 'PASS ' : 'FAIL ') + msg); };
const STEP = 1 / 480;

// 1. plunger launch
{
  const tb = def.build(), w = new P.World(tb), b = w.addBall(562, 950, 0, -2400);
  let minY = 1e9, inField = false, tIn = -1;
  for (let i = 0; i < 960; i++) {
    w.step();
    if (!w.balls.includes(b)) break;
    minY = Math.min(minY, b.y);
    if (b.y < 260 && b.x < 545 && !inField) { inField = true; tIn = i * STEP; }
  }
  report(minY < 260 && inField, `plunger: minY=${Math.round(minY)} enteredField=${inField} at t=${tIn.toFixed(2)}s`);

  const tb2 = def.build(), w2 = new P.World(tb2), b2 = w2.addBall(562, 950, 0, -2400);
  for (let i = 0; i < 480 * 8 && w2.balls.includes(b2); i++) w2.step();
  report(!w2.balls.includes(b2) || b2.y > 120, `plunger: after 8s ball y=${w2.balls.includes(b2) ? Math.round(b2.y) : 'drained'}`);
}

// 2. target / pocket / bank reachability from lower-playfield grid
const grid = [];
for (const y of [660, 720, 780]) {
  for (let x = 150; x <= 430; x += 35) {
    if ((x < 175 && y > 740) || (x > 390 && y > 740)) continue;
    grid.push([x, y]);
  }
}
const speeds = [1400, 1700, 2000];
const T = (name, aim, entered) => ({ name, aim, entered });
const targets = [
  T('LEFT ORBIT SPINNER', [54, 285], (b) => b.x < 92 && b.y < 290),
  T('BACKSTAGE SUBWAY SCOOP', [88, 492], (b, w) => b.cap === w.t.tunnels[0].saucer),
  T('CENTER ENCORE SCOOP', [278, 438], (b, w) => b.cap === w.t.saucers.find((s) => !s.tunnelTo)),
  T('4-BEAT DROP BANK (right angled)', [470, 474], (b, w) => w.t.segs.some((s) => s.kind === 'drop' && s.group === 'notes' && !s.up)),
  T('BRASS STANDUP BANK (left angled)', [102, 591], (b, w) => w.t.segs.some((s) => s.kind === 'stand' && s.group === 'brass' && s.flash > 0)),
];

for (const tg of targets) {
  const per = [];
  let exits = 0, hitsAll = 0, stuck = 0, slow = 0, e = null;
  for (const [sx, sy] of grid) {
    let hits = 0, tries = 0;
    for (const sp of speeds) {
      const base = Math.atan2(tg.aim[1] - sy, tg.aim[0] - sx);
      for (let da = -0.1; da <= 0.1001; da += 0.025) {
        tries++;
        const tb = def.build(), w = new P.World(tb), a = base + da;
        const b = w.addBall(sx, sy, Math.cos(a) * sp, Math.sin(a) * sp);
        let entered = false, tEnter = 0, done = false;
        for (let i = 0; i < 480 * 12 && w.balls.includes(b); i++) {
          w.step();
          if (!entered && tg.entered(b, w)) { entered = true; tEnter = i * STEP; hits++; hitsAll++; }
          if (entered && !b.cap && b.y > 600 && i * STEP - tEnter > 0.05) { exits++; slow = Math.max(slow, i * STEP - tEnter); done = true; break; }
          if (entered && i * STEP - tEnter >= 8) break;
          if (!entered && i * STEP > 3) break;
        }
        if (entered && !done && w.balls.includes(b) && (() => {
          let still = 0, px = b.x, py = b.y;
          for (let j = 0; j < 480 * 14 && w.balls.includes(b); j++) {
            w.step();
            if (b.y > 600) return false;
            if (j % 480 === 0) {
              if (Math.hypot(b.x - px, b.y - py) < 8 && !b.cap) still++;
              else still = 0;
              px = b.x; py = b.y;
              if (still >= 3) return true;
            }
          }
          return w.balls.includes(b) && b.y <= 600;
        })()) {
          stuck++;
          e = [sx, sy, sp, da.toFixed(2), Math.round(b.x), Math.round(b.y)];
        } else if (entered && !done) {
          exits++;
        }
      }
    }
    per.push({ sx, sy, hits, tries });
  }
  per.sort((p, q) => q.hits - p.hits);
  const best = per.slice(0, 8);
  const rate = best.reduce((s, p) => s + p.hits, 0) / best.reduce((s, p) => s + p.tries, 0);
  report(
    rate >= 0.15 && stuck === 0,
    `${tg.name}: best-8-starts ${(100 * rate).toFixed(0)}% (all grid ${hitsAll}/${grid.length * speeds.length * 9}); best starts ${best.slice(0, 3).map((p) => p.sx + ',' + p.sy + ':' + p.hits + '/' + p.tries).join(' ')}; returned ${exits}/${hitsAll}, slowest ${slow.toFixed(1)}s, not-returned ${stuck}${stuck ? ' e.g. ' + JSON.stringify(e) : ''}`
  );
}

// 3. real flipper shots (left main flipper = index 0, right main flipper = index 1)
{
  for (const side of [0, 1]) {
    const name = side ? 'right flipper' : 'left flipper', feat = {};
    let shots = 0, upper = 0;
    for (const d of [20, 35, 50, 65]) {
      for (const delay of [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.4]) {
        const tb = def.build(), w = new P.World(tb), f = tb.flippers[side];
        const b = w.addBall(f.x + f.side * d * Math.cos(f.rest), f.y + d * Math.sin(f.rest) - 11.5, 0, 0);
        const got = new Set(); let minY = 1e9;
        for (let i = 0; i < 480 * 6 && w.balls.includes(b); i++) {
          const tt = i * STEP;
          f.pressed = tt >= delay && tt < delay + 0.3;
          w.step();
          minY = Math.min(minY, b.y);
          if (b.cap === tb.tunnels[0].saucer) got.add('subway scoop');
          else if (b.cap) got.add('encore saucer');
          if (b.x < 92 && b.y < 290) got.add('left orbit');
          if (b.y < 140) got.add('top lanes');
          if (tb.segs.some((s) => s.kind === 'drop' && s.group === 'notes' && !s.up)) got.add('4-beat drop');
          if (tb.segs.some((s) => s.kind === 'stand' && s.group === 'brass' && s.flash > 0)) got.add('brass standup');
        }
        shots++;
        if (minY < 450) upper++;
        for (const k of got) feat[k] = (feat[k] || 0) + 1;
      }
    }
    report(upper / shots > 0.35, `${name}: ${upper}/${shots} shots reach the upper field; features ${JSON.stringify(feat)}`);
  }
}

console.log(fail ? `${fail} FAILED` : 'ALL PASSED');
process.exit(fail ? 1 : 0);
