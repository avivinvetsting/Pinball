/* Table 11: SKY DECK PRO — True 2-Floor Playable Pinball with Transparent Sapphire Glass Upper Deck (2X Points),
   4 Flippers, Express SKY RAMP, SKY TELEPORT Scoop, S-K-Y Drop Bank, SKY LOCK Multiball & LASER SAVE Kickback. */
(function (P) {
  'use strict';
  const make = (...a) => P.kit.make(...a);
  const track = (...a) => P.kit.track(...a);
  const M = (x) => 565 - x;

  function skydeck() {
    const t = make('skydeck', 'SKY DECK PRO', {
      g: 950,
      music: { root: 50, tempo: 122, scale: [0, 3, 5, 7, 10, 12], wave: 'sawtooth' },
      theme: {
        bg1: '#071b4d', bg2: '#050e29', rail: '#d8f4ff', glow: '#00f2ff',
        glow2: '#ffcf5a', cap: '#00aaff', lamp: '#ffe066', ramp: '#00f2ff',
      },
      labels: {
        drop: 'SKY TARGETS', stand: 'HYPER 10X', saucer: 'SKY LOCK',
        ramp: 'SKY RAMP', bump: 'SKY BUMPER',
      },
    });
    t.artId = 'classicblue';
    P.baseTable(t);

    /* ==================== FLOOR 0: LOWER PLAYFIELD ==================== */
    /* Top 1-2-3 Rollover Lanes */
    t.topLanes([234, 282, 330], 98);

    /* Top-Arch One-Way Gate: deflects fast plunger / multiball auto-launches down into Top 1-2-3 & Pop Bumpers while letting Left Orbit shots pass cleanly through */
    t.wall(210, 30, 162, 122, { oneWay: true, nx: 0.89, ny: 0.46, e: 0.55 });

    /* Sweeping Left Outer Orbit & High-Speed Spinner */
    const orbitIslandL = [
      [88, 342], [84, 240], [108, 162], [156, 116],
      [170, 130], [130, 174], [110, 244], [114, 342], [88, 342],
    ];
    t.poly(orbitIslandL, { e: 0.38 });
    t.post(88, 342, 3); t.post(114, 342, 3); t.post(163, 123, 3);
    t.spinner(20, 338, 88, 338, { col: '#00f2ff' });

    /* 3 Classic Pop Bumpers */
    t.bumper(227, 214, 19, { kick: 640 });
    t.bumper(338, 214, 19, { kick: 640 });
    t.bumper(282, 301, 19, { kick: 640 });

    /* Twin Angled Rubber Deflectors */
    t.rubberTri([194, 324], [210, 358], [200, 364], '#00e5ff', 'L');
    t.rubberTri([M(194), 324], [M(210), 358], [M(200), 364], '#00e5ff', 'R');

    /* Central Sapphire Diamond Island */
    const diamondPts = [[282, 434], [320, 465], [282, 496], [244, 465]];
    t.poly(diamondPts.concat([diamondPts[0]]), { e: 0.76 });
    for (const [px, py] of diamondPts) t.post(px, py, 3, { e: 0.65 });

    /* Right Inner Loop Guide & Entry 2 to Floor 2 — SKY TELEPORT Scoop */
    const rightLoopWall = [
      [412, 128], [452, 174], [462, 248], [444, 302],
      [430, 294], [442, 244], [434, 182], [400, 140], [412, 128],
    ];
    t.poly(rightLoopWall, { e: 0.38 });
    t.post(406, 134, 3); t.post(437, 298, 3);

    t.poly([[456, 366], [492, 376], [486, 412]], { e: 0.35 });
    t.post(456, 366, 3.5); t.post(486, 412, 3.5);
    P.kit.tunnel(t, {
      x1: 468, y1: 392, x2: 186, y2: 222,
      r: 15, hold: 0.65, ejectAng: 0.55, ejectSpeed: 680,
      toFloor: 1, toZ: 76,
      label: 'SKY TELEPORT!', exitLabel: 'SKY WARP', col: '#00f2ff', style: 'portal',
    });

    /* Entry 1 to Floor 2 — Express SKY RAMP */
    track(t, {
      label: 'SKY RAMP',
      height: 76,
      toFloor: 1,
      color: '#00f2ff',
      material: 'neon',
      width: 32,
      dur: 0.72,
      arches: [0.35, 0.75],
      supportTs: [0.42],
      exit: { vx: -185, vy: -80 },
      curves: [[[392, 372], [428, 315], [434, 265], [408, 224]]],
    });

    /* Left 3-Drop Target Bank (P-R-O) & Sealed Left Orbit Deflector Shoulder */
    t.bank(66, 448, 102, 558, 3, 'pro', { back: 5 });
    t.wall(20, 384, 66, 448, { e: 0.42 });
    t.wall(102, 558, 20, 678, { e: 0.05 });
    t.post(66, 448, 3.5); t.post(102, 558, 3.5);

    /* Right 3-Standup Target Bank (10X) */
    const sx0 = 496, sy0 = 468, sx1 = 466, sy1 = 562;
    const sdx = (sx1 - sx0) / 3, sdy = (sy1 - sy0) / 3;
    for (let i = 0; i < 3; i++) {
      t.wall(
        sx0 + sdx * (i + 0.08), sy0 + sdy * (i + 0.08),
        sx0 + sdx * (i + 0.92), sy0 + sdy * (i + 0.92),
        { kind: 'stand', group: '10x', e: 0.35, vis: false }
      );
    }
    t.wall(496, 466, 501, 470, { e: 0.35 });
    t.wall(501, 470, 471, 564, { e: 0.35 });
    t.wall(545, 434, 496, 466, { e: 0.42 });
    t.wall(471, 564, 545, 608, { e: 0.35 });
    t.post(496, 466, 3.5); t.post(466, 564, 3.5);

    /* Mid-field Chevron Rollovers */
    t.rollover(282, 588, 'mid', 0, 11);
    t.rollover(282, 646, 'mid', 1, 11);
    t.rollover(282, 704, 'mid', 2, 11);

    /* Left Outlane KICKBACK & Inlane Guide Posts */
    t.kickback(38, 792, { w: 34, h: 48, vx: -10, vy: -1520, col: '#00f2ff', label: 'LASER SAVE' });
    t.passive(56, 680, 7);
    t.passive(509, 680, 7);

    /* Lower Apron Walls & 3D Hardware Structures */
    t.poly([[20, 885], [175, 955], [195, 1000]], { e: 0.25 });
    t.poly([[545, 885], [390, 955], [370, 1000]], { e: 0.25 });

    t.structures.push(
      { pts: orbitIslandL.slice(0, -1), h: 22, col: '#0b2248', trim: '#00e5ff', label: 'ORBIT L' },
      { pts: rightLoopWall.slice(0, -1), h: 22, col: '#0b2248', trim: '#00e5ff', label: 'WARP LANE' },
      { pts: diamondPts, h: 16, col: '#133d82', trim: '#00e5ff', label: 'SAPPHIRE' },
      { pts: [[20, 384], [66, 448], [102, 558], [20, 678]], h: 26, col: '#0b2248', trim: '#00e5ff', label: 'P-R-O' },
      { pts: [[545, 434], [496, 466], [471, 564], [545, 608]], h: 26, col: '#0b2248', trim: '#ffb830', label: '10X' },
      { pts: [[20, 885], [175, 955], [195, 998], [20, 998]], h: 22, col: '#061126', trim: '#00e5ff', label: 'SKY DECK PRO' },
      { pts: [[545, 885], [390, 955], [370, 998], [545, 998]], h: 22, col: '#061126', trim: '#ffcf5a', label: '2-FLOOR EDITION' }
    );

    /* ==================== FLOOR 1: SKY DECK (2ND-STORY GLASS ARENA) ==================== */
    t.upperDeck({
      floor: 1,
      h: 76,
      col: '#00d4ff',
      dropY: 536,
      label: 'SKY DECK 2X',
      pts: [
        [126, 422], [126, 238], [160, 178], [218, 150], [346, 150],
        [404, 178], [438, 238], [438, 422], [356, 494], [356, 530],
        [208, 530], [208, 494],
      ],
      pillars: [[134, 416], [168, 186], [396, 186], [430, 416]],
    });

    /* Upper Outer Glass Walls (smooth bezier top dome + steep drain slopes flush onto flipper blades) */
    t.poly([[214, 492], [126, 422], [126, 238]], { floor: 1, e: 0.35 });
    const domePts = t.bez([
      [[126, 238], [134, 168], [202, 150], [282, 150]],
      [[282, 150], [362, 150], [430, 168], [438, 238]],
    ], 12);
    t.poly(domePts, { floor: 1, e: 0.35 });
    t.poly([[438, 238], [438, 422], [350, 492]], { floor: 1, e: 0.35 });

    /* Dual 2nd-Floor Flippers */
    t.flipper(208, 498, 1, 56, { floor: 1 });
    t.flipper(356, 498, -1, 56, { floor: 1 });

    /* 2 Upper Sky Pop Bumpers */
    t.bumper(234, 266, 15, { kick: 610, floor: 1 });
    t.bumper(330, 266, 15, { kick: 610, floor: 1 });

    /* Upper Apex SKY LOCK Multiball Saucer */
    t.saucer(282, 196, { r: 15, hold: 0.75, ejectAng: Math.PI / 2, ejectSpeed: 720, spread: 0.4, floor: 1 });

    /* Upper Left Angled 3-Drop Target Bank (S-K-Y) with sealed backing */
    t.bank(146, 268, 162, 356, 3, 'sky', { back: 5, floor: 1 });
    t.wall(126, 256, 146, 268, { e: 0.3, floor: 1 });
    t.wall(162, 356, 126, 372, { e: 0.3, floor: 1 });
    t.post(146, 268, 3, { floor: 1 });
    t.post(162, 356, 3, { floor: 1 });

    /* Upper Right SKY SPINNER Lane (open above for SKY RAMP exit at (408, 224)) */
    t.poly([[380, 344], [380, 264], [385, 230], [390, 264], [390, 344], [380, 344]], { floor: 1, e: 0.45 });
    t.post(380, 344, 2.5, { floor: 1 });
    t.post(390, 344, 2.5, { floor: 1 });
    t.spinner(390, 310, 438, 310, { col: '#ffcf5a', floor: 1 });

    /* Twin Upper Mini-Slingshots (clear 28px+ inlane funnel to upper flippers) */
    t.sling([168, 390], [168, 420], [200, 442], { floor: 1 });
    t.sling([396, 390], [396, 420], [364, 442], { floor: 1 });

    /* Upper Floor Rollover Inserts */
    t.rollover(282, 345, 'mid', 3, 12, { floor: 1 });
    t.rollover(228, 368, 'mid', 4, 11, { floor: 1 });
    t.rollover(336, 368, 'mid', 5, 11, { floor: 1 });

    /* Crown 3D Sapphire Prism above the Upper Deck */
    t.props.push({ kind: 'prism', x: 282, y: 156, r: 17, h: 112 });

    t.shotArrows = [
      { x: 54, y: 392, ang: 0, col: '#00f2ff', label: 'LEFT ORBIT', kind: 'spinner' },
      { x: 372, y: 410, ang: 0.45, col: '#ffcf5a', label: 'SKY RAMP → L2', kind: 'ramp' },
      { x: 446, y: 422, ang: 0.65, col: '#00f2ff', label: 'SKY TELEPORT → L2', kind: 'tunnel' },
      { x: 112, y: 500, ang: -1.25, col: '#00e5ff', label: 'P-R-O BANK', kind: 'drop' },
    ];

    t.word = 'SKYDECK';
    t.styleTag = 'DUAL-FLOOR 2X';
    t.cabinetStyle = 'cobalt';
    t.bumperStyle = 'classic';
    t.floorStyle = 'classic';
    t.mission = 'עלו לקומה השנייה דרך רמפת ה-SKY RAMP או חור ה-SKY TELEPORT ושחקו עם הפליפרים העליונים בניקוד כפול ×2! פוצצו את בנק S-K-Y העליון ל-50,000, סובבו את הספינר העליון ונעלו 3 כדורים ב-SKY LOCK למולטיבול דו־קומתי!';
    t.signature = '2 קומות מלאות עם 4 פליפרים · זכוכית ספיר שקופה · ניקוד ×2 בקומה 2 · קפיץ KICKBACK';
    return t;
  }

  (P.BP = P.BP || {}).skydeck = skydeck;
})(globalThis.Pin);
