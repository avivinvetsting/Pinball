/* Table 9: BIONIC ACE '78 — 1978 retro-comic supersonic aviation pinball + Left Outlane Kickback.
   Uses P.kit.make, P.kit.track, and P.baseTable. Loaded before designs.js. */
(function (P) {
  'use strict';
  const PI = Math.PI;
  const make = (...a) => P.kit.make(...a);
  const track = (...a) => P.kit.track(...a);
  const M = (x) => 565 - x;

  function bionic() {
    const t = make('bionic', "BIONIC ACE '78", {
      g: 960,
      music: { root: 45, tempo: 118, scale: [0, 2, 4, 7, 9], wave: 'sawtooth' },
      theme: {
        bg1: '#141942', bg2: '#2e0b1a', rail: '#e2eaf5', glow: '#ffd24a',
        glow2: '#ff3b4f', cap: '#d92438', lamp: '#ffe26a', ramp: '#f2c14e',
      },
      labels: {
        drop: 'BIONIC BANK', stand: 'AFTERBURNER', saucer: 'POWER LOCK',
        ramp: 'MACH 5 RAMP', bump: 'SONIC JET',
      },
    });
    P.baseTable(t);

    /* ---------- Top 3 Rollover Lanes ---------- */
    t.topLanes([232, 282, 332], 106);

    /* ---------- Top-Arch One-Way Gate (deflects plunger launches into Top Lanes & Pop Bumpers; passes Left Orbit shots) ---------- */
    t.wall(188, 30, 166, 128, { oneWay: true, nx: 0.97, ny: 0.22, e: 0.22 });

    /* ---------- Dual Upper Orbit Arches & High-Speed Spinners ---------- */
    const orbitIslandL = [
      [76, 360], [76, 228], [116, 152], [166, 126],
      [176, 142], [134, 170], [100, 236], [96, 360], [76, 360],
    ];
    const orbitIslandR = orbitIslandL.map((p) => [M(p[0]), p[1]]);
    t.poly(orbitIslandL, { e: 0.38 });
    t.poly(orbitIslandR, { e: 0.38 });
    t.post(76, 360, 3); t.post(96, 360, 3); t.post(166, 126, 3);
    t.post(M(76), 360, 3); t.post(M(96), 360, 3); t.post(M(166), 126, 3);

    t.spinner(20, 355, 76, 355, { col: '#ffd24a' });
    t.spinner(489, 355, 545, 355, { col: '#ff4757' });

    /* ---------- 3 Classic Triangular Pop Bumpers ---------- */
    t.bumper(224, 248, 19, { kick: 650 });
    t.bumper(340, 248, 19, { kick: 650 });
    t.bumper(282, 332, 19, { kick: 650 });

    /* ---------- Upper Center BIONIC POWER LOCK Saucer ---------- */
    t.saucer(282, 174, { r: 16, hold: 0.9, ejectAng: PI / 2, ejectSpeed: 880, spread: 0.35 });

    /* ---------- Left 3-Drop Bank (B-I-O) & Right 4-Drop Bank (N-I-C-!) ---------- */
    t.bank(74, 438, 114, 558, 3, 'bio', { back: 5 });
    t.wall(20, 398, 74, 438, { e: 0.42 });
    t.wall(114, 558, 20, 678, { e: 0.05 });
    t.post(74, 438, 3.5); t.post(114, 558, 3.5);

    t.bank(491, 428, 448, 566, 4, 'nic', { back: -5 });
    t.wall(545, 386, 491, 428, { e: 0.42 });
    t.wall(448, 566, 545, 614, { e: 0.35 });
    t.post(491, 428, 3.5); t.post(448, 566, 3.5);

    /* ---------- Mid-field Bonus Ladder Rollovers ---------- */
    t.rollover(244, 618, 'mid', 0, 11);
    t.rollover(282, 594, 'mid', 1, 11);
    t.rollover(320, 618, 'mid', 2, 11);

    /* ---------- Elevated Wireform Jet Ramp (MACH 5 RAMP) ---------- */
    track(t, {
      label: 'MACH 5 RAMP',
      height: 112,
      color: '#f2c14e',
      material: 'wireform',
      width: 30,
      dur: 2.3,
      arches: [0.16, 0.48, 0.78],
      supportTs: [0.16, 0.48, 0.80],
      exit: { vx: -14, vy: 580 },
      curves: [
        [[132, 412], [116, 315], [112, 195], [168, 125]],
        [[168, 125], [228, 86], [340, 86], [405, 128]],
        [[405, 128], [465, 172], [488, 340], [482, 608]],
      ],
    });

    /* ---------- Left Outlane KICKBACK & Inlane Guide Posts ---------- */
    t.kickback(38, 792, { w: 34, h: 48, vx: -10, vy: -1520, col: '#ffd24a', label: 'BIONIC SAVE' });
    t.passive(56, 680, 7);
    t.passive(509, 680, 7);

    /* ---------- Lower Apron Walls & 3D Hardware Structures ---------- */
    t.poly([[20, 885], [175, 955], [195, 1000]], { e: 0.25 });
    t.poly([[545, 885], [390, 955], [370, 1000]], { e: 0.25 });

    t.props.push({ kind: 'jet', x: 282, y: 118, r: 30, h: 46, ang: 0 });

    t.structures.push(
      { pts: orbitIslandL.slice(0, -1), h: 22, col: '#7a1222', trim: '#ffd24a', label: 'ORBIT L' },
      { pts: orbitIslandR.slice(0, -1), h: 22, col: '#7a1222', trim: '#ff4757', label: 'ORBIT R' },
      { pts: [[20, 398], [74, 438], [114, 558], [20, 678]], h: 28, col: '#7a1222', trim: '#ffd24a', label: 'B-I-O' },
      { pts: [[545, 386], [491, 428], [448, 566], [545, 614]], h: 28, col: '#7a1222', trim: '#ff3b4f', label: 'N-I-C-!' },
      { pts: [[20, 885], [175, 955], [195, 998], [20, 998]], h: 22, col: '#2e0b1a', trim: '#ffd24a', label: 'BIONIC ACE' },
      { pts: [[545, 885], [390, 955], [370, 998], [545, 998]], h: 22, col: '#2e0b1a', trim: '#ff3b4f', label: 'MACH 5' }
    );

    t.shotArrows = [
      { x: 48, y: 405, ang: 0, col: '#ffd24a', label: 'LEFT SPINNER', kind: 'spinner' },
      { x: 517, y: 405, ang: 0, col: '#ff4757', label: 'RIGHT SPINNER', kind: 'spinner' },
      { x: 138, y: 455, ang: -0.22, col: '#f2c14e', label: 'MACH 5 RAMP', kind: 'ramp' },
      { x: 282, y: 214, ang: 0, col: '#ffe26a', label: 'POWER LOCK', kind: 'saucer' },
      { x: 122, y: 500, ang: -1.25, col: '#ffd24a', label: 'B-I-O BANK', kind: 'drop' },
      { x: 440, y: 500, ang: 1.25, col: '#ff3b4f', label: 'N-I-C BANK', kind: 'drop' },
    ];

    t.word = 'BIONIC';
    t.styleTag = '1978 RETRO COMIC';
    t.cabinetStyle = 'bally';
    t.bumperStyle = 'star';
    t.floorStyle = 'classic';
    t.mission = 'פוצצו את בנקי המטרות B-I-O ו-N-I-C כדי להטעין מחדש את קפיץ ה-KICKBACK ולחשמל את הספינרים פי 4! טפסו ברמפת ה-MACH 5 העליונה ונעלו 3 כדורים ב-POWER LOCK למולטיבול!';
    t.signature = 'שולחן רטרו-קומיקס 1978 · קפיץ הצלה KICKBACK · צמד ספינרים · רמפת סילון MACH 5';
    return t;
  }

  (P.BP = P.BP || {}).bionic = bionic;
})(globalThis.Pin);
