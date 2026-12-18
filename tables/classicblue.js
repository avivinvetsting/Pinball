/* Table 10: CLASSIC BLUE PRO — Clean cobalt-blue vector arcade machine + Left Outlane Kickback.
   Aligned to assets/classicblue-playfield-v2.png. Uses P.kit.make, P.kit.track, and P.baseTable. */
(function (P) {
  'use strict';
  const make = (...a) => P.kit.make(...a);
  const track = (...a) => P.kit.track(...a);
  const M = (x) => 565 - x;

  function classicblue() {
    const t = make('classicblue', 'CLASSIC BLUE PRO', {
      g: 950,
      music: { root: 48, tempo: 112, scale: [0, 2, 4, 7, 9, 11], wave: 'triangle' },
      theme: {
        bg1: '#0a2159', bg2: '#081330', rail: '#d8eeff', glow: '#00e5ff',
        glow2: '#ffb830', cap: '#1e88ff', lamp: '#ffe066', ramp: '#00d4ff',
      },
      labels: {
        drop: 'PRO TARGETS', stand: 'SPECIAL 10X', saucer: 'SPECIAL 10X',
        ramp: 'SAPPHIRE LOOP', bump: 'ARCADE JET',
      },
    });
    P.baseTable(t);

    /* ---------- Top 1-2-3 Rollover Lanes ---------- */
    t.topLanes([234, 282, 330], 98);

    /* ---------- Top-Arch One-Way Gate (deflects plunger launches into 1-2-3 & Pop Bumpers; passes Left Orbit shots) ---------- */
    t.wall(210, 30, 162, 122, { oneWay: true, nx: 0.89, ny: 0.46, e: 0.55 });

    /* ---------- Sweeping Left Outer Orbit & High-Speed Spinner ---------- */
    const orbitIslandL = [
      [88, 342], [84, 240], [108, 162], [156, 116],
      [170, 130], [130, 174], [110, 244], [114, 342], [88, 342],
    ];
    t.poly(orbitIslandL, { e: 0.38 });
    t.post(88, 342, 3); t.post(114, 342, 3); t.post(163, 123, 3);
    t.spinner(20, 338, 88, 338, { col: '#00f2ff' });

    /* ---------- 3 Classic Pop Bumpers (aligned to playfield rings) ---------- */
    t.bumper(227, 214, 19, { kick: 640 });
    t.bumper(338, 214, 19, { kick: 640 });
    t.bumper(282, 301, 19, { kick: 640 });

    /* ---------- Twin Angled Rubber Deflectors ---------- */
    t.rubberTri([194, 324], [210, 358], [200, 364], '#00e5ff', 'L');
    t.rubberTri([M(194), 324], [M(210), 358], [M(200), 364], '#00e5ff', 'R');

    /* ---------- Central Sapphire Diamond Island & Hovering 3D Prism ---------- */
    const diamondPts = [[282, 434], [320, 465], [282, 496], [244, 465]];
    t.poly(diamondPts.concat([diamondPts[0]]), { e: 0.76 });
    for (const [px, py] of diamondPts) t.post(px, py, 3, { e: 0.65 });
    t.props.push({ kind: 'prism', x: 282, y: 465, r: 19, h: 42 });

    /* ---------- Right Inner SPECIAL 10X Loop & Saucer ---------- */
    const rightLoopWall = [
      [412, 128], [452, 174], [462, 248], [444, 302],
      [430, 294], [442, 244], [434, 182], [400, 140], [412, 128],
    ];
    t.poly(rightLoopWall, { e: 0.38 });
    t.post(406, 134, 3); t.post(437, 298, 3);

    t.poly([[456, 366], [492, 376], [486, 412]], { e: 0.35 });
    t.post(456, 366, 3.5); t.post(486, 412, 3.5);
    t.saucer(468, 392, { r: 14, hold: 0.85, ejectAng: 2.35, ejectSpeed: 840, spread: 0.25 });

    /* ---------- Left 3-Drop Target Bank (P-R-O) & Sealed Left Orbit Deflector Shoulder ---------- */
    t.bank(66, 448, 102, 558, 3, 'pro', { back: 5 });
    t.wall(20, 384, 66, 448, { e: 0.42 });
    t.wall(102, 558, 20, 678, { e: 0.05 });
    t.post(66, 448, 3.5); t.post(102, 558, 3.5);

    /* ---------- Right 3-Standup Target Bank (10X) ---------- */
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

    /* ---------- Elevated Cobalt Wireform Ramp (SAPPHIRE LOOP) ---------- */
    track(t, {
      label: 'SAPPHIRE LOOP',
      height: 108,
      color: '#00d4ff',
      material: 'wireform',
      width: 30,
      dur: 2.3,
      arches: [0.16, 0.48, 0.78],
      supportTs: [0.30, 0.46],
      exit: { vx: 16, vy: 580 },
      curves: [
        [[392, 372], [435, 295], [478, 175], [405, 112]],
        [[405, 112], [338, 72], [220, 72], [150, 115]],
        [[150, 115], [82, 160], [66, 360], [82, 608]],
      ],
    });

    /* ---------- Mid-field Chevron Rollovers ---------- */
    t.rollover(282, 588, 'mid', 0, 11);
    t.rollover(282, 646, 'mid', 1, 11);
    t.rollover(282, 704, 'mid', 2, 11);

    /* ---------- Left Outlane KICKBACK & Inlane Guide Posts ---------- */
    t.kickback(38, 792, { w: 34, h: 48, vx: -10, vy: -1520, col: '#00f2ff', label: 'LASER SAVE' });
    t.passive(56, 680, 7);
    t.passive(509, 680, 7);

    /* ---------- Lower Apron Walls & 3D Hardware Structures ---------- */
    t.poly([[20, 885], [175, 955], [195, 1000]], { e: 0.25 });
    t.poly([[545, 885], [390, 955], [370, 1000]], { e: 0.25 });

    t.structures.push(
      { pts: orbitIslandL.slice(0, -1), h: 22, col: '#0b2248', trim: '#00e5ff', label: 'ORBIT L' },
      { pts: rightLoopWall.slice(0, -1), h: 22, col: '#0b2248', trim: '#00e5ff', label: '10X LOOP' },
      { pts: diamondPts, h: 16, col: '#133d82', trim: '#00e5ff', label: 'SAPPHIRE' },
      { pts: [[20, 384], [66, 448], [102, 558], [20, 678]], h: 26, col: '#0b2248', trim: '#00e5ff', label: 'P-R-O' },
      { pts: [[545, 434], [496, 466], [471, 564], [545, 608]], h: 26, col: '#0b2248', trim: '#ffb830', label: '10X' },
      { pts: [[20, 885], [175, 955], [195, 998], [20, 998]], h: 22, col: '#061126', trim: '#00e5ff', label: 'CLASSIC BLUE' },
      { pts: [[545, 885], [390, 955], [370, 998], [545, 998]], h: 22, col: '#061126', trim: '#ffb830', label: 'PRO EDITION' }
    );

    t.shotArrows = [
      { x: 54, y: 392, ang: 0, col: '#00f2ff', label: 'LEFT SPINNER', kind: 'spinner' },
      { x: 372, y: 410, ang: 0.45, col: '#ffb830', label: 'SAPPHIRE LOOP', kind: 'ramp' },
      { x: 446, y: 422, ang: 0.65, col: '#00e5ff', label: 'SPECIAL 10X', kind: 'saucer' },
      { x: 112, y: 500, ang: -1.25, col: '#00e5ff', label: 'PRO BANK', kind: 'drop' },
    ];

    t.word = 'CLASSIC';
    t.styleTag = 'CLASSIC ARCADE PRO';
    t.cabinetStyle = 'cobalt';
    t.bumperStyle = 'classic';
    t.floorStyle = 'classic';
    t.mission = 'השלימו את מסלולי 1-2-3 למעלה, שגרו בסיבוב השמאלי דרך הספינר המואר, טוסו בלולאת הספיר (SAPPHIRE LOOP) לפי החץ המוזהב, והפילו את מטרות ה-PRO כדי לטעון את ה-KICKBACK!';
    t.signature = 'קלאסיקה כחולה חדה · לולאת ספיר · יהלום מרכזי 3D · קפיץ הצלה LASER KICKBACK';
    return t;
  }

  (P.BP = P.BP || {}).classicblue = classicblue;
})(globalThis.Pin);
