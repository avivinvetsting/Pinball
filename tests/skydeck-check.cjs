/* SKY DECK PRO (Table 11) dual-floor playability, trap-scan, ramp/teleport ascent, Floor 2 flippers,
   drop-down, multiball isolation, kickback, spinner, and Floor 0 flipper checks.
   Usage: node tests/skydeck-check.cjs */
require('../engine.js');
require('../tables.js');
require('../tables/quest.js');
require('../tables/spy.js');
require('../tables/frenzy.js');
require('../tables/bionic.js');
require('../tables/classicblue.js');
require('../tables/skydeck.js');
require('../designs.js');

const P = globalThis.Pin;
const def = P.TABLES.find((d) => d.id === 'skydeck');
let fail = 0;
const report = (ok, msg) => { if (!ok) fail++; console.log((ok ? 'PASS ' : 'FAIL ') + msg); };
const STEP = 1 / 480;

function segDist(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy || 1e-6;
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / l2));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}
function pointInPoly(x, y, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
    if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / ((yj - yi) || 1e-9) + xi)) inside = !inside;
  }
  return inside;
}
function isSolidFloor0(tb, x, y) {
  if (y < 300 && Math.hypot(x - 300, y - 300) >= 269.5) return true;
  if (x <= 30.5 || x >= 534.5) return true;
  for (const c of tb.circles) if ((c.floor || 0) === 0 && Math.hypot(x - c.x, y - c.y) < c.r + 10.5) return true;
  for (const s of tb.segs) if ((s.floor || 0) === 0 && (s.kind !== 'drop' || s.up) && segDist(x, y, s.x1, s.y1, s.x2, s.y2) < 10.5) return true;
  for (const sl of tb.slings) if ((sl.floor || 0) === 0 && pointInPoly(x, y, sl.p)) return true;
  for (const rb of tb.rubbers || []) if ((rb.floor || 0) === 0 && pointInPoly(x, y, rb.p)) return true;
  for (const st of tb.structures || []) if (pointInPoly(x, y, st.pts)) return true;
  return false;
}
function isSolidFloor1(tb, x, y) {
  const dk = tb.upperDecks[0];
  if (!pointInPoly(x, y, dk.pts)) return true;
  if (pointInPoly(x, y, [[126, 256], [146, 268], [162, 356], [126, 372]])) return true;
  if (pointInPoly(x, y, [[380, 344], [380, 266], [370, 240], [380, 234], [390, 264], [390, 344]])) return true;
  for (const c of tb.circles) if (c.floor === 1 && Math.hypot(x - c.x, y - c.y) < c.r + 10.5) return true;
  for (const s of tb.segs) if (s.floor === 1 && (s.kind !== 'drop' || s.up) && segDist(x, y, s.x1, s.y1, s.x2, s.y2) < 10.5) return true;
  for (const sl of tb.slings) if (sl.floor === 1 && pointInPoly(x, y, sl.p)) return true;
  for (const rb of tb.rubbers || []) if (rb.floor === 1 && pointInPoly(x, y, rb.p)) return true;
  return false;
}

// 1. Plunger launch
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

// 1b. Plunger Multi-Speed No-Direct-Outlane-Drain & Top-Arch Gate Check (kickbacks disabled)
{
  const plungerSpeeds = [-1350, -1500, -1650, -1800, -2000, -2300, -2600];
  const gateSpeeds = new Set([-1500, -1650, -1800, -2000, -2300, -2600]);
  const bad = [], missedUpper = [];
  let leftBypass = 0;
  for (const vy of plungerSpeeds) {
    let hitBumper = false, hitUpperAction = false;
    const tb = def.build(), w = new P.World(tb, {
      event: (type, obj) => {
        if (type === 'bumper') { hitBumper = true; hitUpperAction = true; }
        if (type === 'saucer' || (type === 'rollover' && obj && obj.group === 'top')) hitUpperAction = true;
      },
    });
    for (const kb of tb.kickbacks || []) kb.armed = false;
    const b = w.addBall(562.5, 954, 0, vy);
    let reachedMain = false, bypassed = false;
    for (let i = 0; i < 480 * 5 && w.balls.includes(b); i++) {
      w.step();
      if (!hitUpperAction && ((b.x < 150 && b.y < 160) || (i < 480 * 1.2 && b.x < 100))) bypassed = true;
      if (!reachedMain && ((b.x > 160 && b.x < 410 && b.y > 760) || hitBumper)) reachedMain = true;
      if (!reachedMain && b.x < 56 && b.y > 700) { bad.push(vy); break; }
    }
    if (gateSpeeds.has(vy)) {
      if (!hitUpperAction) missedUpper.push(vy);
      if (bypassed) leftBypass++;
    }
  }
  report(bad.length === 0, `plunger multi-speed no-direct-outlane: ${bad.length}/${plungerSpeeds.length} direct outlane drains${bad.length ? ' at ' + bad.join(',') : ''}`);
  report(missedUpper.length === 0 && leftBypass === 0, `plunger top-arch gate sweep: ${gateSpeeds.size - missedUpper.length}/${gateSpeeds.size} hit top/bumpers, leftBypass=${leftBypass}${missedUpper.length ? ' missed ' + missedUpper.join(',') : ''}`);
}

// 2. Floor 0 reachability + return check (including SKY RAMP -> floor 1 & SKY TELEPORT -> floor 1)
{
  const grid = [];
  for (const y of [660, 720, 780]) {
    for (let x = 150; x <= 430; x += 35) {
      if ((x < 175 && y > 740) || (x > 390 && y > 740)) continue;
      grid.push([x, y]);
    }
  }
  const speeds = [1400, 1700, 2000];
  const T = (name, aim, entered, opts) => Object.assign({ name, aim, entered }, opts || {});
  const targets = [
    T('LEFT ORBIT SPINNER', [54, 338], (b) => b.floor === 0 && b.x < 88 && b.y < 300),
    T('SKY BUMPER (Floor 0)', [282, 301], (b, w, ev) => (ev.bumper || 0) > 0),
    T('PRO DROP BANK (left angled)', [84, 503], (b, w) => w.t.segs.some((s) => s.kind === 'drop' && s.group === 'pro' && !s.up)),
    T('10X STANDUP BANK (right angled)', [481, 515], (b, w) => w.t.segs.some((s) => s.kind === 'stand' && s.group === '10x' && s.flash > 0)),
    T('SKY RAMP -> FLOOR 1', [392, 372], (b) => b.floor === 1, { ascent: true }),
    T('SKY TELEPORT -> FLOOR 1', [468, 392], (b) => b.floor === 1, { ascent: true }),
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
          const ev = {};
          const tb = def.build(), w = new P.World(tb, { event: (type) => { ev[type] = (ev[type] || 0) + 1; } }), a = base + da;
          const b = w.addBall(sx, sy, Math.cos(a) * sp, Math.sin(a) * sp);
          let entered = false, tEnter = 0, done = false;
          for (let i = 0; i < 480 * 14 && w.balls.includes(b); i++) {
            w.step();
            if (!entered && tg.entered(b, w, ev)) { entered = true; tEnter = i * STEP; hits++; hitsAll++; }
            if (entered && !b.cap && b.floor === 0 && b.y > 600 && i * STEP - tEnter > 0.05) {
              exits++; slow = Math.max(slow, i * STEP - tEnter); done = true; break;
            }
            if (entered && i * STEP - tEnter >= 10) break;
            if (!entered && i * STEP > 3.5) break;
          }
          if (entered && !done && w.balls.includes(b) && (() => {
            let still = 0, px = b.x, py = b.y;
            for (let j = 0; j < 480 * 14 && w.balls.includes(b); j++) {
              w.step();
              if (b.floor === 0 && b.y > 600) return false;
              if (j % 480 === 0) {
                if (Math.hypot(b.x - px, b.y - py) < 8 && !b.cap) still++;
                else still = 0;
                px = b.x; py = b.y;
                if (still >= 3) return true;
              }
            }
            return w.balls.includes(b) && (b.floor === 1 || b.y <= 600);
          })()) {
            stuck++;
            e = [sx, sy, sp, da.toFixed(2), b.floor, Math.round(b.x), Math.round(b.y)];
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
}

// 3. Floor 1 Gameplay Tests: Floor 1 Flippers, Sky Bumpers, S-K-Y Bank, SKY LOCK Saucer, SKY SPINNER, Drop-Down, Multiball Isolation
{
  const tbCheck = def.build();
  report(tbCheck.flippers.length === 4 && tbCheck.flippers[2].floor === 1 && tbCheck.flippers[3].floor === 1,
    `floor1 flippers: count=${tbCheck.flippers.length} upper=[${tbCheck.flippers[2].x},${tbCheck.flippers[2].y}] & [${tbCheck.flippers[3].x},${tbCheck.flippers[3].y}]`);

  // 3a. Floor 1 Left & Right Flipper shots hit upper features
  const allFeat = {};
  for (const side of [2, 3]) {
    const name = side === 3 ? 'floor1 right flipper' : 'floor1 left flipper';
    const feat = {};
    let shots = 0, upper = 0;
    for (const d of [14, 24, 34, 44]) {
      for (const delay of [0, 0.04, 0.08, 0.12, 0.16, 0.22]) {
        const ev = {};
        const tb = def.build(), w = new P.World(tb, { event: (type) => { ev[type] = (ev[type] || 0) + 1; } });
        const f = tb.flippers[side];
        const b = w.addBall(f.x + f.side * d * Math.cos(f.rest), f.y + d * Math.sin(f.rest) - 11.5, 0, 0, { floor: 1, z: 76 });
        const got = new Set(); let minY = 1e9;
        for (let i = 0; i < 480 * 4 && w.balls.includes(b) && b.floor === 1; i++) {
          const tt = i * STEP;
          f.pressed = tt >= delay && tt < delay + 0.28;
          w.step();
          if (b.floor === 1) minY = Math.min(minY, b.y);
          if (b.cap && b.cap.floor === 1) got.add('sky lock');
          if (ev.bumper) got.add('sky bumpers');
          if (ev.spin) got.add('sky spinner');
          if (tb.segs.some((s) => s.kind === 'drop' && s.group === 'sky' && !s.up)) got.add('sky bank');
        }
        shots++;
        if (minY < 340) upper++;
        for (const k of got) { feat[k] = (feat[k] || 0) + 1; allFeat[k] = (allFeat[k] || 0) + 1; }
      }
    }
    report(upper / shots > 0.35, `${name}: ${upper}/${shots} shots reach upper deck top; features ${JSON.stringify(feat)}`);
  }
  report(
    (allFeat['sky bumpers'] || 0) > 0 && (allFeat['sky bank'] || 0) > 0 && (allFeat['sky lock'] || 0) > 0,
    `floor1 flipper reach: bumpers=${allFeat['sky bumpers'] || 0} skyBank=${allFeat['sky bank'] || 0} skyLock=${allFeat['sky lock'] || 0} spinner=${allFeat['sky spinner'] || 0}`
  );

  // 3b. Floor 1 SKY SPINNER test (>= 3 spins)
  {
    let spins = 0;
    const tb = def.build(), w = new P.World(tb, { event: (type) => { if (type === 'spin') spins++; } });
    w.addBall(414, 370, 0, -1100, { floor: 1, z: 76 });
    for (let i = 0; i < 480 * 2; i++) w.step();
    report(spins >= 3, `FLOOR 1 SKY SPINNER: spins=${spins}`);
  }

  // 3c. Floor 1 drop-down test (floor 1 -> floor 0 past dropY: 536, emits floorDrop & floorLand, z === 0)
  {
    const ev = [];
    const tb = def.build(), w = new P.World(tb, { event: (type) => ev.push(type) });
    const b = w.addBall(282, 515, 0, 260, { floor: 1, z: 76 });
    let minZAfterLand = null;
    for (let i = 0; i < 480 * 3 && w.balls.includes(b); i++) {
      w.step();
      if (ev.includes('floorLand') && minZAfterLand === null) minZAfterLand = b.z;
    }
    report(
      b.floor === 0 && ev.includes('floorDrop') && ev.includes('floorLand') && minZAfterLand === 0,
      `floor1 drop-down: floor=${b.floor} floorDrop=${ev.includes('floorDrop')} floorLand=${ev.includes('floorLand')} zAtLand=${minZAfterLand}`
    );
  }

  // 3d. Dual-Floor Multiball isolation test (Floor 0 & Floor 1 balls at exact same (x,y) do NOT collide)
  {
    let hits = 0;
    const tb = def.build(), w = new P.World(tb, { event: (type) => { if (type === 'hit') hits++; } });
    const b0 = w.addBall(282, 340, 200, 0, { floor: 0, z: 0 });
    const b1 = w.addBall(282, 340, -200, 0, { floor: 1, z: 76 });
    for (let i = 0; i < 60; i++) w.step();
    report(
      hits === 0 && b0.floor === 0 && b1.floor === 1 && b0.vx > 180 && b1.vx < -180,
      `dual-floor isolation: hits=${hits} b0.vx=${Math.round(b0.vx)} b1.vx=${Math.round(b1.vx)}`
    );
  }
}

// 4. Dual-Floor Grid Trap Scans
// 4a. Floor 0 Trap Scan (x=30..535 step 25, y=40..840 step 25)
{
  const ref = def.build();
  const traps = [];
  let tested = 0;
  for (let x = 30; x <= 535; x += 25) {
    for (let y = 40; y <= 840; y += 25) {
      if (isSolidFloor0(ref, x, y)) continue;
      tested++;
      const tb = def.build(), w = new P.World(tb);
      const b = w.addBall(x, y, 0, 0, { floor: 0, z: 0 });
      for (let i = 0; i < 480 * 8 && w.balls.includes(b); i++) w.step();
      if (w.balls.includes(b) && !b.cap && b.floor === 0 && b.y < 860 && Math.hypot(b.vx, b.vy) < 15) {
        let px = b.x, py = b.y;
        for (let j = 0; j < 480 && w.balls.includes(b); j++) w.step();
        if (w.balls.includes(b) && !b.cap && b.floor === 0 && b.y < 860 && Math.hypot(b.vx, b.vy) < 15 && Math.hypot(b.x - px, b.y - py) < 8) {
          traps.push({ start: [x, y], end: [Math.round(b.x), Math.round(b.y)], spd: Math.round(Math.hypot(b.vx, b.vy)) });
        }
      }
    }
  }
  report(traps.length === 0, `floor0 trap-scan: ${tested} spots tested, ${traps.length} traps${traps.length ? ' e.g. ' + JSON.stringify(traps.slice(0, 5)) : ''}`);
}

// 4b. Floor 1 Trap Scan (x=136..428 step 18, y=162..510 step 18 inside Upper Deck)
{
  const ref = def.build();
  const traps = [];
  let tested = 0;
  for (let x = 136; x <= 428; x += 18) {
    for (let y = 162; y <= 510; y += 18) {
      if (isSolidFloor1(ref, x, y)) continue;
      tested++;
      const tb = def.build(), w = new P.World(tb);
      const b = w.addBall(x, y, 0, 0, { floor: 1, z: 76 });
      for (let i = 0; i < 480 * 8 && w.balls.includes(b); i++) w.step();
      if (w.balls.includes(b) && !b.cap && b.floor === 1 && Math.hypot(b.vx, b.vy) < 15) {
        let px = b.x, py = b.y;
        for (let j = 0; j < 480 && w.balls.includes(b); j++) w.step();
        if (w.balls.includes(b) && !b.cap && b.floor === 1 && Math.hypot(b.vx, b.vy) < 15 && Math.hypot(b.x - px, b.y - py) < 8) {
          traps.push({ start: [x, y], end: [Math.round(b.x), Math.round(b.y)], spd: Math.round(Math.hypot(b.vx, b.vy)) });
        }
      }
    }
  }
  report(traps.length === 0, `floor1 trap-scan: ${tested} spots tested, ${traps.length} traps${traps.length ? ' e.g. ' + JSON.stringify(traps.slice(0, 5)) : ''}`);
}

// 5. Left Outlane Kickback Save Test
{
  const ev = [];
  const tb = def.build(), w = new P.World(tb, { event: (type) => ev.push(type) });
  const kb = tb.kickbacks[0];
  const armedBefore = kb.armed;
  const b = w.addBall(38, 740, 0, 320);
  let minY = 1e9, hitRightOutlane = false;
  for (let i = 0; i < 480 * 3 && w.balls.includes(b); i++) {
    w.step();
    minY = Math.min(minY, b.y);
    if (b.x > 509 && b.y > 700) hitRightOutlane = true;
  }
  report(
    armedBefore && ev.includes('kickback') && minY < 450 && !hitRightOutlane && kb.armed === false,
    `kickback: fired=${ev.includes('kickback')} minY=${Math.round(minY)} rightOutlane=${hitRightOutlane} armedAfter=${kb.armed}`
  );
}

// 6. Real Floor 0 Left & Right Flipper Shots
{
  for (const side of [0, 1]) {
    const name = side ? 'floor0 right flipper' : 'floor0 left flipper', feat = {};
    let shots = 0, upper = 0;
    for (const d of [20, 35, 50, 65]) {
      for (const delay of [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.4]) {
        const ev = {};
        const tb = def.build(), w = new P.World(tb, { event: (type) => { ev[type] = (ev[type] || 0) + 1; } }), f = tb.flippers[side];
        const b = w.addBall(f.x + f.side * d * Math.cos(f.rest), f.y + d * Math.sin(f.rest) - 11.5, 0, 0);
        const got = new Set(); let minY = 1e9;
        for (let i = 0; i < 480 * 6 && w.balls.includes(b); i++) {
          const tt = i * STEP;
          f.pressed = tt >= delay && tt < delay + 0.3;
          w.step();
          if (b.floor === 0) minY = Math.min(minY, b.y);
          if (b.floor === 1) got.add('sky deck L2');
          if (b.cap === tb.ramps[0]) got.add('sky ramp');
          else if (b.cap === tb.tunnels[0].saucer) got.add('sky teleport');
          if (b.floor === 0 && b.x < 88 && b.y < 300) got.add('left orbit');
          if (ev.bumper) got.add('bumpers');
          if (tb.segs.some((s) => s.kind === 'drop' && s.group === 'pro' && !s.up)) got.add('pro bank');
          if (tb.segs.some((s) => s.kind === 'stand' && s.group === '10x' && s.flash > 0)) got.add('10x standup');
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
