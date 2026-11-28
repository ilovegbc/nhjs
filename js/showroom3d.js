/* ═══════════════════════════════════════════════════════════
   NEON APEX — 3D Showroom
   A real WebGL car, lit like a private garage. The same model
   is rendered once to a transparent sprite for the race.
   ═══════════════════════════════════════════════════════════ */

const Showroom3D = (() => {
  const state = {
    ready: false,
    canvas: null,
    renderer: null,
    scene: null,
    camera: null,
    carGroup: null,
    carStyle: -1,
    paint: null,
    paintDark: null,
    accentMats: [],
    accentLights: [],
    floorRing: null,
    ringGroup: null,
    dust: null,
    envMap: null,
    size: { w: 1, h: 1, dpr: 1 },
    spriteRenderer: null,
    spriteFailed: false,
    spriteScene: null,
    spriteCamera: null,
    spriteCache: new Map(),
    plateCache: new Map(),
    template: null,
    templates: {},
    yaws: { 0: 0, 1: Math.PI, 2: 0 },
    modelReady: false,
    currentCar: null,
    modelYaw: Math.PI,
    loadStarted: false,
    draco: null,
    assets: [],
    loading: {},
    failed: {},
    templateVersion: 0
  };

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
    return typeof window.THREE !== 'undefined' && webglAvailable();
  }

  function shade(hex, amt) {
    const c = new THREE.Color(hex);
    const target = amt < 0 ? 0 : 1;
    const p = Math.min(1, Math.abs(amt));
    c.r += (target - c.r) * p;
    c.g += (target - c.g) * p;
    c.b += (target - c.b) * p;
    return c;
  }

  /* ── environment ── */

  function makeEnvTexture() {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 512;
    const x = c.getContext('2d');

    const g = x.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, '#171128');
    g.addColorStop(0.34, '#090a14');
    g.addColorStop(0.6, '#05060b');
    g.addColorStop(1, '#010104');
    x.fillStyle = g;
    x.fillRect(0, 0, 1024, 512);

    const glow = x.createRadialGradient(512, 270, 20, 512, 270, 480);
    glow.addColorStop(0, 'rgba(255,46,138,.28)');
    glow.addColorStop(0.42, 'rgba(255,46,138,.05)');
    glow.addColorStop(1, 'rgba(255,46,138,0)');
    x.fillStyle = glow;
    x.fillRect(0, 0, 1024, 512);

    const cyan = x.createRadialGradient(830, 210, 10, 830, 210, 360);
    cyan.addColorStop(0, 'rgba(53,232,255,.35)');
    cyan.addColorStop(1, 'rgba(53,232,255,0)');
    x.fillStyle = cyan;
    x.fillRect(0, 0, 1024, 512);

    const pink = x.createRadialGradient(190, 190, 10, 190, 190, 320);
    pink.addColorStop(0, 'rgba(255,46,138,.3)');
    pink.addColorStop(1, 'rgba(255,46,138,0)');
    x.fillStyle = pink;
    x.fillRect(0, 0, 1024, 512);

    // ceiling light bars, reflected in the clear coat
    for (let i = 0; i < 5; i++) {
      x.fillStyle = i % 2 ? 'rgba(53,232,255,.22)' : 'rgba(255,255,255,.2)';
      x.fillRect(300 + i * 92, 22, 22, 5);
    }
    x.fillStyle = 'rgba(255,255,255,.14)';
    x.fillRect(60, 0, 190, 3);
    x.fillRect(774, 0, 190, 3);

    const tex = new THREE.CanvasTexture(c);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeRimTexture(accent) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const x = c.getContext('2d');
    x.translate(128, 128);

    x.fillStyle = '#05070b';
    x.beginPath();
    x.arc(0, 0, 124, 0, Math.PI * 2);
    x.fill();

    // brake disc
    const disc = x.createRadialGradient(-10, -10, 3, 0, 0, 88);
    disc.addColorStop(0, '#6c7688');
    disc.addColorStop(0.64, '#2a303c');
    disc.addColorStop(1, '#11151c');
    x.fillStyle = disc;
    x.beginPath();
    x.arc(0, 0, 83, 0, Math.PI * 2);
    x.fill();

    // drilled rotor holes
    x.fillStyle = 'rgba(5,7,11,.7)';
    for (let i = 0; i < 22; i++) {
      const a = i / 22 * Math.PI * 2;
      x.beginPath();
      x.arc(Math.cos(a) * 60, Math.sin(a) * 60, 2.3, 0, Math.PI * 2);
      x.fill();
    }

    // caliper
    x.save();
    x.rotate(-0.6);
    x.fillStyle = accent;
    x.shadowColor = accent;
    x.shadowBlur = 18;
    x.fillRect(55, -20, 18, 40);
    x.restore();

    // rim
    const rim = x.createRadialGradient(-12, -14, 4, 0, 0, 100);
    rim.addColorStop(0, '#dbe6f4');
    rim.addColorStop(0.25, '#8694a9');
    rim.addColorStop(0.62, '#2c3543');
    rim.addColorStop(1, '#080c12');
    x.fillStyle = rim;
    x.beginPath();
    x.arc(0, 0, 98, 0, Math.PI * 2);
    x.fill();

    // spokes
    for (let i = 0; i < 10; i++) {
      x.save();
      x.rotate(i / 10 * Math.PI * 2 + 0.16);
      const sg = x.createLinearGradient(0, -20, 0, -94);
      sg.addColorStop(0, '#f3f8ff');
      sg.addColorStop(0.4, '#8a99ad');
      sg.addColorStop(1, '#394352');
      x.fillStyle = sg;
      x.beginPath();
      x.moveTo(-4, -18);
      x.lineTo(-9, -82);
      x.lineTo(-5, -96);
      x.lineTo(5, -96);
      x.lineTo(9, -82);
      x.lineTo(4, -18);
      x.closePath();
      x.fill();
      x.restore();
    }

    // hub
    const hub = x.createRadialGradient(-3, -5, 2, 0, 0, 26);
    hub.addColorStop(0, '#ffffff');
    hub.addColorStop(0.3, '#a4b2c7');
    hub.addColorStop(1, '#0b1018');
    x.fillStyle = hub;
    x.beginPath();
    x.arc(0, 0, 24, 0, Math.PI * 2);
    x.fill();
    x.strokeStyle = accent;
    x.lineWidth = 2.4;
    x.stroke();

    // rim edge light
    x.strokeStyle = accent;
    x.globalAlpha = 0.65;
    x.lineWidth = 2.5;
    x.beginPath();
    x.arc(0, 0, 94, -Math.PI * 0.78, -Math.PI * 0.16);
    x.stroke();

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }

  function makePlateTexture(text) {
    if (state.plateCache.has(text)) return state.plateCache.get(text);
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 90;
    const x = c.getContext('2d');
    x.fillStyle = '#070b12';
    x.fillRect(0, 0, 256, 90);
    x.strokeStyle = '#7c8ba6';
    x.lineWidth = 4;
    x.strokeRect(5, 5, 246, 80);
    x.fillStyle = '#e9f4ff';
    x.font = '600 32px "Cascadia Mono", Consolas, monospace';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillText(text, 128, 47);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    state.plateCache.set(text, tex);
    return tex;
  }

  /* ── geometry ── */

  function loftGeometry(sections, radial = 20) {
    const positions = [];
    const indices = [];
    const n = sections.length;

    for (const s of sections) {
      const cy = (s.top + s.bottom) / 2;
      const h = (s.top - s.bottom) / 2;
      for (let i = 0; i < radial; i++) {
        const a = i / radial * Math.PI * 2;
        const c = Math.cos(a);
        const sn = Math.sin(a);
        const px = Math.sign(c) * Math.pow(Math.abs(c), 0.62) * s.w;
        const py = cy + Math.sign(sn) * Math.pow(Math.abs(sn), 0.72) * h;
        positions.push(px, py, s.z);
      }
    }

    for (let s = 0; s < n - 1; s++) {
      for (let i = 0; i < radial; i++) {
        const a = s * radial + i;
        const b = s * radial + (i + 1) % radial;
        const c = (s + 1) * radial + i;
        const d = (s + 1) * radial + (i + 1) % radial;
        indices.push(a, b, d, a, d, c);
      }
    }

    // end caps
    for (const end of [0, 1]) {
      const sec = sections[end === 0 ? 0 : n - 1];
      const cy = (sec.top + sec.bottom) / 2;
      const center = positions.length / 3;
      positions.push(0, cy, sec.z);
      for (let i = 0; i < radial; i++) {
        const a = (end === 0 ? 0 : (n - 1)) * radial + i;
        const b = (end === 0 ? 0 : (n - 1)) * radial + (i + 1) % radial;
        if (end === 0) indices.push(center, b, a);
        else indices.push(center, a, b);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  function box(w, h, d, material, x = 0, y = 0, z = 0) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  }

  function cylinder(r1, r2, h, material, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, seg = 24) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), material);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  }

  function buildCar(car) {
    const style = car.style || 0;
    const group = new THREE.Group();
    group.name = 'car';

    const paint = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(car.color || '#ff2e8a'),
      metalness: 0.72,
      roughness: 0.2,
      clearcoat: 1,
      clearcoatRoughness: 0.06,
      envMapIntensity: 2.0
    });
    const paintDark = new THREE.MeshPhysicalMaterial({
      color: shade(car.color || '#ff2e8a', -0.55),
      metalness: 0.5,
      roughness: 0.34,
      clearcoat: 0.65,
      clearcoatRoughness: 0.2,
      envMapIntensity: 1.1
    });
    const carbon = new THREE.MeshStandardMaterial({
      color: 0x080a10,
      metalness: 0.66,
      roughness: 0.32,
      envMapIntensity: 1.15
    });
    const carbonMatte = new THREE.MeshStandardMaterial({
      color: 0x05070b,
      metalness: 0.2,
      roughness: 0.72
    });
    const glass = new THREE.MeshPhysicalMaterial({
      color: 0x06101d,
      metalness: 0.24,
      roughness: 0.05,
      clearcoat: 1,
      clearcoatRoughness: 0.02,
      transparent: true,
      opacity: 0.92,
      envMapIntensity: 2
    });
    const chrome = new THREE.MeshStandardMaterial({
      color: 0xc6d5e8,
      metalness: 1,
      roughness: 0.12,
      envMapIntensity: 1.6
    });
    const tire = new THREE.MeshStandardMaterial({
      color: 0x040509,
      metalness: 0.08,
      roughness: 0.86
    });
    const redLight = new THREE.MeshStandardMaterial({
      color: 0xff0b2e,
      emissive: 0xff0b2e,
      emissiveIntensity: 2.6,
      metalness: 0.2,
      roughness: 0.25,
      toneMapped: false
    });
    const accentLight = new THREE.MeshStandardMaterial({
      color: car.accent,
      emissive: car.accent,
      emissiveIntensity: 2.2,
      metalness: 0.2,
      roughness: 0.25,
      toneMapped: false
    });
    const accentMats = [accentLight];

    /* main hull */
    const bodySections = [
      { z: -2.32, w: 0.8, top: 0.52, bottom: 0.18 },
      { z: -2.05, w: 1.0, top: 0.65, bottom: 0.15 },
      { z: -1.35, w: 1.03, top: 0.73, bottom: 0.14 },
      { z: -0.45, w: 0.93, top: 0.7, bottom: 0.13 },
      { z: 0.45, w: 0.9, top: 0.63, bottom: 0.13 },
      { z: 1.28, w: 0.82, top: 0.54, bottom: 0.15 },
      { z: 1.9, w: 0.68, top: 0.41, bottom: 0.18 },
      { z: 2.2, w: 0.5, top: 0.31, bottom: 0.21 }
    ];
    const body = new THREE.Mesh(loftGeometry(bodySections, 24), paint);
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    /* cabin — a tinted canopy */
    const cabinSections = [
      { z: -1.35, w: 0.55, top: 0.9, bottom: 0.62 },
      { z: -1.0, w: 0.62, top: 1.15, bottom: 0.64 },
      { z: -0.35, w: 0.64, top: 1.24, bottom: 0.65 },
      { z: 0.28, w: 0.58, top: 1.19, bottom: 0.62 },
      { z: 0.72, w: 0.48, top: 1.02, bottom: 0.6 },
      { z: 1.05, w: 0.34, top: 0.78, bottom: 0.56 }
    ];
    const canopy = new THREE.Mesh(loftGeometry(cabinSections, 20), glass);
    canopy.castShadow = true;
    canopy.receiveShadow = true;
    group.add(canopy);

    /* roof blade / spine */
    const roof = box(0.78, 0.035, 1.05, paint, 0, 1.245, -0.16);
    roof.rotation.x = -0.02;
    group.add(roof);

    /* A / B pillars, just enough structure */
    [-1, 1].forEach((side) => {
      const pillar = box(0.045, 0.035, 0.95, carbon, side * 0.56, 0.93, -0.28);
      pillar.rotation.z = side * 0.12;
      pillar.rotation.x = 0.22;
      group.add(pillar);
    });

    /* rear deck engine cover */
    group.add(box(1.18, 0.035, 0.72, paintDark, 0, 0.64, -1.62));

    /* haunches */
    [-1, 1].forEach((side) => {
      const fender = new THREE.Mesh(new THREE.SphereGeometry(0.64, 24, 16), paint);
      fender.scale.set(0.85, 0.45, 1.25);
      fender.position.set(side * 0.78, 0.4, -1.3);
      fender.castShadow = true;
      fender.receiveShadow = true;
      group.add(fender);
      const fenderFront = new THREE.Mesh(new THREE.SphereGeometry(0.56, 24, 16), paint);
      fenderFront.scale.set(0.78, 0.36, 0.95);
      fenderFront.position.set(side * 0.72, 0.36, 1.3);
      fenderFront.castShadow = true;
      group.add(fenderFront);
    });

    /* side skirts */
    [-1, 1].forEach((side) => {
      group.add(box(0.07, 0.12, 1.9, carbonMatte, side * 0.92, 0.2, 0.08));
    });

    /* wheels */
    const rimTex = makeRimTexture(car.accent || '#35e8ff');
    [-1, 1].forEach((side) => {
      [-1, 1].forEach((end) => {
        const wx = side * (1.03);
        const wz = end * (style === 2 ? 1.3 : 1.4);
        const wy = 0.42;
        const tg = cylinder(0.42, 0.42, 0.34, tire, wx, wy, wz, 0, 0, Math.PI / 2, 32);
        group.add(tg);

        const rim = new THREE.Mesh(
          new THREE.CircleGeometry(0.31, 32),
          new THREE.MeshStandardMaterial({
            map: rimTex,
            metalness: 0.85,
            roughness: 0.22,
            envMapIntensity: 1.4
          })
        );
        rim.position.set(wx + side * 0.178, wy, wz);
        rim.rotation.y = side * Math.PI / 2;
        group.add(rim);

        const lip = cylinder(0.345, 0.345, 0.035, chrome, wx + side * 0.18, wy, wz, 0, 0, Math.PI / 2, 32);
        group.add(lip);

        // wheel arch shadow (a dark ring behind the tire)
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(0.45, 0.018, 8, 32),
          carbonMatte
        );
        ring.position.set(wx, wy, wz);
        ring.rotation.y = Math.PI / 2;
        group.add(ring);
      });
    });

    /* rear wing */
    if (style === 0) {
      const wing = box(1.9, 0.045, 0.26, carbon, 0, 0.79, -2.0);
      wing.rotation.x = -0.15;
      group.add(wing);
      [-1, 1].forEach((s) => group.add(box(0.035, 0.16, 0.3, carbon, s * 0.9, 0.77, -2.0)));
    } else if (style === 1) {
      // swan-neck
      [-1, 1].forEach((s) => {
        const strut = box(0.055, 0.05, 0.86, carbon, s * 0.62, 1.14, -1.9);
        strut.rotation.x = -0.4;
        group.add(strut);
      });
      const wing = box(2.15, 0.05, 0.33, carbon, 0, 1.38, -1.93);
      wing.rotation.x = -0.12;
      group.add(wing);
      [-1, 1].forEach((s) => {
        group.add(box(0.035, 0.18, 0.44, carbon, s * 1.0, 1.34, -1.93));
      });
      const edge = box(2.0, 0.012, 0.02, accentLight, 0, 1.41, -1.82);
      group.add(edge);
    } else {
      [-1, 1].forEach((s) => {
        group.add(box(0.05, 0.36, 0.04, carbon, s * 0.55, 1.06, -1.95));
      });
      const wing1 = box(1.85, 0.04, 0.24, carbon, 0, 1.2, -1.95);
      wing1.rotation.x = -0.1;
      group.add(wing1);
      const wing2 = box(1.68, 0.03, 0.18, carbon, 0, 1.05, -2.08);
      wing2.rotation.x = -0.08;
      group.add(wing2);
      [-1, 1].forEach((s) => {
        group.add(box(0.025, 0.13, 0.3, carbon, s * 0.92, 1.2, -1.95));
      });
    }

    /* tail light bar + side blades */
    group.add(box(1.58, 0.065, 0.035, redLight, 0, 0.6, -2.255));
    [-1, 1].forEach((s) => {
      const blade = box(0.055, 0.19, 0.035, redLight, s * 0.84, 0.55, -2.24);
      blade.rotation.z = s * 0.18;
      group.add(blade);
    });
    // bright core
    group.add(box(1.35, 0.014, 0.014, new THREE.MeshBasicMaterial({ color: 0xffdfe8, toneMapped: false }), 0, 0.6, -2.278));

    /* rear bumper, diffuser, plate, exhausts */
    group.add(box(1.42, 0.2, 0.35, carbonMatte, 0, 0.3, -2.09));
    group.add(box(1.15, 0.16, 0.23, carbon, 0, 0.17, -2.12));
    for (let i = 0; i < 5; i++) {
      group.add(box(0.025, 0.15, 0.24, chrome, -0.42 + i * 0.21, 0.17, -2.14));
    }
    const plate = new THREE.Mesh(
      new THREE.PlaneGeometry(0.34, 0.12),
      new THREE.MeshBasicMaterial({ map: makePlateTexture('NA·2088'), transparent: true })
    );
    plate.position.set(0, 0.41, -2.27);
    plate.rotation.y = Math.PI;
    group.add(plate);

    const exhaustXs = style === 2 ? [-0.16, 0.16] : [-0.4, -0.25, 0.25, 0.4];
    exhaustXs.forEach((x) => {
      const pipe = cylinder(0.045, 0.045, 0.035, chrome, x, 0.27, -2.27, Math.PI / 2, 0, 0, 20);
      group.add(pipe);
      group.add(cylinder(0.028, 0.028, 0.038, carbonMatte, x, 0.27, -2.285, Math.PI / 2, 0, 0, 16));
    });

    /* headlights and front */
    [-1, 1].forEach((s) => {
      const light = box(0.36, 0.045, 0.035, new THREE.MeshBasicMaterial({ color: 0xeaf8ff, toneMapped: false }), s * 0.42, 0.39, 2.22);
      light.rotation.z = s * 0.06;
      group.add(light);
    });
    group.add(box(1.5, 0.08, 0.22, carbon, 0, 0.16, 2.13));

    /* side intakes */
    [-1, 1].forEach((s) => {
      const intake = box(0.06, 0.17, 0.5, carbonMatte, s * 0.94, 0.38, -0.92);
      intake.rotation.z = s * 0.1;
      group.add(intake);
    });

    /* mirrors */
    [-1, 1].forEach((s) => {
      const stalk = box(0.16, 0.025, 0.025, carbon, s * 0.82, 0.78, 0.56);
      group.add(stalk);
      const cap = box(0.2, 0.07, 0.11, paint, s * 0.9, 0.81, 0.58);
      group.add(cap);
    });

    /* underglow plane */
    const glowTexCanvas = document.createElement('canvas');
    glowTexCanvas.width = 256;
    glowTexCanvas.height = 256;
    const gx = glowTexCanvas.getContext('2d');
    const gg = gx.createRadialGradient(128, 128, 2, 128, 128, 126);
    gg.addColorStop(0, car.accent || '#35e8ff');
    gg.addColorStop(0.5, 'rgba(53,232,255,.13)');
    gg.addColorStop(1, 'rgba(53,232,255,0)');
    gx.fillStyle = gg;
    gx.fillRect(0, 0, 256, 256);
    const glowTex = new THREE.CanvasTexture(glowTexCanvas);
    const under = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, 5.2),
      new THREE.MeshBasicMaterial({
        map: glowTex,
        transparent: true,
        opacity: 0.5,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false
      })
    );
    under.rotation.x = -Math.PI / 2;
    under.position.y = 0.013;
    group.add(under);

    return { group, paint, paintDark, accentMats, materials: { paint, paintDark, carbon, carbonMatte, glass, chrome, tire, redLight, accentLight } };
  }

  /* ── real car asset ── */

  function makeGlowPlane(car) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(128, 128, 2, 128, 128, 126);
    g.addColorStop(0, car.accent || '#35e8ff');
    g.addColorStop(0.48, 'rgba(53,232,255,.14)');
    g.addColorStop(1, 'rgba(53,232,255,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(c);
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(3.8, 5.4),
      new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity: 0.46,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false
      })
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = 0.016;
    return mesh;
  }

  function makeTemplateCar(car, forRace) {
    const style = car.style || 0;
    const template = state.templates[style] || state.templates[1] || state.template;
    if (!template) return null;
    const group = template.clone(true);
    group.rotation.y = state.yaws[style] || 0;

    const paint = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(car.color || '#ff2e8a'),
      metalness: 0.68,
      roughness: 0.22,
      clearcoat: 1,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.8
    });
    const accentMats = [];
    let bodyCount = 0;
    const paintMats = [paint];

    group.traverse((o) => {
      if (!o.isMesh) return;
      o.castShadow = true;
      o.receiveShadow = true;
      if (Array.isArray(o.material)) {
        o.material = o.material.map((m) => m.clone());
      } else if (o.material) {
        o.material = o.material.clone();
      }
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of mats) {
        if (!m) continue;
        const name = (m.name || '') + ' ' + (o.name || '');
        if (/Body_Color/i.test(name) || /(^|\s)body(\s|$)/i.test(o.name || '')) {
          const idx = mats.indexOf(m);
          if (idx >= 0) {
            if (Array.isArray(o.material)) o.material[idx] = paint;
            else o.material = paint;
          }
          bodyCount++;
        } else if (/Taillight_Glass/i.test(name)) {
          m.emissive = new THREE.Color(0xff0b2e);
          m.emissiveIntensity = 1.7;
          m.toneMapped = false;
          accentMats.push(m);
        } else if (/Turn_Signal_LED/i.test(name)) {
          m.emissive = new THREE.Color(0xff9a3c);
          m.emissiveIntensity = 0.7;
        } else if (/Glass_Gray|Projector_Glass/i.test(m.name || '')) {
          m.color = new THREE.Color(0x010409);
          m.metalness = 0.15;
          m.roughness = 0.3;
          m.transparent = true;
          m.opacity = 0.72;
          m.envMapIntensity = 0.35;
          m.depthWrite = true;
        }
      }
    });

    if (!bodyCount) {
      group.traverse((o) => {
        if (!o.isMesh || !o.material) return;
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        for (const m of mats) {
          if (m && /paint|body|ferrari|dodger/i.test(m.name || '')) {
            m.color = new THREE.Color(car.color);
            m.metalness = Math.max(m.metalness || 0, 0.5);
            m.roughness = Math.min(m.roughness === undefined ? 0.3 : m.roughness, 0.32);
            m.envMapIntensity = 1.3;
            paintMats.push(m);
          }
        }
      });
    }

    /* style-specific aero, fitted to the rear deck of the Ferrari */
    if (style === 1) {
      const carbon = new THREE.MeshStandardMaterial({
        color: 0x080b11,
        metalness: 0.6,
        roughness: 0.32,
        envMapIntensity: 1.1
      });
      const blade = box(1.5, 0.045, 0.28, carbon, 0, 1.02, 2.14);
      blade.rotation.x = -0.08;
      group.add(blade);
      [-1, 1].forEach((sx) => {
        group.add(box(0.045, 0.3, 0.04, carbon, sx * 0.54, 0.84, 2.06));
        group.add(box(0.025, 0.13, 0.3, carbon, sx * 0.75, 1.0, 2.14));
      });
      const accent = new THREE.MeshBasicMaterial({ color: car.accent, toneMapped: false });
      const line = box(1.36, 0.01, 0.02, accent, 0, 1.045, 2.02);
      group.add(line);
      accentMats.push(accent);
    }

    if (!forRace) {
      group.add(makeGlowPlane(car));

      // shadow catcher, grounding the car on the turntable
      const sc = document.createElement('canvas');
      sc.width = 256;
      sc.height = 256;
      const sx = sc.getContext('2d');
      const sg = sx.createRadialGradient(128, 128, 8, 128, 128, 124);
      sg.addColorStop(0, 'rgba(0,0,0,.7)');
      sg.addColorStop(0.55, 'rgba(0,0,0,.34)');
      sg.addColorStop(1, 'rgba(0,0,0,0)');
      sx.fillStyle = sg;
      sx.fillRect(0, 0, 256, 256);
      const shadow = new THREE.Mesh(
        new THREE.PlaneGeometry(2.7, 5.0),
        new THREE.MeshBasicMaterial({
          map: new THREE.CanvasTexture(sc),
          transparent: true,
          depthWrite: false,
          opacity: 0.9
        })
      );
      shadow.rotation.x = -Math.PI / 2;
      shadow.position.y = 0.018;
      shadow.position.z = 0;
      group.add(shadow);
    }

    return { group, paint, paintMats, accentMats, bodyCount };
  }

  function loadStyle(style, done) {
    const asset = state.assets.find((a) => a.style === style);
    if (!asset || state.templates[style] || state.loading[style] || state.failed[style]) {
      if (done) done(!!state.templates[style]);
      return;
    }
    state.loading[style] = true;
    const loader = new THREE.GLTFLoader();
    loader.setDRACOLoader(state.draco);
    loader.load(asset.url, (gltf) => {
      const model = gltf.scene;
      model.updateMatrixWorld(true);
      let box = new THREE.Box3().setFromObject(model);
      let size = new THREE.Vector3();
      box.getSize(size);
      let length = Math.max(size.x, size.z);
      if (length < 0.001) length = Math.max(size.x, size.y, size.z);
      const scale = 4.55 / length;
      model.scale.setScalar(scale);
      model.updateMatrixWorld(true);
      box.setFromObject(model);
      const center = new THREE.Vector3();
      box.getCenter(center);
      model.position.x -= center.x;
      model.position.z -= center.z;
      model.position.y -= box.min.y;
      model.updateMatrixWorld(true);
      state.templates[style] = model;
      delete state.loading[style];
      state.templateVersion++;
      state.spriteCache.clear();
      if (done) done(true);
    }, undefined, (err) => {
      console.warn('NEON APEX: 3D car asset could not be loaded', asset.url, err);
      delete state.loading[style];
      state.failed[style] = true;
      if (done) done(false);
    });
  }

  function loadCarModel() {
    if (state.loadStarted) return;
    state.loadStarted = true;
    if (!THREE.GLTFLoader || !THREE.DRACOLoader) {
      window.dispatchEvent(new CustomEvent('showroom-failed'));
      return;
    }
    state.draco = new THREE.DRACOLoader();
    state.draco.setDecoderPath('js/draco/');

    state.assets = [
      { style: 0, url: 'assets/porsche-911-930.glb?v=93' },
      { style: 1, url: 'assets/ferrari.glb?v=93' },
      { style: 2, url: 'assets/carconcept.glb?v=93' }
    ];

    // Load the car the player is looking at first. The remaining two models
    // stream in afterwards so the garage is usable after one download.
    const initialStyle = state.currentCar ? (state.currentCar.style || 0) : 0;
    const order = [initialStyle, 0, 1, 2].filter((s, i, arr) => arr.indexOf(s) === i);

    function tryStyle(index) {
      if (index >= order.length) {
        window.dispatchEvent(new CustomEvent('showroom-failed'));
        return;
      }
      loadStyle(order[index], (ok) => {
        if (ok) firstReady(order[index]);
        else tryStyle(index + 1);
      });
    }

    function firstReady(style) {
      state.template = state.templates[style] || state.templates[1] || state.templates[0] || state.templates[2];
      if (!state.template) {
        window.dispatchEvent(new CustomEvent('showroom-failed'));
        return;
      }
      state.modelReady = true;
      if (state.currentCar) setCar(state.currentCar, true);
      window.dispatchEvent(new CustomEvent('showroom-ready'));
      loadRest();
    }

    function loadRest() {
      const next = state.assets.find((a) => !state.templates[a.style] && !state.loading[a.style] && !state.failed[a.style]);
      if (!next) {
        window.dispatchEvent(new CustomEvent('showroom-fleet-ready'));
        return;
      }
      loadStyle(next.style, (ok) => {
        if (ok) {
          if (state.currentCar && (state.currentCar.style || 0) === next.style) {
            setCar(state.currentCar, true);
          }
          window.dispatchEvent(new CustomEvent('showroom-model-loaded', { detail: { style: next.style } }));
        }
        loadRest();
      });
    }

    tryStyle(0);
  }



  function addShowroomFloor(scene, accent) {
    const floorMat = new THREE.MeshPhysicalMaterial({
      color: 0x05070c,
      metalness: 0.9,
      roughness: 0.18,
      clearcoat: 0.8,
      clearcoatRoughness: 0.12,
      envMapIntensity: 0.8
    });
    const floor = new THREE.Mesh(new THREE.CylinderGeometry(3.55, 3.7, 0.12, 96), floorMat);
    floor.position.y = -0.07;
    floor.receiveShadow = true;
    scene.add(floor);

    const inner = new THREE.Mesh(
      new THREE.CircleGeometry(3.32, 96),
      new THREE.MeshPhysicalMaterial({
        color: 0x090d16,
        metalness: 0.72,
        roughness: 0.24,
        clearcoat: 0.9,
        clearcoatRoughness: 0.1,
        envMapIntensity: 0.75
      })
    );
    inner.rotation.x = -Math.PI / 2;
    inner.position.y = 0.001;
    inner.receiveShadow = true;
    scene.add(inner);

    const ringMat = new THREE.MeshBasicMaterial({ color: accent, toneMapped: false });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(3.04, 0.012, 8, 128), ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.024;
    scene.add(ring);

    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(2.84, 0.022, 8, 128),
      new THREE.MeshBasicMaterial({ color: 0xff2e8a, transparent: true, opacity: 0.35, toneMapped: false })
    );
    ring2.rotation.x = Math.PI / 2;
    ring2.position.y = 0.02;
    scene.add(ring2);

    const ringGroup = new THREE.Group();
    for (let i = 0; i < 36; i++) {
      const a = i / 36 * Math.PI * 2;
      const dash = box(0.13, 0.006, 0.012, new THREE.MeshBasicMaterial({ color: 0x8ff6ff, toneMapped: false }), Math.cos(a) * 3.25, 0.03, Math.sin(a) * 3.25);
      dash.rotation.y = -a + Math.PI / 2;
      ringGroup.add(dash);
    }
    scene.add(ringGroup);

    // soft puddle reflection plane
    const pool = new THREE.Mesh(
      new THREE.CircleGeometry(2.7, 64),
      new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.035, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })
    );
    pool.rotation.x = -Math.PI / 2;
    pool.position.y = 0.018;
    scene.add(pool);

    return { ring, ring2, ringGroup, floorMat, inner, ringMat };
  }

  function addDust(scene) {
    const count = 70;
    const positions = new Float32Array(count * 3);
    const seeds = [];
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 0.6 + Math.random() * 3.6;
      positions[i * 3] = Math.cos(a) * r;
      positions[i * 3 + 1] = 0.2 + Math.random() * 2.8;
      positions[i * 3 + 2] = Math.sin(a) * r;
      seeds.push({ y: positions[i * 3 + 1], sp: 0.03 + Math.random() * 0.09 });
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0x9fe8ff,
      size: 0.012,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false
    });
    const points = new THREE.Points(geo, mat);
    scene.add(points);
    return { points, seeds, geo };
  }

  function buildShowroom() {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 80);
    camera.position.set(2.4, 1.15, -4.4);
    camera.lookAt(0, 0.58, 0);

    const hemi = new THREE.HemisphereLight(0x9ed8ff, 0x05060a, 0.55);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xffffff, 2.4);
    key.position.set(3.5, 5.5, 2.5);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.left = -5;
    key.shadow.camera.right = 5;
    key.shadow.camera.top = 5;
    key.shadow.camera.bottom = -5;
    key.shadow.camera.near = 0.5;
    key.shadow.camera.far = 20;
    key.shadow.bias = -0.0005;
    scene.add(key);

    const pink = new THREE.PointLight(0xff2e8a, 24, 12, 2);
    pink.position.set(-4, 2.6, -1.5);
    scene.add(pink);

    const cyan = new THREE.PointLight(0x35e8ff, 22, 12, 2);
    cyan.position.set(4.2, 2.2, 1.4);
    scene.add(cyan);

    const top = new THREE.PointLight(0xffffff, 12, 9, 2);
    top.position.set(0, 4.4, -1.2);
    scene.add(top);

    const env = makeEnvTexture();
    const pmrem = new THREE.PMREMGenerator(state.renderer);
    const envMap = pmrem.fromEquirectangular(env).texture;
    scene.environment = envMap;
    env.dispose();

    const floorParts = addShowroomFloor(scene, 0x35e8ff);
    const dust = addDust(scene);

    return { scene, camera, key, pink, cyan, top, envMap, ...floorParts, dust };
  }

  /* ── init ── */

  function init(canvas) {
    if (!hasThree() || !canvas) return false;
    try {
      state.canvas = canvas;
      const renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance'
      });
      renderer.setPixelRatio(1);
      renderer.setClearColor(0x000000, 0);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      state.renderer = renderer;

      const show = buildShowroom();
      state.scene = show.scene;
      state.camera = show.camera;
      state.show = show;
      state.accentMats = [];

      state.ready = true;
      if (state.currentCar) loadCarModel();
      return true;
    } catch (e) {
      /* Headless / WebGL-disabled browsers must still get the full 2D game. */
      console.warn('NEON APEX: 3D showroom unavailable', e);
      state.ready = false;
      window.dispatchEvent(new CustomEvent('showroom-failed'));
      return false;
    }
  }

  function resize(w, h, dpr) {
    if (!state.ready) return;
    state.size = { w, h, dpr };
    state.renderer.setPixelRatio(Math.min(dpr || 1, 2));
    state.renderer.setSize(w, h, false);
    state.camera.aspect = w / Math.max(1, h);
    state.camera.updateProjectionMatrix();
  }

  function setCar(car, force) {
    if (!state.ready || !car) return;
    state.currentCar = car;
    if (!state.loadStarted) {
      loadCarModel();
      return;
    }
    if (!state.modelReady) return;
    const style = car.style || 0;
    if (!state.templates[style] && !state.loading[style] && !state.failed[style]) {
      loadStyle(style, (ok) => {
        if (!ok) return;
        if (state.currentCar && (state.currentCar.style || 0) === style) {
          setCar(state.currentCar, true);
        }
        window.dispatchEvent(new CustomEvent('showroom-model-loaded', { detail: { style } }));
      });
    }
    if (!force && state.carGroup && style === state.carStyle) {
      if (state.paintMats) state.paintMats.forEach((m) => m.color.set(car.color));
      if (state.show) {
        state.show.ringMat.color.set(car.accent || '#35e8ff');
      }
    } else {
      if (state.carGroup) state.scene.remove(state.carGroup);
      const built = makeTemplateCar(car);
      if (!built) return;
      state.carGroup = built.group;
      state.carStyle = style;
      state.paint = built.paint;
      state.paintMats = built.paintMats;
      state.accentMats = built.accentMats;
      state.scene.add(state.carGroup);
      state.show.ringMat.color.set(car.accent || '#35e8ff');
    }
    if (state.show) {
      state.show.pink.color.set(car.color);
      state.show.cyan.color.set(car.accent);
    }
  }

  function render(time, intro, dir) {
    if (!state.ready || !state.modelReady || !state.carGroup) return;
    const t = time;
    const ease = 1 - Math.pow(1 - Math.min(1, intro || 0), 3);
    state.carGroup.position.set((dir || 1) * (intro || 0) * 0.55, 0, 0);
    const currentStyle = state.currentCar ? state.currentCar.style || 0 : 0;
    state.carGroup.rotation.y = (state.yaws[currentStyle] || 0) + Math.sin(t * 0.2) * 0.34;
    state.carGroup.scale.setScalar(1);
    state.carGroup.position.y = Math.sin(t * 0.9) * 0.006;
    if (state.show) {
      state.show.ringGroup.rotation.y = t * 0.09;
      state.show.ring2.rotation.z = -t * 0.1;
      state.show.pink.position.x = -4 + Math.sin(t * 0.22) * 0.4;
      state.show.cyan.position.x = 4.2 + Math.sin(t * 0.19 + 1) * 0.4;
      if (state.show.dust) {
        const pos = state.show.dust.geo.attributes.position;
        state.show.dust.seeds.forEach((s, i) => {
          let y = pos.getY(i) + s.sp * 0.016;
          if (y > 3.2) y = 0.15;
          pos.setY(i, y);
        });
        pos.needsUpdate = true;
      }
    }
    // gentle camera drift
    state.camera.position.x = 2.32 + Math.sin(t * 0.14) * 0.12;
    state.camera.position.y = 1.16 + Math.sin(t * 0.23) * 0.03;
    state.camera.lookAt(0, 0.58, 0);
    state.renderer.render(state.scene, state.camera);
  }

  /* ── race sprite ── */

  function initSprite() {
    if (state.spriteRenderer) return true;
    if (state.spriteFailed) return false;
    try {
      const spriteCanvas = document.createElement('canvas');
      spriteCanvas.width = 760;
      spriteCanvas.height = 560;
      const renderer = new THREE.WebGLRenderer({
        canvas: spriteCanvas,
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: true
      });
      renderer.setPixelRatio(1);
      renderer.setSize(760, 560, false);
      renderer.setClearColor(0x000000, 0);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.1;
      state.spriteRenderer = renderer;
      state.spriteCanvas = spriteCanvas;

      const scene = new THREE.Scene();
      const env = makeEnvTexture();
      const pmrem = new THREE.PMREMGenerator(renderer);
      scene.environment = pmrem.fromEquirectangular(env).texture;
      env.dispose();
      const hemi = new THREE.HemisphereLight(0xa8e2ff, 0x07060c, 0.5);
      scene.add(hemi);
      const key = new THREE.DirectionalLight(0xffffff, 2.4);
      key.position.set(3, 5, 5);
      scene.add(key);
      const pink = new THREE.PointLight(0xff2e8a, 18, 10, 2);
      pink.position.set(-4, 2, 1);
      scene.add(pink);
      const cyan = new THREE.PointLight(0x35e8ff, 16, 10, 2);
      cyan.position.set(4, 2, -1);
      scene.add(cyan);
      const cam = new THREE.PerspectiveCamera(27, 760 / 560, 0.1, 50);
      cam.position.set(0, 1.22, -7.5);
      cam.lookAt(0, 0.52, 0);
      state.spriteScene = scene;
      state.spriteCamera = cam;
      return true;
    } catch (e) {
      console.warn('NEON APEX: 3D sprite renderer unavailable', e);
      state.spriteFailed = true;
      return false;
    }
  }

  function trimCanvas(source) {
    const w = source.width;
    const h = source.height;
    const ctx = source.getContext('2d');
    let data;
    try { data = ctx.getImageData(0, 0, w, h).data; } catch (e) { return source; }
    let minX = w, minY = h, maxX = 0, maxY = 0;
    for (let y = 0; y < h; y += 2) {
      for (let x = 0; x < w; x += 2) {
        if (data[(y * w + x) * 4 + 3] > 8) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    if (maxX <= minX || maxY <= minY) return source;
    const pad = 8;
    minX = Math.max(0, minX - pad);
    minY = Math.max(0, minY - pad);
    maxX = Math.min(w - 1, maxX + pad);
    maxY = Math.min(h - 1, maxY + pad);
    const out = document.createElement('canvas');
    out.width = maxX - minX + 1;
    out.height = maxY - minY + 1;
    out.getContext('2d').drawImage(source, minX, minY, out.width, out.height, 0, 0, out.width, out.height);
    return out;
  }

  function getRaceSprite(car) {
    if (!hasThree() || !state.ready || !state.modelReady) return null;
    const key = `${state.templateVersion}:${car.id || 'rival'}:${car.style || 0}:${car.color}:${car.accent}`;
    if (state.spriteCache.has(key)) return state.spriteCache.get(key);

    if (!initSprite()) return null;
    const built = makeTemplateCar(car, true);
    state.spriteScene.add(built.group);
    state.spriteCamera.aspect = 760 / 560;
    state.spriteCamera.updateProjectionMatrix();
    state.spriteRenderer.render(state.spriteScene, state.spriteCamera);

    const copy = document.createElement('canvas');
    copy.width = 760;
    copy.height = 560;
    const c2 = copy.getContext('2d');
    c2.drawImage(state.spriteCanvas, 0, 0);
    state.spriteScene.remove(built.group);

    const trimmed = trimCanvas(copy);
    state.spriteCache.set(key, trimmed);
    return trimmed;
  }

  function createRaceCar(car) {
    if (!state.modelReady) return null;
    const built = makeTemplateCar(car, true);
    return built ? built.group : null;
  }

  return {
    init,
    resize,
    setCar,
    render,
    getRaceSprite,
    createRaceCar,
    get ready() { return state.ready; },
    get modelReady() { return state.modelReady; }
  };
})();
