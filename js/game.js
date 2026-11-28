/* ═══════════════════════════════════════════════════════════
   NEON APEX — Game
   ═══════════════════════════════════════════════════════════ */

(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);

  const dom = {
    app: $('app'),
    canvas: $('game'),
    ctx: $('game').getContext('2d'),
    hud: $('hud'),
    lapCurrent: $('lap-current'),
    lapTotal: $('lap-total'),
    lapPips: $('lap-pips'),
    posCurrent: $('pos-current'),
    posTotal: $('pos-total'),
    raceTime: $('race-time'),
    lapTime: $('lap-time'),
    bestLap: $('best-lap'),
    driftBox: $('drift-box'),
    driftMult: $('drift-mult'),
    driftScore: $('drift-score'),
    nitroPct: $('nitro-pct'),
    nitroFill: $('nitro-fill'),
    speedo: $('speedo'),
    countdown: $('countdown'),
    countdownText: $('countdown-text'),
    countdownSub: $('countdown-sub'),
    popupLayer: $('popup-layer'),
    screenMenu: $('screen-menu'),
    screenPause: $('screen-pause'),
    screenResults: $('screen-results'),
    carGrid: $('car-grid'),
    trackGrid: $('track-grid'),
    paintOptions: $('paint-options'),
    paintName: $('paint-name'),
    panelTrackName: $('panel-track-name'),
    panelWeather: $('panel-weather'),
    trackMap: $('track-map'),
    trackMapCtx: $('track-map').getContext('2d'),
    mapLength: $('map-length'),
    mapSectors: $('map-sectors'),
    btnStart: $('btn-start'),
    menuBest: $('menu-best'),
    menuClass: $('menu-class'),
    btnMenuMute: $('btn-menu-mute'),
    btnMenuFullscreen: $('btn-menu-fullscreen'),
    garageStage: $('garage-stage'),
    garageCanvas: $('garage-preview'),
    garageCtx: $('garage-preview').getContext('2d'),
    garage3d: $('garage-3d'),
    carPrev: $('car-prev'),
    carNext: $('car-next'),
    showcaseIndex: $('showcase-index'),
    showcaseName: $('showcase-name'),
    showcaseCn: $('showcase-cn'),
    showcaseTag: $('showcase-tag'),
    showcaseBrand: $('showcase-brand'),
    showcaseClass: $('showcase-class'),
    showcaseDesc: $('showcase-desc'),
    showcaseEngine: $('showcase-engine'),
    specSpeed: $('spec-speed'),
    specAccel: $('spec-accel'),
    specPower: $('spec-power'),
    specWeight: $('spec-weight'),
    specDrive: $('spec-drive'),
    carIndexLabel: $('car-index-label'),
    btnPause: $('btn-pause'),
    btnMute: $('btn-mute'),
    btnFullscreen: $('btn-fullscreen'),
    btnResume: $('btn-resume'),
    btnRestart: $('btn-restart'),
    btnQuit: $('btn-quit'),
    btnAgain: $('btn-again'),
    btnGarage: $('btn-garage'),
    resultRank: $('result-rank'),
    resultTitle: $('result-title'),
    resultSub: $('result-sub'),
    resultTotal: $('result-total'),
    resultBest: $('result-best'),
    resultNewBest: $('result-newbest'),
    resultDrift: $('result-drift'),
    resultSpeed: $('result-speed'),
    resultSeal: $('result-seal'),
    rotateHint: $('rotate-hint'),
    speedoCtx: $('speedo').getContext('2d'),
    modeGrid: $('mode-grid'),
    modeDesc: $('mode-desc'),
    btnStartMain: document.querySelector('#btn-start .cta-main'),
    btnStartSub: document.querySelector('#btn-start .cta-sub'),
    arcadeHud: $('arcade-hud'),
    resultArcade: $('result-arcade'),
    resultArcGrade: $('result-arc-grade'),
    resultArcScore: $('result-arc-score'),
    resultArcMeta: $('result-arc-meta'),
    easyTouch: $('easy-touch'),
    btnControl: $('btn-control'),
    btnControlPause: $('btn-control-pause')
  };

  /* ══════════════ DATA ══════════════ */

  const CARS = [
    {
      id: 'phantom', name: 'PHANTOM R', cn: '霓虹幻影', tag: '均衡型 / ALL-ROUND',
      brand: 'NEXUS DYNAMICS', cls: 'S1', engine: '4.0L V8 HYBRID', drive: 'AWD',
      power: 640, weight: 1520, zeroTo100: 3.2, topSpeed: 397,
      desc: '为霓虹街道而生的全能猎手。电控四驱把每一匹马力都钉在柏油上，长弯与高速并线同样从容。',
      paints: [
        { name: 'NEON ROSE', color: '#ff2e8a', accent: '#35e8ff' },
        { name: 'GLACIER', color: '#dff7ff', accent: '#2b8cff' },
        { name: 'VIOLET STORM', color: '#8b5cff', accent: '#ff2e8a' }
      ],
      color: '#ff2e8a', accent: '#35e8ff', style: 0,
      stats: [4, 4, 4], maxSpeed: 12400, accel: 4700, brake: 11000,
      drag: 1450, handling: 1.0
    },
    {
      id: 'viper', name: 'VIPER X', cn: '深渊毒蛇', tag: '极速型 / TOP SPEED',
      brand: 'VIPER WORKS', cls: 'S2', engine: '5.2L V10', drive: 'RWD',
      power: 780, weight: 1435, zeroTo100: 3.0, topSpeed: 435,
      desc: '把空气动力学写成攻击性。后驱 V10 在直道上撕开夜幕，只有最晚的刹车点配得上它。',
      paints: [
        { name: 'ABYSS CYAN', color: '#23cfff', accent: '#b8f8ff' },
        { name: 'SOLAR FLARE', color: '#ffb03a', accent: '#fff0b0' },
        { name: 'OBSIDIAN', color: '#59627a', accent: '#ff2e8a' }
      ],
      color: '#23cfff', accent: '#b8f8ff', style: 1,
      stats: [5, 3, 3], maxSpeed: 13600, accel: 4000, brake: 9200,
      drag: 1300, handling: 0.9
    },
    {
      id: 'kitsune', name: 'KITSUNE', cn: '九尾灵狐', tag: '操控型 / HANDLING',
      brand: 'KITSUNE MOTOR', cls: 'A', engine: '3.5L V6 TWIN-TURBO', drive: 'AWD',
      power: 560, weight: 1490, zeroTo100: 3.4, topSpeed: 374,
      desc: '轻巧、锋利、难以捉摸。扭矩矢量系统让它像九尾一样切入弯心，连续发卡弯才是主场。',
      paints: [
        { name: 'AMBER FOX', color: '#ffb03a', accent: '#ff5e9d' },
        { name: 'SAKURA', color: '#ff92b8', accent: '#fff0f6' },
        { name: 'JADE', color: '#3dffb0', accent: '#0a3b30' }
      ],
      color: '#ffb03a', accent: '#ff5e9d', style: 2,
      stats: [3, 5, 5], maxSpeed: 11700, accel: 5300, brake: 12200,
      drag: 1600, handling: 1.14
    }
  ];

  const RIVALS = [
    { color: '#2fe3b0', accent: '#a9ffe8', style: 0, base: 10300, gap: 5200, lane: -0.36 },
    { color: '#ffd23f', accent: '#fff3b0', style: 1, base: 9800, gap: 8800, lane: 0.42 },
    { color: '#7c6bff', accent: '#d9d3ff', style: 0, base: 9500, gap: 12400, lane: 0.05 },
    { color: '#ff6b3d', accent: '#ffd1bd', style: 2, base: 9100, gap: 16400, lane: -0.52 },
    { color: '#3da9ff', accent: '#c6edff', style: 0, base: 8800, gap: 20800, lane: 0.28 },
    { color: '#ff3d6e', accent: '#ffc4d2', style: 1, base: 8500, gap: 25200, lane: -0.08 }
  ];

  const LAPS = Track.LAPS;
  const KMH = 0.032;
  const SPEEDO_MAX = 600;

  const TRACK_MAPS = {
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

  /* ══════════════ STATE ══════════════ */

  const state = {
    mode: 'menu',
    modeId: 'hunt',
    modeBeforePause: 'racing',
    wallDt: 0,
    countdownStart: 0,
    countdownPaused: 0,
    countdownPauseAt: 0,
    W: 0, H: 0, DPR: 1, horizon: 0,
    selectedCar: 0,
    selectedTrack: 0,
    paintIndex: 0,
    car: CARS[0],
    carSprite: null,
    track: null,
    stars: [],
    starCacheSeen: false,

    position: 0,
    distance: 0,
    speed: 0,
    playerX: 0,
    playerY: 0,
    steer: 0,
    roadCurve: 0,
    fov: 100,
    offroad: false,
    drifting: false,
    boosting: false,
    boostLocked: false,
    nitro: 55,
    speedKmh: 0,
    maxSpeedReached: 0,

    lap: 1,
    lapStart: 0,
    raceTime: 0,
    lapTimes: [],
    bestLap: Infinity,
    newBestThisRace: false,
    place: 7,
    finalPlace: 7,

    countdownTime: 0,
    countdownStep: -1,
    goTimer: 0,
    resultsTimer: 0,
    resultsShown: false,
    finished: false,

    driftTime: 0,
    driftActive: 0,
    driftBanked: 0,
    driftCombo: 1,

    shake: 0,
    shakeX: 0,
    shakeY: 0,
    flash: 0,
    flashColor: '#ff3b5c',
    flashTimer: 0,

    particles: [],
    rain: [],
    rainy: false,
    smokeTimer: 0,
    dustTimer: 0,
    boostTimer: 0,
    ai: [],
    visible: [],
    streaks: [],
    bgShift: 0,
    attractPhase: 0,
    garageIntro: 0,
    garageDir: 1,
    garageDust: null,
    garageW: 0,
    garageH: 0,
    garageDPR: 1,

    collisionCooldown: 0,
    time: 0,
    hudVisible: false,
    hudClock: 0,
    starsSeeded: null,

    /* visual quality toggles (adaptive quality drops these before resolution) */
    fxAsphalt: true,
    fxReflections: true,
    fxScenery: true,
    fxCar: true,

    /* adaptive quality */
    quality: 1,
    adaptive: !/[?&]fixed=1/.test(location.search),
    frameAvg: 16.7,
    qualityTimer: 0,
    perfMode: false,

    /* per-frame scratch (avoids allocations in the render loop) */
    visibleCount: 0,
    carSegsA: [],
    carSegsB: [],
    metrics: { w: 0, h: 0, bottom: 0 },
    speedoClock: -1,
    lastNitro: -1,
    lastDrift: -1,
    lapPipEls: null,

    keys: new Set(),
    touch: { left: false, right: false, accel: false, brake: false, boost: false, drift: false },
    input: { left: false, right: false, accel: false, brake: false, boost: false, drift: false, steer: 0 },

    muted: false,
    resultsToken: 0,
    recordChime: 0,
    arcadeTimeUp: false,
    arcadeSummary: null,
    touchMode: false,
    easyControl: true,
    easyActive: false
  };

  /* ══════════════ HELPERS ══════════════ */

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (n, m) => ((n % m) + m) % m;

  function formatTime(sec) {
    if (!isFinite(sec) || sec < 0) return '--:--.---';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    const ms = Math.floor((sec % 1) * 1000);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(ms).padStart(3, '0')}`;
  }

  function formatShort(sec) {
    if (!isFinite(sec) || sec <= 0) return '--:--.---';
    return formatTime(sec);
  }

  /* Colour strings are built thousands of times per second by the renderer.
     Quantise alpha to 1% and memoise — visually identical, no per-frame GC. */
  const rgbaCache = new Map();
  function rgba(hex, a) {
    const alpha = a === undefined ? 1 : Math.round(a * 100) / 100;
    const key = hex + '|' + alpha;
    const hit = rgbaCache.get(key);
    if (hit !== undefined) return hit;
    let h = hex.replace('#', '');
    if (h.length === 3) h = h.split('').map((c) => c + c).join('');
    const n = parseInt(h, 16);
    const value = `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
    if (rgbaCache.size > 1200) rgbaCache.clear();
    rgbaCache.set(key, value);
    return value;
  }

  /* Full-screen gradients only change when the viewport or theme changes. */
  const gfx = { key: '', sky: null, horizon: null, fog: null, vignette: null, boostEdge: null };

  function prepareGfx(theme) {
    const key = state.W + 'x' + state.H + '|' + theme.id;
    if (gfx.key === key) return gfx;
    const W = state.W;
    const H = state.H;
    const horizon = H * 0.47;
    const ctx = dom.ctx;

    const sky = ctx.createLinearGradient(0, -H * 0.08, 0, horizon + H * 0.12);
    sky.addColorStop(0, theme.sky[0]);
    sky.addColorStop(0.42, theme.sky[1]);
    sky.addColorStop(0.76, theme.sky[2]);
    sky.addColorStop(1, theme.sky[3]);

    const glow = ctx.createLinearGradient(0, horizon - H * 0.07, 0, horizon + H * 0.07);
    glow.addColorStop(0, rgba(theme.sunGlow, 0));
    glow.addColorStop(0.52, rgba(theme.sunGlow, 0.16));
    glow.addColorStop(1, rgba(theme.sunGlow, 0));

    const fog = ctx.createLinearGradient(0, horizon - H * 0.02, 0, horizon + H * 0.6);
    fog.addColorStop(0, rgba(theme.fog, 0.92));
    fog.addColorStop(0.15, rgba(theme.fog, 0.55));
    fog.addColorStop(0.5, rgba(theme.fog, 0.12));
    fog.addColorStop(1, rgba(theme.fog, 0));

    const vignette = ctx.createRadialGradient(W / 2, H * 0.54, Math.min(W, H) * 0.3,
      W / 2, H * 0.54, Math.max(W, H) * 0.74);
    vignette.addColorStop(0, 'rgba(0,0,0,0)');
    vignette.addColorStop(0.7, 'rgba(3,3,12,0.1)');
    vignette.addColorStop(1, 'rgba(2,2,9,0.52)');

    const diagonal = Math.hypot(W, H);
    const boostEdge = ctx.createRadialGradient(W / 2, horizon + H * 0.015, diagonal * 0.2,
      W / 2, horizon + H * 0.015, diagonal * 0.62);
    boostEdge.addColorStop(0, 'rgba(53,232,255,0)');
    boostEdge.addColorStop(0.72, 'rgba(53,232,255,0.035)');
    boostEdge.addColorStop(1, 'rgba(53,232,255,0.11)');

    const sunReflection = ctx.createLinearGradient(0, horizon, 0, horizon + H * 0.44);
    sunReflection.addColorStop(0, rgba(theme.sunGlow, 0.5));
    sunReflection.addColorStop(0.28, rgba(theme.sunGlow, 0.2));
    sunReflection.addColorStop(0.7, rgba(theme.sunGlow, 0.06));
    sunReflection.addColorStop(1, rgba(theme.sunGlow, 0));

    const haze = ctx.createLinearGradient(0, horizon - H * 0.05, 0, horizon + H * 0.13);
    haze.addColorStop(0, rgba(theme.fog, 0));
    haze.addColorStop(0.32, rgba(theme.fog, 0.42));
    haze.addColorStop(1, rgba(theme.fog, 0));

    gfx.key = key;
    gfx.sky = sky;
    gfx.horizon = glow;
    gfx.fog = fog;
    gfx.vignette = vignette;
    gfx.boostEdge = boostEdge;
    gfx.sunReflection = sunReflection;
    gfx.haze = haze;
    return gfx;
  }

  function findSegment(track, z) {
    const len = track.segments.length;
    const i = Math.floor(z / track.segmentLength) % len;
    return track.segments[(i + len) % len];
  }

  function seeded(seed) {
    let t = seed >>> 0;
    return function () {
      t += 0x6d2b79f5;
      let r = Math.imul(t ^ (t >>> 15), 1 | t);
      r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  }

  const store = {
    get(key, fallback) {
      try {
        const v = localStorage.getItem(key);
        return v === null ? fallback : v;
      } catch (e) { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem(key, String(value)); } catch (e) { /* ignore */ }
    }
  };

  function bestKey(trackId) { return `neonapex.best.${trackId}`; }
  function loadBest(trackId) {
    const v = parseFloat(store.get(bestKey(trackId), ''));
    return isFinite(v) && v > 0 ? v : Infinity;
  }
  function saveBest(trackId, value) { store.set(bestKey(trackId), value.toFixed(3)); }
  function paintKey(carId) { return `neonapex.paint.${carId}`; }

  function kmhOf(speed) { return Math.round(speed * KMH); }

  /* ══════════════ STARS / VISUAL DATA ══════════════ */

  const starCache = new Map();

  function getStars(theme) {
    if (starCache.has(theme.id)) return starCache.get(theme.id);
    const rnd = seeded(theme.seed + 919);
    const arr = [];
    for (let i = 0; i < theme.stars; i++) {
      arr.push({
        x: rnd(),
        y: Math.pow(rnd(), 1.35) * 0.44,
        r: 0.4 + rnd() * 1.5,
        a: 0.25 + rnd() * 0.65,
        p: rnd() * Math.PI * 2,
        big: rnd() > 0.92
      });
    }
    starCache.set(theme.id, arr);
    return arr;
  }

  const starLayerCache = new Map();
  const bigStarCache = new Map();

  function getBigStars(theme) {
    let arr = bigStarCache.get(theme.id);
    if (!arr) {
      arr = getStars(theme).filter((s) => s.big);
      bigStarCache.set(theme.id, arr);
    }
    return arr;
  }

  /* Bake the 100+ static star dots into one bitmap; only the few bright
     ones keep their individual twinkle. */
  function getStarLayer(theme) {
    const horizon = Math.round(state.H * 0.47);
    const w = Math.max(1, Math.round(state.W));
    const key = theme.id + ':' + w + ':' + horizon;
    let layer = starLayerCache.get(key);
    if (layer) return layer;
    layer = document.createElement('canvas');
    layer.width = w;
    layer.height = Math.max(1, horizon);
    const x = layer.getContext('2d');
    const stars = getStars(theme);
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      if (s.big) continue;
      x.globalAlpha = s.a;
      x.fillStyle = s.r > 1.2 ? '#f2feff' : '#c9e2ff';
      x.fillRect(s.x * w, s.y * horizon * 0.98, s.r, s.r);
    }
    if (starLayerCache.size > 6) starLayerCache.clear();
    starLayerCache.set(key, layer);
    return layer;
  }

  const cloudCache = new Map();

  /* Soft stratus bands for the sunset — baked once per theme. */
  function getCloudLayer(theme) {
    let layer = cloudCache.get(theme.id);
    if (layer) return layer;
    const cw = 1024;
    const ch = 256;
    layer = document.createElement('canvas');
    layer.width = cw;
    layer.height = ch;
    const x = layer.getContext('2d');
    const rnd = seeded(theme.seed + 77);
    const warm = theme.sky[3];
    const cool = theme.sky[2];
    x.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 24; i++) {
      const cy = ch * (0.32 + rnd() * 0.58);
      const cx = rnd() * cw;
      const rw = 90 + rnd() * 240;
      const rh = 9 + rnd() * 26;
      const g = x.createRadialGradient(cx, cy, 0, cx, cy, rw);
      const col = i % 2 ? warm : cool;
      g.addColorStop(0, rgba(col, 0.12 + rnd() * 0.1));
      g.addColorStop(0.55, rgba(col, 0.045));
      g.addColorStop(1, rgba(col, 0));
      x.save();
      x.translate(cx, cy);
      x.scale(1, rh / rw);
      x.translate(-cx, -cy);
      x.fillStyle = g;
      x.beginPath();
      x.arc(cx, cy, rw, 0, Math.PI * 2);
      x.fill();
      x.restore();
    }
    cloudCache.set(theme.id, layer);
    return layer;
  }

  let grainPattern = null;

  /* Film grain / gradient dither. One pattern fill kills the banding that
     made the old sky read as flat vector art. */
  function getGrainPattern(ctx) {
    if (grainPattern) return grainPattern;
    const size = 96;
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const x = c.getContext('2d');
    const img = x.createImageData(size, size);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = 110 + Math.random() * 40;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 9 + Math.random() * 11;
    }
    x.putImageData(img, 0, 0);
    grainPattern = ctx.createPattern(c, 'repeat');
    return grainPattern;
  }

  function makeStreaks() {
    const arr = [];
    const rnd = seeded(31337);
    for (let i = 0; i < 30; i++) {
      arr.push({
        a: rnd() * Math.PI * 2,
        r: 0.18 + rnd() * 0.42,
        len: 0.05 + rnd() * 0.2,
        w: 0.6 + rnd() * 1.8,
        phase: rnd()
      });
    }
    return arr;
  }

  /* ══════════════ SPRITES ══════════════ */

  const rivalSprites = RIVALS.map((r) => Sprites.getCar({
    color: r.color, accent: r.accent, style: r.style, player: false, label: ''
  }));

  function refreshRivalSprites() {
    if (typeof Showroom3D === 'undefined' || !Showroom3D.modelReady) return;
    RIVALS.forEach((r, i) => {
      const hero = Showroom3D.getRaceSprite({
        id: `rival-${i}`,
        color: r.color,
        accent: r.accent,
        style: r.style
      });
      if (hero) rivalSprites[i] = hero;
    });
    if (state.ai && state.ai.length) {
      state.ai.forEach((ai, i) => {
        if (rivalSprites[i]) ai.sprite = rivalSprites[i];
      });
    }
  }

  function getCarSprite(car) {
    if (typeof Showroom3D !== 'undefined' && Showroom3D.ready) {
      const hero = Showroom3D.getRaceSprite(car);
      if (hero) return hero;
    }
    return Sprites.getCar({
      color: car.color, accent: car.accent, style: car.style, player: true, label: ''
    });
  }

  function getCarVariant(index, paintIndex) {
    const base = CARS[mod(index, CARS.length)];
    const paint = base.paints[mod(paintIndex, base.paints.length)] || base.paints[0];
    return Object.assign({}, base, {
      color: paint.color,
      accent: paint.accent,
      paintName: paint.name
    });
  }

  /* ══════════════ MENU ══════════════ */

  function buildMenuCards() {
    dom.carGrid.innerHTML = CARS.map((car, i) => `
      <button class="g-car-item" data-car="${i}" style="--car:${car.color};--car2:${car.accent}" aria-label="${car.name}">
        <span class="g-car-num">0${i + 1}</span>
        <span class="g-car-main"><b>${car.name}</b><em>${car.cn} · ${car.tag}</em></span>
        <span class="g-car-class">${car.cls}</span>
      </button>
    `).join('');

    dom.trackGrid.innerHTML = Track.TRACKS.map((t, i) => `
      <button class="g-track-item" data-track="${i}" style="--track:${t.accent};--preview:${t.preview}" aria-label="${t.name}">
        <span class="g-track-preview"></span>
        <span class="g-track-info"><b>${t.name}</b><em>${t.cn}</em></span>
        <span class="g-track-diff">${t.diff}</span>
      </button>
    `).join('');

    dom.modeGrid.innerHTML = Track.MODES.map((m, i) => `
      <button class="g-mode-item" data-mode="${i}" style="--mode:${m.accent}" aria-label="${m.cn}">
        <b>${m.cn}</b><em>${m.name}</em><span>${m.short}</span>
      </button>
    `).join('');
  }

  function refreshSelectionUI() {
    dom.carGrid.querySelectorAll('.g-car-item').forEach((el, i) => {
      el.classList.toggle('selected', i === state.selectedCar);
      el.setAttribute('aria-pressed', i === state.selectedCar ? 'true' : 'false');
      const c = i === state.selectedCar ? state.car : CARS[i];
      el.style.setProperty('--car', c.color);
      el.style.setProperty('--car2', c.accent);
    });
    dom.trackGrid.querySelectorAll('.g-track-item').forEach((el, i) => {
      el.classList.toggle('selected', i === state.selectedTrack);
      el.setAttribute('aria-pressed', i === state.selectedTrack ? 'true' : 'false');
    });

    const base = CARS[state.selectedCar];
    const car = state.car;
    const track = Track.TRACKS[state.selectedTrack];
    const indexLabel = String(state.selectedCar + 1).padStart(2, '0');

    dom.screenMenu.style.setProperty('--active', car.color);
    dom.screenMenu.style.setProperty('--active2', car.accent);

    dom.showcaseIndex.textContent = indexLabel;
    dom.showcaseName.textContent = car.name;
    dom.showcaseCn.textContent = car.cn;
    dom.showcaseTag.textContent = car.tag;
    dom.showcaseBrand.textContent = car.brand;
    dom.showcaseClass.textContent = car.cls;
    dom.showcaseDesc.textContent = car.desc;
    dom.showcaseEngine.textContent = `${car.engine} · ${car.drive}`;
    dom.specSpeed.textContent = String(car.topSpeed);
    dom.specAccel.textContent = car.zeroTo100.toFixed(1);
    dom.specPower.textContent = String(car.power);
    dom.specWeight.textContent = String(car.weight);
    dom.specDrive.textContent = car.drive;
    dom.carIndexLabel.textContent = indexLabel;
    dom.menuClass.textContent = car.cls;
    dom.panelTrackName.textContent = track.name;
    dom.panelWeather.textContent = track.id === 'midnight' ? 'RAIN · 18°C'
      : track.id === 'canyon' ? 'DRY · 31°C' : 'DRY · 24°C';
    dom.mapLength.textContent = (Track.getTrack(track.id).length / 100000).toFixed(2) + ' KM';
    dom.paintName.textContent = car.paintName || base.paints[state.paintIndex].name;

    dom.paintOptions.innerHTML = base.paints.map((p, i) => `
      <button class="g-paint-option${i === state.paintIndex ? ' selected' : ''}" data-paint="${i}"
        style="--swatch:${p.color};--swatch2:${p.accent}" title="${p.name}" aria-label="${p.name}">
        <i></i>
      </button>
    `).join('');

    const bars = dom.screenMenu.querySelectorAll('.g-bar');
    bars.forEach((row, i) => {
      const value = car.stats[i] * 20;
      row.querySelector('i b').style.width = value + '%';
      row.querySelector('em').textContent = String(value);
    });

    dom.menuBest.textContent = formatShort(loadBest(track.id));

    const modeIndex = Math.max(0, Track.MODES.findIndex((m) => m.id === state.modeId));
    const mode = Track.MODES[modeIndex];
    dom.modeGrid.querySelectorAll('.g-mode-item').forEach((el, i) => {
      el.classList.toggle('selected', i === modeIndex);
      el.setAttribute('aria-pressed', i === modeIndex ? 'true' : 'false');
    });
    dom.modeDesc.textContent = mode.desc;
    dom.btnStartMain.textContent = mode.cta;
    dom.btnStartSub.innerHTML = `${mode.sub} <b>▶</b>`;
    dom.arcadeHud.style.setProperty('--mode-accent', mode.accent);

    if (typeof Showroom3D !== 'undefined' && Showroom3D.ready) Showroom3D.setCar(car);
  }

  function selectCar(index, silent) {
    const previous = state.selectedCar;
    const next = mod(index, CARS.length);
    if (!silent) {
      state.garageDir = index >= previous ? 1 : -1;
      if (next !== previous) state.garageIntro = 1;
    }
    state.selectedCar = next;
    const base = CARS[state.selectedCar];
    const savedPaint = parseInt(store.get(paintKey(base.id), '0'), 10);
    state.paintIndex = isFinite(savedPaint) ? mod(savedPaint, base.paints.length) : 0;
    state.car = getCarVariant(state.selectedCar, state.paintIndex);
    state.carSprite = getCarSprite(state.car);
    refreshSelectionUI();
    store.set('neonapex.car', state.car.id);
    if (!silent) AudioEngine.sfx('click');
  }

  function selectPaint(index) {
    const base = CARS[state.selectedCar];
    const next = mod(index, base.paints.length);
    if (next === state.paintIndex) return;
    state.paintIndex = next;
    state.car = getCarVariant(state.selectedCar, state.paintIndex);
    state.carSprite = getCarSprite(state.car);
    state.garageIntro = 0.8;
    store.set(paintKey(base.id), String(next));
    refreshSelectionUI();
    AudioEngine.sfx('click');
  }

  function selectTrack(index, silent) {
    state.selectedTrack = mod(index, Track.TRACKS.length);
    const meta = Track.TRACKS[state.selectedTrack];
    state.track = Track.getTrack(meta.id);
    state.bestLap = loadBest(meta.id);
    state.stars = getStars(state.track.theme);
    resetAttract();
    refreshSelectionUI();
    store.set('neonapex.track', meta.id);
    if (!silent) AudioEngine.sfx('click');
  }

  function selectMode(index, silent) {
    const next = mod(index, Track.MODES.length);
    state.modeId = Track.MODES[next].id;
    store.set('neonapex.mode', state.modeId);
    refreshSelectionUI();
    if (!silent) AudioEngine.sfx('click');
  }

  function resetAttract() {
    if (!state.track) return;
    state.attractPhase = 0;
    state.position = state.track.length * 0.31;
    state.playerX = 0;
    state.steer = 0;
    state.roadCurve = 0;
    state.speed = 5200;
    state.bgShift = 0;
    state.fov = 100;
    state.boosting = false;
    state.drifting = false;
    state.offroad = false;
    state.shake = 0;
    state.particles.length = 0;
  }

  /* ══════════════ HUD ══════════════ */

  function setText(el, value) {
    const s = value === null || value === undefined ? '' : String(value);
    if (el.textContent !== s) el.textContent = s;
  }

  function buildLapPips() {
    dom.lapPips.innerHTML = Array.from({ length: LAPS }, () => '<i></i>').join('');
    state.lapPipEls = Array.from(dom.lapPips.children);
  }

  function updateLapPips() {
    const pips = state.lapPipEls;
    if (!pips) return;
    for (let i = 0; i < pips.length; i++) {
      const next = i < state.lap - 1 ? 'done'
        : (i === state.lap - 1 && state.lap <= LAPS ? 'now' : '');
      if (pips[i].className !== next) pips[i].className = next;
    }
  }

  function showHUD() {
    state.hudVisible = true;
    dom.hud.classList.remove('hidden');
    applyControlMode();
  }

  function hideHUD() {
    state.hudVisible = false;
    dom.hud.classList.add('hidden');
    applyControlMode();
  }

  function updateHUD(force) {
    if (!state.hudVisible) return;
    const now = state.time;
    const full = force || now - state.hudClock >= 0.055;

    /* nitro moves every frame; keep it cheap and skip redundant DOM writes */
    const nitro = Math.round(state.nitro);
    if (nitro !== state.lastNitro) {
      state.lastNitro = nitro;
      dom.nitroPct.textContent = nitro;
      dom.nitroFill.style.width = nitro + '%';
    }
    if (!full) return;
    state.hudClock = now;

    setText(dom.lapCurrent, Math.min(state.lap, LAPS));
    setText(dom.lapTotal, LAPS);
    setText(dom.posCurrent, state.place);
    setText(dom.posTotal, state.ai.length + 1);
    setText(dom.raceTime, formatTime(state.raceTime));
    setText(dom.lapTime, formatTime(state.raceTime - state.lapStart));
    setText(dom.bestLap, formatShort(state.bestLap));

    const drift = Math.round(state.driftBanked + state.driftActive);
    if (drift !== state.lastDrift) {
      state.lastDrift = drift;
      dom.driftScore.textContent = drift.toLocaleString('en-US');
    }
    setText(dom.driftMult, 'x' + state.driftCombo.toFixed(1));
    dom.driftBox.classList.toggle('active', state.drifting);

    updateLapPips();
  }

  function showPopup(text, sub, tone) {
    const el = document.createElement('div');
    el.className = 'popup ' + (tone || 'pink');
    el.innerHTML = `${text}${sub ? `<small>${sub}</small>` : ''}`;
    el.style.left = (50 + (Math.random() * 14 - 7)) + '%';
    el.style.top = (49 + Math.random() * 13) + '%';
    while (dom.popupLayer.children.length > 4) dom.popupLayer.firstChild.remove();
    dom.popupLayer.appendChild(el);
    setTimeout(() => el.remove(), 1400);
  }

  function clearPopups() {
    dom.popupLayer.innerHTML = '';
  }

  function flashScreen(color, duration) {
    state.flashColor = color;
    state.flash = 1;
    state.flashTimer = duration || 0.22;
  }

  /* ══════════════ SOUND / FULLSCREEN ══════════════ */

  let musicStarted = false;

  function unlockAudio() {
    AudioEngine.unlock();
    if (!musicStarted) {
      AudioEngine.startMusic();
      musicStarted = true;
    }
  }

  function applyMuteUI() {
    state.muted = AudioEngine.muted;
    document.body.classList.toggle('muted', state.muted);
    const label = state.muted ? '取消静音' : '静音';
    dom.btnMute.setAttribute('aria-label', label);
    dom.btnMenuMute.setAttribute('aria-label', label);
    dom.btnMute.setAttribute('aria-pressed', state.muted ? 'true' : 'false');
    dom.btnMenuMute.setAttribute('aria-pressed', state.muted ? 'true' : 'false');
  }

  function toggleMute() {
    unlockAudio();
    AudioEngine.setMuted(!AudioEngine.muted);
    state.muted = AudioEngine.muted;
    store.set('neonapex.muted', state.muted ? '1' : '0');
    applyMuteUI();
    if (!state.muted) AudioEngine.sfx('click');
  }

  function toggleFullscreen() {
    unlockAudio();
    try {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen();
      } else {
        document.exitFullscreen();
      }
    } catch (e) { /* unsupported */ }
  }

  /* ══════════════ RESIZE ══════════════ */

  function sizeGameCanvas() {
    const w = state.W;
    const h = state.H;
    state.DPR = Math.min(window.devicePixelRatio || 1, 2) * state.quality;
    dom.canvas.width = Math.max(1, Math.round(w * state.DPR));
    dom.canvas.height = Math.max(1, Math.round(h * state.DPR));
    dom.canvas.style.width = w + 'px';
    dom.canvas.style.height = h + 'px';
    dom.ctx.setTransform(state.DPR, 0, 0, state.DPR, 0, 0);
  }

  function resize() {
    state.W = window.innerWidth;
    state.H = window.innerHeight;
    sizeGameCanvas();
    state.horizon = state.H * 0.47;
    state.streaks = makeStreaks();
    if (typeof Race3D !== 'undefined' && Race3D.ready) Race3D.resize(state.W, state.H);
    resizeGarage();
  }

  /* Drop the internal resolution (never the CSS size) when the frame budget
     slips, and claw it back once there is headroom again. */
  function sampleQuality(rawMs) {
    if (!state.adaptive || rawMs <= 0 || rawMs > 120) return;
    state.frameAvg += (rawMs - state.frameAvg) * 0.06;
    state.qualityTimer += rawMs;
    if (state.qualityTimer < 1500) return;
    state.qualityTimer = 0;
    let q = state.quality;
    if (state.frameAvg > 21 && q > 0.62) q = Math.max(0.62, q - 0.1);
    else if (state.frameAvg < 13.5 && q < 1) q = Math.min(1, q + 0.06);
    if (Math.abs(q - state.quality) < 0.001) return;
    state.quality = q;
    state.frameAvg = 16.7;
    sizeGameCanvas();
    setPerfMode(q < 0.85);
  }

  function setPerfMode(on) {
    if (state.perfMode === on) return;
    state.perfMode = on;
    document.body.classList.toggle('perf-mode', on);
  }

  function resizeGarage() {
    const canvas = dom.garageCanvas;
    if (!canvas) return;
    const rect = dom.garageStage.getBoundingClientRect();
    const width = Math.max(1, Math.round(rect.width));
    const height = Math.max(1, Math.round(rect.height));
    const dpr = state.DPR || 1;
    state.garageW = width;
    state.garageH = height;
    state.garageDPR = dpr;
    const pw = Math.round(width * dpr);
    const ph = Math.round(height * dpr);
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
    if (typeof Showroom3D !== 'undefined' && Showroom3D.ready) Showroom3D.resize(width, height, dpr);
  }

  function initShowroom3D() {
    if (typeof Showroom3D === 'undefined' || !dom.garage3d) return;
    let ok = false;
    try { ok = Showroom3D.init(dom.garage3d); } catch (e) { ok = false; }
    if (!ok) {
      dom.garageStage.classList.add('no-3d');
      return;
    }
    const rect = dom.garageStage.getBoundingClientRect();
    Showroom3D.resize(rect.width, rect.height, state.DPR);
    if (state.car) Showroom3D.setCar(state.car);
  }

  /* ══════════════ INPUT ══════════════ */

  const CONTROL_KEYS = {
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right',
    ArrowUp: 'accel', KeyW: 'accel',
    ArrowDown: 'brake', KeyS: 'brake',
    Space: 'boost',
    ShiftLeft: 'drift', ShiftRight: 'drift'
  };

  function syncInput() {
    const k = state.keys;
    const t = state.touch;
    const easy = easyIsActive();
    const gesture = easy && typeof TouchEasy !== 'undefined' ? TouchEasy.values() : null;
    const gs = gesture ? clamp(gesture.steer, -1, 1) : 0;
    const gBoost = !!(gesture && gesture.boost);
    const gBrake = !!(gesture && gesture.brake);

    state.easyActive = easy;
    state.input.steer = gs;
    state.input.left = t.left || k.has('ArrowLeft') || k.has('KeyA') || gs < -0.12;
    state.input.right = t.right || k.has('ArrowRight') || k.has('KeyD') || gs > 0.12;
    /* One-finger mode drives the throttle itself: no pedal to hold down. */
    state.input.accel = t.accel || k.has('ArrowUp') || k.has('KeyW') ||
      (easy && !gBrake && !k.has('ArrowDown') && !k.has('KeyS'));
    state.input.brake = t.brake || k.has('ArrowDown') || k.has('KeyS') || gBrake;
    state.input.boost = t.boost || k.has('Space') || gBoost;
    state.input.drift = t.drift || k.has('ShiftLeft') || k.has('ShiftRight');
  }

  function easyIsActive() {
    return state.touchMode && state.easyControl && state.hudVisible &&
      state.mode === 'racing';
  }

  function applyControlMode() {
    document.body.classList.toggle('easy-control', state.touchMode && state.easyControl);
    const label = state.easyControl ? '操控：轻松单指' : '操控：经典按钮';
    if (dom.btnControl) {
      dom.btnControl.classList.toggle('active', state.easyControl);
      dom.btnControl.setAttribute('aria-label', label);
      dom.btnControl.title = label;
    }
    if (dom.btnControlPause) dom.btnControlPause.textContent = label;
    const on = easyIsActive();
    if (typeof TouchEasy !== 'undefined') TouchEasy.setVisible(on);
    syncInput();
  }

  function toggleControlMode() {
    state.easyControl = !state.easyControl;
    store.set('neonapex.control', state.easyControl ? 'easy' : 'classic');
    for (const key of Object.keys(state.touch)) {
      state.touch[key] = typeof state.touch[key] === 'number' ? 0 : false;
    }
    if (typeof TouchEasy !== 'undefined') TouchEasy.reset();
    document.querySelectorAll('[data-control].pressed').forEach((el) => el.classList.remove('pressed'));
    applyControlMode();
    AudioEngine.sfx('click');
    showPopup(state.easyControl ? '轻松单指' : '经典按钮',
      state.easyControl ? 'ONE FINGER · AUTO GAS' : '6 BUTTONS', 'cyan');
  }

  function onKeyDown(e) {
    const code = e.code;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
      e.preventDefault();
    }
    if (code === 'KeyM') {
      if (!e.repeat) toggleMute();
      return;
    }
    if (code === 'KeyF') {
      if (!e.repeat) toggleFullscreen();
      return;
    }
    if (code === 'Escape' || code === 'KeyP') {
      if (!e.repeat) togglePause();
      return;
    }

    if (state.mode === 'menu') {
      if (code === 'Digit1' || code === 'Digit2' || code === 'Digit3') {
        if (!e.repeat) selectMode(Number(code.slice(-1)) - 1);
        return;
      }
      if (code === 'ArrowLeft') { selectCar(state.selectedCar - 1); return; }
      if (code === 'ArrowRight') { selectCar(state.selectedCar + 1); return; }
      if (code === 'ArrowUp') { selectTrack(state.selectedTrack - 1); return; }
      if (code === 'ArrowDown') { selectTrack(state.selectedTrack + 1); return; }
      if ((code === 'Enter' || code === 'NumpadEnter' || code === 'Space') && !e.repeat) {
        unlockAudio();
        startRace();
      }
      return;
    }

    if (state.mode === 'paused') {
      if ((code === 'Enter' || code === 'NumpadEnter') && !e.repeat) resumeGame();
      if (code === 'KeyR' && !e.repeat) startRace();
      return;
    }

    if (state.mode === 'finished') {
      if ((code === 'Enter' || code === 'NumpadEnter' || code === 'KeyR') && !e.repeat) startRace();
      return;
    }

    if (code === 'KeyR' && !e.repeat) {
      startRace();
      return;
    }

    unlockAudio();
    state.keys.add(code);
    syncInput();
  }

  function onKeyUp(e) {
    state.keys.delete(e.code);
    syncInput();
  }

  function bindTouchButtons() {
    document.querySelectorAll('[data-control]').forEach((btn) => {
      const control = btn.dataset.control;
      const press = (e) => {
        e.preventDefault();
        unlockAudio();
        state.touch[control] = true;
        btn.classList.add('pressed');
        syncInput();
        try { btn.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      };
      const release = (e) => {
        state.touch[control] = false;
        btn.classList.remove('pressed');
        syncInput();
        if (e && e.pointerId !== undefined) {
          try { btn.releasePointerCapture(e.pointerId); } catch (err) { /* ignore */ }
        }
      };
      btn.addEventListener('pointerdown', press);
      btn.addEventListener('pointerup', release);
      btn.addEventListener('pointercancel', release);
      btn.addEventListener('pointerleave', (e) => {
        if (e.buttons === 0) release(e);
      });
      btn.addEventListener('contextmenu', (e) => e.preventDefault());
    });
  }

  /* ══════════════ INIT ══════════════ */

  function init() {
    state.muted = store.get('neonapex.muted', '0') === '1';
    AudioEngine.setMuted(state.muted);

    const params = new URLSearchParams(location.search);
    const carId = params.get('car') || store.get('neonapex.car', 'phantom');
    const trackId = params.get('track') || store.get('neonapex.track', 'midnight');
    const modeId = params.get('mode') || store.get('neonapex.mode', 'hunt');
    const carIndex = CARS.findIndex((c) => c.id === carId);
    const trackIndex = Track.TRACKS.findIndex((t) => t.id === trackId);
    const modeIndex = Track.MODES.findIndex((m) => m.id === modeId);
    state.modeId = Track.MODES[modeIndex >= 0 ? modeIndex : 1].id;

    buildMenuCards();
    Arcade.init({
      popup: showPopup,
      flash: flashScreen,
      sfx: (name) => AudioEngine.sfx(name),
      burst: (kind) => {
        if (kind === 'hazard') spawnSparks(18);
        else if (kind === 'mission' || kind === 'checkpoint') spawnConfetti(20);
        else spawnSparks(5);
      },
      onTimeUp: () => { state.arcadeTimeUp = true; }
    });
    resize();
    if (typeof Race3D !== 'undefined') Race3D.init();
    window.addEventListener('showroom-ready', () => {
      dom.garageStage.classList.add('webgl');
      resizeGarage();
      if (state.car) {
        state.carSprite = getCarSprite(state.car);
        refreshSelectionUI();
        state.garageIntro = 1;
      }
      refreshRivalSprites();
    });
    window.addEventListener('showroom-fleet-ready', () => {
      refreshRivalSprites();
    });
    window.addEventListener('showroom-failed', () => {
      dom.garageStage.classList.add('no-3d');
    });
    selectCar(carIndex >= 0 ? carIndex : 0, true);
    selectTrack(trackIndex >= 0 ? trackIndex : 0, true);
    initShowroom3D();
    applyMuteUI();

    state.touchMode = window.matchMedia('(pointer: coarse)').matches ||
      'ontouchstart' in window ||
      (navigator.maxTouchPoints || 0) > 0;
    if (state.touchMode) document.body.classList.add('touch-mode');
    state.easyControl = store.get('neonapex.control', 'easy') !== 'classic';

    if (typeof TouchEasy !== 'undefined') {
      TouchEasy.init({
        sync: syncInput,
        isActive: easyIsActive,
        isDrifting: () => state.drifting
      });
    }
    applyControlMode();

    if (dom.btnControl) dom.btnControl.addEventListener('click', toggleControlMode);
    if (dom.btnControlPause) dom.btnControlPause.addEventListener('click', toggleControlMode);

    bindTouchButtons();

    dom.carGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-car]');
      if (!btn) return;
      unlockAudio();
      selectCar(Number(btn.dataset.car));
    });
    dom.trackGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-track]');
      if (!btn) return;
      unlockAudio();
      selectTrack(Number(btn.dataset.track));
    });
    dom.modeGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-mode]');
      if (!btn) return;
      unlockAudio();
      selectMode(Number(btn.dataset.mode));
    });

    dom.carPrev.addEventListener('click', () => { unlockAudio(); selectCar(state.selectedCar - 1); });
    dom.carNext.addEventListener('click', () => { unlockAudio(); selectCar(state.selectedCar + 1); });
    dom.paintOptions.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-paint]');
      if (!btn) return;
      unlockAudio();
      selectPaint(Number(btn.dataset.paint));
    });

    let swipeStart = null;
    dom.garageStage.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.g-arrow')) return;
      swipeStart = { x: e.clientX, y: e.clientY };
    });
    dom.garageStage.addEventListener('pointerup', (e) => {
      if (!swipeStart) return;
      const dx = e.clientX - swipeStart.x;
      const dy = e.clientY - swipeStart.y;
      swipeStart = null;
      if (Math.abs(dx) > 38 && Math.abs(dx) > Math.abs(dy) * 1.15) {
        selectCar(state.selectedCar + (dx < 0 ? 1 : -1));
      }
    });
    dom.garageStage.addEventListener('pointercancel', () => { swipeStart = null; });

    let wheelLock = false;
    dom.garageStage.addEventListener('wheel', (e) => {
      if (wheelLock || Math.abs(e.deltaY) < 8) return;
      e.preventDefault();
      wheelLock = true;
      selectCar(state.selectedCar + (e.deltaY > 0 ? 1 : -1));
      setTimeout(() => { wheelLock = false; }, 260);
    }, { passive: false });

    dom.btnStart.addEventListener('click', () => { unlockAudio(); startRace(); });
    dom.btnResume.addEventListener('click', resumeGame);
    dom.btnRestart.addEventListener('click', () => { unlockAudio(); startRace(); });
    dom.btnQuit.addEventListener('click', returnToMenu);
    dom.btnAgain.addEventListener('click', () => { unlockAudio(); startRace(); });
    dom.btnGarage.addEventListener('click', returnToMenu);
    dom.btnPause.addEventListener('click', togglePause);
    dom.btnMute.addEventListener('click', toggleMute);
    dom.btnMenuMute.addEventListener('click', toggleMute);
    dom.btnFullscreen.addEventListener('click', toggleFullscreen);
    dom.btnMenuFullscreen.addEventListener('click', toggleFullscreen);

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('keyup', onKeyUp);
    window.addEventListener('resize', resize);
    window.addEventListener('orientationchange', () => setTimeout(resize, 120));
    window.addEventListener('blur', () => {
      state.keys.clear();
      for (const key of Object.keys(state.touch)) {
        state.touch[key] = typeof state.touch[key] === 'number' ? 0 : false;
      }
      if (typeof TouchEasy !== 'undefined') TouchEasy.reset();
      document.querySelectorAll('[data-control].pressed').forEach((el) => el.classList.remove('pressed'));
      syncInput();
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && (state.mode === 'racing' || state.mode === 'countdown')) pauseGame();
    });

    window.addEventListener('pointerdown', () => {
      unlockAudio();
    }, { once: true });
    window.addEventListener('keydown', () => {
      unlockAudio();
    }, { once: true });

    window.addEventListener('contextmenu', (e) => {
      if (e.target.closest('#app')) e.preventDefault();
    });

    buildLapPips();
    state.time = 0;
    state.lastFrame = performance.now();
    if (/[?&]debug=1/.test(location.search)) window.__neon = state;
    requestAnimationFrame(frame);
    if (/[?&]autostart=1/.test(location.search)) setTimeout(startRace, 900);
    setTimeout(resizeGarage, 120);

    // Warm up the other circuits after the first paint.
    setTimeout(() => {
      Track.TRACKS.forEach((t) => {
        if (t.id !== state.track.id) Track.getTrack(t.id);
      });
    }, 900);
  }

  /* ══════════════ RACE LIFECYCLE ══════════════ */

  function createAIAgents() {
    const diff = state.track.meta.difficulty;
    return RIVALS.map((r, i) => {
      const base = r.base + (diff - 1) * 450;
      return {
        id: i,
        color: r.color,
        accent: r.accent,
        style: r.style,
        lane: r.lane,
        offset: r.lane,
        z: r.gap % state.track.length,
        distance: r.gap,
        base,
        speed: base * 0.78,
        phase: i * 1.73 + 0.4,
        wobble: 0.28 + i * 0.045,
        finished: false,
        sprite: rivalSprites[i]
      };
    });
  }

  function attachCars() {
    const segments = state.track.segments;
    const len = segments.length;
    const prev = state.carSegsA;
    const cur = state.carSegsB;
    for (let i = 0; i < prev.length; i++) segments[prev[i]].cars.length = 0;
    cur.length = 0;
    for (const ai of state.ai) {
      const idx = Math.floor(ai.z / state.track.segmentLength) % len;
      const cars = segments[idx].cars;
      cars.push({
        ai,
        percent: (ai.z % state.track.segmentLength) / state.track.segmentLength
      });
      if (cars.length === 1) cur.push(idx);
    }
    state.carSegsA = cur;
    state.carSegsB = prev;
  }

  function calcPlace() {
    let ahead = 0;
    for (const ai of state.ai) {
      if (ai.distance > state.distance) ahead++;
    }
    return ahead + 1;
  }

  function resetRace() {
    state.car = getCarVariant(state.selectedCar, state.paintIndex);
    state.carSprite = getCarSprite(state.car);
    state.track = Track.getTrack(Track.TRACKS[state.selectedTrack].id);
    state.stars = getStars(state.track.theme);
    state.bestLap = loadBest(state.track.meta.id);
    state.rainy = state.track.theme.weather === 'rain';
    state.rain.length = 0;
    if (state.rainy) initRain();

    state.mode = 'countdown';
    state.modeBeforePause = 'countdown';
    state.position = 0;
    state.distance = 0;
    state.speed = 0;
    state.speedKmh = 0;
    state.maxSpeedReached = 0;
    state.playerX = 0;
    state.playerY = 0;
    state.steer = 0;
    state.roadCurve = 0;
    state.fov = 100;
    state.offroad = false;
    state.drifting = false;
    state.boosting = false;
    state.boostLocked = false;
    state.nitro = 55;
    state.bgShift = 0;
    state.lap = 1;
    state.lapStart = 0;
    state.raceTime = 0;
    state.lapTimes = [];
    state.newBestThisRace = false;
    state.finished = false;
    state.finalPlace = RIVALS.length + 1;
    state.place = RIVALS.length + 1;
    state.countdownTime = 0;
    state.countdownStep = -1;
    state.countdownStart = performance.now();
    state.countdownPaused = 0;
    state.countdownPauseAt = 0;
    state.goTimer = 0;
    state.resultsTimer = 0;
    state.resultsShown = false;
    state.driftTime = 0;
    state.driftActive = 0;
    state.driftBanked = 0;
    state.driftCombo = 1;
    state.shake = 0;
    state.shakeX = 0;
    state.shakeY = 0;
    state.flash = 0;
    state.flashTimer = 0;
    state.particles.length = 0;
    state.smokeTimer = 0;
    state.dustTimer = 0;
    state.boostTimer = 0;
    state.collisionCooldown = 0;
    state.recordChime = 0;
    state.arcadeTimeUp = false;
    state.arcadeSummary = null;
    const arcadeLayout = Track.buildArcadeLayout(state.track, state.modeId);
    Arcade.reset(state.modeId, state.track, arcadeLayout);
    if (typeof Race3D !== 'undefined' && Race3D.ready) {
      Race3D.setPickups(Arcade.getPickups(), Arcade.getCheckpoints());
    }
    state.keys.clear();
    if (typeof TouchEasy !== 'undefined') TouchEasy.reset();
    syncInput();

    state.ai = createAIAgents();
    attachCars();
    if (typeof Race3D !== 'undefined' && Race3D.ready) {
      Race3D.prepare(state.track, state.car, state.ai);
    }

    document.body.classList.remove('boosting');
    dom.countdown.classList.add('hidden');
    dom.screenPause.classList.add('hidden');
    dom.screenPause.classList.remove('active');
    dom.screenResults.classList.add('hidden');
    dom.screenResults.classList.remove('active');
    buildLapPips();
    updateHUD(true);
    state.hudClock = -10;
  }

  function startRace() {
    unlockAudio();
    dom.screenMenu.classList.remove('active');
    resetRace();
    if (typeof Race3D !== 'undefined' && Race3D.ready) Race3D.show();
    showHUD();
    Arcade.updateHUD(true);
    dom.countdown.classList.remove('hidden');
    showCountdown('3', 'HOLD ON', false);
    AudioEngine.setDucked(false);
    AudioEngine.stopEngine();
    AudioEngine.startEngine();
    AudioEngine.setEngine(0.18, false, false, false, false);
    AudioEngine.sfx('start');
    state.lastFrame = performance.now();
  }

  function showCountdown(text, sub, isGo) {
    dom.countdown.classList.remove('hidden');
    dom.countdownText.textContent = text;
    dom.countdownText.classList.toggle('go', !!isGo);
    dom.countdownText.style.animation = 'none';
    void dom.countdownText.offsetWidth;
    dom.countdownText.style.animation = '';
    dom.countdownSub.textContent = sub;
  }

  function hideCountdown() {
    dom.countdown.classList.add('hidden');
  }

  function beginRacing() {
    state.mode = 'racing';
    state.modeBeforePause = 'racing';
    state.raceTime = 0;
    state.lapStart = 0;
    state.goTimer = 0.9;
    showCountdown('GO!', 'FULL THROTTLE', true);
    AudioEngine.sfx('go');
    AudioEngine.setEngine(0.25, true, false, false, false);
  }

  function pauseGame() {
    if (state.mode !== 'racing' && state.mode !== 'countdown') return;
    state.modeBeforePause = state.mode;
    if (state.modeBeforePause === 'countdown' && !state.countdownPauseAt) {
      state.countdownPauseAt = performance.now();
    }
    state.mode = 'paused';
    state.keys.clear();
    syncInput();
    document.body.classList.remove('boosting');
    dom.screenPause.classList.remove('hidden');
    dom.screenPause.classList.add('active');
    AudioEngine.setDucked(true);
    AudioEngine.setEngine(0, false, false, false, false);
  }

  function resumeGame() {
    if (state.mode !== 'paused') return;
    if (state.countdownPauseAt) {
      state.countdownPaused += performance.now() - state.countdownPauseAt;
      state.countdownPauseAt = 0;
    }
    state.mode = state.modeBeforePause;
    dom.screenPause.classList.add('hidden');
    dom.screenPause.classList.remove('active');
    AudioEngine.setDucked(false);
    if (state.boosting) document.body.classList.add('boosting');
    state.lastFrame = performance.now();
    AudioEngine.sfx('click');
  }

  function togglePause() {
    if (state.mode === 'paused') {
      resumeGame();
    } else {
      pauseGame();
    }
  }

  function bankDrift() {
    const pts = Math.round(state.driftActive);
    if (pts > 25) {
      state.driftBanked += pts;
      Arcade.addScore(Math.round(pts * 0.35));
      const perfect = state.driftTime > 1.6;
      showPopup(perfect ? '完美漂移' : '漂移', `+${pts.toLocaleString('en-US')} PTS`, perfect ? 'amber' : 'cyan');
      AudioEngine.sfx('drift');
    }
    state.driftActive = 0;
    state.driftTime = 0;
    state.driftCombo = 1;
  }

  function finishRace() {
    if (state.finished) return;
    state.finished = true;
    state.mode = 'finished';
    state.finalPlace = calcPlace();
    state.finalPlace = Math.max(1, state.finalPlace);
    state.resultsTimer = 1.35;
    state.resultsShown = false;
    bankDrift();
    state.arcadeSummary = Arcade.finish();
    state.speed = Math.min(state.speed, state.car.maxSpeed * 0.4);
    state.boosting = false;
    document.body.classList.remove('boosting');
    hideCountdown();
    AudioEngine.setEngine(0, false, false, false, false);
    AudioEngine.stopEngine();
    AudioEngine.setDucked(true);
    AudioEngine.sfx('finish');
    flashScreen('#ffd47a', 0.4);
    state.shake = 10;
    updateHUD(true);
    if (state.finalPlace <= 3) spawnConfetti(state.finalPlace === 1 ? 130 : 70);
  }

  function showResults() {
    if (state.resultsShown) return;
    state.resultsShown = true;
    hideHUD();
    const place = state.finalPlace;
    const best = Math.min(
      state.bestLap,
      ...(state.lapTimes.length ? state.lapTimes : [Infinity])
    );
    dom.resultRank.textContent = place;
    dom.resultTotal.textContent = formatTime(state.raceTime);
    dom.resultBest.textContent = formatTime(best);
    dom.resultDrift.textContent = state.driftBanked.toLocaleString('en-US');
    dom.resultSpeed.innerHTML = `${Math.round(state.maxSpeedReached)} <small>KM/H</small>`;
    dom.resultNewBest.classList.toggle('hidden', !state.newBestThisRace);

    const arc = state.arcadeSummary;
    dom.resultArcade.classList.toggle('hidden', !arc);
    if (arc) {
      dom.resultArcScore.textContent = arc.score.toLocaleString('en-US');
      dom.resultArcGrade.textContent = arc.grade;
      dom.resultArcMeta.textContent =
        `RINGS ${arc.rings} · MAX COMBO ${arc.maxCombo} · 挑战 ${arc.missionsDone}/${arc.missionsTotal}` +
        (arc.hazards ? ` · 路障 ${arc.hazards}` : '') +
        (state.modeId === 'rush' ? ` · 剩余 ${arc.timeLeft.toFixed(1)}s` : '');
    }

    const titles = {
      1: ['冠军', '你统治了这条赛道。', 'VICTORY'],
      2: ['亚军', '一步之遥，下一次就是冠军。', 'PODIUM'],
      3: ['季军', '登上领奖台，继续追击。', 'PODIUM']
    };
    const info = titles[place] || ['完赛', '赛道不会记住失败者，再跑一局。', 'FINISHED'];
    dom.resultTitle.textContent = info[0];
    dom.resultSub.textContent = info[1];
    dom.resultSeal.textContent = info[2];
    if (Arcade.isTimeUp()) {
      dom.resultTitle.textContent = '时间耗尽';
      dom.resultSub.textContent = '倒计时归零，下次多抢几个检查点。';
      dom.resultSeal.textContent = 'TIME UP';
    }
    dom.resultRank.parentElement.classList.toggle('p1', place === 1);
    dom.screenResults.classList.remove('hidden');
    dom.screenResults.classList.add('active');
    AudioEngine.setDucked(true);
    if (state.newBestThisRace) setTimeout(() => AudioEngine.sfx('record'), 380);
  }

  function returnToMenu() {
    state.mode = 'menu';
    Arcade.stop();
    dom.arcadeHud.classList.add('hidden');
    if (typeof Race3D !== 'undefined') Race3D.hide();
    state.finished = false;
    state.resultsShown = false;
    state.boosting = false;
    state.drifting = false;
    state.rainy = false;
    state.rain.length = 0;
    document.body.classList.remove('boosting');
    dom.screenPause.classList.add('hidden');
    dom.screenPause.classList.remove('active');
    dom.screenResults.classList.add('hidden');
    dom.screenResults.classList.remove('active');
    dom.screenMenu.classList.add('active');
    hideHUD();
    hideCountdown();
    clearPopups();
    AudioEngine.stopEngine();
    AudioEngine.setDucked(false);
    state.keys.clear();
    syncInput();
    state.ai = [];
    attachCars();
    resetAttract();
    state.car = getCarVariant(state.selectedCar, state.paintIndex);
    state.carSprite = getCarSprite(state.car);
    refreshSelectionUI();
    state.garageIntro = 1;
    state.lastFrame = performance.now();
    setTimeout(resizeGarage, 80);
  }

  /* ══════════════ PARTICLES ══════════════ */

  function makePuff(inner, outer) {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(64, 64, 2, 64, 64, 62);
    g.addColorStop(0, inner);
    g.addColorStop(0.55, outer);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g;
    x.beginPath();
    x.arc(64, 64, 62, 0, Math.PI * 2);
    x.fill();
    return c;
  }

  const PUFF = {
    smoke: makePuff('rgba(225,246,255,.55)', 'rgba(140,190,230,.22)'),
    dust: makePuff('rgba(220,178,132,.45)', 'rgba(120,80,52,.2)'),
    boost: makePuff('rgba(130,250,255,.55)', 'rgba(80,160,255,.2)')
  };

  const PARTICLE_CAP = 180;

  function addParticle(p) {
    p.maxLife = p.life;
    p.rot = p.rot || 0;
    p.spin = p.spin || 0;
    p.g = p.g || 0;
    p.grow = p.grow || 0;
    p.alpha = p.alpha === undefined ? 0.5 : p.alpha;
    const arr = state.particles;
    if (arr.length >= PARTICLE_CAP) arr[(Math.random() * arr.length) | 0] = p;
    else arr.push(p);
  }

  function spawnSmoke() {
    const m = getCarMetrics();
    const side = Math.random() < 0.5 ? -1 : 1;
    addParticle({
      type: 'smoke',
      layer: 'back',
      x: state.W / 2 + side * m.w * 0.3 + (Math.random() - 0.5) * m.w * 0.12,
      y: m.bottom - m.h * 0.07,
      vx: side * (18 + Math.random() * 42),
      vy: 24 + Math.random() * 60,
      size: m.w * (0.05 + Math.random() * 0.03),
      grow: m.w * 0.14,
      life: 0.55 + Math.random() * 0.4,
      alpha: 0.32
    });
  }

  function spawnDust() {
    const m = getCarMetrics();
    const side = Math.random() < 0.5 ? -1 : 1;
    addParticle({
      type: 'dust',
      layer: 'back',
      x: state.W / 2 + side * m.w * 0.34,
      y: m.bottom - m.h * 0.05,
      vx: side * (40 + Math.random() * 90),
      vy: -10 - Math.random() * 60,
      size: m.w * (0.08 + Math.random() * 0.05),
      grow: m.w * 0.2,
      life: 0.5 + Math.random() * 0.4,
      alpha: 0.3
    });
  }

  function spawnBoost() {
    const m = getCarMetrics();
    const side = Math.random() < 0.5 ? -1 : 1;
    addParticle({
      type: 'boost',
      layer: 'back',
      x: state.W / 2 + side * m.w * 0.11 + (Math.random() - 0.5) * m.w * 0.06,
      y: m.bottom - m.h * (0.04 + Math.random() * 0.03),
      vx: side * (24 + Math.random() * 60) + state.steer * 120,
      vy: 70 + Math.random() * 120,
      size: m.w * (0.032 + Math.random() * 0.02),
      grow: m.w * 0.13,
      life: 0.3 + Math.random() * 0.26,
      alpha: 0.55
    });
  }

  function spawnSparks(count) {
    const m = getCarMetrics();
    const colors = ['#ffd479', '#ff9a3c', '#fff3c4', '#ff4d6d'];
    for (let i = 0; i < (count || 16); i++) {
      addParticle({
        type: 'spark',
        layer: 'front',
        x: state.W / 2 + (Math.random() - 0.5) * m.w * 0.4,
        y: m.bottom - m.h * (0.2 + Math.random() * 0.25),
        vx: (Math.random() - 0.5) * 900,
        vy: -200 - Math.random() * 600,
        size: 1.5 + Math.random() * 2.2,
        g: 1500,
        life: 0.3 + Math.random() * 0.35,
        alpha: 0.95,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }
  }

  function spawnConfetti(count) {
    const colors = ['#ff2e8a', '#35e8ff', '#ffc25c', '#8b5cff', '#f4f8ff', '#3dffb0'];
    for (let i = 0; i < count; i++) {
      addParticle({
        type: 'confetti',
        layer: 'front',
        x: Math.random() * state.W,
        y: -20 - Math.random() * state.H * 0.45,
        vx: (Math.random() - 0.5) * 190,
        vy: 140 + Math.random() * 260,
        size: 5 + Math.random() * 8,
        g: 150,
        rot: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 9,
        life: 2.4 + Math.random() * 1.6,
        alpha: 0.9,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }
  }

  function updateParticles(dt) {
    const arr = state.particles;
    for (let i = arr.length - 1; i >= 0; i--) {
      const p = arr[i];
      p.life -= dt;
      if (p.life <= 0) {
        arr[i] = arr[arr.length - 1];
        arr.pop();
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += p.g * dt;
      p.size += p.grow * dt;
      p.rot += p.spin * dt;
    }
  }

  /* ══════════════ RAIN ══════════════ */

  function initRain() {
    const arr = state.rain;
    arr.length = 0;
    const n = state.W < 720 ? 170 : 300;
    for (let i = 0; i < n; i++) {
      arr.push({
        x: Math.random() * state.W,
        y: Math.random() * state.H,
        len: 14 + Math.random() * 30,
        speed: 950 + Math.random() * 850,
        drift: 90 + Math.random() * 90,
        depth: 0.35 + Math.random() * 0.65
      });
    }
  }

  function updateRain(dt) {
    if (!state.rainy) return;
    const arr = state.rain;
    if (!arr.length) initRain();
    const W = state.W;
    const H = state.H;
    const drift = 60 + state.steer * 50;
    for (let i = 0; i < arr.length; i++) {
      const d = arr[i];
      d.y += d.speed * dt;
      d.x += drift * dt * d.depth;
      if (d.y > H + 50) {
        d.y = -50 - Math.random() * 80;
        d.x = Math.random() * (W + 120) - 60;
      }
      if (d.x > W + 60) d.x = -60;
      else if (d.x < -60) d.x = W + 60;
    }
  }

  function drawRain() {
    if (!state.rainy || !state.rain.length || state.mode === 'menu') return;
    const ctx = dom.ctx;
    const W = state.W;
    const H = state.H;

    /* cold, wet grade over the whole scene */
    ctx.fillStyle = 'rgba(10,22,38,.16)';
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.lineCap = 'round';
    for (let pass = 0; pass < 2; pass++) {
      ctx.strokeStyle = pass ? 'rgba(198,226,255,.34)' : 'rgba(150,190,235,.14)';
      ctx.lineWidth = pass ? 1.35 : 1;
      ctx.beginPath();
      for (let i = 0; i < state.rain.length; i++) {
        const d = state.rain[i];
        const near = d.depth > 0.62;
        if ((pass === 1) !== near) continue;
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - d.drift * 0.028, d.y + d.len);
      }
      ctx.stroke();
    }

    /* rain hitting the asphalt: expanding ripple rings */
    ctx.strokeStyle = 'rgba(190,225,255,.3)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 20; i++) {
      const t = (state.time * 1.55 + i * 0.413) % 1;
      const x = (((i * 137) % 101) / 101) * W;
      const y = H * 0.6 + (((i * 71) % 101) / 101) * H * 0.36;
      const r = 2 + t * 13;
      ctx.globalAlpha = (1 - t) * 0.32;
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * 0.3, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  /* ══════════════ CAR METRICS ══════════════ */

  function getCarMetrics() {
    const m = state.metrics;
    if (!state.carSprite) {
      m.w = 400;
      m.h = 270;
      m.bottom = state.H * 0.95;
      return m;
    }
    /* A slightly smaller hero car keeps the road and rivals readable. */
    const w = Math.min(
      Math.max(state.W * 0.36, state.H * 0.26),
      state.H * 0.52,
      640
    );
    if (m.w !== w) {
      m.w = w;
      m.h = w * (state.carSprite.height / state.carSprite.width);
    }
    m.bottom = state.H * 0.95 + Math.sin(state.time * 15) * (state.speed > 100 ? 1.2 : 0);
    return m;
  }

  /* ══════════════ UPDATE — ATTRACT ══════════════ */

  function updateAttract(dt) {
    const track = state.track;
    state.attractPhase += dt;
    if (state.garageIntro > 0) state.garageIntro = Math.max(0, state.garageIntro - dt * 2.2);
    const phase = state.attractPhase;
    state.speed = 5200 + Math.sin(phase * 0.55) * 900;
    state.position = (state.position + state.speed * dt) % track.length;
    const playerZ = Track.PLAYER_Z;
    const seg = findSegment(track, state.position + playerZ);
    const pct = ((state.position + playerZ) % track.segmentLength) / track.segmentLength;
    state.playerY = lerp(seg.p1.world.y, seg.p2.world.y, pct);
    state.roadCurve += (seg.curve - state.roadCurve) * Math.min(1, dt * 4);
    state.playerX = Math.sin(phase * 0.19) * 0.36 + Math.sin(phase * 0.071) * 0.13;
    state.steer = Math.sin(phase * 0.19) * 0.42;
    state.bgShift += state.roadCurve * state.speed * dt * 0.00055;
    state.fov += (101 - state.fov) * Math.min(1, dt * 2);
    state.offroad = false;
    state.boosting = false;
    state.drifting = false;
    state.shake = 0;
    state.shakeX = 0;
    state.shakeY = 0;
  }

  /* ══════════════ UPDATE — COUNTDOWN ══════════════ */

  function updateCountdown(dt) {
    const elapsed = (performance.now() - state.countdownStart - state.countdownPaused) / 1000;
    state.countdownTime = elapsed;
    const step = Math.min(3, Math.floor(elapsed / 0.85));
    if (step !== state.countdownStep) {
      state.countdownStep = step;
      if (step < 3) {
        const subs = ['HOLD ON', 'READY', 'SET YOUR LINE'];
        showCountdown(String(3 - step), subs[step], false);
        AudioEngine.sfx('beep');
      } else {
        beginRacing();
      }
    }
    AudioEngine.setEngine(0.16 + Math.sin(state.time * 5.5) * 0.025, false, false, false, false);
    updateRain(dt);
    state.shake = 0;
    state.shakeX = 0;
    state.shakeY = 0;
  }

  /* ══════════════ UPDATE — RACING ══════════════ */

  function updateRace(dt) {
    if (state.goTimer > 0) {
      state.goTimer -= Math.min(state.wallDt || dt, 1);
      if (state.goTimer <= 0) hideCountdown();
    }
    state.raceTime += dt;
    updatePlayer(dt);
    Arcade.update(state, dt);
    if (state.arcadeTimeUp) {
      finishRace();
      return;
    }
    updateAI(dt);
    checkCollisions(dt);
    state.place = calcPlace();
    updateLapProgress();
    if (state.mode !== 'racing') return;
    updateHUD(false);
    updateParticles(dt);
    updateRain(dt);

    AudioEngine.setEngine(
      state.speed / state.car.maxSpeed,
      state.input.accel,
      state.boosting,
      state.drifting,
      state.offroad
    );
  }

  function updatePlayer(dt) {
    const car = state.car;
    const inp = state.input;
    const track = state.track;

    const seg = findSegment(track, state.position + Track.PLAYER_Z);
    const pct = ((state.position + Track.PLAYER_Z) % track.segmentLength) / track.segmentLength;
    state.playerY = lerp(seg.p1.world.y, seg.p2.world.y, pct);
    state.roadCurve += (seg.curve - state.roadCurve) * Math.min(1, dt * 4.5);
    const speedPct = clamp(state.speed / car.maxSpeed, 0, 1.35);

    /* nitro */
    if (state.nitro <= 0.4 && !state.boostLocked) {
      state.boostLocked = true;
      AudioEngine.sfx('empty');
    } else if (state.nitro > 12) {
      state.boostLocked = false;
    }
    const wantBoost = inp.boost && !state.boostLocked && state.nitro > 1.5 &&
      state.speed > car.maxSpeed * 0.08;
    let boosting = wantBoost;
    if (boosting) {
      if (!state.boosting) AudioEngine.sfx('boost');
      state.nitro = Math.max(0, state.nitro - 24 * dt);
      if (state.nitro <= 0) boosting = false;
    } else {
      state.nitro = Math.min(100, state.nitro + 1.4 * dt);
    }
    if (state.boosting !== boosting) {
      state.boosting = boosting;
      document.body.classList.toggle('boosting', boosting);
    }
    if (state.boosting) {
      state.boostTimer -= dt;
      if (state.boostTimer <= 0) {
        spawnBoost();
        state.boostTimer = 0.026;
      }
    } else {
      state.boostTimer = 0;
    }

    /* steering — analogue in one-finger mode, digital otherwise */
    const analog = state.input.steer || 0;
    const steerTarget = analog !== 0 ? analog
      : (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
    const steerResponse = 1 - Math.exp(-dt * (state.speed < 400 ? 5 : 11));
    state.steer += (steerTarget - state.steer) * steerResponse;
    if (Math.abs(state.steer) < 0.002) state.steer = 0;

    state.offroad = Math.abs(state.playerX) > 1.03;
    const manualDrift = inp.drift && !state.offroad && state.speed > car.maxSpeed * 0.2 &&
      state.speed > 1600 && Math.abs(state.steer) > 0.13;
    /* A hard full-lock swipe is a drift request too — no third finger needed. */
    const autoDrift = state.easyActive && Math.abs(state.input.steer) > 0.78 &&
      !state.offroad && state.speed > car.maxSpeed * 0.28 && state.speed > 1600;
    const driftWanted = manualDrift || autoDrift;
    state.drifting = driftWanted;

    const gripSteer = (0.52 + 0.95 * Math.min(1.1, speedPct)) * car.handling *
      (driftWanted ? 1.45 : 1);
    state.playerX += state.steer * gripSteer * dt;
    const curvePush = state.roadCurve * Math.pow(Math.min(1, speedPct), 2) *
      (driftWanted ? 0.03 : 0.055) / car.handling;
    state.playerX -= curvePush * dt;
    state.playerX = clamp(state.playerX, -2.4, 2.4);
    state.offroad = Math.abs(state.playerX) > 1.03;

    /* speed */
    let maxTarget = car.maxSpeed * (state.boosting ? 1.34 : 1) * (state.offroad ? 0.4 : 1);
    if (inp.accel) {
      const accel = car.accel * (state.boosting ? 1.5 : 1) * (state.offroad ? 0.5 : 1);
      state.speed += accel * dt * Math.max(0.1, 1 - state.speed / Math.max(1, maxTarget));
    } else {
      state.speed -= car.drag * dt;
    }
    if (inp.brake) state.speed -= car.brake * dt;
    if (state.drifting) state.speed -= 900 * dt;
    if (state.offroad) state.speed -= 2500 * dt;
    if (state.speed > maxTarget) {
      state.speed -= (state.speed - maxTarget) * Math.min(1, dt * 3.5);
    }
    state.speed = clamp(state.speed, 0, car.maxSpeed * 1.4);
    if (state.speed < 15 && !inp.accel) state.speed = 0;

    /* travel */
    state.position = (state.position + state.speed * dt) % track.length;
    state.distance += state.speed * dt;
    state.speedKmh = kmhOf(state.speed);
    if (state.speedKmh > state.maxSpeedReached) state.maxSpeedReached = state.speedKmh;
    state.bgShift += state.roadCurve * state.speed * dt * 0.00055;

    /* drift scoring */
    if (state.drifting) {
      state.driftTime += dt;
      state.driftCombo = Math.min(5, 1 + state.driftTime * 0.85);
      state.driftActive += (120 + state.speedKmh * 0.55) * Math.abs(state.steer) *
        state.driftCombo * dt;
      state.nitro = Math.min(100, state.nitro +
        (7 + speedPct * 6) * Math.abs(state.steer) * dt);
      state.smokeTimer -= dt;
      if (state.smokeTimer <= 0) {
        spawnSmoke();
        if (state.offroad) spawnDust();
        state.smokeTimer = 0.028;
      }
    } else if (state.driftTime > 0) {
      bankDrift();
    }

    if (state.offroad && state.speed > 800) {
      state.dustTimer -= dt;
      if (state.dustTimer <= 0) {
        spawnDust();
        state.dustTimer = 0.035;
      }
    }

    /* camera */
    const targetFov = 100 + Math.min(1, speedPct) * 4 + (state.boosting ? 5 : 0);
    state.fov += (targetFov - state.fov) * Math.min(1, dt * 3.5);
    const baseShake = state.offroad ? 3 + speedPct * 2.5 : (state.boosting ? 1.5 : 0);
    state.shake = Math.max(state.shake * Math.exp(-dt * 4.5), baseShake);
    state.shakeX = (Math.random() * 2 - 1) * state.shake;
    state.shakeY = (Math.random() * 2 - 1) * state.shake;

    if (state.collisionCooldown > 0) state.collisionCooldown -= dt;
  }

  function updateAI(dt) {
    const track = state.track;
    const len = track.length;
    const playerZ = mod(state.position + Track.PLAYER_Z, len);

    for (const ai of state.ai) {
      const seg = findSegment(track, ai.z);
      const corner = 1 - Math.min(0.3, Math.abs(seg.curve) * 0.045);
      const target = ai.base * corner * (ai.finished ? 0.88 : 1);
      ai.speed += (target - ai.speed) * Math.min(1, dt * 1.6);
      ai.z = (ai.z + ai.speed * dt) % len;
      ai.distance += ai.speed * dt;
      ai.phase += dt * ai.wobble;

      let wanted = ai.lane + Math.sin(ai.phase) * 0.14;
      const rel = mod(ai.z - playerZ, len);
      if (rel < 1500 && rel > 0 && Math.abs(wanted - state.playerX) < 0.5) {
        wanted += (wanted >= state.playerX ? 1 : -1) * 0.28;
      }
      ai.offset += (wanted - ai.offset) * Math.min(1, dt * 1.2);
      ai.offset = clamp(ai.offset, -0.8, 0.8);

      if (!ai.finished && ai.distance >= len * LAPS) ai.finished = true;
    }
    attachCars();
  }

  function checkCollisions(dt) {
    if (state.collisionCooldown > 0 || state.speed < 900) return;
    const carZ = mod(state.position + Track.PLAYER_Z, state.track.length);
    for (const ai of state.ai) {
      const rel = mod(ai.z - carZ, state.track.length);
      if (rel < 300 && rel > 0 && Math.abs(ai.offset - state.playerX) < 0.38) {
        state.collisionCooldown = 0.7;
        if (Arcade.hasShield()) {
          const shieldSide = state.playerX >= ai.offset ? 1 : -1;
          ai.offset = clamp(ai.offset - shieldSide * 0.22, -0.8, 0.8);
          ai.z = (ai.z + 120) % state.track.length;
          Arcade.onShieldBlock();
          break;
        }
        state.speed *= 0.55;
        const side = state.playerX >= ai.offset ? 1 : -1;
        state.playerX = clamp(state.playerX + side * 0.16, -2.4, 2.4);
        ai.offset = clamp(ai.offset - side * 0.1, -0.8, 0.8);
        ai.z = (ai.z + 90) % state.track.length;
        ai.phase += 1.7;
        state.shake = 24;
        state.drifting = false;
        spawnSparks(22);
        Arcade.onCollision();
        flashScreen('#ff3b5c', 0.28);
        AudioEngine.sfx('crash');
        break;
      }
    }
  }

  function updateLapProgress() {
    const track = state.track;
    let safety = 0;
    while (state.distance >= state.lap * track.length && safety++ < 4) {
      const lapTime = state.raceTime - state.lapStart;
      state.lapTimes.push(lapTime);
      const isRecord = lapTime < state.bestLap;
      if (isRecord) {
        state.bestLap = lapTime;
        state.newBestThisRace = true;
        saveBest(track.meta.id, lapTime);
        showPopup('NEW BEST LAP', formatTime(lapTime), 'amber');
        state.recordChime = 0.65;
      }
      state.lapStart = state.raceTime;
      state.lap++;
      if (state.lap > LAPS) {
        finishRace();
        return;
      }
      if (!isRecord) {
        showPopup(`LAP ${state.lap}`, state.lap === LAPS ? 'FINAL LAP' : 'KEEP PUSHING', 'cyan');
      }
      AudioEngine.sfx('lap');
    }
  }

  function updateFinished(dt) {
    updateParticles(dt);
    updateRain(dt);
    if (state.resultsTimer > 0) {
      state.resultsTimer -= Math.min(state.wallDt || dt, 2);
      if (state.resultsTimer <= 0) showResults();
    }
    state.shake *= Math.exp(-dt * 3);
    state.shakeX = (Math.random() * 2 - 1) * state.shake;
    state.shakeY = (Math.random() * 2 - 1) * state.shake;
  }

  /* ══════════════ MASTER UPDATE ══════════════ */

  function update(dt) {
    state.time += dt;

    /* Keep the analogue gesture fresh and react to racing/pause/finish
       transitions without scattering sync calls through the lifecycle. */
    const wasEasy = state.easyActive;
    syncInput();
    if (wasEasy !== state.easyActive) applyControlMode();
    if (state.easyActive && typeof TouchEasy !== 'undefined') TouchEasy.refresh();

    if (state.flashTimer > 0) {
      state.flashTimer -= dt;
      state.flash = Math.max(0, state.flash - dt * 4.5);
    } else {
      state.flash = Math.max(0, state.flash - dt * 6);
    }

    if (state.recordChime > 0) {
      state.recordChime -= dt;
      if (state.recordChime <= 0) AudioEngine.sfx('record');
    }

    switch (state.mode) {
      case 'menu':
        updateAttract(dt);
        break;
      case 'countdown':
        updateCountdown(dt);
        break;
      case 'racing':
        updateRace(dt);
        break;
      case 'finished':
        updateFinished(dt);
        break;
      case 'paused':
      default:
        break;
    }
  }

  /* ══════════════ RENDER — MASTER ══════════════ */

  function frame(now) {
    const raw = now - state.lastFrame;
    const rawDt = Math.max(0, raw / 1000);
    const dt = Math.min(rawDt, 0.05);
    /* Countdown and result timers are wall-clock sequences: on a very slow
       software WebGL renderer the clamped physics dt would stretch "3, 2, 1"
       into half a minute. Cap a stalled frame at 2s of real time. */
    state.wallDt = Math.min(rawDt, 2);
    state.lastFrame = now;
    update(dt);
    render();
    sampleQuality(raw);
    requestAnimationFrame(frame);
  }

  function render() {
    const W = state.W;
    const H = state.H;
    if (!W || !H || !state.track) return;
    if (typeof Race3D !== 'undefined' && Race3D.active) {
      Race3D.render(state);
      if (state.hudVisible) drawSpeedo();
      return;
    }
    const ctx = dom.ctx;
    const theme = state.track.theme;
    const horizon = H * 0.47;
    state.horizon = horizon;
    const fov = state.fov;
    const cameraDepth = 1 / Math.tan((fov * Math.PI / 180) / 2);

    ctx.setTransform(state.DPR, 0, 0, state.DPR, 0, 0);
    ctx.fillStyle = theme.sky[0];
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    /* subtle camera bank — cornering stops looking like a flat scrolling image */
    const roll = -(state.steer * 0.015 + clamp(state.roadCurve, -6, 6) * 0.0011);
    if (Math.abs(roll) > 0.0002) {
      ctx.translate(W / 2, H * 0.5);
      ctx.rotate(roll);
      ctx.translate(-W / 2, -H * 0.5);
    }
    ctx.translate(state.shakeX, state.shakeY);

    renderSky(theme, horizon);
    renderRoad(horizon, cameraDepth);
    drawRoadReflections(theme, horizon);
    renderScenery();

    drawSpeedLines(theme, horizon);
    drawParticles('back');
    if (state.mode !== 'menu') {
      drawPlayerCar();
      Arcade.render2D(ctx, state);
    }
    drawParticles('front');
    drawVignette(theme);

    ctx.restore();

    drawRain();
    drawScreenFx();

    if (state.mode === 'menu') {
      if (typeof Showroom3D !== 'undefined' && Showroom3D.ready) {
        Showroom3D.render(state.time, state.garageIntro, state.garageDir);
      } else {
        drawGaragePreview();
      }
      drawTrackMap();
    }
    if (state.hudVisible) drawSpeedo();
  }

  /* ══════════════ RENDER — SKY ══════════════ */

  function renderSky(theme, horizon) {
    const W = state.W;
    const H = state.H;
    const ctx = dom.ctx;
    const cache = prepareGfx(theme);

    ctx.fillStyle = cache.sky;
    ctx.fillRect(-60, -60, W + 120, horizon + H * 0.16 + 120);

    /* drifting cloud bands sit just above the horizon */
    const clouds = getCloudLayer(theme);
    const cloudW = W * 0.95;
    const cloudH = H * 0.2;
    const driftFar = state.bgShift * 0.035;
    const cxFar = mod(-driftFar, cloudW) - cloudW;
    ctx.globalAlpha = 0.9;
    ctx.drawImage(clouds, cxFar, horizon - cloudH * 0.62, cloudW, cloudH);
    ctx.drawImage(clouds, cxFar + cloudW, horizon - cloudH * 0.62, cloudW, cloudH);
    ctx.globalAlpha = 0.5;
    const driftNear = state.bgShift * 0.075;
    const cxNear = mod(-driftNear, cloudW * 1.15) - cloudW * 1.15;
    ctx.drawImage(clouds, cxNear, horizon - cloudH * 0.34, cloudW * 1.15, cloudH * 0.72);
    ctx.drawImage(clouds, cxNear + cloudW * 1.15, horizon - cloudH * 0.34, cloudW * 1.15, cloudH * 0.72);
    ctx.globalAlpha = 1;

    /* stars: one cached bitmap + a few hand-drawn sparklers */
    if (theme.stars) {
      const shift = state.bgShift * 0.012;
      const layer = getStarLayer(theme);
      const offset = -mod(shift, W);
      ctx.globalAlpha = 0.82 + 0.18 * Math.sin(state.time * 1.4);
      ctx.drawImage(layer, offset, 0, W, horizon);
      ctx.drawImage(layer, offset + W, 0, W, horizon);

      const bigs = getBigStars(theme);
      ctx.fillStyle = '#f2feff';
      for (let i = 0; i < bigs.length; i++) {
        const s = bigs[i];
        const x0 = mod(s.x * W - shift, W);
        const y = s.y * horizon * 0.98;
        const tw = 0.6 + 0.4 * Math.sin(state.time * 1.4 + s.p);
        ctx.globalAlpha = s.a * tw;
        ctx.fillRect(x0 - 1, y - 1, 2.2, 2.2);
        ctx.globalAlpha *= 0.35;
        ctx.fillRect(x0 - 3, y, 7, 0.8);
        ctx.fillRect(x0, y - 3, 0.8, 7);
      }
      ctx.globalAlpha = 1;
    }

    /* sun / moon */
    const sunImg = Sprites.getSun(theme);
    const isMoon = theme.sunType === 'moon';
    const sunH = H * (isMoon ? 0.62 : 0.9);
    const sunW = sunH;
    const sunX = W * 0.68 -
      clamp(state.playerX, -2, 2) * W * 0.018 -
      clamp(state.roadCurve, -6, 6) * W * 0.006;
    const sunY = horizon + H * 0.005;
    state.sunX = sunX;
    state.sunY = sunY;

    /* bloom around the sun before the disc itself */
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.55;
    const bloom = getGlowSprite(theme.sunGlow, 0.42, 128);
    ctx.drawImage(bloom, sunX - sunW * 0.85, sunY - sunH * 0.85, sunW * 1.7, sunH * 1.7);
    ctx.restore();

    ctx.globalAlpha = 0.96;
    ctx.drawImage(sunImg, sunX - sunW / 2, sunY - sunH / 2, sunW, sunH);
    ctx.globalAlpha = 1;

    /* distant skyline, two parallax layers */
    const city = theme.skyline === 'city';
    drawSkylineLayer(theme, 'far', horizon + 2, H * (city ? 0.21 : 0.19),
      -state.bgShift * 0.08 - W * 0.13, 0.7);
    drawSkylineLayer(theme, 'near', horizon + 5, H * (city ? 0.27 : 0.235),
      -state.bgShift * 0.22 - W * 0.05, 0.94);

    /* horizon glow */
    ctx.fillStyle = cache.horizon;
    ctx.fillRect(-50, horizon - H * 0.07, W + 100, H * 0.14);

    /* ground base */
    ctx.fillStyle = theme.grassA;
    ctx.fillRect(-60, horizon - 2, W + 120, H - horizon + 80);

    /* soft horizon haze so the ground does not start on a hard line */
    ctx.fillStyle = cache.haze;
    ctx.fillRect(-60, horizon - H * 0.05, W + 120, H * 0.18);

    drawSunFlare(theme, sunX, sunY);
  }

  const flareCache = new Map();

  /* The lens flare is a fixed arrangement of gradients — bake it once. */
  function getFlareLayer(theme) {
    const W = state.W;
    const H = state.H;
    const key = W + 'x' + H + '|' + theme.id;
    let layer = flareCache.get(key);
    if (layer) return layer;

    const cw = Math.max(96, Math.round(W * 0.8));
    const ch = Math.max(96, Math.round(H * 0.42));
    const c = document.createElement('canvas');
    c.width = cw;
    c.height = ch;
    const x = c.getContext('2d');
    const sunX = cw / 2;
    const sunY = ch / 2;
    const dx = -W * 0.18;
    const dy = H * 0.045;
    const glow = theme.sunGlow;

    x.globalCompositeOperation = 'lighter';

    const streakW = W * 0.3;
    const streakH = Math.max(2, H * 0.012);
    const streak = x.createLinearGradient(sunX - streakW, sunY, sunX + streakW, sunY);
    streak.addColorStop(0, rgba(glow, 0));
    streak.addColorStop(0.42, rgba(glow, 0.07));
    streak.addColorStop(0.5, rgba(glow, 0.22));
    streak.addColorStop(0.58, rgba(glow, 0.07));
    streak.addColorStop(1, rgba(glow, 0));
    x.fillStyle = streak;
    x.fillRect(sunX - streakW, sunY - streakH / 2, streakW * 2, streakH);

    const ghosts = [
      { t: 0.55, r: 26, a: 0.045 },
      { t: 1.08, r: 8, a: 0.08 },
      { t: 1.55, r: 38, a: 0.035 },
      { t: 2.15, r: 15, a: 0.055 }
    ];
    for (const g of ghosts) {
      const gx = sunX + dx * g.t;
      const gy = sunY + dy * g.t;
      const rg = x.createRadialGradient(gx, gy, 0, gx, gy, g.r);
      rg.addColorStop(0, rgba(glow, g.a));
      rg.addColorStop(0.55, rgba(glow, g.a * 0.35));
      rg.addColorStop(1, rgba(glow, 0));
      x.fillStyle = rg;
      x.beginPath();
      x.arc(gx, gy, g.r, 0, Math.PI * 2);
      x.fill();
    }

    x.strokeStyle = rgba(glow, 0.055);
    x.lineWidth = 1;
    x.beginPath();
    x.arc(sunX, sunY, H * 0.16, 0, Math.PI * 2);
    x.stroke();

    if (flareCache.size > 4) flareCache.clear();
    flareCache.set(key, c);
    return c;
  }

  function drawSunFlare(theme, sunX, sunY) {
    const layer = getFlareLayer(theme);
    const ctx = dom.ctx;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.drawImage(layer, sunX - layer.width / 2, sunY - layer.height / 2);
    ctx.restore();
  }

  function drawSkylineLayer(theme, layer, baseY, height, offset, alpha) {
    const img = Sprites.getSkyline(theme, layer);
    const iw = height * (img.width / img.height);
    let x = mod(offset, iw) - iw;
    const W = state.W;
    const ctx = dom.ctx;
    ctx.save();
    ctx.globalAlpha = alpha;
    while (x < W + iw) {
      ctx.drawImage(img, x, baseY - height, iw, height);
      x += iw;
    }
    ctx.restore();
  }

  /* ══════════════ RENDER — ROAD ══════════════ */

  function project(p, camX, camY, camZ, depth) {
    const W = state.W;
    const H = state.H;
    const cam = p.camera;
    const scr = p.screen;
    cam.x = -camX;
    cam.y = p.world.y - camY;
    cam.z = p.world.z - camZ;
    scr.scale = depth / cam.z;
    scr.x = W / 2 + scr.scale * cam.x * W / 2;
    scr.y = state.horizon - scr.scale * cam.y * H / 2;
    scr.w = scr.scale * Track.ROAD_WIDTH * W / 2;
  }

  function renderRoad(horizon, cameraDepth) {
    const W = state.W;
    const H = state.H;
    const ctx = dom.ctx;
    const track = state.track;
    const theme = track.theme;
    const segments = track.segments;
    const len = segments.length;
    const segLen = track.segmentLength;
    const position = state.position;

    const base = findSegment(track, position);
    const basePct = (position % segLen) / segLen;
    const pSeg = findSegment(track, position + Track.PLAYER_Z);
    const pPct = ((position + Track.PLAYER_Z) % segLen) / segLen;
    const playerY = lerp(pSeg.p1.world.y, pSeg.p2.world.y, pPct);
    const camX = state.playerX * Track.ROAD_WIDTH;
    const camY = playerY + Track.CAMERA_HEIGHT;

    let x = 0;
    let dx = -(base.curve * basePct);
    let maxy = H + 20;
    const visible = state.visible;
    let vn = 0;
    syncAsphalt();

    for (let n = 0; n < Track.DRAW_DISTANCE; n++) {
      const seg = segments[(base.index + n) % len];
      const looped = seg.index < base.index;
      const camZ = position - (looped ? track.length : 0);

      project(seg.p1, camX - x, camY, camZ, cameraDepth);
      project(seg.p2, camX - x - dx, camY, camZ, cameraDepth);

      x += dx;
      dx += seg.curve;

      if (seg.p1.camera.z <= cameraDepth ||
          seg.p2.screen.y >= seg.p1.screen.y ||
          seg.p2.screen.y >= maxy) continue;

      const fogT = Math.pow(n / Track.DRAW_DISTANCE, 2.1);
      drawRoadSegment(seg, theme, fogT);
      const slot = visible[vn] || (visible[vn] = { seg: null, fogT: 0 });
      slot.seg = seg;
      slot.fogT = fogT;
      vn++;
      maxy = seg.p2.screen.y;
    }
    state.visibleCount = vn;

    /* atmospheric haze */
    ctx.fillStyle = prepareGfx(theme).fog;
    ctx.fillRect(-60, horizon - H * 0.03, W + 120, H * 0.65);
  }

  function addQuad(ctx, x1, y1, x2, y2, x3, y3, x4, y4) {
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineTo(x3, y3);
    ctx.lineTo(x4, y4);
    ctx.closePath();
  }

  let asphaltPattern = null;
  let asphaltMatrix = null;

  function getAsphaltPattern(ctx) {
    if (asphaltPattern) return asphaltPattern;
    const S = 256;
    const c = document.createElement('canvas');
    c.width = S;
    c.height = S;
    const x = c.getContext('2d');
    const rnd = seeded(9137);

    /* soft tar patches and repairs */
    for (let i = 0; i < 80; i++) {
      const r = 14 + rnd() * 80;
      const px = rnd() * S;
      const py = rnd() * S;
      const g = x.createRadialGradient(px, py, 0, px, py, r);
      const dark = rnd() > 0.42;
      g.addColorStop(0, dark ? 'rgba(0,0,0,.13)' : 'rgba(150,170,200,.05)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = g;
      x.fillRect(px - r, py - r, r * 2, r * 2);
    }

    /* aggregate: bright chippings and dark pores */
    const img = x.getImageData(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      const p = i * 4;
      const v = rnd();
      if (v < 0.045) {
        img.data[p] = 232;
        img.data[p + 1] = 238;
        img.data[p + 2] = 255;
        img.data[p + 3] = 16 + rnd() * 26;
      } else if (v < 0.085) {
        img.data[p] = 2;
        img.data[p + 1] = 3;
        img.data[p + 2] = 6;
        img.data[p + 3] = 20 + rnd() * 30;
      }
    }
    x.putImageData(img, 0, 0);

    /* hairline cracks */
    x.strokeStyle = 'rgba(0,0,0,.18)';
    x.lineWidth = 1;
    for (let i = 0; i < 7; i++) {
      let px = rnd() * S;
      let py = rnd() * S;
      x.beginPath();
      x.moveTo(px, py);
      for (let k = 0; k < 6; k++) {
        px += (rnd() - 0.5) * 90;
        py += (rnd() - 0.5) * 90;
        x.lineTo(px, py);
      }
      x.stroke();
    }

    asphaltPattern = ctx.createPattern(c, 'repeat');
    asphaltMatrix = new DOMMatrix();
    return asphaltPattern;
  }

  function syncAsphalt() {
    /* Static pattern: animating CanvasPattern.setTransform per frame forces
       the tile to be re-rasterised and costs more than the whole road. */
    return;
  }

  const reflCache = new Map();

  function getReflectionSprite(color) {
    let c = reflCache.get(color);
    if (c) return c;
    c = document.createElement('canvas');
    c.width = 32;
    c.height = 128;
    const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0, rgba(color, 0.6));
    g.addColorStop(0.22, rgba(color, 0.22));
    g.addColorStop(0.7, rgba(color, 0.06));
    g.addColorStop(1, rgba(color, 0));
    x.fillStyle = g;
    x.fillRect(0, 0, 32, 128);
    x.globalCompositeOperation = 'destination-in';
    const hg = x.createLinearGradient(0, 0, 32, 0);
    hg.addColorStop(0, 'rgba(0,0,0,0)');
    hg.addColorStop(0.5, 'rgba(0,0,0,1)');
    hg.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = hg;
    x.fillRect(0, 0, 32, 128);
    if (reflCache.size > 16) reflCache.clear();
    reflCache.set(color, c);
    return c;
  }

  function drawRoadReflections(theme, horizon) {
    if (!state.fxReflections) return;
    const ctx = dom.ctx;
    const H = state.H;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    /* faint neon bleed from the roadside onto the nearest asphalt */
    const visible = state.visible;
    const count = state.visibleCount;
    let spills = 0;
    for (let i = 0; i < count && spills < 6; i++) {
      const entry = visible[i];
      const seg = entry.seg;
      if (seg.index % 8 !== 0) continue;
      const p1 = seg.p1.screen;
      if (!p1 || p1.w < 40) continue;
      const tint = seg.index % 16 === 0 ? theme.rumbleB : theme.rumbleA;
      const spr = getReflectionSprite(tint);
      const ox = ((seg.index * 37) % 100) / 100;
      const px = p1.x + p1.w * (-0.85 + ox * 1.7);
      const pw = Math.max(3, p1.w * 0.05);
      const ph = Math.min(H * 0.07, 12 + p1.w * 0.03);
      ctx.globalAlpha = (state.rainy ? 0.3 : 0.16) * (1 - entry.fogT * 0.7);
      ctx.drawImage(spr, px - pw / 2, p1.y, pw, ph);
      spills++;
    }

    /* building light dragged across wet asphalt */
    let blocks = 0;
    for (let i = 0; i < count && blocks < 14; i++) {
      const entry = visible[i];
      const p1 = entry.seg.p1.screen;
      if (!p1 || p1.w < 26) continue;
      for (const sp of entry.seg.sprites) {
        if (sp.type !== 'building') continue;
        const dh = Math.min(sp.h * p1.w, H * 1.7);
        const dw = dh * (sp.img.width / sp.img.height);
        const side = sp.offset < 0 ? -1 : 1;
        const rx = p1.x + p1.w * side * 0.82;
        const rw = Math.min(dw * (state.rainy ? 0.7 : 0.5), p1.w * 0.55);
        const rh = Math.min(H * (state.rainy ? 0.42 : 0.3), dw * 0.8);
        ctx.globalAlpha = (state.rainy ? 0.24 : 0.1) * (1 - entry.fogT * 0.75);
        ctx.drawImage(getReflectionSprite(sp.tint), rx - rw / 2, p1.y, rw, rh);
        blocks++;
        if (blocks >= 14) break;
      }
    }

    ctx.globalAlpha = 1;
    ctx.restore();
  }

  function drawRoadSegment(seg, theme, fogT) {
    const ctx = dom.ctx;
    const W = state.W;
    const p1 = seg.p1.screen;
    const p2 = seg.p2.screen;
    const x1 = p1.x;
    const y1 = p1.y;
    const w1 = p1.w;
    const x2 = p2.x;
    const y2 = p2.y;
    const w2 = p2.w;
    if (y2 >= y1 || w1 <= 0.1 || w2 <= 0.1) return;

    const light = Math.floor(seg.index / 3) % 2 === 0;
    const grass = light ? theme.grassA : theme.grassB;
    const road = light ? theme.roadA : theme.roadB;
    const rumble = light ? theme.rumbleA : theme.rumbleB;

    /* grass band (full width, painted from far edge to near edge) */
    ctx.fillStyle = grass;
    ctx.fillRect(-60, y2, W + 120, Math.max(0, y1 - y2) + 1);

    /* subtle ground lines */
    if (seg.index % 12 === 0) {
      ctx.strokeStyle = rgba(theme.accent, 0.055);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-60, y2);
      ctx.lineTo(W + 60, y2);
      ctx.stroke();
    }

    /* roadway */
    ctx.fillStyle = road;
    ctx.beginPath();
    addQuad(ctx, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2);
    ctx.fill();

    const near = w2 > 26;

    /* asphalt grain only on the closest rows, where it can actually be read */
    if (w2 > 200 && state.fxAsphalt) {
      if (!asphaltPattern) getAsphaltPattern(ctx);
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = asphaltPattern;
      ctx.beginPath();
      addQuad(ctx, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    /* rumble strips — both sides in one path */
    const r1 = Math.max(1, w1 * 0.075);
    const r2 = Math.max(0.6, w2 * 0.075);
    ctx.fillStyle = rumble;
    ctx.beginPath();
    addQuad(ctx, x1 - w1 - r1, y1, x1 - w1, y1, x2 - w2, y2, x2 - w2 - r2, y2);
    addQuad(ctx, x1 + w1, y1, x1 + w1 + r1, y1, x2 + w2 + r2, y2, x2 + w2, y2);
    ctx.fill();

    /* polished wheel tracks, painted edge lines and expansion joints */
    if (near) {
      ctx.fillStyle = 'rgba(0,0,0,.055)';
      ctx.beginPath();
      for (let k = -1; k <= 1; k += 2) {
        const cx1 = x1 + w1 * k * 0.33;
        const cx2 = x2 + w2 * k * 0.33;
        const hw1 = w1 * 0.085;
        const hw2 = w2 * 0.085;
        addQuad(ctx, cx1 - hw1, y1, cx1 + hw1, y1, cx2 + hw2, y2, cx2 - hw2, y2);
      }
      ctx.fill();

      const ew1 = Math.max(0.8, w1 * 0.009);
      const ew2 = Math.max(0.5, w2 * 0.009);
      ctx.fillStyle = rgba(theme.lane, 0.22);
      ctx.beginPath();
      for (let k = -1; k <= 1; k += 2) {
        const cx1 = x1 + w1 * k * 0.93;
        const cx2 = x2 + w2 * k * 0.93;
        addQuad(ctx, cx1 - ew1, y1, cx1 + ew1, y1, cx2 + ew2, y2, cx2 - ew2, y2);
      }
      ctx.fill();

      if (seg.index % 9 === 0) {
        ctx.fillStyle = 'rgba(0,0,0,.2)';
        ctx.fillRect(x1 - w1, y1 - 0.5, w1 * 2, 1);
      }
    }

    /* lane dividers — sub-pixel rows are not worth three more quads */
    const detail = y1 - y2 > 1.2;
    if (detail && !seg.isFinish && Math.floor(seg.index / 6) % 2 === 0) {
      const lw1 = Math.max(0.6, w1 * 0.011);
      const lw2 = Math.max(0.4, w2 * 0.011);
      ctx.fillStyle = rgba(theme.lane, 0.5);
      ctx.beginPath();
      for (let k = -1; k <= 1; k++) {
        const cx1 = x1 + w1 * (k * 0.5);
        const cx2 = x2 + w2 * (k * 0.5);
        addQuad(ctx, cx1 - lw1, y1, cx1 + lw1, y1, cx2 + lw2, y2, cx2 - lw2, y2);
      }
      ctx.fill();
    }

    /* checkered start / finish band */
    if (seg.isFinish) {
      const cols = 16;
      ctx.fillStyle = '#eef5ff';
      ctx.beginPath();
      for (let c = 0; c < cols; c++) {
        if ((c + seg.index) % 2 === 0) {
          const t0 = -1 + 2 * c / cols;
          const t1 = -1 + 2 * (c + 1) / cols;
          addQuad(ctx, x1 + w1 * t0, y1, x1 + w1 * t1, y1, x2 + w2 * t1, y2, x2 + w2 * t0, y2);
        }
      }
      ctx.fill();
    }
  }

  /* ══════════════ RENDER — SCENERY & CARS ══════════════ */

  function drawGuardrail(p1, p2, alpha, theme) {
    const ctx = dom.ctx;
    const rail1 = p1.w * 0.045;
    const rail2 = p2.w * 0.045;
    ctx.globalAlpha = alpha * 0.85;
    for (let s = -1; s <= 1; s += 2) {
      const off = 1.13 * s;
      const x1 = p1.x + p1.w * off;
      const x2 = p2.x + p2.w * off;
      const y1 = p1.y;
      const y2 = p2.y;

      /* gravel shoulder */
      ctx.fillStyle = rgba(theme.grassB, 0.85);
      ctx.beginPath();
      addQuad(ctx, x1, y1, x1 + p1.w * 0.16 * s, y1, x2 + p2.w * 0.16 * s, y2, x2, y2);
      ctx.fill();

      /* rail face */
      ctx.fillStyle = 'rgba(124,130,146,.55)';
      ctx.beginPath();
      addQuad(ctx, x1, y1 - rail1, x1, y1, x2, y2, x2, y2 - rail2);
      ctx.fill();

      /* highlight along the top edge */
      ctx.strokeStyle = 'rgba(232,240,255,.26)';
      ctx.lineWidth = Math.max(0.4, p1.w * 0.0025);
      ctx.beginPath();
      ctx.moveTo(x1, y1 - rail1);
      ctx.lineTo(x2, y2 - rail2);
      ctx.stroke();
    }
    ctx.globalAlpha = alpha;
  }

  function drawLamp(p1, alpha, side) {
    const ctx = dom.ctx;
    const w = p1.w;
    const h = w * 2.55;
    const baseX = p1.x + w * 1.55 * side;
    const baseY = p1.y;
    const topY = baseY - h;
    const armX = baseX - side * w * 0.24;

    ctx.globalAlpha = alpha;
    ctx.strokeStyle = 'rgba(9,10,14,.96)';
    ctx.lineWidth = Math.max(1, w * 0.011);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(baseX, baseY);
    ctx.lineTo(baseX, topY);
    ctx.lineTo(armX, topY);
    ctx.stroke();

    /* fixture */
    ctx.fillStyle = 'rgba(16,17,22,.95)';
    ctx.fillRect(armX - (side > 0 ? w * 0.075 : 0), topY - w * 0.012, w * 0.075, w * 0.026);

    const glow = getGlowSprite('#ffd7a0', 0.8, 64);
    const gr = Math.max(1.4, w * 0.09);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha;
    ctx.drawImage(glow, armX - gr, topY - gr, gr * 2, gr * 2);

    /* pool of sodium light on the asphalt */
    ctx.globalAlpha = alpha * 0.22;
    ctx.drawImage(glow, armX - w * 0.95, baseY - w * 0.08, w * 1.9, w * 0.42);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = alpha;
  }

  function renderScenery() {
    const ctx = dom.ctx;
    const W = state.W;
    const H = state.H;
    const theme = state.track.theme;
    const visible = state.visible;
    const count = state.visibleCount;
    const maxRivalW = getCarMetrics().w * 0.96;
    const shadowSprite = getGlowSprite('#000000', 0.55, 64);

    for (let i = count - 1; i >= 0; i--) {
      const entry = visible[i];
      const seg = entry.seg;
      const fogT = entry.fogT;
      const p1 = seg.p1.screen;
      const p2 = seg.p2.screen;
      if (!p1 || p1.w <= 0.5) continue;
      const alpha = clamp(1 - fogT * 0.9, 0, 1);

      if (state.fxScenery) {
        if (p1.w > 24) drawGuardrail(p1, p2, alpha, theme);
        if (seg.index % 13 === 6 && p1.w > 9) {
          const side = Math.floor(seg.index / 13) % 2 ? 1 : -1;
          drawLamp(p1, alpha, side);
        }
      }

      /* roadside props */
      for (const sp of seg.sprites) {
        /* near-segment props would cover the whole screen without a cap */
        let dh = sp.h * p1.w;
        const cap = sp.gate ? H * 1.45 : sp.type === 'palm' ? H * 0.92
          : sp.type === 'building' ? H * 1.7 : sp.type === 'canyon' ? H * 1.9 : H * 0.52;
        if (dh > cap) dh = cap;
        if (dh < 2) continue;
        const dw = dh * (sp.img.width / sp.img.height);
        const sx = p1.x + p1.w * sp.offset - dw / 2;
        const sy = p1.y - dh;
        if (sx > W + 100 || sx + dw < -100 || sy > H + 100) continue;
        ctx.globalAlpha = alpha;
        ctx.drawImage(sp.img, sx, sy, dw, dh);

        /* grounding shadow + neon spill from signs */
        if (state.fxScenery && dh > 10) {
          const sw = dw * 0.78;
          const sh = Math.max(2, dw * 0.1);
          ctx.globalAlpha = alpha * 0.55;
          ctx.drawImage(shadowSprite, sx + dw * 0.11, sy + dh - sh * 0.5, sw, sh);
          if (sp.type === 'billboard' || sp.gate || sp.type === 'building') {
            const pool = getGlowSprite(sp.tint || theme.accent2, 0.2, 64);
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = alpha * (sp.type === 'building' ? 0.4 : 0.55);
            ctx.drawImage(pool, sx + dw * 0.1, sy + dh - dw * 0.06, dw * 0.8, dw * 0.22);
            ctx.globalCompositeOperation = 'source-over';
          }

          /* soft bloom around neon signage */
          if (sp.type === 'billboard' || sp.gate) {
            const halo = getGlowSprite(sp.tint || theme.accent2, 0.3, 64);
            const hr = dw * 0.6;
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = alpha * 0.2;
            ctx.drawImage(halo, sx + dw / 2 - hr, sy + dh * 0.45 - hr, hr * 2, hr * 2);
            ctx.globalCompositeOperation = 'source-over';
          }
        }
      }

      /* rival cars */
      for (const entryCar of seg.cars) {
        const ai = entryCar.ai;
        const t = entryCar.percent;
        const halfW = lerp(p1.w, p2.w, t);
        if (halfW < 1.5) continue;
        const cx = lerp(p1.x, p2.x, t) + halfW * ai.offset;
        const cy = lerp(p1.y, p2.y, t);
        const cw = Math.min(halfW * 0.98, maxRivalW);
        const ch = cw * (ai.sprite.height / ai.sprite.width);
        if (cy < -ch || cy > H + ch) continue;

        ctx.globalAlpha = alpha * 0.5;
        ctx.fillStyle = 'rgba(0,0,0,.55)';
        ctx.beginPath();
        ctx.ellipse(cx, cy, cw * 0.46, Math.max(1, cw * 0.06), 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = alpha;
        ctx.drawImage(ai.sprite, cx - cw / 2, cy - ch, cw, ch);

        /* twin tail lights */
        if (state.fxScenery && cw > 22) {
          const tail = getGlowSprite('#ff2c4f', 0.6, 32);
          const tr = Math.max(1.4, cw * 0.032);
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = alpha * 0.85;
          ctx.drawImage(tail, cx - cw * 0.32 - tr, cy - ch * 0.25 - tr, tr * 2, tr * 2);
          ctx.drawImage(tail, cx + cw * 0.32 - tr, cy - ch * 0.25 - tr, tr * 2, tr * 2);
          ctx.globalCompositeOperation = 'source-over';
        }
      }
    }
    ctx.globalAlpha = 1;
  }

  /* ══════════════ RENDER — GARAGE SHOWROOM ══════════════ */

  function easeOutCubic(p) {
    return 1 - Math.pow(1 - p, 3);
  }

  function getGarageDust() {
    if (state.garageDust) return state.garageDust;
    const rnd = seeded(8128);
    const arr = [];
    for (let i = 0; i < 46; i++) {
      arr.push({
        x: rnd(),
        y: rnd(),
        r: 0.5 + rnd() * 1.7,
        sp: 0.05 + rnd() * 0.22,
        ph: rnd() * Math.PI * 2,
        z: rnd()
      });
    }
    state.garageDust = arr;
    return arr;
  }

  function drawGarageDust(ctx, W, H, t, layer) {
    const arr = getGarageDust();
    const accent = state.car.accent;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const p of arr) {
      const front = p.z >= 0.62;
      if ((layer === 'front') !== front) continue;
      const xx = p.x * W + Math.sin(t * 0.34 + p.ph) * (8 + p.z * 12);
      const yy = mod(p.y + t * p.sp * 0.018, 1) * H * 0.78 + H * 0.04;
      const tw = 0.5 + 0.5 * Math.sin(t * 0.9 + p.ph * 2.3);
      const alpha = (0.05 + p.z * 0.16) * tw;
      ctx.fillStyle = rgba(p.z > 0.7 ? '#ffffff' : accent, alpha);
      ctx.beginPath();
      ctx.arc(xx, yy, p.r * (front ? 1.25 : 1), 0, Math.PI * 2);
      ctx.fill();
      if (p.r > 1.7) {
        ctx.fillStyle = rgba(accent, alpha * 0.25);
        ctx.beginPath();
        ctx.arc(xx, yy, p.r * 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawGaragePreview() {
    const ctx = dom.garageCtx;
    const car = state.car;
    const sprite = state.carSprite;
    if (!ctx || !car || !sprite) return;

    const W = state.garageW;
    const H = state.garageH;
    if (W < 2 || H < 2) return;

    const dpr = state.garageDPR || 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    const t = state.time;
    const accent = car.accent;
    const paint = car.color;
    const cx = W * 0.5;
    const floorY = H * 0.79;
    const intro = clamp(state.garageIntro, 0, 1);
    const eased = easeOutCubic(1 - intro);
    const slide = (state.garageDir || 1) * intro * W * 0.085;
    const carW = Math.min(W * 0.86, H * 1.66, 900);
    const carH = carW * (sprite.height / sprite.width);
    const carBottom = floorY + carH * 0.12;
    const bob = Math.sin(t * 1.25) * (H * 0.005);
    const tilt = Math.sin(t * 0.62) * 0.0035 + (1 - eased) * 0.012;

    /* ambient bloom behind the machine */
    const ambient = ctx.createRadialGradient(cx, H * 0.43, 0, cx, H * 0.43, W * 0.48);
    ambient.addColorStop(0, rgba(accent, 0.17));
    ambient.addColorStop(0.36, rgba(paint, 0.07));
    ambient.addColorStop(1, rgba('#05040d', 0));
    ctx.fillStyle = ambient;
    ctx.fillRect(0, 0, W, H);

    /* huge halo rings */
    ctx.save();
    ctx.translate(cx, H * 0.41);
    const haloR = Math.min(W * 0.33, H * 0.65);
    for (let i = 0; i < 3; i++) {
      const r = haloR * (0.78 + i * 0.2);
      ctx.strokeStyle = rgba(i === 0 ? accent : '#ffffff', 0.12 - i * 0.032);
      ctx.lineWidth = i === 0 ? 1.4 : 1;
      ctx.setLineDash(i === 0 ? [2, 13] : (i === 1 ? [34, 28] : []));
      ctx.lineDashOffset = -t * (i === 0 ? 24 : 10) * (i % 2 ? -1 : 1);
      ctx.beginPath();
      ctx.arc(0, 0, r, -Math.PI * 0.88, Math.PI * 0.88);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.restore();

    /* showroom light beams */
    const beams = [
      { x: W * 0.1, w: W * 0.18, color: accent, a: 0.05 },
      { x: W * 0.9, w: W * 0.15, color: paint, a: 0.045 },
      { x: W * 0.5, w: W * 0.3, color: '#ffffff', a: 0.018 }
    ];
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const b of beams) {
      const topY = -H * 0.08;
      const baseY = floorY + H * 0.06;
      const sway = Math.sin(t * 0.23 + b.x) * W * 0.02;
      const lg = ctx.createLinearGradient(b.x, topY, b.x + sway, baseY);
      lg.addColorStop(0, rgba(b.color, b.a));
      lg.addColorStop(0.9, rgba(b.color, 0));
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.moveTo(b.x - W * 0.01, topY);
      ctx.lineTo(b.x + W * 0.01, topY);
      ctx.lineTo(b.x + b.w + sway, baseY);
      ctx.lineTo(b.x - b.w + sway, baseY);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    /* floor + perspective */
    const floorTop = H * 0.55;
    const floor = ctx.createLinearGradient(0, floorTop, 0, H);
    floor.addColorStop(0, 'rgba(3,4,10,0)');
    floor.addColorStop(0.52, 'rgba(3,4,10,0.16)');
    floor.addColorStop(1, 'rgba(2,3,8,0.72)');
    ctx.fillStyle = floor;
    ctx.fillRect(0, floorTop, W, H - floorTop);

    ctx.save();
    ctx.globalAlpha = 0.45;
    ctx.strokeStyle = rgba(accent, 0.08);
    ctx.lineWidth = 1;
    for (let i = -7; i <= 7; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + i * W * 0.14, H + 12);
      ctx.lineTo(cx + i * W * 0.045, floorTop);
      ctx.stroke();
    }
    for (let i = 0; i < 6; i++) {
      const yy = floorTop + (H - floorTop) * Math.pow(i / 5, 1.7);
      ctx.strokeStyle = rgba(i % 2 ? accent : '#ffffff', 0.035 + i * 0.012);
      ctx.beginPath();
      ctx.moveTo(W * 0.04, yy);
      ctx.lineTo(W * 0.96, yy);
      ctx.stroke();
    }
    ctx.restore();

    /* turntable */
    const tableR = carW * 0.57;
    ctx.save();
    ctx.translate(cx, floorY + H * 0.014);
    ctx.scale(1, 0.25);
    const table = ctx.createRadialGradient(0, 0, tableR * 0.1, 0, 0, tableR);
    table.addColorStop(0, rgba(accent, 0.15));
    table.addColorStop(0.5, rgba(paint, 0.04));
    table.addColorStop(1, rgba('#05040d', 0));
    ctx.fillStyle = table;
    ctx.beginPath();
    ctx.arc(0, 0, tableR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = rgba(accent, 0.62);
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.ellipse(cx, floorY + H * 0.014, tableR, tableR * 0.25, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = rgba(paint, 0.36);
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(cx, floorY + H * 0.014, tableR * 0.96, tableR * 0.24, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = rgba('#ffffff', 0.3);
    ctx.lineWidth = 1;
    ctx.setLineDash([36, 26]);
    ctx.lineDashOffset = -t * 34;
    ctx.beginPath();
    ctx.ellipse(cx, floorY + H * 0.014, tableR * 0.87, tableR * 0.218, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    /* back dust */
    drawGarageDust(ctx, W, H, t, 'back');

    ctx.save();
    ctx.globalAlpha = 1 - intro * 0.56;

    /* contact shadow */
    const shadow = ctx.createRadialGradient(cx + slide, floorY + H * 0.012, 2, cx + slide, floorY + H * 0.012, carW * 0.32);
    shadow.addColorStop(0, 'rgba(0,0,0,.72)');
    shadow.addColorStop(0.55, 'rgba(0,0,0,.28)');
    shadow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = shadow;
    ctx.beginPath();
    ctx.ellipse(cx + slide, floorY + H * 0.012, carW * 0.34, H * 0.035, 0, 0, Math.PI * 2);
    ctx.fill();

    /* mirrored car */
    ctx.save();
    ctx.translate(cx + slide, floorY + H * 0.012);
    ctx.scale(1, -0.29);
    ctx.globalAlpha = 0.2 * (1 - intro * 0.35);
    ctx.drawImage(sprite, -carW / 2, -carH, carW, carH);
    ctx.restore();

    /* underglow */
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.translate(cx + slide, floorY - carH * 0.04);
    ctx.scale(1, 0.34);
    const ug = ctx.createRadialGradient(0, 0, 1, 0, 0, carW * 0.42);
    ug.addColorStop(0, rgba(accent, 0.3));
    ug.addColorStop(0.46, rgba(paint, 0.11));
    ug.addColorStop(1, rgba(accent, 0));
    ctx.fillStyle = ug;
    ctx.beginPath();
    ctx.arc(0, 0, carW * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    /* the car */
    ctx.save();
    ctx.translate(cx + slide, carBottom + bob);
    ctx.rotate(tilt);
    const scale = 0.95 + eased * 0.05;
    ctx.scale(scale, scale);
    ctx.drawImage(sprite, -carW / 2, -carH, carW, carH);
    ctx.restore();

    /* a moving studio light sweeps over the paint */
    const sweep = ((t * 0.1) % 1.4) - 0.2;
    const sx = W * sweep;
    ctx.save();
    ctx.beginPath();
    ctx.rect(cx - carW * 0.55, carBottom - carH, carW * 1.1, carH);
    ctx.clip();
    ctx.globalCompositeOperation = 'screen';
    const sweepG = ctx.createLinearGradient(sx - W * 0.09, 0, sx + W * 0.09, 0);
    sweepG.addColorStop(0, 'rgba(255,255,255,0)');
    sweepG.addColorStop(0.48, 'rgba(255,255,255,.075)');
    sweepG.addColorStop(0.52, 'rgba(255,255,255,.13)');
    sweepG.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sweepG;
    ctx.fillRect(cx - carW * 0.55, carBottom - carH, carW * 1.1, carH);
    ctx.restore();

    ctx.restore();

    /* front dust */
    drawGarageDust(ctx, W, H, t, 'front');

    /* floor fade */
    const fade = ctx.createLinearGradient(0, H * 0.88, 0, H);
    fade.addColorStop(0, 'rgba(3,4,10,0)');
    fade.addColorStop(1, 'rgba(3,4,10,.7)');
    ctx.fillStyle = fade;
    ctx.fillRect(0, H * 0.88, W, H * 0.12);

    /* corner framing */
    ctx.strokeStyle = 'rgba(255,255,255,.11)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, H * 0.17);
    ctx.lineTo(0, 0);
    ctx.lineTo(W * 0.035, 0);
    ctx.moveTo(W, H * 0.17);
    ctx.lineTo(W, 0);
    ctx.lineTo(W * 0.965, 0);
    ctx.stroke();
  }



  /* ══════════════ RENDER — CIRCUIT MAP ══════════════ */

  function traceClosedSpline(ctx, pts) {
    const n = pts.length;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n];
      const p1 = pts[i];
      const p2 = pts[(i + 1) % n];
      const p3 = pts[(i + 2) % n];
      const cp1x = p1[0] + (p2[0] - p0[0]) / 6;
      const cp1y = p1[1] + (p2[1] - p0[1]) / 6;
      const cp2x = p2[0] - (p3[0] - p1[0]) / 6;
      const cp2y = p2[1] - (p3[1] - p1[1]) / 6;
      if (i === 0) ctx.moveTo(p1[0], p1[1]);
      ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, p2[0], p2[1]);
    }
    ctx.closePath();
  }

  function pointOnLoop(pts, u) {
    const n = pts.length;
    let total = 0;
    const lens = [];
    for (let i = 0; i < n; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % n];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      lens.push(len);
      total += len;
    }
    let target = mod(u, 1) * total;
    for (let i = 0; i < n; i++) {
      if (target <= lens[i]) {
        const a = pts[i];
        const b = pts[(i + 1) % n];
        const k = lens[i] ? target / lens[i] : 0;
        return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
      }
      target -= lens[i];
    }
    return pts[0];
  }

  function drawTrackMap() {
    const ctx = dom.trackMapCtx;
    const track = state.track;
    if (!ctx || !track) return;
    const W = 600;
    const H = 120;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, H);

    const theme = track.theme;
    const accent = theme.accent;
    const raw = TRACK_MAPS[track.meta.id] || TRACK_MAPS.sunset;
    const pts = raw.map(([x, y]) => [34 + x * (W - 68), 15 + y * (H - 30)]);

    ctx.fillStyle = 'rgba(4,5,12,.3)';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = rgba(accent, 0.055);
    ctx.lineWidth = 1;
    for (let x = 20; x < W; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 12; y < H; y += 24) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = rgba(accent, 0.16);
    ctx.lineWidth = 17;
    traceClosedSpline(ctx, pts);
    ctx.stroke();
    ctx.strokeStyle = rgba(accent, 0.6);
    ctx.lineWidth = 5;
    traceClosedSpline(ctx, pts);
    ctx.stroke();
    ctx.shadowColor = accent;
    ctx.shadowBlur = 12;
    ctx.strokeStyle = 'rgba(242,249,255,.9)';
    ctx.lineWidth = 1.4;
    traceClosedSpline(ctx, pts);
    ctx.stroke();
    ctx.shadowBlur = 0;

    const sectors = [0, Math.floor(pts.length / 3), Math.floor(pts.length * 2 / 3)];
    sectors.forEach((idx, i) => {
      const p = pts[idx];
      ctx.fillStyle = i === 0 ? '#fff' : rgba(accent, .9);
      ctx.beginPath();
      ctx.arc(p[0], p[1], i === 0 ? 3.3 : 2.5, 0, Math.PI * 2);
      ctx.fill();
    });

    const start = pts[0];
    const next = pointOnLoop(pts, 0.018);
    const ang = Math.atan2(next[1] - start[1], next[0] - start[0]);
    if (Number.isFinite(ang)) {
      const nx = Math.cos(ang + Math.PI / 2);
      const ny = Math.sin(ang + Math.PI / 2);
      ctx.strokeStyle = 'rgba(255,255,255,.85)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(start[0] - nx * 10, start[1] - ny * 10);
      ctx.lineTo(start[0] + nx * 10, start[1] + ny * 10);
      ctx.stroke();
    }

    const pos = pointOnLoop(pts, (state.time * 0.026) % 1);
    ctx.save();
    ctx.shadowColor = accent;
    ctx.shadowBlur = 16;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(pos[0], pos[1], 3.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = rgba(accent, .22);
    ctx.beginPath();
    ctx.arc(pos[0], pos[1], 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.restore();
  }

  function drawSpeedLines(theme, horizon) {
    const car = state.car;
    if (!car) return;
    const speedPct = clamp(state.speed / car.maxSpeed, 0, 1.4);
    const rush = clamp((speedPct - 0.3) / 0.85, 0, 1);
    const boost = state.boosting ? 1 : 0;
    const intensity = clamp(rush * 0.62 + boost * 0.55, 0, 1);
    if (intensity < 0.015) return;

    const W = state.W;
    const H = state.H;
    const ctx = dom.ctx;
    const cx = W / 2 + state.steer * W * 0.012;
    const cy = horizon + H * 0.015;
    const diag = Math.hypot(W, H);

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';

    for (let i = 0; i < state.streaks.length; i++) {
      const s = state.streaks[i];
      const travel = (state.time * (0.85 + speedPct * 2.4) + s.phase) % 1;
      const fade = Math.sin(travel * Math.PI);
      const inner = (0.3 + travel * 0.1) * diag;
      const outer = inner + (0.02 + s.len * 0.5) * diag * (0.5 + intensity * 0.8);
      if (inner > diag) continue;
      const dx = Math.cos(s.a);
      const dy = Math.sin(s.a) * 0.78;
      const hot = boost && i % 3 === 0;
      const col = hot ? '#ffffff' : (i % 4 === 0 ? theme.accent2 : (boost ? '#35e8ff' : '#ffffff'));
      ctx.strokeStyle = rgba(col, fade * intensity * (i % 2 ? 0.022 : 0.036));
      ctx.lineWidth = s.w * (0.5 + intensity * 0.8);
      ctx.beginPath();
      ctx.moveTo(cx + dx * inner, cy + dy * inner);
      ctx.lineTo(cx + dx * outer, cy + dy * outer);
      ctx.stroke();
    }

    /* rush of light at the edges of the screen */
    if (boost) {
      ctx.fillStyle = prepareGfx(theme).boostEdge;
      ctx.fillRect(-60, -60, W + 120, H + 120);
    }

    ctx.restore();
  }

  /* ══════════════ RENDER — PLAYER CAR ══════════════ */

  const glowCache = new Map();

  function getGlowSprite(color, strength, size) {
    const key = color + '|' + strength + '|' + size;
    let c = glowCache.get(key);
    if (c) return c;
    c = document.createElement('canvas');
    c.width = c.height = size;
    const x = c.getContext('2d');
    const r = size / 2;
    const g = x.createRadialGradient(r, r, 0, r, r, r);
    g.addColorStop(0, rgba(color, strength));
    g.addColorStop(0.55, rgba(color, strength * 0.4));
    g.addColorStop(1, rgba(color, 0));
    x.fillStyle = g;
    x.beginPath();
    x.arc(r, r, r, 0, Math.PI * 2);
    x.fill();
    if (glowCache.size > 32) glowCache.clear();
    glowCache.set(key, c);
    return c;
  }

  let flameSprite = null;
  function getFlameSprite() {
    if (flameSprite) return flameSprite;
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 256;
    const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, 'rgba(255,255,255,.95)');
    g.addColorStop(0.24, 'rgba(160,250,255,.85)');
    g.addColorStop(0.55, 'rgba(53,190,255,.42)');
    g.addColorStop(1, 'rgba(36,90,255,0)');
    x.fillStyle = g;
    x.beginPath();
    x.moveTo(20, 0);
    x.quadraticCurveTo(10, 140, 32, 256);
    x.quadraticCurveTo(54, 140, 44, 0);
    x.closePath();
    x.fill();
    flameSprite = c;
    return c;
  }

  function drawPlayerCar() {
    const sprite = state.carSprite;
    const car = state.car;
    if (!sprite || !car) return;

    const ctx = dom.ctx;
    const W = state.W;
    const m = getCarMetrics();
    const speedPct = clamp(state.speed / car.maxSpeed, 0, 1.4);
    const boosting = state.boosting;
    const drift = state.drifting;

    const bob = Math.sin(state.time * (8 + speedPct * 17)) * (0.7 + speedPct * 1.9) +
      (state.offroad && state.speed > 400 ? Math.sin(state.time * 47) * 2.4 : 0);
    const tilt = state.steer * (drift ? 0.058 : 0.028) + state.roadCurve * 0.005;
    const x = W / 2 + state.steer * m.w * 0.042 + (drift ? -state.steer * m.w * 0.012 : 0);
    const baseY = m.bottom + bob;

    /* contact shadow under the 3D sprite */
    const shadow = getGlowSprite('#000000', 0.6, 128);
    ctx.drawImage(shadow, x - m.w * 0.4, baseY - m.h * 0.012 - m.h * 0.035, m.w * 0.8, m.h * 0.07);

    /* headlights washing the road ahead */
    if (state.fxCar) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.09 + speedPct * 0.04;
      const beam = getGlowSprite('#ffe9c4', 0.45, 128);
      ctx.drawImage(beam, x - m.w * 0.55, baseY - m.h * 0.82, m.w * 1.1, m.h * 0.6);
      ctx.restore();
    }

    /* boost aura behind the car */
    if (boosting) {
      const ar = m.w * 0.56;
      const aura = getGlowSprite(car.accent, 0.34, 128);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.drawImage(aura, x - ar, baseY - m.h * 0.06 - ar * 0.42, ar * 2, ar * 2 * 0.42);
      ctx.restore();
    }

    ctx.save();
    ctx.translate(x, baseY);
    ctx.rotate(tilt);
    const scale = 1 + (boosting ? 0.022 : 0) + speedPct * 0.006;
    ctx.scale(scale, scale);

    /* nitro flames (drawn under the body) */
    if (boosting) {
      const exhausts = car.style === 2
        ? [-0.041, 0.041]
        : [-0.1125, -0.053, 0.053, 0.1125];
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const flame = getFlameSprite();
      const halo = getGlowSprite('#35e8ff', 0.7, 64);
      for (let i = 0; i < exhausts.length; i++) {
        const ex = exhausts[i];
        const flicker = 0.8 + Math.random() * 0.45;
        const len = m.h * (0.12 + Math.random() * 0.07) * flicker;
        const fx = ex * m.w;
        const fy = -m.h * 0.127;
        const fw = m.w * 0.052;
        ctx.drawImage(flame, fx - fw / 2, fy, fw, len);
        const hr = m.w * 0.05;
        ctx.drawImage(halo, fx - hr, fy - hr, hr * 2, hr * 2);
      }
      ctx.restore();
    }

    ctx.drawImage(sprite, -m.w / 2, -m.h, m.w, m.h);

    /* brake light bloom */
    if (state.input.brake) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const bg = getGlowSprite('#ff3b57', 0.55, 64);
      const br = m.w * 0.1;
      for (let i = -1; i <= 1; i += 2) {
        const bx = i * 0.2 * m.w;
        const by = -m.h * 0.35;
        ctx.drawImage(bg, bx - br, by - br, br * 2, br * 2);
      }
      ctx.restore();
    }

    /* drifting tire glow */
    if (drift && state.speed > 900) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const tg = getGlowSprite(car.accent, 0.25, 64);
      const gw = m.w * 0.26;
      const gh = m.w * 0.07;
      for (let i = -1; i <= 1; i += 2) {
        const gx = i * 0.42 * m.w;
        const gy = -m.h * 0.018;
        ctx.drawImage(tg, gx - gw / 2, gy - gh / 2, gw, gh);
      }
      ctx.restore();
    }

    ctx.restore();
  }

  /* ══════════════ RENDER — PARTICLES ══════════════ */

  function drawParticles(layer) {
    const ctx = dom.ctx;
    const arr = state.particles;
    if (!arr.length) return;

    for (let i = 0; i < arr.length; i++) {
      const p = arr[i];
      if (p.layer !== layer) continue;
      const k = clamp(p.life / p.maxLife, 0, 1);

      if (p.type === 'smoke' || p.type === 'dust' || p.type === 'boost') {
        const img = PUFF[p.type];
        const r = p.size * (p.type === 'boost' ? 2.6 : 2.05);
        ctx.globalCompositeOperation = p.type === 'boost' ? 'lighter' : 'source-over';
        ctx.globalAlpha = p.alpha * k * (p.type === 'boost' ? 1.1 : 0.95);
        ctx.drawImage(img, p.x - r, p.y - r, r * 2, r * 2);
      } else if (p.type === 'spark') {
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = p.alpha * k;
        ctx.strokeStyle = p.color || '#fff3c4';
        ctx.lineWidth = Math.max(0.8, p.size * k);
        ctx.lineCap = 'round';
        const vx = p.vx * 0.017;
        const vy = p.vy * 0.017;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - vx, p.y - vy);
        ctx.stroke();
      } else if (p.type === 'confetti') {
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = p.alpha * Math.min(1, k * 2.2);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color || '#fff';
        const wob = 0.45 + Math.abs(Math.sin(p.rot * 2.2)) * 0.55;
        ctx.fillRect(-p.size / 2, -p.size * wob / 2, p.size, p.size * wob);
        ctx.restore();
      }
    }

    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

  /* ══════════════ RENDER — VIGNETTE ══════════════ */

  function drawVignette(theme) {
    const ctx = dom.ctx;
    const W = state.W;
    const H = state.H;
    ctx.fillStyle = prepareGfx(theme).vignette;
    ctx.fillRect(0, 0, W, H);

    if (state.boosting) {
      ctx.fillStyle = rgba(theme.accent2, 0.035);
      ctx.fillRect(0, 0, W, H);
    }
  }

  /* ══════════════ RENDER — SCREEN FX ══════════════ */

  let scanPattern = null;

  function getScanPattern(ctx) {
    if (scanPattern) return scanPattern;
    const tile = document.createElement('canvas');
    tile.width = 1;
    tile.height = 3;
    const t = tile.getContext('2d');
    t.fillStyle = 'rgba(0,0,0,.085)';
    t.fillRect(0, 0, 1, 1);
    scanPattern = ctx.createPattern(tile, 'repeat');
    return scanPattern;
  }

  function drawScreenFx() {
    const ctx = dom.ctx;
    const W = state.W;
    const H = state.H;
    if (state.flash > 0.004) {
      ctx.save();
      ctx.globalAlpha = clamp(state.flash * 0.42, 0, 1);
      ctx.fillStyle = state.flashColor;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
    /* CRT print, one pattern fill instead of a full-screen DOM layer */
    ctx.fillStyle = getScanPattern(ctx);
    ctx.fillRect(0, 0, W, H);
    /* film grain also dithers the large gradient fields */
    ctx.fillStyle = getGrainPattern(ctx);
    ctx.fillRect(0, 0, W, H);
  }

  /* ══════════════ RENDER — SPEEDOMETER ══════════════ */

  const SPEEDO_SIZE = 500;
  const speedoLayers = { key: '', base: null, hot: null, arc: null };

  /* The dial face is identical every frame — bake it into two layers. */
  function buildSpeedoLayers(car) {
    const key = car.color + '|' + car.accent;
    if (speedoLayers.key === key) return speedoLayers;

    const S = SPEEDO_SIZE;
    const cx = S / 2;
    const cy = S / 2;
    const start = Math.PI * 0.75;
    const sweep = Math.PI * 1.5;
    const base = document.createElement('canvas');
    const hot = document.createElement('canvas');
    base.width = base.height = S;
    hot.width = hot.height = S;
    const b = base.getContext('2d');
    const h = hot.getContext('2d');

    /* backing disc */
    const bg = b.createRadialGradient(cx, cy - 10, 30, cx, cy, 246);
    bg.addColorStop(0, 'rgba(9,12,24,1)');
    bg.addColorStop(0.62, 'rgba(6,8,17,1)');
    bg.addColorStop(0.9, 'rgba(4,5,12,.96)');
    bg.addColorStop(1, 'rgba(3,4,10,.8)');
    b.fillStyle = bg;
    b.beginPath();
    b.arc(cx, cy, 246, 0, Math.PI * 2);
    b.fill();

    /* bezel */
    b.save();
    b.strokeStyle = 'rgba(190,214,255,.13)';
    b.lineWidth = 1.2;
    b.beginPath();
    b.arc(cx, cy, 238, start, start + sweep);
    b.stroke();
    b.strokeStyle = 'rgba(255,255,255,.055)';
    b.beginPath();
    b.arc(cx, cy, 226, start, start + sweep);
    b.stroke();
    b.restore();

    /* tiny bezel pips */
    for (let i = 0; i <= 60; i++) {
      const a = start + sweep * i / 60;
      const major = i % 5 === 0;
      b.strokeStyle = major ? 'rgba(190,214,255,.24)' : 'rgba(190,214,255,.09)';
      b.lineWidth = major ? 1.4 : 0.8;
      b.beginPath();
      b.moveTo(cx + Math.cos(a) * 221, cy + Math.sin(a) * 221);
      b.lineTo(cx + Math.cos(a) * (major ? 216 : 219), cy + Math.sin(a) * (major ? 216 : 219));
      b.stroke();
    }

    /* speed arc track */
    b.save();
    b.lineCap = 'round';
    b.strokeStyle = 'rgba(255,255,255,.075)';
    b.lineWidth = 12;
    b.beginPath();
    b.arc(cx, cy, 204, start, start + sweep);
    b.stroke();
    b.restore();

    /* ticks + labels, rendered twice: neutral and accent-lit */
    const ticks = (c, active) => {
      for (let i = 0; i <= 30; i++) {
        const a = start + sweep * i / 30;
        const major = i % 5 === 0;
        const r1 = 195;
        const r2 = major ? 172 : (i % 2 === 0 ? 181 : 186);
        c.strokeStyle = active
          ? rgba(car.accent, major ? 0.95 : 0.46)
          : `rgba(198,216,255,${major ? 0.36 : 0.14})`;
        c.lineWidth = major ? 2.4 : 1.2;
        c.beginPath();
        c.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
        c.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
        c.stroke();

        if (major) {
          const lx = cx + Math.cos(a) * 154;
          const ly = cy + Math.sin(a) * 154;
          c.font = '600 19px "Cascadia Mono", Consolas, monospace';
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillStyle = active ? 'rgba(244,250,255,.96)' : 'rgba(196,212,242,.5)';
          c.fillText(String(Math.round(SPEEDO_MAX * i / 30)), lx, ly);
        }
      }
    };
    ticks(b, false);
    ticks(h, true);

    const arc = dom.speedoCtx.createLinearGradient(60, 420, 440, 80);
    arc.addColorStop(0, '#35e8ff');
    arc.addColorStop(0.42, car.color);
    arc.addColorStop(0.78, '#ff2e8a');
    arc.addColorStop(1, '#ffd479');

    speedoLayers.key = key;
    speedoLayers.base = base;
    speedoLayers.hot = hot;
    speedoLayers.arc = arc;
    return speedoLayers;
  }

  function drawSpeedo() {
    if (!state.car) return;
    if (state.time - state.speedoClock < 1 / 30) return;
    state.speedoClock = state.time;

    const layers = buildSpeedoLayers(state.car);
    const ctx = dom.speedoCtx;
    const S = SPEEDO_SIZE;
    const cx = S / 2;
    const cy = S / 2;
    const car = state.car;
    const kmh = Math.max(0, state.speedKmh);
    const frac = clamp(kmh / SPEEDO_MAX, 0, 1);
    const boost = state.boosting;
    const accent = car.accent;
    const carColor = car.color;
    const start = Math.PI * 0.75;
    const sweep = Math.PI * 1.5;
    const rivals = state.ai.length + 1;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, S, S);
    ctx.drawImage(layers.base, 0, 0);

    if (frac > 0.001) {
      /* reveal the accent-lit ticks inside the swept wedge */
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, 208, start, start + sweep * frac);
      ctx.arc(cx, cy, 140, start + sweep * frac, start, true);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(layers.hot, 0, 0);
      ctx.restore();

      ctx.save();
      ctx.lineCap = 'round';
      ctx.strokeStyle = layers.arc;
      ctx.shadowColor = boost ? '#35e8ff' : carColor;
      ctx.shadowBlur = boost ? 30 : 18;
      ctx.lineWidth = boost ? 13 : 10;
      ctx.beginPath();
      ctx.arc(cx, cy, 204, start, start + sweep * frac);
      ctx.stroke();
      ctx.restore();
    }

    /* lap / race progress ring with rival markers */
    const total = state.track ? state.track.length * LAPS : 0;
    if (total > 0) {
      const playerProg = clamp(state.distance / total, 0, 1);
      ctx.strokeStyle = 'rgba(255,255,255,.07)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 118, start, start + sweep);
      ctx.stroke();

      if (playerProg > 0.001) {
        ctx.strokeStyle = rgba(accent, 0.5);
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(cx, cy, 118, start, start + sweep * playerProg);
        ctx.stroke();
      }

      for (const ai of state.ai) {
        const p = clamp(ai.distance / total, 0, 1);
        const a = start + sweep * p;
        const ax = cx + Math.cos(a) * 118;
        const ay = cy + Math.sin(a) * 118;
        ctx.fillStyle = 'rgba(5,6,13,.9)';
        ctx.beginPath();
        ctx.arc(ax, ay, 4.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = ai.color;
        ctx.beginPath();
        ctx.arc(ax, ay, 3.1, 0, Math.PI * 2);
        ctx.fill();
      }

      const pa = start + sweep * playerProg;
      const px = cx + Math.cos(pa) * 118;
      const py = cy + Math.sin(pa) * 118;
      ctx.fillStyle = '#f4f8ff';
      ctx.beginPath();
      ctx.arc(px, py, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = rgba(carColor, 0.9);
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    /* needle */
    const needleAngle = start + sweep * frac;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(needleAngle + Math.PI / 2);
    ctx.shadowColor = boost ? '#35e8ff' : carColor;
    ctx.shadowBlur = 14;
    const ng = ctx.createLinearGradient(0, 8, 0, -166);
    ng.addColorStop(0, rgba(accent, 0.12));
    ng.addColorStop(0.48, rgba(accent, 0.72));
    ng.addColorStop(1, '#ffffff');
    ctx.fillStyle = ng;
    ctx.beginPath();
    ctx.moveTo(-5.2, 10);
    ctx.lineTo(-2.4, -146);
    ctx.lineTo(0, -164);
    ctx.lineTo(2.4, -146);
    ctx.lineTo(5.2, 10);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    /* center hub */
    const hub = ctx.createRadialGradient(cx - 3, cy - 4, 1, cx, cy, 15);
    hub.addColorStop(0, '#ffffff');
    hub.addColorStop(0.28, boost ? '#9ff6ff' : '#e8f1ff');
    hub.addColorStop(0.6, '#141a2b');
    hub.addColorStop(1, '#05060c');
    ctx.fillStyle = hub;
    ctx.beginPath();
    ctx.arc(cx, cy, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = rgba(accent, 0.55);
    ctx.lineWidth = 1;
    ctx.stroke();

    /* digital speed — cached glow instead of a large shadowBlur */
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.85;
    const speedGlow = getGlowSprite(boost ? '#35e8ff' : carColor, 0.3, 128);
    ctx.drawImage(speedGlow, cx - 118, cy - 78, 236, 152);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'italic 900 86px "Bahnschrift SemiCondensed", Bahnschrift, "Segoe UI", Arial, sans-serif';
    ctx.fillStyle = boost ? '#eaffff' : '#f4f8ff';
    ctx.fillText(String(Math.round(kmh)), cx, cy - 2);
    ctx.font = '600 15px "Cascadia Mono", Consolas, monospace';
    ctx.fillStyle = 'rgba(176,190,222,.82)';
    ctx.fillText('K M / H', cx, cy + 61);
    ctx.font = '700 10px "Cascadia Mono", Consolas, monospace';
    ctx.fillStyle = boost ? rgba(accent, 0.95) : 'rgba(150,165,200,.36)';
    ctx.fillText(boost ? 'N₂O  OVERDRIVE' : 'NEON APEX  //  2088', cx, cy + 85);
    ctx.restore();

    /* gear / position */
    const topSpeed = Math.max(1, kmhOf(car.maxSpeed * 1.34));
    const gear = kmh < 4 ? 'N' : String(clamp(Math.ceil(kmh / topSpeed * 6), 1, 6));
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeStyle = 'rgba(255,255,255,.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx, cy + 100);
    ctx.lineTo(cx, cy + 138);
    ctx.stroke();

    ctx.font = '600 10px "Cascadia Mono", Consolas, monospace';
    ctx.fillStyle = 'rgba(137,150,184,.72)';
    ctx.fillText('GEAR', cx - 48, cy + 108);
    ctx.fillText('POS', cx + 48, cy + 108);

    ctx.font = '800 23px Bahnschrift, "Segoe UI", Arial, sans-serif';
    ctx.fillStyle = 'rgba(242,248,255,.94)';
    ctx.fillText(gear, cx - 48, cy + 129);
    ctx.fillStyle = boost ? '#9df6ff' : 'rgba(242,248,255,.94)';
    ctx.fillText(`${state.place}/${rivals}`, cx + 48, cy + 129);
    ctx.restore();
  }

  init();
})();
