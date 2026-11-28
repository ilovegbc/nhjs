/* ═══════════════════════════════════════════════════════════
   NEON APEX — Tracks & Themes
   Classic pseudo-3D road segments, built from curves and hills.
   ═══════════════════════════════════════════════════════════ */

const Track = (() => {
  const SEGMENT_LENGTH = 200;
  const ROAD_WIDTH = 1500;      // half-width in world units
  const CAMERA_HEIGHT = 1000;
  const DRAW_DISTANCE = 300;
  const PLAYER_Z = 1100;
  const LAPS = 2;

  const TRACKS = [
    {
      id: 'sunset',
      name: 'SUNSET STRIP',
      cn: '落日海岸',
      desc: '长弯与缓坡，追着落日全速前进',
      difficulty: 1,
      diff: '★☆☆',
      accent: '#ff4f9e',
      preview: 'linear-gradient(155deg, #1a0a32 8%, #7a2168 52%, #ff7a59 100%)'
    },
    {
      id: 'midnight',
      name: 'MIDNIGHT CITY',
      cn: '午夜霓虹',
      desc: '城市峡谷里的连续急弯，灯光晃眼',
      difficulty: 2,
      diff: '★★☆',
      accent: '#35e8ff',
      preview: 'linear-gradient(155deg, #03040f 6%, #0c2144 56%, #1e8bb8 100%)'
    },
    {
      id: 'canyon',
      name: 'RED CANYON',
      cn: '赤色峡谷',
      desc: '陡坡与盲弯，献给不怕失控的人',
      difficulty: 3,
      diff: '★★★',
      accent: '#ff9e3d',
      preview: 'linear-gradient(155deg, #140309 6%, #6b171e 55%, #ff8347 100%)'
    }
  ];

  const THEMES = {
    sunset: {
      id: 'sunset',
      seed: 2088,
      skyline: 'mountain',
      sky: ['#090611', '#1c0b28', '#5c2038', '#f08a5a'],
      sunType: 'sun',
      sun: '#ffbe63',
      sunTop: '#ffe9b0',
      sunBottom: '#ff5f6d',
      sunGlow: '#ff8a6a',
      stars: 55,
      mountainFar: '#241a2e',
      mountainNear: '#120d1a',
      mountainEdge: '#ff7a8e',
      fog: '#4a2038',
      grassA: '#141018',
      grassB: '#18131c',
      roadA: '#16151a',
      roadB: '#19181e',
      rumbleA: '#ff2e6e',
      rumbleB: '#2fd8e8',
      lane: '#dbe6ef',
      accent: '#ff4d7d',
      accent2: '#38e0e8',
      palmColor: '#060d0e',
      palmLight: '#0e2a24',
      rockColor: '#1e161a',
      cactusColor: '#0c1b15',
      propTypes: ['palm', 'palm', 'billboard', 'pylon', 'palm']
    },
    midnight: {
      id: 'midnight',
      seed: 4040,
      skyline: 'city',
      weather: 'rain',
      sky: ['#050a18', '#0a1730', '#12324f', '#1b5f7a'],
      sunType: 'moon',
      sun: '#dff7ff',
      sunTop: '#ffffff',
      sunBottom: '#8fe4ff',
      sunGlow: '#4ad8ff',
      stars: 130,
      mountainFar: '#081019',
      mountainNear: '#03070c',
      mountainEdge: '#2bd8ff',
      fog: '#0b2438',
      grassA: '#07090e',
      grassB: '#090c12',
      roadA: '#0d0e13',
      roadB: '#101118',
      rumbleA: '#ff2e6e',
      rumbleB: '#2fd8e8',
      lane: '#a8e8ff',
      accent: '#38e0e8',
      accent2: '#ff2e6e',
      palmColor: '#040d10',
      palmLight: '#0a2831',
      rockColor: '#0a1118',
      cactusColor: '#071b1a',
      propTypes: ['billboard', 'pylon', 'billboard', 'palm', 'pylon']
    },
    canyon: {
      id: 'canyon',
      seed: 7771,
      skyline: 'canyon',
      sky: ['#0b0508', '#240b13', '#6f2029', '#e8794a'],
      sunType: 'sun',
      sun: '#ffb45c',
      sunTop: '#ffe6a8',
      sunBottom: '#ff6644',
      sunGlow: '#ff8050',
      stars: 25,
      mountainFar: '#2a1319',
      mountainNear: '#160a0d',
      mountainEdge: '#ff9e50',
      fog: '#4a1e19',
      grassA: '#151010',
      grassB: '#191312',
      roadA: '#191414',
      roadB: '#1d1717',
      rumbleA: '#ff9a3d',
      rumbleB: '#ff4b3c',
      lane: '#ffd8a3',
      accent: '#ff9e3d',
      accent2: '#ff4b5c',
      palmColor: '#180d0a',
      palmLight: '#33150d',
      rockColor: '#2b1416',
      cactusColor: '#0f1a13',
      propTypes: ['cactus', 'rock', 'chevron', 'billboard', 'cactus']
    }
  };

  /* ── math helpers ────────────────────────────────────── */

  const easeIn = (a, b, p) => a + (b - a) * p * p;
  const easeInOut = (a, b, p) => a + (b - a) * (-Math.cos(p * Math.PI) / 2 + 0.5);

  function seeded(seed) {
    let t = seed >>> 0;
    return function () {
      t += 0x6d2b79f5;
      let r = Math.imul(t ^ (t >>> 15), 1 | t);
      r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ── track construction ──────────────────────────────── */

  const CURVE = { EASY: 2, MEDIUM: 3.6, HARD: 5.4 };
  const HILL = { LOW: 12, MEDIUM: 24, HIGH: 38 };

  function build(id) {
    const meta = TRACKS.find((t) => t.id === id) || TRACKS[0];
    const theme = THEMES[meta.id];
    const segments = [];

    function lastY() {
      return segments.length ? segments[segments.length - 1].p2.world.y : 0;
    }

    function addSegment(curve, y) {
      const n = segments.length;
      segments.push({
        index: n,
        curve,
        p1: { world: { y: lastY(), z: n * SEGMENT_LENGTH }, camera: {}, screen: {} },
        p2: { world: { y, z: (n + 1) * SEGMENT_LENGTH }, camera: {}, screen: {} },
        sprites: [],
        cars: [],
        isFinish: n < 3
      });
    }

    function addRoad(enter, hold, leave, curve, y) {
      const startY = lastY();
      const endY = startY + y * SEGMENT_LENGTH;
      const total = enter + hold + leave;
      for (let n = 0; n < enter; n++) {
        addSegment(easeIn(0, curve, n / enter), easeInOut(startY, endY, n / total));
      }
      for (let n = 0; n < hold; n++) {
        addSegment(curve, easeInOut(startY, endY, (enter + n) / total));
      }
      for (let n = 0; n < leave; n++) {
        addSegment(easeInOut(curve, 0, n / leave), easeInOut(startY, endY, (enter + hold + n) / total));
      }
    }

    const straight = (n) => addRoad(n, n, n, 0, 0);
    const curve = (n, c, hill = 0) => addRoad(n, n, n, c, hill);
    const hill = (n, h) => addRoad(n, n, n, 0, h);

    function sCurves() {
      const n = 28;
      addRoad(n, n, n, -CURVE.EASY, 0);
      addRoad(n, n, n, CURVE.MEDIUM, 8);
      addRoad(n, n, n, CURVE.EASY, -6);
      addRoad(n, n, n, -CURVE.EASY, 6);
      addRoad(n, n, n, -CURVE.MEDIUM, -8);
    }

    if (meta.id === 'sunset') {
      straight(50);
      curve(35, CURVE.EASY, 4);
      curve(42, CURVE.MEDIUM, 18);
      hill(28, -6);
      straight(28);
      curve(46, -CURVE.MEDIUM, -14);
      hill(25, -18);
      sCurves();
      straight(36);
      curve(50, CURVE.HARD, 10);
      hill(26, -10);
      curve(34, -CURVE.MEDIUM, 0);
      straight(44);
      curve(28, CURVE.EASY, -8);
      curve(34, -CURVE.EASY, 4);
      straight(52);
      flatten();
    } else if (meta.id === 'midnight') {
      straight(34);
      curve(30, CURVE.MEDIUM, 0);
      curve(26, -CURVE.HARD, -10);
      straight(18);
      curve(30, CURVE.HARD, 0);
      curve(28, -CURVE.MEDIUM, 12);
      hill(24, -10);
      sCurves();
      curve(30, -CURVE.HARD, -8);
      straight(30);
      curve(38, CURVE.MEDIUM, 8);
      curve(24, -CURVE.HARD, -4);
      straight(26);
      hill(22, -12);
      curve(34, CURVE.EASY, 6);
      curve(28, -CURVE.MEDIUM, 0);
      straight(38);
      flush();
    } else {
      straight(44);
      hill(32, 26);
      curve(40, CURVE.EASY, 0);
      curve(36, -CURVE.MEDIUM, -26);
      hill(28, -18);
      straight(32);
      curve(48, CURVE.HARD, 0);
      hill(28, 22);
      curve(28, -CURVE.EASY, -14);
      sCurves();
      straight(36);
      curve(38, -CURVE.MEDIUM, 0);
      hill(26, -16);
      curve(32, CURVE.MEDIUM, 16);
      straight(46);
      flush();
    }

    function flatten() {
      // Ease any residual hill height back to zero so the loop is seamless.
      const residual = lastY();
      if (Math.abs(residual) > 1) {
        const n = Math.min(60, Math.max(24, Math.round(Math.abs(residual) / 60)));
        addRoad(n, n, n, 0, -residual / SEGMENT_LENGTH);
      }
    }
    function flush() {
      flatten();
      // A short run to the line.
      straight(12);
    }

    // Guarantee a clean seam.
    if (segments.length) {
      const last = segments[segments.length - 1];
      last.p2.world.y = 0;
    }

    const length = segments.length * SEGMENT_LENGTH;
    placeProps(segments, theme, length);
    return { id: meta.id, meta, theme, segments, length, segmentLength: SEGMENT_LENGTH };
  }

  /* ── roadside decoration ─────────────────────────────── */

  function placeProps(segments, theme, length) {
    const rnd = seeded(theme.seed);
    const count = segments.length;

    // finish gantry
    const gate = Sprites.getProp(theme.id, 'gate', 0, theme);
    segments[0].sprites.push({ type: 'gate', img: gate, offset: 0, h: 1.55, gate: true });

    // palm / rock / sign scatter
    let i = 14;
    while (i < count - 6) {
      const side = rnd() < 0.5 ? -1 : 1;
      let type = theme.propTypes[Math.floor(rnd() * theme.propTypes.length)];
      if (type === 'pylon') type = 'billboard';
      const variant = Math.floor(rnd() * 8);
      const img = Sprites.getProp(theme.id, type, variant, theme);
      const baseOffset = 1.65 + rnd() * 2.1;
      const h = type === 'palm' ? 1.9 + rnd() * 0.8
        : type === 'billboard' ? 1.25 + rnd() * 0.25
        : type === 'rock' ? 0.55 + rnd() * 0.45
        : type === 'cactus' ? 1.2 + rnd() * 0.55
        : 1.2;
      segments[i].sprites.push({ type, img, offset: side * baseOffset, h });

      // occasionally a matching prop on the other side, a little further back
      if (rnd() > 0.66) {
        const type2 = theme.propTypes[Math.floor(rnd() * theme.propTypes.length)];
        if (type2 !== 'chevron') {
          const img2 = Sprites.getProp(theme.id, type2, Math.floor(rnd() * 8), theme);
          const h2 = type2 === 'palm' ? 1.7 + rnd() * 0.8 : 0.7 + rnd() * 0.6;
          segments[Math.min(count - 2, i + 2 + Math.floor(rnd() * 4))].sprites.push({
            type: type2,
            img: img2,
            offset: -side * (1.9 + rnd() * 2.3),
            h: h2
          });
        }
      }

      i += 3 + Math.floor(rnd() * 6);
    }

    // glowing pylons every 22 segments — the speed rhythm
    const pylon = Sprites.getProp(theme.id, 'pylon', 0, theme);
    for (let n = 24; n < count - 4; n += 22) {
      segments[n].sprites.push({ type: 'pylon', img: pylon, offset: -1.14, h: 0.86 });
      segments[n].sprites.push({ type: 'pylon', img: pylon, offset: 1.14, h: 0.86 });
    }

    // chevrons on the outside of strong corners
    for (let n = 30; n < count - 10; n += 16) {
      const c = segments[n].curve;
      if (Math.abs(c) > 4.1) {
        const dir = c > 0 ? -1 : 1;
        const img = Sprites.getProp(theme.id, 'chevron', dir > 0 ? 0 : 1, theme);
        segments[n].sprites.push({
          type: 'chevron',
          img,
          offset: dir * 1.32,
          h: 0.62
        });
      }
    }

    // city towers made from billboards stacked? keep the signs dense at night
    if (theme.id === 'midnight') {
      for (let n = 55; n < count - 20; n += 74) {
        const variant = Math.floor(rnd() * 8);
        const img = Sprites.getProp(theme.id, 'billboard', variant, theme);
        segments[n].sprites.push({ type: 'billboard', img, offset: (rnd() > 0.5 ? 1 : -1) * 2.6, h: 1.2 });
      }
    }

    // city blocks lining the street
    if (theme.id === 'midnight' || theme.id === 'sunset') {
      const dense = theme.id === 'midnight';
      let i = 8;
      while (i < count - 8) {
        for (const side of [-1, 1]) {
          if (!dense && side > 0 && rnd() < 0.4) continue;
          const variant = Math.floor(rnd() * 8);
          const img = Sprites.getProp(theme.id, 'building', variant, theme);
          const h = (dense ? 2.5 : 2.2) + rnd() * (dense ? 2.2 : 1.6);
          const offset = side * (dense ? 2.0 + rnd() * 0.8 : 2.35 + rnd() * 1.0);
          segments[i].sprites.push({
            type: 'building',
            img,
            offset,
            h,
            tint: variant % 2 ? theme.accent2 : (dense ? '#ffbe63' : '#ff9e5c')
          });
        }
        i += dense ? 6 + Math.floor(rnd() * 4) : 9 + Math.floor(rnd() * 5);
      }
    }

    // make sure cars array is fresh
    segments.forEach((s) => { s.cars = []; });
  }

  /* ── arcade: modes, pickups & checkpoints ─────────────── */

  const MODES = [
    {
      id: 'gp', name: 'GRAND PRIX', cn: '经典竞速', short: 'GP',
      desc: '原汁原味的 2 圈竞速：和 6 台对手抢领奖台，刷最佳单圈。',
      accent: '#ff2e8a', cta: '点火出发', sub: 'IGNITION'
    },
    {
      id: 'hunt', name: 'NEON HUNT', cn: '霓虹寻宝', short: 'HUNT',
      desc: '吃能量环攒连击、完成 3 条随机挑战，冲线按总分评级 S/A/B/C。',
      accent: '#35e8ff', cta: '开始寻宝', sub: 'NEON HUNT', goal: 24
    },
    {
      id: 'rush', name: 'TIME RUSH', cn: '限时冲刺', short: 'RUSH',
      desc: '倒计时不停！冲过检查点 +7 秒，捡时间芯片续命，撑到终点。',
      accent: '#ffc25c', cta: '挑战计时', sub: 'TIME RUSH',
      startTime: 34, cpBonus: 7, cpCount: 6
    }
  ];

  const PICKUP_TYPES = {
    ring:    { label: '能量环',   color: '#35e8ff', score: 120, nitro: 7 },
    nitro:   { label: '氮气罐',   color: '#ff2e8a', score: 160, nitro: 32 },
    clock:   { label: '时间芯片', color: '#ffc25c', score: 420, time: 3.5 },
    shield:  { label: '护盾',     color: '#8b5cff', score: 260, buff: 'shield', duration: 9 },
    magnet:  { label: '磁吸',     color: '#3dffb0', score: 260, buff: 'magnet', duration: 9 },
    hazard:  { label: '路障',     color: '#ff4b5c', score: -250 }
  };

  /* A deterministic lap-long trail of collectibles. Every lap respawns them,
     so the same layout is always replayable but never random between runs. */
  function buildArcadeLayout(track, modeId) {
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const mod = (n, m) => ((n % m) + m) % m;
    const theme = track.theme || {};
    const seed = (theme.seed || 2088) +
      (modeId === 'rush' ? 7717 : modeId === 'hunt' ? 3313 : 991);
    const rnd = seeded(seed);
    const L = Math.max(1, track.length);
    const items = [];
    let uid = 0;

    function add(z, lane, type) {
      items.push({
        id: uid++,
        z: mod(z, L),
        lane: clamp(lane, -0.78, 0.78),
        type,
        taken: false,
        phase: rnd() * Math.PI * 2
      });
    }

    const powerups = ['nitro', 'clock', 'shield', 'magnet'];
    for (let z = 6200; z < L - 5200; z += 11200 + rnd() * 5600) {
      const n = 3 + Math.floor(rnd() * 3);
      let lane = -0.55 + rnd() * 1.1;
      let dir = rnd() > 0.5 ? 1 : -1;
      for (let i = 0; i < n; i++) {
        add(z + i * 420, lane, 'ring');
        lane = clamp(lane + dir * 0.19, -0.7, 0.7);
        if (Math.abs(lane) > 0.66) dir = -dir;
      }
      if (rnd() < 0.62) {
        const type = powerups[Math.floor(rnd() * powerups.length)];
        add(z + n * 420 + 540, lane - dir * 0.18, type);
      }
    }

    for (let z = 12500; z < L - 5000; z += 18500 + rnd() * 11000) {
      const lane = -0.62 + rnd() * 1.24;
      add(z, lane, 'hazard');
      if (rnd() < 0.3) add(z + 300, clamp(lane + 0.26, -0.8, 0.8), 'hazard');
    }

    items.sort((a, b) => a.z - b.z);

    const checkpoints = [];
    if (modeId === 'rush') {
      const count = 6;
      for (let i = 1; i <= count; i++) {
        checkpoints.push({ id: i, z: mod((L * i) / (count + 1), L), passed: false });
      }
    }
    return { items, checkpoints };
  }

  /* ── cache / API ─────────────────────────────────────── */

  const MAPS = {
    sunset: [
      [0.08, 0.58], [0.16, 0.32], [0.4, 0.22], [0.66, 0.25], [0.88, 0.42],
      [0.9, 0.68], [0.7, 0.82], [0.45, 0.78], [0.25, 0.68], [0.15, 0.8]
    ],
    midnight: [
      [0.1, 0.7], [0.1, 0.3], [0.35, 0.3], [0.35, 0.15], [0.65, 0.15],
      [0.65, 0.35], [0.9, 0.35], [0.9, 0.75], [0.6, 0.75], [0.6, 0.55],
      [0.3, 0.55], [0.3, 0.8]
    ],
    canyon: [
      [0.08, 0.55], [0.2, 0.3], [0.45, 0.22], [0.7, 0.3], [0.9, 0.5],
      [0.82, 0.72], [0.6, 0.82], [0.38, 0.74], [0.3, 0.52], [0.16, 0.72]
    ]
  };

  const cache = new Map();

  function getTrack(id) {
    const key = id || 'sunset';
    if (!cache.has(key)) cache.set(key, build(key));
    return cache.get(key);
  }

  return {
    TRACKS,
    THEMES,
    MAPS,
    MODES,
    PICKUP_TYPES,
    SEGMENT_LENGTH,
    ROAD_WIDTH,
    CAMERA_HEIGHT,
    DRAW_DISTANCE,
    PLAYER_Z,
    LAPS,
    getTrack,
    buildArcadeLayout
  };
})();
