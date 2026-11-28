/* ═══════════════════════════════════════════════════════════
   NEON APEX — Three.js Race Renderer
   Real 3D road, city, coast and canyon built from the same
   procedural track data used by the game logic.
   All libraries are local; assets load from ./assets.
   ═══════════════════════════════════════════════════════════ */

const Race3D = (() => {
  const SEG = 2;            // metres per track segment
  const HALF = 5.5;         // road half width in metres
  const AHEAD = 5.5;        // player lead over state.position (segments)
  const CAR_YAW = [0, Math.PI, 0];

  const S = {
    ready: false,
    active: false,
    renderer: null,
    canvas: null,
    scene: null,
    camera: null,
    world: null,
    sky: null,
    cars: null,
    player: null,
    playerCar: null,
    rivals: [],
    traffic: [],
    trafficGroup: null,
    rain: null,
    rainData: null,
    headlight: null,
    sunLight: null,
    path: null,
    theme: null,
    track: null,
    car: null,
    ai: [],
    drops: 0,
    puddleMats: [],
    sweepMats: [],
    bolt: 0,
    boltTimer: 4,
    carsBuilt: false,
    lastTime: 0,
    fogDensity: 0.004,
    env: null,
    pickupSprites: [],
    checkpointSprites: [],
    pickupItems: [],
    checkpointItems: []
  };

  const texCache = new Map();

  /* ── small helpers ──────────────────────────────────── */

  let webglSupport = null;
  function webglAvailable() {
    if (webglSupport !== null) return webglSupport;
    try {
      const c = document.createElement('canvas');
      webglSupport = !!(c.getContext('webgl2') || c.getContext('webgl'));
    } catch (e) { webglSupport = false; }
    return webglSupport;
  }

  function hasThree() {
    return typeof THREE !== 'undefined' && webglAvailable();
  }

  function makeTex(canvas, opts = {}) {
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = opts.wrapS || THREE.ClampToEdgeWrapping;
    t.wrapT = opts.wrapT || THREE.ClampToEdgeWrapping;
    t.anisotropy = 4;
    t.needsUpdate = true;
    return t;
  }

  function canvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }

  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function mod(n, m) { return ((n % m) + m) % m; }

  /* ── track path ─────────────────────────────────────── */

  function buildPath(track) {
    const layout = (typeof Track !== 'undefined' && Track.MAPS && Track.MAPS[track.id]) || Track.MAPS.sunset;
    const raw = [];
    const n = layout.length;
    const steps = 26;
    for (let i = 0; i < n; i++) {
      const p0 = layout[(i - 1 + n) % n];
      const p1 = layout[i];
      const p2 = layout[(i + 1) % n];
      const p3 = layout[(i + 2) % n];
      for (let s = 0; s < steps; s++) {
        const t = s / steps;
        const t2 = t * t;
        const t3 = t2 * t;
        const x = 0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t
          + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2
          + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
        const y = 0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t
          + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2
          + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
        raw.push([x, y]);
      }
    }

    let per = 0;
    for (let i = 0; i < raw.length; i++) {
      const a = raw[i];
      const b = raw[(i + 1) % raw.length];
      per += Math.hypot(b[0] - a[0], b[1] - a[1]);
    }
    /* metres per game unit tuned so world speed matches the HUD km/h */
    const target = track.length * 0.00889;
    const scale = target / per;

    const pts = [];
    for (let i = 0; i < raw.length; i++) {
      const a = raw[i];
      const b = raw[(i + 1) % raw.length];
      const dx = (b[0] - a[0]) * scale;
      const dz = (b[1] - a[1]) * scale;
      const u = i / raw.length;
      const segIdx = Math.min(track.segments.length - 1, Math.floor(u * track.segments.length));
      pts.push({
        x: (a[0] - 0.5) * scale,
        y: track.segments[segIdx].p1.world.y * 0.0016,
        z: (a[1] - 0.5) * scale,
        h: Math.atan2(dx, dz),
        u
      });
    }
    /* never let the road dip below the sea plane */
    let minY = Infinity;
    for (let i = 0; i < pts.length; i++) if (pts[i].y < minY) minY = pts[i].y;
    const lift = 3 - minY;
    for (let i = 0; i < pts.length; i++) pts[i].y += lift;

    S.length = target;
    return pts;
  }

  function sampleAt(u) {
    const pts = S.path;
    const n = pts.length;
    let f = u * n;
    f = ((f % n) + n) % n;
    const i = Math.floor(f);
    const t = f - i;
    const a = pts[i];
    const b = pts[(i + 1) % n];
    let dh = b.h - a.h;
    if (dh > Math.PI) dh -= Math.PI * 2;
    else if (dh < -Math.PI) dh += Math.PI * 2;
    return {
      x: lerp(a.x, b.x, t),
      y: lerp(a.y, b.y, t),
      z: lerp(a.z, b.z, t),
      h: a.h + dh * t
    };
  }

  /* ── procedural textures ────────────────────────────── */

  function makeWindowTexture(theme, variant) {
    const key = `win:${theme.id}:${variant}`;
    if (texCache.has(key)) return texCache.get(key);
    const W = 512;
    const H = 1024;
    const c = canvas(W, H);
    const x = c.getContext('2d');
    const e = canvas(W, H);
    const ex = e.getContext('2d');
    const city = theme.id === 'midnight';
    const warm = city ? '#ffd9a2' : '#ffcf92';
    const cool = city ? '#9fe8ff' : '#8ee6ff';
    const facade = city ? '#0a111c' : '#1a1018';
    const rnd = (() => {
      let s = theme.seed + variant * 137;
      return () => {
        s = (s * 1103515245 + 12345) & 0x7fffffff;
        return s / 0x7fffffff;
      };
    })();

    x.fillStyle = facade;
    x.fillRect(0, 0, W, H);
    ex.fillStyle = '#000';
    ex.fillRect(0, 0, W, H);

    /* window grid */
    const cols = 10;
    const rows = 26;
    const padX = 18;
    const padY = 22;
    const cw = (W - padX * 2) / cols;
    const ch = (H - padY * 2) / rows;
    for (let r = 0; r < rows; r++) {
      const officeRow = rnd() > 0.9;
      for (let col = 0; col < cols; col++) {
        const wx = padX + col * cw + 2;
        const wy = padY + r * ch + 2;
        const ww = cw - 5;
        const wh = ch - 5;

        x.globalAlpha = 0.65;
        x.fillStyle = '#02040a';
        x.fillRect(wx - 1, wy - 1, ww + 2, wh + 2);

        if (officeRow || rnd() > 0.48) {
          const pick = rnd();
          const tone = pick > 0.82 ? cool : (pick > 0.66 ? '#ffe7c4' : warm);
          const a = 0.24 + rnd() * 0.45;
          const g = x.createLinearGradient(0, wy, 0, wy + wh);
          g.addColorStop(0, tone);
          g.addColorStop(0.72, tone);
          g.addColorStop(1, 'rgba(18,12,10,.35)');
          x.globalAlpha = a;
          x.fillStyle = g;
          x.fillRect(wx, wy, ww, wh);
          ex.globalAlpha = Math.min(1, a * 1.25);
          ex.fillStyle = tone;
          ex.fillRect(wx, wy, ww, wh);

          if (rnd() > 0.72) {
            x.globalAlpha = a * 0.55;
            x.fillStyle = '#1a1410';
            for (let b = 0; b < 4; b++) x.fillRect(wx, wy + wh * (0.18 + b * 0.2), ww, 1.4);
          }
          if (rnd() > 0.78) {
            x.globalAlpha = a * 0.5;
            x.fillStyle = '#120d0c';
            x.fillRect(wx, wy, ww * 0.18, wh);
            x.fillRect(wx + ww * 0.82, wy, ww * 0.18, wh);
          }
          if (rnd() > 0.88) {
            x.globalAlpha = a * 0.7;
            x.fillStyle = '#0a0a0c';
            x.fillRect(wx + ww * 0.35, wy + wh * 0.62, ww * 0.3, wh * 0.38);
          }
          if (rnd() > 0.86) {
            x.globalAlpha = 0.07;
            x.fillStyle = '#eaf6ff';
            x.beginPath();
            x.moveTo(wx, wy + wh);
            x.lineTo(wx + ww * 0.45, wy);
            x.lineTo(wx + ww * 0.8, wy);
            x.lineTo(wx + ww * 0.35, wy + wh);
            x.fill();
          }
        } else {
          x.globalAlpha = 0.35;
          x.fillStyle = '#02040a';
          x.fillRect(wx, wy, ww, wh);
          if (rnd() > 0.72) {
            x.globalAlpha = 0.08;
            x.fillStyle = cool;
            x.fillRect(wx, wy, ww, wh);
          }
        }

        /* frame + sill */
        x.globalAlpha = 0.25;
        x.fillStyle = '#05070c';
        x.fillRect(wx + ww * 0.5 - 0.6, wy, 1.2, wh);
        x.globalAlpha = 0.35;
        x.fillStyle = '#8a95a8';
        x.fillRect(wx, wy + wh, ww, 1.6);
      }
    }
    x.globalAlpha = 1;
    ex.globalAlpha = 1;

    /* nothing but windows: the shopfront is a separate mesh */
    const map = makeTex(c, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping });
    const emissive = makeTex(e, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping });
    const out = { map, emissive };
    texCache.set(key, out);
    return out;
  }

  function makeShopTexture(theme) {
    const key = `shop:${theme.id}`;
    if (texCache.has(key)) return texCache.get(key);
    const W = 512;
    const H = 128;
    const c = canvas(W, H);
    const x = c.getContext('2d');
    x.fillStyle = '#04060b';
    x.fillRect(0, 0, W, H);

    const shops = 5;
    const shopW = (W - 16) / shops;
    for (let i = 0; i < shops; i++) {
      const sx = 8 + i * shopW;
      const sw = shopW - 6;
      const tone = i % 2 ? theme.accent2 : theme.accent;

      /* lit interior */
      const g = x.createLinearGradient(0, 26, 0, H);
      g.addColorStop(0, 'rgba(255,225,180,.5)');
      g.addColorStop(0.55, 'rgba(180,140,100,.2)');
      g.addColorStop(1, 'rgba(10,10,14,.08)');
      x.fillStyle = g;
      x.fillRect(sx + 3, 28, sw - 6, H - 34);

      /* back wall + stocked shelves */
      x.fillStyle = 'rgba(20,18,22,.5)';
      x.fillRect(sx + 3, 28, sw - 6, 20);
      for (let s = 0; s < 3; s++) {
        const sy = 56 + s * 20;
        x.fillStyle = 'rgba(255,238,205,.35)';
        x.fillRect(sx + 8, sy, sw - 16, 2);
        for (let k = 0; k < 5; k++) {
          x.fillStyle = k % 2 ? 'rgba(255,210,150,.5)' : 'rgba(160,220,255,.35)';
          x.fillRect(sx + 12 + k * ((sw - 24) / 5), sy - 8, 5 + (k % 3) * 2, 7);
        }
      }

      /* hanging lamps */
      for (let k = 0; k < 2; k++) {
        const lx = sx + sw * (0.3 + k * 0.4);
        const lg = x.createRadialGradient(lx, 34, 0, lx, 34, 16);
        lg.addColorStop(0, 'rgba(255,235,180,.4)');
        lg.addColorStop(1, 'rgba(255,220,160,0)');
        x.fillStyle = lg;
        x.fillRect(lx - 16, 18, 32, 32);
        x.fillStyle = 'rgba(255,250,225,.95)';
        x.beginPath();
        x.arc(lx, 34, 2.6, 0, Math.PI * 2);
        x.fill();
      }

      /* counter and glazed door */
      x.fillStyle = 'rgba(8,9,14,.85)';
      x.fillRect(sx + sw * 0.62, 62, sw * 0.3, H - 70);
      x.fillStyle = 'rgba(255,228,190,.6)';
      x.fillRect(sx + sw * 0.66, 68, sw * 0.22, 30);

      /* mullions */
      x.fillStyle = 'rgba(6,8,12,.9)';
      x.fillRect(sx + sw * 0.33, 28, 2, H - 36);
      x.fillRect(sx + sw * 0.66, 28, 2, H - 36);

      /* glass reflection */
      x.globalAlpha = 0.16;
      x.fillStyle = '#dff2ff';
      x.beginPath();
      x.moveTo(sx + 8, H);
      x.lineTo(sx + 30, 28);
      x.lineTo(sx + 44, 28);
      x.lineTo(sx + 22, H);
      x.fill();
      x.globalAlpha = 1;

      /* sign strip with lettering */
      x.save();
      x.shadowColor = tone;
      x.shadowBlur = 18;
      x.fillStyle = tone;
      x.fillRect(sx + 2, 12, sw - 4, 7);
      x.restore();
      x.fillStyle = 'rgba(20,22,30,.92)';
      x.fillRect(sx + 2, 19, sw - 4, 9);
      x.fillStyle = 'rgba(235,245,255,.75)';
      for (let k = 0; k < 5; k++) {
        if ((i + k) % 3) x.fillRect(sx + 10 + k * 14, 21, 8, 3);
      }

      /* awning */
      x.fillStyle = tone;
      x.globalAlpha = 0.9;
      x.fillRect(sx, 6, sw - 2, 5);
      x.globalAlpha = 1;
    }

    const t = makeTex(c, { wrapS: THREE.RepeatWrapping });
    texCache.set(key, t);
    return t;
  }

  function makeGroundTexture(theme) {
    const key = `gnd:${theme.id}`;
    if (texCache.has(key)) return texCache.get(key);
    const W = 256;
    const H = 256;
    const c = canvas(W, H);
    const x = c.getContext('2d');
    const base = theme.id === 'midnight' ? '#121b26'
      : theme.id === 'canyon' ? '#2a1813' : '#2a1d18';
    x.fillStyle = base;
    x.fillRect(0, 0, W, H);
    const img = x.getImageData(0, 0, W, H);
    for (let i = 0; i < W * H; i++) {
      const p = i * 4;
      const v = (Math.random() - 0.5) * 30;
      img.data[p] = clamp(img.data[p] + v, 0, 255);
      img.data[p + 1] = clamp(img.data[p + 1] + v * 0.8, 0, 255);
      img.data[p + 2] = clamp(img.data[p + 2] + v * 0.6, 0, 255);
    }
    x.putImageData(img, 0, 0);
    for (let i = 0; i < 60; i++) {
      x.fillStyle = `rgba(0,0,0,${0.04 + Math.random() * 0.08})`;
      x.fillRect(Math.random() * W, Math.random() * H, 4 + Math.random() * 18, 2 + Math.random() * 8);
    }
    const t = makeTex(c, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping });
    t.repeat.set(5, 5);
    texCache.set(key, t);
    return t;
  }

  const SIGN_DEFS = [
    { text: 'HOTEL', color: '#ff2e6e', v: true },
    { text: 'RAMEN', color: '#ffb347', v: false },
    { text: 'NEON', color: '#35e8ff', v: true },
    { text: 'CLUB', color: '#b06bff', v: false },
    { text: '24H', color: '#3dffb0', v: false },
    { text: 'ARCADE', color: '#ff5e9d', v: true },
    { text: '夜行', color: '#35e8ff', v: false },
    { text: '拉面', color: '#ffb347', v: true },
    { text: 'PARK', color: '#6ea8ff', v: false }
  ];

  function makeSignTexture(def) {
    const key = `sign:${def.text}:${def.color}:${def.v}`;
    if (texCache.has(key)) return texCache.get(key);
    const W = def.v ? 128 : 256;
    const H = def.v ? 256 : 128;
    const c = canvas(W, H);
    const x = c.getContext('2d');
    x.clearRect(0, 0, W, H);
    x.fillStyle = 'rgba(4,6,12,.75)';
    x.fillRect(4, 4, W - 8, H - 8);
    x.save();
    x.strokeStyle = def.color;
    x.lineWidth = 4;
    x.shadowColor = def.color;
    x.shadowBlur = 18;
    x.strokeRect(7, 7, W - 14, H - 14);
    x.restore();
    x.save();
    x.fillStyle = '#ffffff';
    x.shadowColor = def.color;
    x.shadowBlur = 26;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.font = '900 58px Bahnschrift, Arial, sans-serif';
    if (def.v) {
      const chars = Array.from(def.text);
      const step = (H - 24) / chars.length;
      chars.forEach((ch, i) => x.fillText(ch, W / 2, 14 + step * (i + 0.5)));
    } else {
      x.fillText(def.text, W / 2, H / 2 + 2);
    }
    x.restore();
    const t = makeTex(c);
    texCache.set(key, t);
    return t;
  }

  function addNeonSign(theme, x, y, z, heading, side) {
    const def = SIGN_DEFS[Math.floor(Math.random() * SIGN_DEFS.length)];
    const tex = makeSignTexture(def);
    const sw = def.v ? 2.1 : 4.4;
    const sh = def.v ? 4.2 : 2.1;
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(sw, sh),
      new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        side: THREE.DoubleSide,
        toneMapped: false,
        depthWrite: false
      })
    );
    sign.position.set(x, y, z);
    sign.rotation.y = heading + (side > 0 ? -Math.PI / 2 : Math.PI / 2);
    S.world.add(sign);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: makeGlowTexture(),
      color: def.color,
      transparent: true,
      opacity: 0.14,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false
    }));
    halo.position.set(x, y, z);
    halo.scale.set(sw * 1.8, sh * 1.8, 1);
    S.world.add(halo);
  }

  function makeSweepMaterial(color) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color(color) },
        uTime: { value: 0 }
      },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `
        varying vec2 vUv;
        uniform vec3 uColor;
        uniform float uTime;
        void main() {
          float sweep = smoothstep(0.0, 0.35, fract(vUv.x - uTime * 0.16));
          float edge = smoothstep(0.0, 0.06, vUv.x) * smoothstep(1.0, 0.94, vUv.x)
                     * smoothstep(0.0, 0.08, vUv.y) * smoothstep(1.0, 0.92, vUv.y);
          gl_FragColor = vec4(uColor * (0.5 + sweep * 1.1), edge * 0.95);
        }
      `,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide
    });
  }

  function makeLensDroplets() {
    if (texCache.has('lens')) return texCache.get('lens');
    const W = 512;
    const H = 512;
    const c = canvas(W, H);
    const x = c.getContext('2d');
    x.clearRect(0, 0, W, H);
    for (let i = 0; i < 60; i++) {
      const px = Math.random() * W;
      const py = Math.random() * H;
      const r = 1.5 + Math.random() * 5.5;
      const g = x.createRadialGradient(px, py, 0, px, py, r);
      g.addColorStop(0, 'rgba(190,215,245,.14)');
      g.addColorStop(0.55, 'rgba(150,185,225,.08)');
      g.addColorStop(0.82, 'rgba(225,242,255,.36)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = g;
      x.beginPath();
      x.arc(px, py, r, 0, Math.PI * 2);
      x.fill();
      x.fillStyle = 'rgba(255,255,255,.5)';
      x.beginPath();
      x.arc(px - r * 0.26, py - r * 0.3, Math.max(0.6, r * 0.15), 0, Math.PI * 2);
      x.fill();
    }
    const t = makeTex(c);
    texCache.set('lens', t);
    return t;
  }

  function makePuddleTexture() {
    if (texCache.has('puddle')) return texCache.get('puddle');
    const W = 256;
    const H = 128;
    const c = canvas(W, H);
    const x = c.getContext('2d');
    x.clearRect(0, 0, W, H);
    const g = x.createRadialGradient(W / 2, H / 2, 4, W / 2, H / 2, W / 2);
    g.addColorStop(0, 'rgba(150,190,230,.5)');
    g.addColorStop(0.55, 'rgba(80,120,170,.28)');
    g.addColorStop(0.85, 'rgba(180,220,255,.16)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g;
    x.beginPath();
    x.ellipse(W / 2, H / 2, W / 2 - 2, H / 2 - 2, 0, 0, Math.PI * 2);
    x.fill();
    x.strokeStyle = 'rgba(220,240,255,.35)';
    x.lineWidth = 1.4;
    for (let i = 0; i < 7; i++) {
      const yy = 10 + Math.random() * (H - 20);
      x.beginPath();
      x.moveTo(20 + Math.random() * 40, yy);
      x.lineTo(W - 20 - Math.random() * 40, yy);
      x.stroke();
    }
    const t = makeTex(c);
    texCache.set('puddle', t);
    return t;
  }

  function buildPuddles(theme) {
    if (theme.weather !== 'rain') return;
    const total = S.length;
    const tex = makePuddleTexture();
    const geo = new THREE.CircleGeometry(1, 22);
    S.puddleMats = [];
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uMask: { value: tex },
        uTime: { value: 0 },
        uColorA: { value: new THREE.Color(theme.accent) },
        uColorB: { value: new THREE.Color(theme.accent2) }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        uniform sampler2D uMask;
        uniform float uTime;
        uniform vec3 uColorA;
        uniform vec3 uColorB;
        void main() {
          vec4 m = texture2D(uMask, vUv);
          if (m.a < 0.02) discard;
          float band = 0.5 + 0.5 * sin(vUv.y * 38.0 + uTime * 2.6 + sin(vUv.x * 11.0) * 1.8);
          float edge = smoothstep(0.62, 0.18, length(vUv - 0.5));
          vec3 col = mix(uColorA, uColorB, clamp(vUv.x + 0.15 * sin(uTime * 0.7), 0.0, 1.0));
          col = col * 0.55 + vec3(0.015, 0.025, 0.04);
          float a = m.a * edge * (0.12 + band * 0.22);
          gl_FragColor = vec4(col * (0.55 + band * 0.9), a);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide
    });
    S.puddleMats.push(mat);
    let seed = 5150;
    const rnd = () => {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      return seed / 0x7fffffff;
    };
    for (let i = 0; i < 60; i++) {
      const d = 12 + rnd() * (total - 24);
      const p = sampleAt(d / S.length);
      const rx = Math.cos(p.h);
      const rz = -Math.sin(p.h);
      const lat = (rnd() * 1.7 - 0.85) * HALF;
      const m = new THREE.Mesh(geo, mat);
      m.rotation.x = -Math.PI / 2;
      m.rotation.z = rnd() * Math.PI;
      m.scale.set(0.8 + rnd() * 1.4, 0.5 + rnd() * 0.7, 1);
      m.position.set(p.x + rx * lat, p.y + 0.035, p.z + rz * lat);
      S.world.add(m);

      /* stretched neon reflection inside the puddle */
      if (rnd() > 0.35) {
        const group = new THREE.Group();
        group.position.set(p.x + rx * lat, p.y + 0.05, p.z + rz * lat);
        group.rotation.y = p.h;
        S.world.add(group);
        const streak = new THREE.Mesh(
          new THREE.PlaneGeometry(0.8 + rnd() * 1.0, 3.2 + rnd() * 3.8),
          new THREE.MeshBasicMaterial({
            map: makeTailReflectionTexture(),
            color: rnd() > 0.5 ? theme.accent : theme.accent2,
            transparent: true,
            opacity: 0.22,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            side: THREE.DoubleSide,
            toneMapped: false
          })
        );
        streak.rotation.x = -Math.PI / 2;
        streak.position.z = (rnd() - 0.5) * 0.4;
        group.add(streak);
      }
    }
  }

  function makeCrosswalkTexture() {
    if (texCache.has('crosswalk')) return texCache.get('crosswalk');
    const W = 256;
    const H = 64;
    const c = canvas(W, H);
    const x = c.getContext('2d');
    x.clearRect(0, 0, W, H);
    x.fillStyle = 'rgba(235,242,255,.85)';
    const bars = 10;
    for (let i = 0; i < bars; i++) {
      const bw = W / bars;
      x.fillRect(i * bw + bw * 0.22, 0, bw * 0.56, H);
    }
    const t = makeTex(c);
    texCache.set('crosswalk', t);
    return t;
  }

  function buildStreetFurniture(theme) {
    const total = S.length;
    const crossTex = makeCrosswalkTexture();
    const crossMat = new THREE.MeshBasicMaterial({
      map: crossTex,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      toneMapped: false,
      side: THREE.DoubleSide
    });
    const crossGeo = new THREE.PlaneGeometry(HALF * 1.9, 4.2);
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x1a1d24, roughness: 0.6, metalness: 0.6 });
    const poleGeo = new THREE.CylinderGeometry(0.08, 0.11, 5.6, 6);
    const armGeo = new THREE.BoxGeometry(4.6, 0.09, 0.09);
    const boxGeo = new THREE.BoxGeometry(0.34, 0.95, 0.28);
    const lampGeo = new THREE.SphereGeometry(0.1, 8, 8);
    const clearMat = new THREE.MeshBasicMaterial({ color: 0x241014, toneMapped: false });
    const glow = makeGlowTexture();

    let idx = 0;
    for (let d = 90; d < total - 20; d += 165) {
      const p = sampleAt(d / S.length);
      const group = new THREE.Group();
      group.position.set(p.x, p.y, p.z);
      group.rotation.y = p.h;
      S.world.add(group);

      /* zebra crossing */
      const cross = new THREE.Mesh(crossGeo, crossMat);
      cross.rotation.x = -Math.PI / 2;
      cross.position.y = 0.03;
      group.add(cross);

      /* traffic signal on a cantilever arm */
      const side = idx % 2 === 0 ? 1 : -1;
      const pole = new THREE.Mesh(poleGeo, poleMat);
      pole.position.set(side * (HALF + 1.1), 2.8, 0);
      group.add(pole);

      const arm = new THREE.Mesh(armGeo, poleMat);
      arm.position.set(side * (HALF - 1.1), 5.5, 0);
      group.add(arm);

      const housing = new THREE.Mesh(boxGeo, clearMat);
      housing.position.set(side * (HALF - 3.2), 5.0, 0);
      group.add(housing);

      const lit = idx % 3 === 0 ? 0xff3048 : (idx % 3 === 1 ? 0xffc04a : 0x44ff88);
      for (let k = 0; k < 3; k++) {
        const on = (idx % 3) === k;
        const lamp = new THREE.Mesh(lampGeo, new THREE.MeshBasicMaterial({
          color: on ? lit : 0x1a0d10,
          toneMapped: false
        }));
        lamp.position.set(side * (HALF - 3.2), 5.32 - k * 0.3, 0.16);
        group.add(lamp);
        if (on) {
          const halo = new THREE.Sprite(new THREE.SpriteMaterial({
            map: glow,
            color: lit,
            transparent: true,
            opacity: 0.6,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            toneMapped: false
          }));
          halo.position.copy(lamp.position);
          halo.scale.set(1.6, 1.6, 1);
          group.add(halo);
        }
      }
      idx++;
    }
  }

  function makePalmTexture(theme) {
    const key = `palm:${theme.id}`;
    if (texCache.has(key)) return texCache.get(key);
    const c = canvas(256, 512);
    const x = c.getContext('2d');
    const trunk = theme.palmColor || '#060d0e';
    const frond = theme.palmLight || '#0e2a24';

    x.strokeStyle = trunk;
    x.lineWidth = 15;
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(128, 508);
    x.quadraticCurveTo(142, 320, 124, 120);
    x.stroke();

    x.strokeStyle = frond;
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI / 2 + (i - 4) * 0.36;
      const len = 92 + (i % 2) * 34;
      x.lineWidth = 8 - Math.abs(i - 4) * 0.5;
      x.beginPath();
      x.moveTo(124, 120);
      x.quadraticCurveTo(
        124 + Math.cos(a) * len * 0.55, 120 + Math.sin(a) * len * 0.55 - 18,
        124 + Math.cos(a) * len, 120 + Math.sin(a) * len + 26
      );
      x.stroke();
      x.lineWidth = 2;
      for (let k = 1; k < 5; k++) {
        const t = k / 5;
        const bx = 124 + Math.cos(a) * len * t;
        const by = 120 + Math.sin(a) * len * t * 0.9 + 6 * t;
        x.beginPath();
        x.moveTo(bx, by);
        x.lineTo(bx + Math.cos(a + 1.1) * 12, by + Math.sin(a + 1.1) * 12);
        x.stroke();
      }
    }
    const t = makeTex(c);
    texCache.set(key, t);
    return t;
  }

  function makeRoadTexture(theme) {
    const key = `road:${theme.id}`;
    if (texCache.has(key)) return texCache.get(key);
    const W = 512;
    const H = 512;
    const c = canvas(W, H);
    const x = c.getContext('2d');
    const e = canvas(W, H);
    const ex = e.getContext('2d');

    x.fillStyle = theme.roadA;
    x.fillRect(0, 0, W, H);
    x.globalAlpha = theme.id === 'midnight' ? 0.5 : 0.32;
    x.fillStyle = theme.id === 'midnight' ? '#232a36' : '#2a2422';
    x.fillRect(0, 0, W, H);
    x.globalAlpha = 1;

    /* asphalt noise */
    const img = x.getImageData(0, 0, W, H);
    for (let i = 0; i < W * H; i++) {
      const p = i * 4;
      const v = (Math.random() - 0.5) * 22;
      img.data[p] = clamp(img.data[p] + v, 0, 255);
      img.data[p + 1] = clamp(img.data[p + 1] + v, 0, 255);
      img.data[p + 2] = clamp(img.data[p + 2] + v, 0, 255);
    }
    x.putImageData(img, 0, 0);

    ex.fillStyle = '#000';
    ex.fillRect(0, 0, W, H);

    /* edge lines */
    x.fillStyle = theme.lane;
    x.globalAlpha = 0.85;
    x.fillRect(14, 0, 5, H);
    x.fillRect(W - 19, 0, 5, H);
    ex.fillStyle = theme.lane;
    ex.fillRect(14, 0, 5, H);
    ex.fillRect(W - 19, 0, 5, H);

    /* dashed lanes */
    x.globalAlpha = 0.55;
    x.fillStyle = theme.lane;
    ex.fillStyle = theme.lane;
    for (const u of [0.34, 0.66]) {
      const lx = W * u;
      for (let y = 0; y < H; y += 96) {
        x.fillRect(lx, y, 5, 46);
        ex.fillRect(lx, y, 5, 46);
      }
    }

    /* subtle tyre polish */
    x.globalAlpha = 0.08;
    x.fillStyle = '#000';
    x.fillRect(W * 0.22, 0, 60, H);
    x.fillRect(W * 0.62, 0, 60, H);
    x.globalAlpha = 1;

    const map = makeTex(c, { wrapT: THREE.RepeatWrapping });
    const emissive = makeTex(e, { wrapT: THREE.RepeatWrapping });
    const out = { map, emissive };
    texCache.set(key, out);
    return out;
  }

  function makeRockTexture(theme) {
    const key = `rock:${theme.id}`;
    if (texCache.has(key)) return texCache.get(key);
    const W = 256;
    const H = 256;
    const c = canvas(W, H);
    const x = c.getContext('2d');
    x.fillStyle = theme.rockColor || '#2b1416';
    x.fillRect(0, 0, W, H);
    for (let i = 0; i < 26; i++) {
      x.fillStyle = `rgba(${120 + Math.random() * 60},${50 + Math.random() * 30},${30 + Math.random() * 20},${0.05 + Math.random() * 0.12})`;
      x.fillRect(0, Math.random() * H, W, 2 + Math.random() * 10);
    }
    for (let i = 0; i < 240; i++) {
      x.fillStyle = `rgba(0,0,0,${Math.random() * 0.16})`;
      x.fillRect(Math.random() * W, Math.random() * H, 2 + Math.random() * 6, 1 + Math.random() * 4);
    }
    const t = makeTex(c, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping });
    texCache.set(key, t);
    return t;
  }

  function makeGlowTexture() {
    if (texCache.has('glow')) return texCache.get('glow');
    const c = canvas(128, 128);
    const x = c.getContext('2d');
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.25, 'rgba(255,255,255,.55)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 128);
    const t = makeTex(c);
    texCache.set('glow', t);
    return t;
  }

  function makeSunTexture(theme) {
    const key = `sun:${theme.id}`;
    if (texCache.has(key)) return texCache.get(key);
    const c = canvas(256, 256);
    const x = c.getContext('2d');
    const g = x.createRadialGradient(128, 128, 8, 128, 128, 128);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.16, theme.sunTop || '#fff0b0');
    g.addColorStop(0.34, theme.sun || '#ffbe63');
    g.addColorStop(0.46, 'rgba(255,150,90,.35)');
    g.addColorStop(1, 'rgba(255,120,80,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 256, 256);
    const t = makeTex(c);
    texCache.set(key, t);
    return t;
  }

  function makeEnvTexture(theme) {
    const key = `env:${theme.id}`;
    if (texCache.has(key)) return texCache.get(key);
    const c = canvas(512, 256);
    const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, theme.sky[0]);
    g.addColorStop(0.45, theme.sky[1]);
    g.addColorStop(0.62, theme.sky[2]);
    g.addColorStop(0.66, theme.sky[3]);
    g.addColorStop(0.67, theme.fog);
    g.addColorStop(1, '#05060a');
    x.fillStyle = g;
    x.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 40; i++) {
      const px = Math.random() * 512;
      const py = 150 + Math.random() * 40;
      const col = Math.random() > 0.5 ? theme.accent : theme.accent2;
      const rg = x.createRadialGradient(px, py, 0, px, py, 10 + Math.random() * 22);
      rg.addColorStop(0, col);
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = rg;
      x.fillRect(px - 32, py - 32, 64, 64);
    }
    const t = makeTex(c);
    t.mapping = THREE.EquirectangularReflectionMapping;
    texCache.set(key, t);
    return t;
  }

  /* ── post-processing (local, no addons / no CDN) ─────── */

  function fsMaterial(fragmentShader, uniforms) {
    return new THREE.ShaderMaterial({
      uniforms: uniforms,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: fragmentShader,
      depthTest: false,
      depthWrite: false
    });
  }

  function buildPost() {
    S.fsScene = new THREE.Scene();
    S.fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    S.fsQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), null);
    S.fsQuad.frustumCulled = false;
    S.fsScene.add(S.fsQuad);

    S.brightMat = fsMaterial(`
      varying vec2 vUv;
      uniform sampler2D tDiffuse;
      uniform float threshold;
      uniform float knee;
      void main() {
        vec3 c = texture2D(tDiffuse, vUv).rgb;
        float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
        float s = smoothstep(threshold, threshold + knee, l);
        gl_FragColor = vec4(c * s, 1.0);
      }
    `, { tDiffuse: { value: null }, threshold: { value: 1.15 }, knee: { value: 0.35 } });

    S.blurMat = fsMaterial(`
      varying vec2 vUv;
      uniform sampler2D tDiffuse;
      uniform vec2 dir;
      void main() {
        vec3 c = texture2D(tDiffuse, vUv).rgb * 0.227027;
        c += (texture2D(tDiffuse, vUv + dir * 1.3846).rgb + texture2D(tDiffuse, vUv - dir * 1.3846).rgb) * 0.316216;
        c += (texture2D(tDiffuse, vUv + dir * 3.2308).rgb + texture2D(tDiffuse, vUv - dir * 3.2308).rgb) * 0.070270;
        gl_FragColor = vec4(c, 1.0);
      }
    `, { tDiffuse: { value: null }, dir: { value: new THREE.Vector2(1, 0) } });

    S.compMat = fsMaterial(`
      varying vec2 vUv;
      uniform sampler2D tScene;
      uniform sampler2D tBloom;
      uniform float uBloom;
      uniform vec2 uRes;
      uniform float uTime;
      uniform float uFlash;
      uniform vec3 uFlashColor;
      uniform sampler2D uDrops;
      uniform float uDropsAmt;
      vec3 aces(vec3 x) {
        return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
      }
      void main() {
        vec3 base = texture2D(tScene, vUv).rgb;
        vec3 bloom = texture2D(tBloom, vUv).rgb;
        vec3 col = base + bloom * uBloom;
        col += uFlashColor * uFlash * 0.55;
        if (uDropsAmt > 0.001) {
          vec4 dr = texture2D(uDrops, fract(vUv * vec2(uRes.x / uRes.y, 1.0) * 1.7 + vec2(0.0, uTime * 0.004)));
          float dm = dr.a * uDropsAmt;
          dm *= smoothstep(0.1, 0.5, length(vUv - 0.5));
          col = mix(col, col * 0.7, dm * 0.4);
          col += dr.rgb * dm * 0.1;
        }
        float l = dot(col, vec3(0.299, 0.587, 0.114));
        col = mix(vec3(l), col, 1.03);
        col = aces(col * 0.95);
        col = pow(col, vec3(1.06));
        vec2 q = vUv - 0.5;
        float vig = smoothstep(0.92, 0.28, length(q));
        col *= mix(1.0, vig, 0.5);
        float n = fract(sin(dot(vUv * uRes + uTime * 61.0, vec2(12.9898, 78.233))) * 43758.5453);
        col += (n - 0.5) * 0.008;
        gl_FragColor = vec4(pow(col, vec3(1.0 / 2.2)), 1.0);
      }
    `, {
      tScene: { value: null },
      tBloom: { value: null },
      uBloom: { value: 0.9 },
      uRes: { value: new THREE.Vector2(1, 1) },
      uTime: { value: 0 },
      uFlash: { value: 0 },
      uFlashColor: { value: new THREE.Color(1, 1, 1) },
      uDrops: { value: makeLensDroplets() },
      uDropsAmt: { value: 0 }
    });
  }

  function ensureTargets(w, h) {
    const pr = S.renderer.getPixelRatio();
    const W = Math.max(2, Math.floor(w * pr));
    const H = Math.max(2, Math.floor(h * pr));
    if (S.rtScene && S.rtW === W && S.rtH === H) return;
    if (S.rtScene) {
      S.rtScene.dispose();
      S.rtBright.dispose();
      S.rtBlurA.dispose();
      S.rtBlurB.dispose();
    }
    const opts = {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      type: THREE.HalfFloatType
    };
    S.rtScene = new THREE.WebGLRenderTarget(W, H, opts);
    S.rtBright = new THREE.WebGLRenderTarget(Math.max(2, W >> 1), Math.max(2, H >> 1), opts);
    S.rtBlurA = new THREE.WebGLRenderTarget(Math.max(2, W >> 2), Math.max(2, H >> 2), opts);
    S.rtBlurB = new THREE.WebGLRenderTarget(Math.max(2, W >> 2), Math.max(2, H >> 2), opts);
    S.rtW = W;
    S.rtH = H;
  }

  function renderPost(state) {
    const r = S.renderer;
    ensureTargets(S.viewW || window.innerWidth, S.viewH || window.innerHeight);

    r.setRenderTarget(S.rtScene);
    r.clear();
    r.render(S.scene, S.camera);

    S.brightMat.uniforms.tDiffuse.value = S.rtScene.texture;
    S.fsQuad.material = S.brightMat;
    r.setRenderTarget(S.rtBright);
    r.render(S.fsScene, S.fsCam);

    S.blurMat.uniforms.tDiffuse.value = S.rtBright.texture;
    S.blurMat.uniforms.dir.value.set(1 / S.rtBright.width, 0);
    S.fsQuad.material = S.blurMat;
    r.setRenderTarget(S.rtBlurA);
    r.render(S.fsScene, S.fsCam);

    S.blurMat.uniforms.tDiffuse.value = S.rtBlurA.texture;
    S.blurMat.uniforms.dir.value.set(0, 1 / S.rtBlurA.height);
    r.setRenderTarget(S.rtBlurB);
    r.render(S.fsScene, S.fsCam);

    S.compMat.uniforms.tScene.value = S.rtScene.texture;
    S.compMat.uniforms.tBloom.value = S.rtBlurB.texture;
    S.compMat.uniforms.uBloom.value = S.bloom;
    S.compMat.uniforms.uRes.value.set(S.rtW, S.rtH);
    S.compMat.uniforms.uTime.value = state.time;
    const bolt = S.bolt || 0;
    const gameFlash = state.flash || 0;
    S.compMat.uniforms.uFlash.value = Math.max(gameFlash, bolt * 0.8);
    S.compMat.uniforms.uFlashColor.value.set(gameFlash >= bolt * 0.5 ? (state.flashColor || '#ffffff') : '#cfe8ff');
    S.compMat.uniforms.uDropsAmt.value = S.drops || 0;
    S.fsQuad.material = S.compMat;
    r.setRenderTarget(null);
    r.render(S.fsScene, S.fsCam);
  }

  /* ── world construction ─────────────────────────────── */

  function addRibbon(inner, outer, yOff, material, side) {
    const pts = S.path;
    const n = pts.length;
    const pos = [];
    const uv = [];
    const idx = [];
    const stepU = S.length / n;
    for (let i = 0; i <= n; i++) {
      const p = pts[i % n];
      const rx = Math.cos(p.h);
      const rz = -Math.sin(p.h);
      const a = side * inner;
      const b = side * outer;
      pos.push(p.x + rx * a, p.y + yOff, p.z + rz * a);
      pos.push(p.x + rx * b, p.y + yOff, p.z + rz * b);
      uv.push(0, i * stepU / 12, 1, i * stepU / 12);
      if (i < n) {
        const q = i * 2;
        idx.push(q, q + 2, q + 1, q + 1, q + 2, q + 3);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return new THREE.Mesh(geo, material);
  }

  function addWetStreak(x, y, z, color, w, len, opacity) {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, len),
      new THREE.MeshBasicMaterial({
        map: makeGlowTexture(),
        color: color,
        transparent: true,
        opacity: opacity === undefined ? 0.28 : opacity,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
        side: THREE.DoubleSide
      })
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, y + 0.1, z);
    S.world.add(mesh);
    return mesh;
  }

  function buildRoad(theme) {
    const pts = S.path;
    const n = pts.length;
    const pos = [];
    const uv = [];
    const idx = [];
    const stepU = S.length / n;
    for (let i = 0; i <= n; i++) {
      const p = pts[i % n];
      const rx = Math.cos(p.h);
      const rz = -Math.sin(p.h);
      pos.push(p.x - rx * HALF, p.y, p.z - rz * HALF);
      pos.push(p.x + rx * HALF, p.y, p.z + rz * HALF);
      const v = i * stepU / 12;
      uv.push(0, v, 1, v);
      if (i < n) {
        const q = i * 2;
        idx.push(q, q + 2, q + 1, q + 1, q + 2, q + 3);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();

    const rt = makeRoadTexture(theme);
    const wet = theme.weather === 'rain';
    const mat = new THREE.MeshStandardMaterial({
      map: rt.map,
      emissiveMap: rt.emissive,
      emissive: 0xffffff,
      emissiveIntensity: wet ? 0.55 : 0.32,
      roughness: wet ? 0.24 : 0.68,
      metalness: wet ? 0.5 : 0.1,
      envMapIntensity: wet ? 2.2 : 0.7,
      side: THREE.DoubleSide
    });
    const road = new THREE.Mesh(geo, mat);
    road.receiveShadow = false;
    S.world.add(road);

    /* neon curb strips */
    const curbMatA = new THREE.MeshBasicMaterial({ color: theme.rumbleA, toneMapped: false });
    const curbMatB = new THREE.MeshBasicMaterial({ color: theme.rumbleB, toneMapped: false });
    S.world.add(addRibbon(HALF - 0.22, HALF - 0.02, 0.03, curbMatA, -1));
    S.world.add(addRibbon(HALF - 0.22, HALF - 0.02, 0.03, curbMatB, 1));
    S.world.add(addRibbon(HALF + 0.02, HALF + 0.5, 0.06, new THREE.MeshStandardMaterial({
      color: 0x2a2c33, roughness: 0.8, metalness: 0.2
    }), -1));
    S.world.add(addRibbon(HALF + 0.02, HALF + 0.5, 0.06, new THREE.MeshStandardMaterial({
      color: 0x2a2c33, roughness: 0.8, metalness: 0.2
    }), 1));

    /* ground shoulders hide the void beside the road */
    const groundMat = new THREE.MeshStandardMaterial({
      map: makeGroundTexture(theme),
      color: 0xffffff,
      roughness: 1,
      metalness: 0
    });
    const shore = theme.id === 'sunset' ? 22 : 70;
    S.world.add(addRibbon(HALF + 0.5, shore, -0.08, groundMat, -1));
    S.world.add(addRibbon(HALF + 0.5, 70, -0.08, groundMat, 1));

    if (theme.id === 'sunset') {
      const sand = new THREE.MeshStandardMaterial({ color: 0x6b4a33, roughness: 1 });
      S.world.add(addRibbon(shore, shore + 20, -1.2, sand, -1));
    }

    /* guardrail */
    const railMat = new THREE.MeshStandardMaterial({ color: 0x6d727e, roughness: 0.55, metalness: 0.65 });
    S.world.add(addRibbon(HALF + 0.55, HALF + 0.62, 0.62, railMat, -1));
    S.world.add(addRibbon(HALF + 0.55, HALF + 0.62, 0.62, railMat, 1));

    /* roadside reflector posts make the road readable in the dark */
    const total = S.length;
    const step = 13;
    const maxPosts = Math.ceil(total / step) * 2;
    const postGeo = new THREE.BoxGeometry(0.12, 0.9, 0.12);
    const postMat = new THREE.MeshBasicMaterial({ color: 0xffc978, toneMapped: false });
    const posts = new THREE.InstancedMesh(postGeo, postMat, maxPosts);
    const m4 = new THREE.Matrix4();
    let k = 0;
    for (let d = 0; d < total && k < maxPosts - 1; d += step) {
      const p = sampleAt(d / S.length);
      const rx = Math.cos(p.h);
      const rz = -Math.sin(p.h);
      for (let side = -1; side <= 1; side += 2) {
        m4.makeTranslation(
          p.x + rx * side * (HALF + 0.34),
          p.y + 0.45,
          p.z + rz * side * (HALF + 0.34)
        );
        posts.setMatrixAt(k++, m4);
      }
    }
    posts.count = k;
    posts.instanceMatrix.needsUpdate = true;
    S.world.add(posts);
  }

  function buildCity(theme) {
    const variants = [];
    for (let v = 0; v < 3; v++) variants.push(makeWindowTexture(theme, v));
    const tints = [0xfff3e2, 0xe4f1ff, 0xffe8f1];
    const mats = variants.map((t, i) => new THREE.MeshStandardMaterial({
      map: t.map,
      emissiveMap: t.emissive,
      emissive: 0xffffff,
      emissiveIntensity: 0.75,
      roughness: 0.85,
      metalness: 0.08,
      color: tints[i % tints.length]
    }));
    const acMat = new THREE.MeshStandardMaterial({ color: 0x232a33, roughness: 0.9 });
    const awningMats = [
      new THREE.MeshStandardMaterial({ color: theme.accent, emissive: theme.accent, emissiveIntensity: 0.5, roughness: 0.7 }),
      new THREE.MeshStandardMaterial({ color: theme.accent2, emissive: theme.accent2, emissiveIntensity: 0.5, roughness: 0.7 })
    ];
    const roofSignMats = [
      makeSweepMaterial(theme.accent),
      makeSweepMaterial(theme.accent2)
    ];
    S.sweepMats = roofSignMats.slice();

    const pts = S.path;
    const n = pts.length;
    const total = S.length;
    let seed = theme.seed;
    const rnd = () => {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      return seed / 0x7fffffff;
    };

    for (let d = 12; d < total - 12; d += 17 + rnd() * 10) {
      const p = sampleAt(d / S.length);
      const rx = Math.cos(p.h);
      const rz = -Math.sin(p.h);
      for (let side = -1; side <= 1; side += 2) {
        if (rnd() < 0.12) continue;
        const near = rnd() > 0.35;
        const w = 7 + rnd() * 9;
        const h = near ? 18 + rnd() * 26 : 30 + rnd() * 42;
        const dep = 7 + rnd() * 9;
        const off = side * (HALF + dep / 2 + (near ? 2.5 + rnd() * 6 : 18 + rnd() * 16));
        const geo = new THREE.BoxGeometry(w, h, dep);
        const uv = geo.attributes.uv;
        for (let k = 0; k < uv.count; k++) {
          uv.setXY(k, uv.getX(k) * (w / 12), uv.getY(k) * (h / 30));
        }
        const mat = mats[Math.floor(rnd() * mats.length)];
        const box = new THREE.Mesh(geo, mat);
        box.position.set(p.x + rx * off, p.y + h / 2 - 0.1, p.z + rz * off);
        box.rotation.y = p.h + Math.PI / 2;
        S.world.add(box);

        /* lit shopfront facing the road */
        if (near) {
          /* stepped-back upper floors */
          const sw = w * (0.56 + rnd() * 0.16);
          const sd = dep * (0.56 + rnd() * 0.16);
          const sh = h * (0.1 + rnd() * 0.14);
          const upGeo = new THREE.BoxGeometry(sw, sh, sd);
          const upUv = upGeo.attributes.uv;
          for (let k = 0; k < upUv.count; k++) {
            upUv.setXY(k, upUv.getX(k) * (sw / 12), upUv.getY(k) * (sh / 30));
          }
          const up = new THREE.Mesh(upGeo, mat);
          up.position.set(box.position.x, p.y + h + sh / 2 - 0.1, box.position.z);
          up.rotation.y = box.rotation.y;
          S.world.add(up);

          /* rooftop plant and neon sign */
          if (rnd() > 0.35) {
            const ac = new THREE.Mesh(
              new THREE.BoxGeometry(1.4 + rnd() * 2.2, 0.8 + rnd() * 0.5, 1.2 + rnd()),
              acMat
            );
            ac.position.set(
              box.position.x + (rnd() - 0.5) * w * 0.45,
              p.y + h + 0.5,
              box.position.z + (rnd() - 0.5) * dep * 0.45
            );
            ac.rotation.y = box.rotation.y;
            S.world.add(ac);
          }
          if (h > 24 && rnd() > 0.42) {
            const face2 = off - side * (dep / 2 + 0.5);
            const sign = new THREE.Mesh(
              new THREE.PlaneGeometry(2.8 + rnd() * 3.4, 0.9 + rnd() * 0.5),
              roofSignMats[rnd() > 0.5 ? 0 : 1]
            );
            sign.position.set(p.x + rx * face2, p.y + h + sh + 1.0, p.z + rz * face2);
            sign.rotation.y = p.h + (side > 0 ? -Math.PI / 2 : Math.PI / 2);
            S.world.add(sign);
          }

          /* awning over the shopfront */
          const awFace = off - side * (dep / 2 + 0.8);
          const awning = new THREE.Mesh(
            new THREE.BoxGeometry(w * 0.9, 0.14, 1.5),
            awningMats[rnd() > 0.5 ? 0 : 1]
          );
          awning.position.set(p.x + rx * awFace, p.y + 3.15, p.z + rz * awFace);
          awning.rotation.y = p.h + Math.PI / 2;
          S.world.add(awning);

          if (rnd() > 0.45) {
            const face3 = off - side * (dep / 2 + 0.2);
            addNeonSign(
              theme,
              p.x + rx * face3,
              p.y + 7 + rnd() * 11,
              p.z + rz * face3,
              p.h,
              side
            );
          }

          const face = off - side * (dep / 2 + 0.06);
          const tone = rnd() > 0.5 ? theme.accent : theme.accent2;
          const shop = new THREE.Mesh(
            new THREE.PlaneGeometry(w * 0.94, 4.0),
            new THREE.MeshBasicMaterial({
              map: makeShopTexture(theme),
              toneMapped: false,
              side: THREE.DoubleSide
            })
          );
          shop.position.set(
            p.x + rx * face,
            p.y + 2.0,
            p.z + rz * face
          );
          shop.rotation.y = p.h + (side > 0 ? -Math.PI / 2 : Math.PI / 2);
          S.world.add(shop);
        }

        /* roof beacon */
        if (h > 34 && rnd() > 0.55) {
          const beacon = new THREE.Mesh(
            new THREE.SphereGeometry(0.16, 6, 6),
            new THREE.MeshBasicMaterial({ color: 0xff2b4a, toneMapped: false })
          );
          beacon.position.set(box.position.x, p.y + h + 0.3, box.position.z);
          S.world.add(beacon);
        }

        /* vertical neon sign on some near buildings */
        if (near && rnd() > 0.62) {
          const signColor = rnd() > 0.5 ? theme.accent : theme.accent2;
          const sg = new THREE.Mesh(
            new THREE.PlaneGeometry(0.7, 5 + rnd() * 6),
            new THREE.MeshBasicMaterial({ color: signColor, toneMapped: false, side: THREE.DoubleSide })
          );
          const face = off - side * (dep / 2 + 0.05);
          sg.position.set(
            p.x + rx * face,
            p.y + 6 + rnd() * 8,
            p.z + rz * face
          );
          sg.rotation.y = p.h + (side > 0 ? -Math.PI / 2 : Math.PI / 2);
          S.world.add(sg);
          const glow = new THREE.Sprite(new THREE.SpriteMaterial({
            map: makeGlowTexture(),
            color: signColor,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            transparent: true,
            opacity: 0.5
          }));
          glow.position.copy(sg.position);
          glow.scale.set(7, 14, 1);
          S.world.add(glow);
        }
      }
    }
  }

  function buildStreetlights(theme) {
    const pts = S.path;
    const total = S.length;
    const postMat = new THREE.MeshStandardMaterial({ color: 0x16181f, roughness: 0.7, metalness: 0.5 });
    const headMat = new THREE.MeshBasicMaterial({ color: 0xffd9a0, toneMapped: false });
    const glowMat = new THREE.SpriteMaterial({
      map: makeGlowTexture(),
      color: 0xffc98a,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      transparent: true,
      opacity: 0.55
    });
    const poolMat = new THREE.MeshBasicMaterial({
      map: makeGlowTexture(),
      color: 0xffc98a,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
      toneMapped: false
    });
    const postGeo = new THREE.CylinderGeometry(0.09, 0.13, 7.4, 6);
    const headGeo = new THREE.SphereGeometry(0.22, 6, 6);
    const poolGeo = new THREE.PlaneGeometry(18, 18);
    const coneGeo = new THREE.CylinderGeometry(0.14, 4.4, 7.2, 8, 1, true);
    const coneMat = new THREE.MeshBasicMaterial({
      color: 0xffc98a,
      transparent: true,
      opacity: 0.045,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false
    });

    let side = 1;
    for (let d = 24; d < total - 8; d += 34) {
      const p = sampleAt(d / S.length);
      const rx = Math.cos(p.h);
      const rz = -Math.sin(p.h);
      const off = side * (HALF + 1.5);
      const bx = p.x + rx * off;
      const bz = p.z + rz * off;
      const post = new THREE.Mesh(postGeo, postMat);
      post.position.set(bx, p.y + 3.7, bz);
      S.world.add(post);

      const head = new THREE.Mesh(headGeo, headMat);
      head.position.set(bx - rx * side * 0.5, p.y + 7.3, bz - rz * side * 0.5);
      S.world.add(head);

      const glow = new THREE.Sprite(glowMat);
      glow.position.copy(head.position);
      glow.scale.set(3.4, 3.4, 1);
      S.world.add(glow);

      const pool = new THREE.Mesh(poolGeo, poolMat);
      pool.rotation.x = -Math.PI / 2;
      pool.position.set(bx - rx * side * 2.2, p.y + 0.12, bz - rz * side * 2.2);
      S.world.add(pool);

      side = -side;
    }
  }

  function buildWater(theme) {
    const geo = new THREE.PlaneGeometry(4000, 4000, 1, 1);
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uDeep: { value: new THREE.Color('#061420') },
        uSky: { value: new THREE.Color('#2b3a52') },
        uSun: { value: new THREE.Color(theme.sunGlow || '#ff9a5a') },
        uSunDir: { value: new THREE.Vector3(0.34, 0.1, -0.94).normalize() },
        uFog: { value: new THREE.Color(theme.fog) }
      },
      vertexShader: `
        varying vec3 vW;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vW = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        varying vec3 vW;
        uniform float uTime;
        uniform vec3 uDeep; uniform vec3 uSky; uniform vec3 uSun; uniform vec3 uSunDir; uniform vec3 uFog;
        void main() {
          vec3 viewDir = normalize(cameraPosition - vW);
          float fres = pow(1.0 - clamp(abs(viewDir.y), 0.0, 1.0), 2.4);
          float wx = sin(vW.x * 0.21 + uTime * 1.5) + sin(vW.z * 0.13 - uTime * 1.2);
          float wz = cos(vW.z * 0.17 + uTime * 1.1) + cos(vW.x * 0.12 - uTime * 0.9);
          vec3 n = normalize(vec3(wx * 0.035, 1.0, wz * 0.035));
          vec3 refl = reflect(-viewDir, n);
          float d = max(dot(refl, uSunDir), 0.0);
          float sparkle = pow(d, 140.0) * 3.2 + pow(d, 22.0) * 0.22 + pow(d, 7.0) * 0.1;
          vec3 col = mix(uDeep, uSky, clamp(fres * 1.2, 0.0, 1.0));
          col += uSun * (sparkle + fres * 0.1);
          float wave = 0.5 + 0.5 * sin(vW.x * 0.33 + vW.z * 0.19 + uTime * 1.3);
          col *= 0.88 + wave * 0.16;
          float bands = sin(vW.x * 0.55 + vW.z * 0.42 + uTime * 1.7) * sin(vW.z * 0.31 - uTime * 1.1);
          col *= 0.95 + bands * 0.05;
          col += uSky * max(bands, 0.0) * 0.03;
          col = mix(col, uFog, smoothstep(0.55, 1.0, fres) * 0.3);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
      side: THREE.DoubleSide,
      depthWrite: true
    });
    const water = new THREE.Mesh(geo, mat);
    water.rotation.x = -Math.PI / 2;
    water.position.y = 0.6;
    S.world.add(water);
    S.water = water;
  }

  function buildCoast(theme) {
    const pts = S.path;
    const total = S.length;

    /* ocean */
    buildWater(theme);

    /* low coastal buildings only on the inland side */
    const t0 = makeWindowTexture(theme, 0);
    const mat = new THREE.MeshStandardMaterial({
      map: t0.map,
      emissiveMap: t0.emissive,
      emissive: 0xffffff,
      emissiveIntensity: 1.05,
      roughness: 0.9,
      metalness: 0.05
    });
    let seed = 991;
    const rnd = () => {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      return seed / 0x7fffffff;
    };
    for (let d = 18; d < total - 10; d += 15 + rnd() * 8) {
      const p = sampleAt(d / S.length);
      const rx = Math.cos(p.h);
      const rz = -Math.sin(p.h);
      const off = HALF + 10 + rnd() * 12;
      const w = 8 + rnd() * 8;
      const h = 6 + rnd() * 10;
      const dep = 8 + rnd() * 7;
      const geo = new THREE.BoxGeometry(w, h, dep);
      const uv = geo.attributes.uv;
      for (let k = 0; k < uv.count; k++) {
        uv.setXY(k, uv.getX(k) * (w / 12), uv.getY(k) * (h / 30));
      }
      const box = new THREE.Mesh(geo, mat);
      box.position.set(p.x + rx * off, p.y + h / 2 - 0.1, p.z + rz * off);
      box.rotation.y = p.h;
      S.world.add(box);
    }

    /* palms on the seaward side */
    /* sandy beach on the seaward side */
    const sandMat = new THREE.MeshStandardMaterial({ color: 0x3a2a22, roughness: 1 });
    S.world.add(addRibbon(HALF + 0.6, HALF + 28, -1.6, sandMat, -1));

    /* palms on the seaward side */
    const palmTex = makePalmTexture(theme);
    const palmMat = new THREE.MeshBasicMaterial({
      map: palmTex,
      transparent: true,
      alphaTest: 0.28,
      side: THREE.DoubleSide,
      depthWrite: true
    });
    const palmGeo = new THREE.PlaneGeometry(6.4, 12.8);
    for (let d = 26; d < total - 10; d += 22 + rnd() * 14) {
      const p = sampleAt(d / S.length);
      const rx = Math.cos(p.h);
      const rz = -Math.sin(p.h);
      const off = -(HALF + 4 + rnd() * 4.5);
      const bx = p.x + rx * off;
      const bz = p.z + rz * off;
      const p1 = new THREE.Mesh(palmGeo, palmMat);
      p1.position.set(bx, p.y + 5.4, bz);
      p1.rotation.y = rnd() * Math.PI;
      const p2 = new THREE.Mesh(palmGeo, palmMat);
      p2.position.copy(p1.position);
      p2.rotation.y = p1.rotation.y + Math.PI / 2;
      S.world.add(p1, p2);
    }
  }

  function buildCanyonWall(side, offset, baseH, color, tex) {
    const pts = S.path;
    const n = pts.length;
    const pos = [];
    const uv = [];
    const idx = [];
    const stepU = S.length / n;
    for (let i = 0; i <= n; i++) {
      const p = pts[i % n];
      const rx = Math.cos(p.h);
      const rz = -Math.sin(p.h);
      const wob = Math.sin(i * 0.31 + side * 1.4) * 2.6 + Math.sin(i * 0.09 + 2.1) * 2.2;
      const off = side * (offset + wob);
      const h = baseH + 9 * Math.sin(i * 0.19 + side) + 5 * Math.sin(i * 0.063 + 1.3);
      const bx = p.x + rx * off;
      const bz = p.z + rz * off;
      pos.push(bx, p.y - 1.2, bz);
      pos.push(bx, p.y + h, bz);
      const v = i * stepU / 14;
      uv.push(v, 0, v, h / 9);
      if (i < n) {
        const q = i * 2;
        idx.push(q, q + 2, q + 1, q + 1, q + 2, q + 3);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      color: color,
      emissive: new THREE.Color('#2a0f0a'),
      emissiveIntensity: 0.55,
      roughness: 0.97,
      metalness: 0.02,
      side: THREE.DoubleSide
    });
    S.world.add(new THREE.Mesh(geo, mat));
  }

  function buildCanyon(theme) {
    const total = S.length;
    const rockTex = makeRockTexture(theme);
    const mesaMat = new THREE.MeshStandardMaterial({ color: theme.rockColor || 0x2b1416, roughness: 1 });
    let seed = 771;
    const rnd = () => {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      return seed / 0x7fffffff;
    };

    /* sand floor */
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(1400, 1400),
      new THREE.MeshStandardMaterial({ color: theme.grassA, roughness: 1 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = 0.4;
    S.world.add(ground);

    /* two layers of continuous canyon walls */
    buildCanyonWall(-1, HALF + 9, 16, 0xd8b0a0, rockTex);
    buildCanyonWall(1, HALF + 9, 16, 0xd8b0a0, rockTex);
    buildCanyonWall(-1, HALF + 34, 30, 0x8a6258, rockTex);
    buildCanyonWall(1, HALF + 34, 30, 0x8a6258, rockTex);

    /* broken rock at the foot of the walls */
    for (let d = 8; d < total - 8; d += 14 + rnd() * 10) {
      const p = sampleAt(d / S.length);
      const rx = Math.cos(p.h);
      const rz = -Math.sin(p.h);
      for (let side = -1; side <= 1; side += 2) {
        if (rnd() < 0.35) continue;
        const off = side * (HALF + 4 + rnd() * 3);
        const r = 1.2 + rnd() * 2.4;
        const rock = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), mesaMat);
        rock.position.set(p.x + rx * off, p.y + r * 0.4, p.z + rz * off);
        rock.rotation.set(rnd(), rnd() * Math.PI, rnd() * 0.5);
        S.world.add(rock);
      }
    }

    /* distant mesas */
    for (let i = 0; i < 18; i++) {
      const d = rnd() * total;
      const p = sampleAt(d / S.length);
      const rx = Math.cos(p.h);
      const rz = -Math.sin(p.h);
      const side = rnd() > 0.5 ? 1 : -1;
      const off = side * (120 + rnd() * 120);
      const h = 30 + rnd() * 44;
      const mesa = new THREE.Mesh(new THREE.CylinderGeometry(12 + rnd() * 16, 24 + rnd() * 24, h, 6), mesaMat);
      mesa.position.set(p.x + rx * off, p.y + h / 2 - 6, p.z + rz * off);
      S.world.add(mesa);
    }
  }

  function buildSky(theme) {
    const sky = new THREE.Group();
    const geo = new THREE.SphereGeometry(900, 32, 16);
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        cTop: { value: new THREE.Color(theme.sky[0]) },
        cMid: { value: new THREE.Color(theme.sky[2]) },
        cLow: { value: new THREE.Color(theme.sky[3]) },
        cHorizon: { value: new THREE.Color(theme.fog) }
      },
      vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: `
        varying vec3 vP;
        uniform vec3 cTop; uniform vec3 cMid; uniform vec3 cLow; uniform vec3 cHorizon;
        void main(){
          float h = normalize(vP).y;
          vec3 c = mix(cHorizon, cLow, smoothstep(-0.05, 0.08, h));
          c = mix(c, cMid, smoothstep(0.08, 0.32, h));
          c = mix(c, cTop, smoothstep(0.32, 0.85, h));
          gl_FragColor = vec4(c, 1.0);
        }
      `,
      side: THREE.BackSide,
      depthWrite: false
    });
    sky.add(new THREE.Mesh(geo, mat));

    /* sun / moon */
    const sun = new THREE.Sprite(new THREE.SpriteMaterial({
      map: makeSunTexture(theme),
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
      opacity: theme.sunType === 'moon' ? 0.8 : 1.0
    }));
    const moon = theme.sunType === 'moon';
    const dir = new THREE.Vector3(0.34, moon ? 0.52 : 0.1, -0.94).normalize();
    sun.position.copy(dir.multiplyScalar(760));
    const size = moon ? 58 : 240;
    sun.scale.set(size, size, 1);
    sky.add(sun);

    if (theme.id === 'midnight') {
      const cityGlow = new THREE.Sprite(new THREE.SpriteMaterial({
        map: makeGlowTexture(),
        color: 0x2a6a9a,
        transparent: true,
        opacity: 0.35,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      }));
      cityGlow.position.set(0, 40, -700);
      cityGlow.scale.set(1000, 240, 1);
      sky.add(cityGlow);
    }

    /* stars */
    if (theme.stars > 0) {
      const count = Math.min(1400, Math.max(300, theme.stars * 9));
      const pos = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const y = 0.12 + Math.random() * 0.85;
        const r = Math.sqrt(1 - y * y);
        pos[i * 3] = Math.cos(a) * r * 820;
        pos[i * 3 + 1] = y * 820;
        pos[i * 3 + 2] = Math.sin(a) * r * 820;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      sky.add(new THREE.Points(g, new THREE.PointsMaterial({
        color: 0xdfefff,
        size: 2.8,
        sizeAttenuation: false,
        transparent: true,
        opacity: 0.9,
        depthWrite: false
      })));
    }

    S.scene.add(sky);
    S.sky = sky;
  }

  function buildRain() {
    const count = 900;
    const positions = new Float32Array(count * 6);
    const data = [];
    for (let i = 0; i < count; i++) {
      data.push({
        x: (Math.random() - 0.5) * 60,
        y: Math.random() * 28,
        z: (Math.random() - 0.5) * 60,
        l: 0.5 + Math.random() * 0.9,
        s: 24 + Math.random() * 18
      });
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.LineBasicMaterial({
      color: 0xbfe2ff,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const lines = new THREE.LineSegments(geo, mat);
    lines.frustumCulled = false;
    S.scene.add(lines);
    S.rain = lines;
    S.rainData = data;
  }

  function buildLighting(theme) {
    if (S.lightGroup) S.scene.remove(S.lightGroup);
    if (S.fill) {
      S.scene.remove(S.fill);
      S.fill = null;
    }
    S.lightGroup = new THREE.Group();

    const hemi = new THREE.HemisphereLight(
      new THREE.Color(theme.sky[2]),
      new THREE.Color(theme.grassA),
      theme.id === 'midnight' ? 0.65 : 1.0
    );
    S.lightGroup.add(hemi);

    const canyon = theme.id === 'canyon';
    const sun = new THREE.DirectionalLight(
      new THREE.Color(theme.sun || '#ffffff'),
      canyon ? 2.2 : (theme.id === 'midnight' ? 0.8 : 1.35)
    );
    sun.position.set(canyon ? -70 : 60, canyon ? 46 : (theme.id === 'midnight' ? 90 : 28), canyon ? -50 : -40);
    S.lightGroup.add(sun);

    S.lightGroup.add(new THREE.AmbientLight(0xffffff, theme.id === 'midnight' ? 0.16 : (canyon ? 0.5 : 0.3)));

    if (canyon) {
      const back = new THREE.DirectionalLight(0xff9a6a, 0.9);
      back.position.set(30, 34, 80);
      S.lightGroup.add(back);
    }

    S.rim = new THREE.DirectionalLight(new THREE.Color(theme.accent2), theme.id === 'midnight' ? 2.0 : 0.8);
    S.rim.position.set(0, 10, 0);
    S.lightGroup.add(S.rim);
    S.lightGroup.add(S.rim.target);

    S.scene.add(S.lightGroup);
  }

  function setEnvironment(theme) {
    const tex = makeEnvTexture(theme);
    const pmrem = new THREE.PMREMGenerator(S.renderer);
    const env = pmrem.fromEquirectangular(tex).texture;
    pmrem.dispose();
    if (S.env) S.env.dispose();
    S.env = env;
    S.scene.environment = env;
  }

  function disposeWorld() {
    if (!S.world) return;
    S.scene.remove(S.world);
    S.world.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) {
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        for (const m of mats) {
          if (m.map && !texCache.has('keep')) { /* textures are cached per theme */ }
          m.dispose();
        }
      }
    });
    S.world = null;
    S.carsBuilt = false;
    S.player = null;
    S.playerCar = null;
    S.rivals = [];
    S.cars = null;
    S.rain = null;
    S.headlight = null;
    S.water = null;
  }

  function buildWorld(track) {
    S.track = track;
    S.theme = track.theme;
    S.path = buildPath(track);

    if (S.world) disposeWorld();
    S.world = new THREE.Group();
    S.scene.add(S.world);
    S.puddleMats = [];
    S.sweepMats = [];

    const theme = S.theme;
    S.scene.fog = new THREE.FogExp2(new THREE.Color(theme.fog), theme.id === 'midnight' ? 0.006 : 0.004);
    S.scene.background = new THREE.Color(theme.fog);
    S.bloom = theme.id === 'midnight' ? 0.55 : (theme.id === 'sunset' ? 0.4 : 0.32);
    setEnvironment(theme);

    if (S.sky) {
      S.scene.remove(S.sky);
      S.sky = null;
    }
    buildSky(theme);
    buildLighting(theme);

    buildRoad(theme);
    buildStreetlights(theme);
    if (theme.id === 'midnight' || theme.id === 'sunset') buildStreetFurniture(theme);
    if (theme.id === 'midnight') {
      buildCity(theme);
    } else if (theme.id === 'sunset') {
      buildCoast(theme);
    } else {
      buildCanyon(theme);
    }

    if (theme.weather === 'rain') {
      buildRain();
      buildPuddles(theme);
    }
    S.drops = theme.weather === 'rain' ? 0.32 : 0;

    S.cars = new THREE.Group();
    S.world.add(S.cars);

    S.traffic = [];
    S.trafficGroup = new THREE.Group();
    S.world.add(S.trafficGroup);

    /* player headlight */
    S.headlight = new THREE.SpotLight(0xfff1d0, 18, 80, 0.5, 0.6, 1.05);
    S.headlight.position.set(0, 0.9, 2.2);
    S.headlight.target.position.set(0, 0, 30);
    S.cars.add(S.headlight);
    S.cars.add(S.headlight.target);

    S.carsBuilt = false;
  }

  /* ── cars ───────────────────────────────────────────── */

  function clearCars() {
    if (!S.cars) return;
    for (let i = S.cars.children.length - 1; i >= 0; i--) {
      const c = S.cars.children[i];
      if (c === S.headlight || c === S.headlight.target) continue;
      S.cars.remove(c);
      c.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          const mats = Array.isArray(o.material) ? o.material : [o.material];
          for (const m of mats) m.dispose();
        }
      });
    }
    S.player = null;
    S.playerCar = null;
    S.rivals = [];
    S.carsBuilt = false;
  }

  function makeTailReflectionTexture() {
    if (texCache.has('tailref')) return texCache.get('tailref');
    const W = 64;
    const H = 256;
    const c = canvas(W, H);
    const x = c.getContext('2d');

    /* bright at the bumper, fading as it stretches toward the viewer */
    const g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(0.45, 'rgba(255,255,255,0.14)');
    g.addColorStop(0.8, 'rgba(255,255,255,0.6)');
    g.addColorStop(1, 'rgba(255,255,255,0.95)');
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);

    /* soft horizontal falloff */
    x.globalCompositeOperation = 'destination-in';
    const hg = x.createLinearGradient(0, 0, W, 0);
    hg.addColorStop(0, 'rgba(0,0,0,0)');
    hg.addColorStop(0.26, 'rgba(0,0,0,1)');
    hg.addColorStop(0.74, 'rgba(0,0,0,1)');
    hg.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = hg;
    x.fillRect(0, 0, W, H);

    /* broken-up wet asphalt streaks */
    x.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 34; i++) {
      const y = Math.random() * H;
      x.fillStyle = `rgba(0,0,0,${0.08 + Math.random() * 0.5})`;
      x.fillRect(0, y, W, 1 + Math.random() * 4);
    }
    x.globalCompositeOperation = 'source-over';

    const t = makeTex(c);
    texCache.set('tailref', t);
    return t;
  }

  function addTailReflection(group) {
    const tex = makeTailReflectionTexture();
    const wet = S.theme && S.theme.weather === 'rain';
    const base = wet ? 0.32 : 0.05;

    const make = (w, len, color, opacity, z) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(w, len),
        new THREE.MeshBasicMaterial({
          map: tex,
          color: color,
          transparent: true,
          opacity: opacity,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide,
          toneMapped: false
        })
      );
      m.rotation.x = -Math.PI / 2;
      m.position.set(0, 0.045, z);
      group.add(m);
      return m;
    };

    /* two thin streaks under the tail lamps + a wide, dim wet halo */
    /* two thin streaks under the tail lamps */
    const left = make(0.22, 2.2, 0xff1530, base, -2.3 - 1.1);
    left.position.x = -0.55;
    const right = make(0.22, 2.2, 0xff1530, base, -2.3 - 1.1);
    right.position.x = 0.55;
    group.userData.tailReflection = base;
    group.userData.tailMats = [left.material, right.material];
    group.userData.tailBase = [base, base];
  }

  function addCarLights(group, isPlayer) {
    const glowMat = new THREE.SpriteMaterial({
      map: makeGlowTexture(),
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false
    });
    const tail = new THREE.Sprite(glowMat.clone());
    tail.material.color.set(0xff2b4a);
    tail.material.opacity = 0.85;
    tail.position.set(0, 0.62, -2.25);
    tail.scale.set(1.3, 0.5, 1);
    group.add(tail);
    addTailReflection(group);

    if (isPlayer) {
      for (const sx of [-0.55, 0.55]) {
        const beam = new THREE.Mesh(
          new THREE.PlaneGeometry(0.7, 24),
          new THREE.MeshBasicMaterial({
            map: makeGlowTexture(),
            color: 0xffe9c8,
            transparent: true,
            opacity: 0.07,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            side: THREE.DoubleSide,
            toneMapped: false
          })
        );
        beam.rotation.x = -Math.PI / 2;
        beam.position.set(sx, 0.055, 14);
        group.add(beam);
      }

      const pool = new THREE.Mesh(
        new THREE.PlaneGeometry(10, 24),
        new THREE.MeshBasicMaterial({
          map: makeGlowTexture(),
          color: 0xffe4b0,
          transparent: true,
          opacity: 0.2,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide
        })
      );
      pool.rotation.x = -Math.PI / 2;
      pool.position.set(0, 0.12, 12);
      group.add(pool);
    }
  }

  function addShadowUnder(group) {
    const mat = new THREE.MeshBasicMaterial({
      map: makeGlowTexture(),
      color: 0x000000,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: THREE.NormalBlending
    });
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 5.2), mat);
    sh.rotation.x = -Math.PI / 2;
    sh.position.y = 0.02;
    group.add(sh);
  }

  function addTrafficHeadlights(group) {
    const glow = makeGlowTexture();
    for (const sx of [-0.55, 0.55]) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({
        map: glow,
        color: 0xfff2cc,
        blending: THREE.AdditiveBlending,
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
        toneMapped: false
      }));
      s.position.set(sx, 0.62, 2.25);
      s.scale.set(1.5, 1.5, 1);
      group.add(s);
    }
    const pool = new THREE.Mesh(
      new THREE.PlaneGeometry(4.2, 14),
      new THREE.MeshBasicMaterial({
        map: glow,
        color: 0xffe6c0,
        transparent: true,
        opacity: 0.16,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
        toneMapped: false
      })
    );
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(0, 0.05, 8);
    group.add(pool);

    /* twin beams sweeping the wet asphalt */
    for (const sx of [-0.55, 0.55]) {
      const beam = new THREE.Mesh(
        new THREE.PlaneGeometry(0.65, 20),
        new THREE.MeshBasicMaterial({
          map: glow,
          color: 0xfff0c8,
          transparent: true,
          opacity: 0.16,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide,
          toneMapped: false
        })
      );
      beam.rotation.x = -Math.PI / 2;
      beam.position.set(sx, 0.055, 11.5);
      group.add(beam);
    }

    /* warm smear on the wet asphalt ahead of the oncoming car */
    const trail = new THREE.Mesh(
      new THREE.PlaneGeometry(1.7, 14),
      new THREE.MeshBasicMaterial({
        map: makeTailReflectionTexture(),
        color: 0xffd9a0,
        transparent: true,
        opacity: 0.11,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
        toneMapped: false
      })
    );
    trail.rotation.x = -Math.PI / 2;
    trail.position.set(0, 0.05, 15);
    group.add(trail);
  }

  function buildCars() {
    if (!S.cars || !Showroom3D.modelReady) return;
    clearCars();

    const car = S.car;
    const player = Showroom3D.createRaceCar(car);
    if (player) {
      S.player = player;
      S.playerCar = car;
      S.cars.add(player);
      addShadowUnder(player);
      addCarLights(player, true);
      player.add(S.headlight);
      player.add(S.headlight.target);
      S.headlight.position.set(0, 0.9, 2.2);
      S.headlight.target.position.set(0, 0.2, 34);
    }

    S.rivals = [];
    for (let i = 0; i < S.ai.length; i++) {
      const a = S.ai[i];
      const rival = Showroom3D.createRaceCar({
        color: a.color,
        accent: a.accent || '#ffffff',
        style: a.style || 0
      });
      if (!rival) continue;
      S.cars.add(rival);
      addShadowUnder(rival);
      addCarLights(rival, false);
      S.rivals.push({ group: rival, ai: a });
    }
    /* oncoming traffic: visual only, keeps the street alive */
    if (S.trafficGroup) {
      while (S.trafficGroup.children.length) {
        S.trafficGroup.remove(S.trafficGroup.children[0]);
      }
      S.traffic.length = 0;
      if (S.theme && (S.theme.id === 'midnight' || S.theme.id === 'sunset')) {
        const palette = ['#23cfff', '#ffb03a', '#8a7bff', '#3dffb0'];
        for (let i = 0; i < 4; i++) {
          const car = Showroom3D.createRaceCar({
            color: palette[i],
            accent: '#f5f7ff',
            style: i % 3
          });
          if (!car) continue;
          addTrafficHeadlights(car);
          S.trafficGroup.add(car);
          S.traffic.push({
            group: car,
            u: 0.08 + i * 0.21,
            speed: 16 + i * 2.5,
            style: i % 3
          });
        }
      }
    }

    S.carsBuilt = !!S.player;
  }

  /* ── public API ─────────────────────────────────────── */

  /* ── arcade collectibles & checkpoint gates ──────────── */

  function pickupTexture(type) {
    const key = `arcade:${type}`;
    if (texCache.has(key)) return texCache.get(key);
    const tex = new THREE.CanvasTexture(Sprites.getPickup(type));
    tex.colorSpace = THREE.SRGBColorSpace;
    texCache.set(key, tex);
    return tex;
  }

  function makePickupSprite(type, item) {
    const mat = new THREE.SpriteMaterial({
      map: pickupTexture(type),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0.95
    });
    const sp = new THREE.Sprite(mat);
    sp.userData.item = item;
    sp.visible = false;
    S.scene.add(sp);
    return sp;
  }

  function clearPickupSprites() {
    for (const sp of S.pickupSprites) {
      S.scene.remove(sp);
      sp.material.dispose();
    }
    for (const sp of S.checkpointSprites) {
      S.scene.remove(sp);
      sp.material.dispose();
    }
    S.pickupSprites.length = 0;
    S.checkpointSprites.length = 0;
  }

  function setPickups(items, checkpoints) {
    if (!S.ready || !S.scene) return;
    clearPickupSprites();
    S.pickupItems = items || [];
    S.checkpointItems = checkpoints || [];
    for (const it of S.pickupItems) {
      S.pickupSprites.push(makePickupSprite(it.type, it));
    }
    for (const cp of S.checkpointItems) {
      S.checkpointSprites.push(makePickupSprite('checkpoint', cp));
    }
  }

  function updatePickups(state) {
    const track = state.track || S.track;
    if (!track || !S.path || !S.pickupSprites.length) return;
    const len = track.length;
    const carZ = mod(state.position + Track.PLAYER_Z, len);
    const t = state.time || 0;
    const FAR = 90000;

    for (const sp of S.pickupSprites) {
      const it = sp.userData.item;
      sp.visible = !it.taken;
      if (!sp.visible) continue;
      const d = mod(it.z - carZ, len);
      if (d > FAR) { sp.visible = false; continue; }
      const q = sampleAt(it.z / len);
      const qx = -Math.cos(q.h);
      const qz = Math.sin(q.h);
      sp.position.set(
        q.x + qx * it.lane * HALF,
        q.y + 1.55 + Math.sin(t * 2.6 + it.phase) * 0.24,
        q.z + qz * it.lane * HALF
      );
      const size = (it.type === 'hazard' ? 2.7 : 3.2) *
        (1 + Math.sin(t * 3 + it.phase) * 0.07);
      sp.scale.set(size, size, 1);
      sp.material.opacity = clamp(0.45 + (1 - d / FAR) * 0.55, 0.35, 1);
    }

    for (const sp of S.checkpointSprites) {
      const cp = sp.userData.item;
      sp.visible = !cp.passed;
      if (!sp.visible) continue;
      const d = mod(cp.z - carZ, len);
      if (d > FAR) { sp.visible = false; continue; }
      const q = sampleAt(cp.z / len);
      sp.position.set(q.x, q.y + 1.75, q.z);
      sp.scale.set(HALF * 2.2, 3.4, 1);
      sp.material.opacity = clamp(0.4 + (1 - d / FAR) * 0.6, 0.3, 1);
    }
  }

  function init() {
    if (S.ready) return true;
    if (!hasThree()) return false;
    try {
      const c = document.createElement('canvas');
      c.id = 'race3d';
      c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:none;z-index:2;pointer-events:none;background:#05060a';
      const app = document.getElementById('app');
      app.insertBefore(c, document.getElementById('hud'));

      S.renderer = new THREE.WebGLRenderer({
        canvas: c,
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance'
      });
      S.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      S.renderer.outputColorSpace = THREE.SRGBColorSpace;
      S.renderer.toneMapping = THREE.NoToneMapping;
      S.renderer.toneMappingExposure = 1;
      S.canvas = c;

      S.scene = new THREE.Scene();
      S.camera = new THREE.PerspectiveCamera(68, 1, 0.3, 1600);
      S.camera.position.set(0, 3.4, -9);
      S.lastTime = performance.now();
      buildPost();
      S.ready = true;
      resize(window.innerWidth, window.innerHeight);
      return true;
    } catch (e) {
      console.warn('NEON APEX: WebGL race renderer unavailable', e);
      return false;
    }
  }

  function resize(w, h) {
    if (!S.ready) return;
    S.viewW = w;
    S.viewH = h;
    S.renderer.setSize(w, h, false);
    S.camera.aspect = w / Math.max(1, h);
    S.camera.updateProjectionMatrix();
    ensureTargets(w, h);
  }

  function prepare(track, car, ai) {
    if (!S.ready) return;
    S.car = car;
    S.ai = ai || [];
    if (!S.track || S.track.id !== track.id) buildWorld(track);
    else {
      S.car = car;
      clearCars();
    }
    buildCars();
  }

  function show() {
    if (!S.ready) return;
    S.active = true;
    S.canvas.style.display = 'block';
    const g = document.getElementById('game');
    if (g) g.style.visibility = 'hidden';
    S.lastTime = performance.now();
  }

  function hide() {
    S.active = false;
    if (S.canvas) S.canvas.style.display = 'none';
    const g = document.getElementById('game');
    if (g) g.style.visibility = 'visible';
  }

  function render(state) {
    if (!S.ready || !S.active || !S.world) return;
    const now = performance.now();
    const dt = Math.min(0.05, (now - S.lastTime) / 1000);
    S.lastTime = now;

    if (!S.carsBuilt && Showroom3D.modelReady) buildCars();

    const track = state.track || S.track;
    const segUnits = state.position / track.length;
    const p = sampleAt(segUnits + 1100 / track.length);
    /* screen-right in world space (forward is +sin(h), +cos(h)) */
    const rx = -Math.cos(p.h);
    const rz = Math.sin(p.h);

    /* player */
    const carLat = clamp(state.playerX, -2.4, 2.4) * HALF;
    /* camera only follows a little of the lateral move, so the car visibly
       slides left/right inside the frame instead of the world sliding */
    const camLat = carLat * 0.18;
    if (S.player) {
      S.player.position.set(p.x + rx * carLat, p.y + 0.01, p.z + rz * carLat);
      S.player.rotation.y = p.h + CAR_YAW[(state.car && state.car.style) || 0] - state.steer * 0.07;
      S.player.rotation.z = state.steer * -0.025;
    }

    /* rivals */
    for (const r of S.rivals) {
      const a = r.ai;
      const q = sampleAt(a.z / track.length);
      const qx = -Math.cos(q.h);
      const qz = Math.sin(q.h);
      r.group.position.set(q.x + qx * a.offset * HALF, q.y + 0.01, q.z + qz * a.offset * HALF);
      r.group.rotation.y = q.h + CAR_YAW[a.style || 0];
    }

    /* arcade collectibles & checkpoint gates */
    updatePickups(state);

    /* oncoming traffic */
    if (S.traffic && S.traffic.length) {
      for (let i = 0; i < S.traffic.length; i++) {
        const t = S.traffic[i];
        t.u -= (t.speed * dt) / S.length;
        if (t.u < 0) t.u += 1;
        const q = sampleAt(t.u);
        const qx = -Math.cos(q.h);
        const qz = Math.sin(q.h);
        const lat = -HALF * 0.62;
        t.group.position.set(q.x + qx * lat, q.y + 0.01, q.z + qz * lat);
        t.group.rotation.y = q.h + Math.PI + CAR_YAW[t.style];
      }
    }

    /* tail-light reflections: brake harder, and shimmer on the wet road */
    const braking = !!(state.input && state.input.brake);
    const pulse = 0.9 + Math.sin(state.time * 6.5) * 0.1;
    const applyTail = (g, isPlayer) => {
      if (!g || !g.userData.tailMats) return;
      const k = pulse * (isPlayer && braking ? 1.5 : 1);
      for (let i = 0; i < g.userData.tailMats.length; i++) {
        g.userData.tailMats[i].opacity = g.userData.tailBase[i] * k;
      }
    };
    applyTail(S.player, true);
    for (let i = 0; i < S.rivals.length; i++) applyTail(S.rivals[i].group, false);

    /* chase camera */
    const speedPct = clamp(state.speed / Math.max(1, state.car ? state.car.maxSpeed : 1), 0, 1.3);    const back = 5.9 + speedPct * 1.2;
    const height = 2.25 + speedPct * 0.3;
    const px = p.x + rx * camLat;
    const pz = p.z + rz * camLat;
    const cx = px - Math.sin(p.h) * back;
    const cz = pz - Math.cos(p.h) * back;
    const k = 1 - Math.exp(-dt * 18);
    S.camera.position.x += (cx - S.camera.position.x) * k;
    S.camera.position.z += (cz - S.camera.position.z) * k;
    S.camera.position.y += (p.y + height - S.camera.position.y) * k;
    S.camera.lookAt(
      p.x + rx * carLat + Math.sin(p.h) * 16,
      p.y + 1.1,
      p.z + rz * carLat + Math.cos(p.h) * 16
    );
    S.camera.rotateZ(-state.steer * 0.012 - clamp(state.roadCurve, -6, 6) * 0.001);
    if (S.rim) {
      S.rim.position.set(S.camera.position.x, S.camera.position.y + 4, S.camera.position.z);
      S.rim.target.position.set(px, p.y + 1, pz);
    }
    if (S.fill) {
      S.fill.position.set(S.camera.position.x, S.camera.position.y + 2.4, S.camera.position.z);
    }
    const fov = 68 + speedPct * 7 + (state.boosting ? 3 : 0);
    if (Math.abs(S.camera.fov - fov) > 0.05) {
      S.camera.fov = fov;
      S.camera.updateProjectionMatrix();
    }

    /* sky follows the camera */
    if (S.sky) {
      S.sky.position.set(S.camera.position.x, 0, S.camera.position.z);
    }
    if (S.water) {
      S.water.material.uniforms.uTime.value = state.time;
    }

    /* rain */
    if (S.rain && S.rainData) {
      const pos = S.rain.geometry.attributes.position.array;
      const drops = S.rainData;
      for (let i = 0; i < drops.length; i++) {
        const d = drops[i];
        d.y -= d.s * dt;
        if (d.y < 0) {
          d.y = 26 + Math.random() * 6;
          d.x = (Math.random() - 0.5) * 60;
          d.z = (Math.random() - 0.5) * 60;
        }
        const o = i * 6;
        pos[o] = d.x;
        pos[o + 1] = d.y;
        pos[o + 2] = d.z;
        pos[o + 3] = d.x + 0.05;
        pos[o + 4] = d.y + d.l;
        pos[o + 5] = d.z;
      }
      S.rain.geometry.attributes.position.needsUpdate = true;
      S.rain.position.set(S.camera.position.x, 0, S.camera.position.z);
    }

    /* lightning */
    if (S.theme && S.theme.weather === 'rain') {
      S.boltTimer -= dt;
      if (S.boltTimer <= 0) {
        S.bolt = 1;
        S.boltTimer = 6 + Math.random() * 8;
      }
    }
    S.bolt *= Math.exp(-dt * 6);

    for (let i = 0; i < S.puddleMats.length; i++) {
      S.puddleMats[i].uniforms.uTime.value = state.time;
    }
    for (let i = 0; i < S.sweepMats.length; i++) {
      S.sweepMats[i].uniforms.uTime.value = state.time;
    }

    S.renderer.setRenderTarget(null);
    renderPost(state);
  }

  return {
    init,
    resize,
    prepare,
    setPickups,
    show,
    hide,
    render,
    get ready() { return S.ready; },
    get active() { return S.active; },
    stats() {
      return {
        rivals: S.rivals.length,
        ai: S.ai.length,
        player: !!S.player,
        models: typeof Showroom3D !== 'undefined' && Showroom3D.modelReady,
        carsBuilt: S.carsBuilt
      };
    }
  };
})();
