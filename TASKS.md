# TASKS — Table 11: `SKY DECK PRO` (True 2-Floor Playable Pinball Architecture) [Antigravity-planned]

## Goal
Copy `CLASSIC BLUE PRO` into a brand-new Table 11 (`SKY DECK PRO`, `id: 'skydeck'`) and replace the full loop track with a **true, physically playable 2nd Floor (Upper Playfield Deck)** with its own dual flippers, bumpers, drop bank, spinner, slingshots, `SKY LOCK` multiball saucer, and seamless ball transitions between Floor 0 and Floor 1 (including simultaneous Dual-Floor Multiball!). Keep all existing 10 tables 100% intact.

## Part 1: Multi-Floor Engine, Audio & 3D/2D Rendering
1. **`tables.js` (`TB`):**
   - Initialize `this.upperDecks = [];` in `TB.constructor`.
   - Propagate `floor: (o && o.floor) || 0` on `wall`, `post`, `bumper`, `mover`, `flipper`, `sling` (accept optional 4th arg `o`), `bank` (drop walls + backing walls), `spinner`, `rollover` (optional 6th arg `o`), `saucer`, `boost`, `magnet`, `kickback`, and `ramp` (`floor` + `toFloor: (o && o.toFloor) || 0`).
   - Add `upperDeck(def)` helper pushing `{ floor: 1, h: def.h || 76, pts: def.pts, col: def.col || '#00e5ff', dropY: def.dropY || 540, dropHoles: def.dropHoles || [], label: def.label || 'SKY DECK' }`.
2. **`designs.js` (`track` / `tunnel`):**
   - Support `toFloor: o.toFloor || 0` and `floor: o.floor || 0` on `track(t, o)`: when `o.toFloor === 1`, `rp.height(u)` climbs monotonically from `0` to `o.height` (`o.height * Math.sin(u * Math.PI * 0.5)`).
   - Support optional `toFloor` / `toZ` on `tunnel(...)` / `saucer.tunnelTo` so a lower-floor saucer can teleport a ball directly UP onto Floor 1!
3. **`engine.js` (`World`):**
   - Give every ball `floor: (o && o.floor) || 0`, `z: (o && o.z) || 0`, `vz: 0`.
   - Layer isolation: in `collide`, `sensors`, `boosts`, `magnets`, `kickbacks`, `saucer pull`, and `ball-vs-ball`, interact ONLY with objects/balls on the same `floor` (`(obj.floor || 0) === (b.floor || 0)`).
   - Ramp transition (`capStep`): when `b.rampT >= 1` and `rp.toFloor`, set `b.floor = rp.toFloor; b.z = rp.toFloor ? (rp.maxHeight || 76) : 0; b.vz = 0;` and emit `'floorUp'`.
   - Tunnel transition (`capStep`): when `s.tunnelTo` has `toFloor != null`, set `b.floor = s.tunnelTo.toFloor; b.z = b.floor ? (s.tunnelTo.toZ || 76) : 0; b.vz = 0;` and emit `'floorUp'` if ascending.
   - Upper-deck drop back down to Floor 0 (`step`): when `!b.cap && b.floor === 1`, check matching `upperDeck` (`dk`): if `b.y > dk.dropY` or inside `dk.dropHoles`, switch `b.floor = 0; b.z = dk.h; b.vz = -140;` clamp `b.vx` gently, and emit `'floorDrop'`. Animate smooth gravity fall `b.z -> 0` on Floor 0 and emit `'floorLand'`.
4. **`audio.js` & `game.js`:**
   - Add `SFX.floorUp()`, `SFX.floorDrop()`, `SFX.floorLand()`.
   - Handle `'floorUp'` (`+5,000`, `SKY DECK! · 2X POINTS` callout, cyan/gold burst), `'floorDrop'`, `'floorLand'`.
   - Award **2X points** for hits when the triggering ball is on `b.floor === 1`.
   - Ensure `game.js` stuck guard handles `b.floor === 1` cleanly (kicks gently toward upper deck center/flippers).
5. **`render3d.js` & `render.js`:**
   - Support `tb.artId || tb.id` for playfield artwork lookup (so Table 11 can cleanly share `classicblue` playfield art without bloating `artwork-data.js`).
   - Render `tb.upperDecks` in 3D as a gleaming translucent sapphire glass playfield (`opacity: 0.26`, `depthWrite: false`), glowing neon perimeter rails, 4 chrome support pillars, and glowing `SKY DECK 2X` floor insert.
   - Elevate all `floor === 1` walls, bumpers, posts, slings, drop banks, standups, spinners, rollovers, saucers, and **2nd-floor glowing cyan flippers** by `+deckH` in Three.js Y!
   - Render ball elevation `b.floor ? deckH : (b.z || 0)` plus a subtle glowing cyan halo underneath any ball on Floor 1 for crisp depth perception.
   - Render 2nd floor cleanly in `render.js` 2D fallback (translucent glass deck + layered Floor 1 elements + larger haloed Floor 1 balls).

## Part 2: Table 11 (`SKY DECK PRO` — `tables/skydeck.js`) & Tests
- Copy `CLASSIC BLUE PRO` lower layout (`floor: 0`), replace full loop with **Express `SKY RAMP`** (`(392,372) -> Floor 1`) + **`HYPER TELEPORT` Scoop** (`(468,392) -> Floor 1`).
- Build full playable **Floor 2 (`SKY DECK`, `h: 76`)** at `x = 122..442, y = 148..540`:
  - Dual responsive 2nd-floor flippers (`(210, 498)` & `(354, 498)`, `len: 56`, `floor: 1`)
  - 2 Upper Sky Pop Bumpers (`floor: 1`), `SKY LOCK` Multiball Saucer (`floor: 1`), `S-K-Y` 3-Drop Bank (`floor: 1`), Right Glass Orbit `TURBO SPINNER` (`floor: 1`), Twin Upper Mini-Slings (`floor: 1`), and Crown 3D Sapphire Prism.
- Wire into `designs.js`, `index.html` (`01 — 11`), `render.js`, `render3d.js`, `tools/overlay.cjs`, and all test suites + create `tests/skydeck-check.cjs` testing BOTH floors, ramp ascent, teleport ascent, Floor 2 flipper shots, Floor 2 drop-down back to Floor 0, dual-floor multiball ball separation, Kickback, and 0 traps on BOTH Floor 0 and Floor 1!
