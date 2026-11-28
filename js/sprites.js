/* ═══════════════════════════════════════════════════════════
   NEON APEX — Procedural Sprite Factory
   Every car, palm, billboard, mountain and sun is generated
   as vector art into an offscreen canvas at boot.
   ═══════════════════════════════════════════════════════════ */

const Sprites = (() => {
  const cache = new Map();

  /* ── helpers ─────────────────────────────────────────── */

  function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }

  function hexToRgb(hex) {
    let h = hex.replace('#', '');
    if (h.length === 3) h = h.split('').map((ch) => ch + ch).join('');
    const n = parseInt(h, 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }

  function rgba(hex, a) {
    const c = hexToRgb(hex);
    return `rgba(${c.r},${c.g},${c.b},${a})`;
  }

  function shade(hex, amt) {
    const c = hexToRgb(hex);
    const target = amt < 0 ? 0 : 255;
    const p = Math.min(1, Math.abs(amt));
    const r = Math.round(c.r + (target - c.r) * p);
    const g = Math.round(c.g + (target - c.g) * p);
    const b = Math.round(c.b + (target - c.b) * p);
    return `rgb(${r},${g},${b})`;
  }

  function roundRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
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

  /* ══════════════════════════════════════════════════════
     CARS — rear view, arcade supercar billboards
     ══════════════════════════════════════════════════════ */

  function drawWheel(ctx, cx, cy, accent) {
    ctx.save();
    ctx.translate(cx, cy);

    // tire
    roundRect(ctx, -54, -58, 108, 118, 24);
    const tg = ctx.createLinearGradient(-54, 0, 54, 0);
    tg.addColorStop(0, '#030408');
    tg.addColorStop(0.42, '#14161f');
    tg.addColorStop(1, '#05060a');
    ctx.fillStyle = tg;
    ctx.fill();

    ctx.strokeStyle = 'rgba(255,255,255,.12)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // rim
    ctx.beginPath();
    ctx.ellipse(0, 4, 31, 37, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#080b13';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = rgba(accent, 0.55);
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(0, 4, 18, 22, 0, 0, Math.PI * 2);
    const rg = ctx.createRadialGradient(-4, -4, 2, 0, 4, 24);
    rg.addColorStop(0, '#39445f');
    rg.addColorStop(1, '#111523');
    ctx.fillStyle = rg;
    ctx.fill();

    // spokes
    ctx.strokeStyle = 'rgba(210,225,255,.45)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.3;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 6, 4 + Math.sin(a) * 8);
      ctx.lineTo(Math.cos(a) * 26, 4 + Math.sin(a) * 31);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, 4, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#cfe1ff';
    ctx.fill();

    // rim glow
    ctx.beginPath();
    ctx.ellipse(0, 4, 35, 41, 0, 0, Math.PI * 2);
    ctx.strokeStyle = rgba(accent, 0.18);
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.restore();
  }

  function drawCar(opts) {
    const color = opts.color || '#ff2e8a';
    const accent = opts.accent || '#35e8ff';
    const style = opts.style || 0;
    const player = !!opts.player;
    const label = opts.label || '';
    const c = makeCanvas(640, 430);
    const ctx = c.getContext('2d');

    /* underglow */
    const ug = ctx.createRadialGradient(320, 392, 10, 320, 392, 300);
    ug.addColorStop(0, rgba(accent, player ? 0.5 : 0.34));
    ug.addColorStop(0.45, rgba(accent, 0.14));
    ug.addColorStop(1, rgba(accent, 0));
    ctx.fillStyle = ug;
    ctx.beginPath();
    ctx.ellipse(320, 392, 310, 94, 0, 0, Math.PI * 2);
    ctx.fill();

    /* contact shadow */
    ctx.fillStyle = 'rgba(0,0,0,.62)';
    ctx.beginPath();
    ctx.ellipse(320, 402, 250, 24, 0, 0, Math.PI * 2);
    ctx.fill();

    /* wheels */
    drawWheel(ctx, style === 1 ? 108 : 118, 350, accent);
    drawWheel(ctx, style === 1 ? 532 : 522, 350, accent);

    /* ---- main body ---- */
    const bodyGrad = ctx.createLinearGradient(0, 145, 0, 375);
    bodyGrad.addColorStop(0, shade(color, 0.28));
    bodyGrad.addColorStop(0.28, color);
    bodyGrad.addColorStop(0.62, shade(color, -0.22));
    bodyGrad.addColorStop(1, shade(color, -0.68));

    ctx.beginPath();
    ctx.moveTo(138, 332);
    ctx.bezierCurveTo(126, 298, 136, 258, 162, 236);
    ctx.bezierCurveTo(190, 214, 214, 204, 231, 184);
    ctx.bezierCurveTo(249, 162, 264, 150, 288, 147);
    ctx.lineTo(352, 147);
    ctx.bezierCurveTo(376, 150, 391, 162, 409, 184);
    ctx.bezierCurveTo(426, 204, 450, 214, 478, 236);
    ctx.bezierCurveTo(504, 258, 514, 298, 502, 332);
    ctx.bezierCurveTo(496, 354, 470, 368, 438, 373);
    ctx.lineTo(202, 373);
    ctx.bezierCurveTo(170, 368, 144, 354, 138, 332);
    ctx.closePath();
    ctx.fillStyle = bodyGrad;
    ctx.fill();

    // body outline
    ctx.strokeStyle = 'rgba(255,255,255,.1)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // clear-coat highlight down the roof
    const roofG = ctx.createLinearGradient(270, 148, 370, 240);
    roofG.addColorStop(0, 'rgba(255,255,255,.42)');
    roofG.addColorStop(0.5, 'rgba(255,255,255,.06)');
    roofG.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = roofG;
    ctx.beginPath();
    ctx.moveTo(288, 147);
    ctx.lineTo(352, 147);
    ctx.bezierCurveTo(376, 150, 390, 162, 405, 181);
    ctx.lineTo(330, 210);
    ctx.lineTo(272, 174);
    ctx.closePath();
    ctx.fill();

    /* side intakes */
    [-1, 1].forEach((side) => {
      ctx.save();
      ctx.translate(side === -1 ? 0 : 640, 0);
      ctx.scale(side, 1);
      ctx.beginPath();
      ctx.moveTo(150, 276);
      ctx.bezierCurveTo(166, 274, 185, 286, 194, 310);
      ctx.lineTo(202, 342);
      ctx.bezierCurveTo(186, 349, 162, 346, 152, 334);
      ctx.closePath();
      ctx.fillStyle = '#080a12';
      ctx.fill();
      ctx.strokeStyle = rgba(accent, 0.32);
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // intake slats
      ctx.strokeStyle = 'rgba(160,180,220,.2)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(160 + i * 11, 288 + i * 3);
        ctx.lineTo(174 + i * 6, 332);
        ctx.stroke();
      }
      ctx.restore();
    });

    /* rear window */
    ctx.beginPath();
    ctx.moveTo(270, 166);
    ctx.lineTo(370, 166);
    ctx.bezierCurveTo(380, 166, 388, 175, 394, 189);
    ctx.lineTo(424, 238);
    ctx.lineTo(216, 238);
    ctx.lineTo(246, 189);
    ctx.bezierCurveTo(252, 175, 260, 166, 270, 166);
    ctx.closePath();
    const wg = ctx.createLinearGradient(0, 166, 0, 238);
    wg.addColorStop(0, '#0a1224');
    wg.addColorStop(0.45, '#05070f');
    wg.addColorStop(1, '#10182b');
    ctx.fillStyle = wg;
    ctx.fill();
    ctx.strokeStyle = 'rgba(200,225,255,.2)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // glass reflection
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(270, 166);
    ctx.lineTo(370, 166);
    ctx.bezierCurveTo(380, 166, 388, 175, 394, 189);
    ctx.lineTo(424, 238);
    ctx.lineTo(216, 238);
    ctx.lineTo(246, 189);
    ctx.bezierCurveTo(252, 175, 260, 166, 270, 166);
    ctx.closePath();
    ctx.clip();
    const reflection = ctx.createLinearGradient(230, 180, 360, 260);
    reflection.addColorStop(0, 'rgba(120,200,255,0)');
    reflection.addColorStop(0.48, 'rgba(150,220,255,.15)');
    reflection.addColorStop(0.52, 'rgba(255,255,255,.03)');
    reflection.addColorStop(1, 'rgba(120,200,255,0)');
    ctx.fillStyle = reflection;
    ctx.fillRect(200, 160, 240, 90);
    ctx.restore();

    /* spoiler */
    const wingY = style === 1 ? 208 : style === 2 ? 220 : 216;
    const wingL = style === 1 ? 110 : 136;
    const wingR = style === 1 ? 530 : 504;
    // struts
    ctx.fillStyle = shade(color, -0.82);
    [-1, 1].forEach((side) => {
      ctx.save();
      ctx.translate(320 + side * 100, 0);
      ctx.beginPath();
      ctx.moveTo(-9, wingY + 12);
      ctx.lineTo(12, wingY + 12);
      ctx.lineTo(16, wingY + 44);
      ctx.lineTo(-12, wingY + 44);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.12)';
      ctx.stroke();
      ctx.restore();
    });

    // wing blade
    const wgr = ctx.createLinearGradient(0, wingY, 0, wingY + 22);
    wgr.addColorStop(0, '#1f2330');
    wgr.addColorStop(0.4, '#0a0c13');
    wgr.addColorStop(1, '#272c3a');
    roundRect(ctx, wingL, wingY, wingR - wingL, 20, 6);
    ctx.fillStyle = wgr;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.16)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // wing neon edge
    ctx.save();
    ctx.shadowColor = accent;
    ctx.shadowBlur = 12;
    ctx.strokeStyle = rgba(accent, 0.85);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(wingL + 8, wingY + 3);
    ctx.lineTo(wingR - 8, wingY + 3);
    ctx.stroke();
    ctx.restore();

    // endplates
    ctx.fillStyle = '#0a0c14';
    [wingL - 8, wingR - 12].forEach((x) => {
      roundRect(ctx, x, wingY - 12, 20, 38, 4);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.14)';
      ctx.stroke();
    });

    if (label) {
      ctx.save();
      ctx.font = '700 13px Bahnschrift, "Segoe UI", sans-serif';
      ctx.fillStyle = rgba('#ffffff', 0.5);
      ctx.textAlign = 'center';
      ctx.fillText(label, 320, wingY + 15);
      ctx.restore();
    }

    /* tail light bar */
    ctx.save();
    ctx.shadowColor = '#ff2456';
    ctx.shadowBlur = 30;

    const tl = ctx.createLinearGradient(168, 0, 472, 0);
    tl.addColorStop(0, '#ff2e5c');
    tl.addColorStop(0.15, '#ff8da8');
    tl.addColorStop(0.5, '#ff1f4a');
    tl.addColorStop(0.85, '#ff8da8');
    tl.addColorStop(1, '#ff2e5c');
    roundRect(ctx, 168, 266, 304, 26, 8);
    ctx.fillStyle = tl;
    ctx.fill();

    // bright core
    ctx.shadowBlur = 14;
    roundRect(ctx, 184, 274, 272, 8, 4);
    ctx.fillStyle = 'rgba(255,235,240,.9)';
    ctx.fill();
    ctx.restore();

    // light clusters at the edges
    [168, 428].forEach((x) => {
      ctx.save();
      ctx.shadowColor = '#ff2b5e';
      ctx.shadowBlur = 24;
      roundRect(ctx, x, 258, 44, 40, 9);
      const lg = ctx.createLinearGradient(x, 258, x, 298);
      lg.addColorStop(0, '#ff809d');
      lg.addColorStop(0.4, '#ff1f4e');
      lg.addColorStop(1, '#9e1031');
      ctx.fillStyle = lg;
      ctx.fill();
      ctx.restore();
      // led slits
      ctx.fillStyle = 'rgba(255,230,238,.8)';
      for (let i = 0; i < 3; i++) {
        ctx.fillRect(x + 8 + i * 11, 264, 3, 28);
      }
    });

    /* trunk accent line */
    ctx.save();
    ctx.shadowColor = accent;
    ctx.shadowBlur = 15;
    ctx.strokeStyle = rgba(accent, 0.75);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(186, 258);
    ctx.lineTo(454, 258);
    ctx.stroke();
    ctx.restore();

    /* plate */
    roundRect(ctx, 284, 298, 72, 23, 3);
    ctx.fillStyle = '#090b13';
    ctx.fill();
    ctx.strokeStyle = 'rgba(210,230,255,.28)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.font = '600 9px "Cascadia Mono", Consolas, monospace';
    ctx.fillStyle = rgba(accent, 0.9);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(player ? 'NA·2088' : 'RIVAL', 320, 310);

    /* bumper */
    roundRect(ctx, 172, 318, 296, 48, 13);
    const bg = ctx.createLinearGradient(0, 318, 0, 366);
    bg.addColorStop(0, shade(color, -0.55));
    bg.addColorStop(1, '#06070b');
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.08)';
    ctx.stroke();

    /* diffuser */
    ctx.fillStyle = '#040509';
    roundRect(ctx, 218, 340, 204, 30, 6);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.12)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(238 + i * 34, 344);
      ctx.lineTo(230 + i * 34, 366);
      ctx.stroke();
    }

    /* exhausts */
    const exhaustXs = style === 2 ? [294, 346] : [248, 286, 354, 392];
    exhaustXs.forEach((x) => {
      const eg = ctx.createRadialGradient(x, 358, 1, x, 358, 12);
      eg.addColorStop(0, '#0b0d15');
      eg.addColorStop(0.68, '#252c3d');
      eg.addColorStop(0.78, '#9cb1d8');
      eg.addColorStop(0.9, '#08090e');
      eg.addColorStop(1, '#050609');
      ctx.beginPath();
      ctx.ellipse(x, 358, 12, 10, 0, 0, Math.PI * 2);
      ctx.fillStyle = eg;
      ctx.fill();
    });

    /* lower splitter glow */
    ctx.save();
    ctx.shadowColor = accent;
    ctx.shadowBlur = 18;
    ctx.strokeStyle = rgba(accent, 0.55);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(228, 371);
    ctx.lineTo(412, 371);
    ctx.stroke();
    ctx.restore();

    /* side rim light */
    [-1, 1].forEach((side) => {
      ctx.save();
      ctx.translate(side === -1 ? 0 : 640, 0);
      ctx.scale(side, 1);
      ctx.strokeStyle = 'rgba(255,255,255,.25)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(144, 322);
      ctx.bezierCurveTo(134, 290, 148, 258, 172, 240);
      ctx.bezierCurveTo(196, 222, 222, 206, 238, 186);
      ctx.stroke();
      ctx.restore();
    });

    return c;
  }

  /* ── V2: high-detail rear-view hypercar ───────────────── */

  function carBodyV2Path(ctx) {
    ctx.beginPath();
    ctx.moveTo(210, 575);
    ctx.bezierCurveTo(132, 560, 100, 520, 98, 470);
    ctx.bezierCurveTo(98, 430, 126, 402, 172, 390);
    ctx.bezierCurveTo(212, 378, 250, 368, 280, 362);
    ctx.bezierCurveTo(300, 330, 316, 305, 340, 290);
    ctx.lineTo(376, 194);
    ctx.bezierCurveTo(390, 172, 412, 158, 440, 156);
    ctx.lineTo(520, 156);
    ctx.bezierCurveTo(548, 158, 570, 172, 584, 194);
    ctx.lineTo(620, 290);
    ctx.bezierCurveTo(644, 305, 660, 330, 680, 362);
    ctx.bezierCurveTo(710, 368, 748, 378, 788, 390);
    ctx.bezierCurveTo(834, 402, 862, 430, 862, 470);
    ctx.bezierCurveTo(860, 520, 828, 560, 750, 575);
    ctx.bezierCurveTo(646, 588, 308, 588, 210, 575);
    ctx.closePath();
  }

  function drawWheelV2(ctx, cx, cy, style, accent) {
    const wide = style === 1;
    const tw = wide ? 164 : 152;
    const th = wide ? 212 : 198;
    const left = cx - tw / 2;
    const top = cy - th / 2;

    /* tire */
    roundRect(ctx, left, top, tw, th, 34);
    const tg = ctx.createLinearGradient(left, 0, left + tw, 0);
    tg.addColorStop(0, '#020307');
    tg.addColorStop(0.16, '#0b0d14');
    tg.addColorStop(0.52, '#1a1d27');
    tg.addColorStop(0.84, '#090b11');
    tg.addColorStop(1, '#020307');
    ctx.fillStyle = tg;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.1)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    /* sidewall grooves */
    ctx.save();
    roundRect(ctx, left + 10, top + 14, tw - 20, th - 28, 26);
    ctx.clip();
    ctx.strokeStyle = 'rgba(255,255,255,.045)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(left + 4, top + 28 + i * 38);
      ctx.bezierCurveTo(cx - tw * 0.18, top + 38 + i * 38, cx + tw * 0.18, top + 38 + i * 38, left + tw - 4, top + 28 + i * 38);
      ctx.stroke();
    }
    /* shoulder tread */
    ctx.strokeStyle = 'rgba(160,180,220,.09)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 12; i++) {
      const y = top + 20 + i * (th - 40) / 11;
      ctx.beginPath();
      ctx.moveTo(left + 2, y);
      ctx.lineTo(left + 15, y + 5);
      ctx.moveTo(left + tw - 2, y);
      ctx.lineTo(left + tw - 15, y + 5);
      ctx.stroke();
    }
    ctx.restore();

    /* wheel face */
    ctx.save();
    ctx.translate(cx, cy);

    /* brake disc */
    const disc = ctx.createRadialGradient(-4, -4, 3, 0, 0, 51);
    disc.addColorStop(0, '#5d6677');
    disc.addColorStop(0.62, '#2d3340');
    disc.addColorStop(1, '#10131b');
    ctx.fillStyle = disc;
    ctx.beginPath();
    ctx.ellipse(0, 0, 43, 50, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(210,225,255,.24)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    /* drilled holes */
    ctx.fillStyle = 'rgba(3,5,9,.75)';
    for (let i = 0; i < 14; i++) {
      const a = i / 14 * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 30, Math.sin(a) * 35, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }

    /* caliper */
    ctx.save();
    ctx.rotate(-0.65);
    ctx.fillStyle = rgba(accent, 0.9);
    ctx.shadowColor = accent;
    ctx.shadowBlur = 16;
    roundRect(ctx, 25, -17, 14, 34, 5);
    ctx.fill();
    ctx.restore();

    /* rim barrel */
    const rim = ctx.createRadialGradient(-8, -10, 3, 0, 0, 48);
    rim.addColorStop(0, '#aeb7c9');
    rim.addColorStop(0.3, '#4f586b');
    rim.addColorStop(0.68, '#181d29');
    rim.addColorStop(1, '#080a10');
    ctx.fillStyle = rim;
    ctx.beginPath();
    ctx.ellipse(0, 0, 39, 46, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(230,242,255,.24)';
    ctx.lineWidth = 2;
    ctx.stroke();

    /* 10 tapered spokes */
    ctx.save();
    for (let i = 0; i < 10; i++) {
      ctx.save();
      ctx.rotate(i / 10 * Math.PI * 2 + 0.16);
      const sg = ctx.createLinearGradient(0, 0, 0, -44);
      sg.addColorStop(0, '#a6b2c6');
      sg.addColorStop(0.4, '#5d6a80');
      sg.addColorStop(1, '#1b2130');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.moveTo(-3.2, -7);
      ctx.lineTo(-5.4, -35);
      ctx.lineTo(-1.2, -43);
      ctx.lineTo(1.2, -43);
      ctx.lineTo(5.4, -35);
      ctx.lineTo(3.2, -7);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.18)';
      ctx.lineWidth = 0.8;
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    /* center hub */
    const hub = ctx.createRadialGradient(-2, -3, 1, 0, 0, 11);
    hub.addColorStop(0, '#eef7ff');
    hub.addColorStop(0.35, '#7e8aa0');
    hub.addColorStop(1, '#10141d');
    ctx.fillStyle = hub;
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = rgba(accent, 0.7);
    ctx.lineWidth = 1.3;
    ctx.stroke();

    /* rim light */
    ctx.strokeStyle = rgba(accent, 0.52);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 43, 50, 0, -Math.PI * 0.78, -Math.PI * 0.16);
    ctx.stroke();

    ctx.restore();
  }

  function drawCarV2(opts) {
    const color = opts.color || '#ff2e8a';
    const accent = opts.accent || '#35e8ff';
    const style = opts.style || 0;
    const player = !!opts.player;
    const label = opts.label || '';
    const c = makeCanvas(960, 645);
    const ctx = c.getContext('2d');
    const cx = 480;

    /* underglow */
    const ug = ctx.createRadialGradient(cx, 606, 14, cx, 606, 410);
    ug.addColorStop(0, rgba(accent, player ? 0.34 : 0.22));
    ug.addColorStop(0.42, rgba(accent, 0.1));
    ug.addColorStop(1, rgba(accent, 0));
    ctx.fillStyle = ug;
    ctx.beginPath();
    ctx.ellipse(cx, 606, 430, 72, 0, 0, Math.PI * 2);
    ctx.fill();

    /* contact shadow */
    const cs = ctx.createRadialGradient(cx, 612, 20, cx, 612, 360);
    cs.addColorStop(0, 'rgba(0,0,0,.78)');
    cs.addColorStop(0.55, 'rgba(0,0,0,.38)');
    cs.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = cs;
    ctx.beginPath();
    ctx.ellipse(cx, 612, 350, 32, 0, 0, Math.PI * 2);
    ctx.fill();

    /* wheels sit behind the body */
    drawWheelV2(ctx, 178, 505, style, accent);
    drawWheelV2(ctx, 782, 505, style, accent);

    /* main body */
    carBodyV2Path(ctx);
    const body = ctx.createLinearGradient(0, 150, 0, 590);
    body.addColorStop(0, shade(color, 0.55));
    body.addColorStop(0.18, shade(color, 0.2));
    body.addColorStop(0.48, color);
    body.addColorStop(0.76, shade(color, -0.3));
    body.addColorStop(0.92, shade(color, -0.62));
    body.addColorStop(1, shade(color, -0.8));
    ctx.fillStyle = body;
    ctx.fill();
    ctx.save();
    carBodyV2Path(ctx);
    ctx.clip();

    /* soft shoulder lights */
    const shoulderL = ctx.createLinearGradient(95, 420, 290, 540);
    shoulderL.addColorStop(0, rgba(accent, 0.24));
    shoulderL.addColorStop(0.45, 'rgba(255,255,255,.09)');
    shoulderL.addColorStop(1, 'rgba(0,0,0,.16)');
    ctx.fillStyle = shoulderL;
    ctx.beginPath();
    ctx.moveTo(96, 460);
    ctx.bezierCurveTo(120, 400, 190, 375, 288, 360);
    ctx.lineTo(288, 470);
    ctx.bezierCurveTo(210, 480, 150, 520, 122, 580);
    ctx.lineTo(96, 520);
    ctx.closePath();
    ctx.fill();

    const shoulderR = ctx.createLinearGradient(864, 420, 670, 540);
    shoulderR.addColorStop(0, rgba(accent, 0.2));
    shoulderR.addColorStop(0.45, 'rgba(255,255,255,.1)');
    shoulderR.addColorStop(1, 'rgba(0,0,0,.16)');
    ctx.fillStyle = shoulderR;
    ctx.beginPath();
    ctx.moveTo(864, 460);
    ctx.bezierCurveTo(840, 400, 770, 375, 672, 360);
    ctx.lineTo(672, 470);
    ctx.bezierCurveTo(750, 480, 810, 520, 838, 580);
    ctx.lineTo(864, 520);
    ctx.closePath();
    ctx.fill();

    /* dark lower body */
    const lower = ctx.createLinearGradient(0, 400, 0, 590);
    lower.addColorStop(0, 'rgba(2,3,7,0)');
    lower.addColorStop(0.5, 'rgba(2,3,7,.28)');
    lower.addColorStop(1, 'rgba(2,3,7,.86)');
    ctx.fillStyle = lower;
    ctx.fillRect(90, 380, 780, 210);

    /* clear-coat flare */
    const coat = ctx.createLinearGradient(150, 170, 660, 520);
    coat.addColorStop(0, 'rgba(255,255,255,0)');
    coat.addColorStop(0.4, 'rgba(255,255,255,.13)');
    coat.addColorStop(0.52, 'rgba(255,255,255,.025)');
    coat.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = coat;
    ctx.fillRect(80, 150, 800, 420);

    /* fender haunch shading */
    [-1, 1].forEach((side) => {
      ctx.save();
      ctx.translate(side < 0 ? 0 : 960, 0);
      ctx.scale(side, 1);
      const hg = ctx.createRadialGradient(190, 420, 4, 190, 420, 160);
      hg.addColorStop(0, 'rgba(255,255,255,.09)');
      hg.addColorStop(0.55, 'rgba(0,0,0,.03)');
      hg.addColorStop(1, 'rgba(0,0,0,.32)');
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.ellipse(190, 420, 145, 120, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    /* wheel wells over the lower body */
    [-1, 1].forEach((side) => {
      const wx = side < 0 ? 178 : 782;
      const well = ctx.createRadialGradient(wx, 490, 30, wx, 510, 132);
      well.addColorStop(0, 'rgba(2,3,8,.94)');
      well.addColorStop(0.72, 'rgba(3,4,10,.9)');
      well.addColorStop(1, 'rgba(4,5,12,0)');
      ctx.fillStyle = well;
      ctx.beginPath();
      ctx.ellipse(wx, 520, 120, 105, 0, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    /* body outline */
    ctx.save();
    carBodyV2Path(ctx);
    ctx.strokeStyle = 'rgba(255,255,255,.16)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();

    /* fender arch rims */
    [-1, 1].forEach((side) => {
      const wx = side < 0 ? 178 : 782;
      ctx.save();
      const fg = ctx.createLinearGradient(wx - 100, 390, wx + 100, 580);
      fg.addColorStop(0, rgba(accent, 0.55));
      fg.addColorStop(0.4, 'rgba(255,255,255,.55)');
      fg.addColorStop(1, 'rgba(255,255,255,.06)');
      ctx.strokeStyle = fg;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(wx, 520, 110, 94, 0, Math.PI * 1.06, Math.PI * 1.94);
      ctx.stroke();
      ctx.restore();
    });

    /* rear glass */
    ctx.beginPath();
    ctx.moveTo(414, 180);
    ctx.lineTo(546, 180);
    ctx.bezierCurveTo(562, 184, 572, 206, 582, 236);
    ctx.lineTo(654, 332);
    ctx.lineTo(306, 332);
    ctx.lineTo(378, 236);
    ctx.bezierCurveTo(388, 206, 398, 184, 414, 180);
    ctx.closePath();
    const glass = ctx.createLinearGradient(0, 180, 0, 340);
    glass.addColorStop(0, '#08111f');
    glass.addColorStop(0.38, '#040811');
    glass.addColorStop(0.76, '#0b1627');
    glass.addColorStop(1, '#162338');
    ctx.fillStyle = glass;
    ctx.fill();
    ctx.strokeStyle = 'rgba(170,215,255,.24)';
    ctx.lineWidth = 2;
    ctx.stroke();

    /* glass reflections */
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(414, 180);
    ctx.lineTo(546, 180);
    ctx.bezierCurveTo(562, 184, 572, 206, 582, 236);
    ctx.lineTo(654, 332);
    ctx.lineTo(306, 332);
    ctx.lineTo(378, 236);
    ctx.bezierCurveTo(388, 206, 398, 184, 414, 180);
    ctx.closePath();
    ctx.clip();
    const gl = ctx.createLinearGradient(330, 190, 560, 340);
    gl.addColorStop(0, 'rgba(125,220,255,0)');
    gl.addColorStop(0.43, 'rgba(145,230,255,.16)');
    gl.addColorStop(0.47, 'rgba(255,255,255,.22)');
    gl.addColorStop(0.52, 'rgba(255,70,160,.06)');
    gl.addColorStop(1, 'rgba(255,70,160,0)');
    ctx.fillStyle = gl;
    ctx.fillRect(300, 175, 360, 170);
    ctx.strokeStyle = 'rgba(190,225,255,.09)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(330 + i * 42, 336);
      ctx.lineTo(392 + i * 34, 186);
      ctx.stroke();
    }
    ctx.restore();

    /* glass frame + buttress highlights */
    ctx.strokeStyle = 'rgba(255,255,255,.34)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(414, 180);
    ctx.lineTo(546, 180);
    ctx.stroke();
    ctx.strokeStyle = rgba(accent, 0.25);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(306, 332);
    ctx.lineTo(378, 236);
    ctx.moveTo(654, 332);
    ctx.lineTo(582, 236);
    ctx.stroke();

    /* rear deck vents */
    ctx.save();
    for (const side of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const vx = cx + side * (74 + i * 28);
        ctx.strokeStyle = 'rgba(1,2,6,.8)';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(vx, 341);
        ctx.lineTo(vx + side * 12, 360);
        ctx.stroke();
        ctx.strokeStyle = rgba(accent, 0.18);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(vx + 1, 342);
        ctx.lineTo(vx + side * 11, 359);
        ctx.stroke();
      }
    }
    ctx.restore();

    /* rear wing */
    const wingCarbon = ctx.createLinearGradient(0, 0, 0, 660);
    wingCarbon.addColorStop(0, '#272d3a');
    wingCarbon.addColorStop(0.35, '#0c0f17');
    wingCarbon.addColorStop(1, '#1b202c');

    if (style === 0) {
      /* integrated ducktail */
      ctx.fillStyle = wingCarbon;
      ctx.beginPath();
      ctx.moveTo(290, 342);
      ctx.bezierCurveTo(380, 330, 580, 330, 670, 342);
      ctx.lineTo(682, 364);
      ctx.bezierCurveTo(576, 350, 384, 350, 278, 364);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = rgba(accent, 0.6);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(302, 346);
      ctx.bezierCurveTo(390, 336, 570, 336, 658, 346);
      ctx.stroke();
    } else if (style === 1) {
      /* swan-neck wing */
      ctx.strokeStyle = '#14171f';
      ctx.lineWidth = 12;
      [cx - 150, cx + 150].forEach((sx) => {
        ctx.beginPath();
        ctx.moveTo(sx, 340);
        ctx.bezierCurveTo(sx + 16, 287, sx + 30, 250, sx + 54, 230);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,.16)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(sx + 2, 338);
        ctx.bezierCurveTo(sx + 18, 286, sx + 32, 250, sx + 54, 232);
        ctx.stroke();
        ctx.strokeStyle = '#14171f';
        ctx.lineWidth = 12;
      });
      ctx.fillStyle = wingCarbon;
      ctx.beginPath();
      ctx.moveTo(214, 236);
      ctx.bezierCurveTo(300, 220, 660, 220, 746, 236);
      ctx.lineTo(742, 260);
      ctx.bezierCurveTo(650, 246, 310, 246, 218, 260);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.18)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.strokeStyle = rgba(accent, 0.85);
      ctx.shadowColor = accent;
      ctx.shadowBlur = 14;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(230, 240);
      ctx.bezierCurveTo(316, 228, 644, 228, 730, 240);
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#0b0e15';
      [214, 726].forEach((x) => {
        roundRect(ctx, x, 224, 20, 58, 4);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.14)';
        ctx.stroke();
      });
    } else {
      /* twin-element wing */
      ctx.strokeStyle = '#161a22';
      ctx.lineWidth = 9;
      [cx - 110, cx + 110].forEach((sx) => {
        ctx.beginPath();
        ctx.moveTo(sx, 342);
        ctx.lineTo(sx + 6, 276);
        ctx.stroke();
      });
      ctx.fillStyle = wingCarbon;
      ctx.beginPath();
      ctx.moveTo(258, 278);
      ctx.bezierCurveTo(340, 266, 620, 266, 702, 278);
      ctx.lineTo(698, 296);
      ctx.bezierCurveTo(620, 286, 340, 286, 262, 296);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = rgba(accent, 0.7);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(270, 284);
      ctx.bezierCurveTo(350, 274, 610, 274, 690, 284);
      ctx.stroke();
      ctx.fillStyle = '#0a0d14';
      ctx.beginPath();
      ctx.moveTo(292, 314);
      ctx.bezierCurveTo(370, 304, 590, 304, 668, 314);
      ctx.lineTo(666, 326);
      ctx.bezierCurveTo(590, 318, 370, 318, 294, 326);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = rgba(accent, 0.3);
      ctx.stroke();
    }

    if (label) {
      ctx.font = '700 17px Bahnschrift, "Segoe UI", sans-serif';
      ctx.fillStyle = rgba('#ffffff', 0.55);
      ctx.textAlign = 'center';
      ctx.fillText(label, cx, 310);
    }

    /* taillight bar */
    ctx.save();
    ctx.shadowColor = '#ff2456';
    ctx.shadowBlur = player ? 28 : 18;
    const tl = ctx.createLinearGradient(236, 0, 724, 0);
    tl.addColorStop(0, '#ff2e5c');
    tl.addColorStop(0.18, '#ff8da8');
    tl.addColorStop(0.5, '#ff123f');
    tl.addColorStop(0.82, '#ff8da8');
    tl.addColorStop(1, '#ff2e5c');

    if (style === 1) {
      /* split angular signature */
      [0, 1].forEach((side) => {
        const dir = side === 0 ? 1 : -1;
        const base = side === 0 ? 238 : 722;
        ctx.fillStyle = tl;
        ctx.beginPath();
        ctx.moveTo(base, 378);
        ctx.lineTo(base + dir * 170, 382);
        ctx.lineTo(base + dir * 160, 400);
        ctx.lineTo(base + dir * 4, 398);
        ctx.closePath();
        ctx.fill();
      });
    } else {
      roundRect(ctx, 238, 378, 484, 22, style === 2 ? 11 : 4);
      ctx.fillStyle = tl;
      ctx.fill();
    }

    /* bright LED core */
    ctx.shadowBlur = 12;
    ctx.fillStyle = 'rgba(255,238,242,.92)';
    if (style === 1) {
      [0, 1].forEach((side) => {
        const dir = side === 0 ? 1 : -1;
        const base = side === 0 ? 250 : 710;
        ctx.fillRect(base, 385, dir * 142, 4);
      });
    } else {
      roundRect(ctx, 254, 384, 452, 5, 2.5);
      ctx.fill();
    }

    /* LED segments */
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(30,3,10,.32)';
    for (let i = 0; i < 18; i++) {
      ctx.fillRect(274 + i * 24, 380, 2, 18);
    }
    ctx.restore();

    /* corner light blades */
    [-1, 1].forEach((side) => {
      const bx = side < 0 ? 206 : 754;
      ctx.save();
      ctx.shadowColor = '#ff2b5e';
      ctx.shadowBlur = 18;
      const g = ctx.createLinearGradient(bx, 350, bx, 420);
      g.addColorStop(0, '#ff9ab2');
      g.addColorStop(0.45, '#ff1f4a');
      g.addColorStop(1, '#7c0b25');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(bx + 12, 360);
      ctx.lineTo(bx + 44, 370);
      ctx.lineTo(bx + 36, 410);
      ctx.lineTo(bx + 6, 398);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = 'rgba(255,230,238,.8)';
      for (let i = 0; i < 3; i++) {
        ctx.fillRect(bx + 16 + i * 9, 370 + i * 2, 2, 26);
      }
    });

    /* rear bumper / carbon lower */
    const bumper = ctx.createLinearGradient(0, 420, 0, 582);
    bumper.addColorStop(0, shade(color, -0.34));
    bumper.addColorStop(0.32, shade(color, -0.58));
    bumper.addColorStop(0.68, '#080a11');
    bumper.addColorStop(1, '#030409');
    ctx.fillStyle = bumper;
    ctx.beginPath();
    ctx.moveTo(270, 430);
    ctx.bezierCurveTo(340, 420, 620, 420, 690, 430);
    ctx.bezierCurveTo(730, 465, 742, 520, 735, 560);
    ctx.bezierCurveTo(660, 580, 300, 580, 225, 560);
    ctx.bezierCurveTo(218, 520, 230, 465, 270, 430);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.09)';
    ctx.lineWidth = 1.3;
    ctx.stroke();

    /* rear vents on bumper sides */
    [-1, 1].forEach((side) => {
      ctx.save();
      ctx.translate(cx + side * 186, 0);
      ctx.scale(side, 1);
      ctx.strokeStyle = 'rgba(160,180,220,.16)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(0, 444 + i * 11);
        ctx.lineTo(54, 438 + i * 11);
        ctx.stroke();
      }
      ctx.restore();
    });

    /* license plate */
    roundRect(ctx, 430, 452, 100, 34, 4);
    ctx.fillStyle = '#070a11';
    ctx.fill();
    ctx.strokeStyle = 'rgba(210,230,255,.3)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.font = '600 12px "Cascadia Mono", Consolas, monospace';
    ctx.fillStyle = rgba(accent, 0.9);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(player ? 'NA·2088' : 'RIVAL', cx, 470);

    /* diffuser */
    ctx.fillStyle = '#040509';
    ctx.beginPath();
    ctx.moveTo(286, 512);
    ctx.bezierCurveTo(360, 504, 600, 504, 674, 512);
    ctx.lineTo(700, 568);
    ctx.bezierCurveTo(610, 584, 350, 584, 260, 568);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.12)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    /* diffuser fins */
    ctx.strokeStyle = 'rgba(165,185,220,.28)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 7; i++) {
      const x = 318 + i * 54;
      ctx.beginPath();
      ctx.moveTo(x, 512);
      ctx.lineTo(x - 6, 572);
      ctx.stroke();
    }
    ctx.strokeStyle = rgba(accent, 0.72);
    ctx.shadowColor = accent;
    ctx.shadowBlur = 12;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(300, 574);
    ctx.lineTo(660, 574);
    ctx.stroke();
    ctx.shadowBlur = 0;

    /* exhaust tips */
    const exhaustXs = style === 2 ? [cx - 46, cx + 46] : [cx - 156, cx - 102, cx + 102, cx + 156];
    const exhaustY = 528;
    exhaustXs.forEach((x) => {
      const eg = ctx.createRadialGradient(x - 2, exhaustY - 2, 1, x, exhaustY, 18);
      eg.addColorStop(0, '#05070c');
      eg.addColorStop(0.55, '#11151f');
      eg.addColorStop(0.72, '#9aa9c2');
      eg.addColorStop(0.82, '#202634');
      eg.addColorStop(0.9, '#06080d');
      eg.addColorStop(1, '#030409');
      ctx.fillStyle = eg;
      ctx.beginPath();
      ctx.ellipse(x, exhaustY, 17, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = rgba(accent, 0.22);
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    /* center badge */
    ctx.save();
    ctx.strokeStyle = rgba(accent, 0.72);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx - 10, 418);
    ctx.lineTo(cx, 410);
    ctx.lineTo(cx + 10, 418);
    ctx.stroke();
    ctx.restore();

    /* panel seams */
    ctx.strokeStyle = 'rgba(2,3,7,.42)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(280, 430);
    ctx.bezierCurveTo(380, 420, 580, 420, 680, 430);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(316, 330);
    ctx.lineTo(284, 365);
    ctx.moveTo(644, 330);
    ctx.lineTo(676, 365);
    ctx.stroke();

    /* final rim light */
    ctx.save();
    ctx.shadowColor = accent;
    ctx.shadowBlur = 16;
    ctx.strokeStyle = rgba(accent, 0.72);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(196, 390);
    ctx.bezierCurveTo(300, 372, 660, 372, 764, 390);
    ctx.stroke();
    ctx.restore();

    /* low body accent */
    ctx.strokeStyle = 'rgba(255,255,255,.16)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(240, 566);
    ctx.bezierCurveTo(320, 582, 640, 582, 720, 566);
    ctx.stroke();

    return c;
  }


  function getCar(opts) {
    const key = `car:${opts.color}:${opts.accent}:${opts.style}:${opts.player ? 1 : 0}:${opts.label || ''}`;
    if (!cache.has(key)) cache.set(key, drawCar(opts));
    return cache.get(key);
  }

  /* ══════════════════════════════════════════════════════
     PALMS, BILLBOARDS, PYLONS, ROCKS, CACTI, GATES
     ══════════════════════════════════════════════════════ */

  function drawPalm(theme) {
    const c = makeCanvas(400, 780);
    const ctx = c.getContext('2d');
    const accent = theme.accent;
    const leafColor = theme.palmColor || '#081a1a';
    const leafLight = theme.palmLight || '#123a35';

    // trunk
    ctx.beginPath();
    ctx.moveTo(168, 775);
    ctx.bezierCurveTo(178, 640, 200, 430, 196, 286);
    ctx.lineTo(222, 282);
    ctx.bezierCurveTo(226, 440, 208, 650, 196, 775);
    ctx.closePath();
    const tg = ctx.createLinearGradient(168, 0, 222, 0);
    tg.addColorStop(0, '#0a0b12');
    tg.addColorStop(0.55, '#19121d');
    tg.addColorStop(1, '#0c0a10');
    ctx.fillStyle = tg;
    ctx.fill();

    // trunk rings
    ctx.strokeStyle = 'rgba(255,255,255,.07)';
    ctx.lineWidth = 2;
    for (let y = 720; y > 310; y -= 26) {
      const p = (775 - y) / 490;
      const x1 = 170 + p * 28;
      const x2 = 197 + p * 22;
      ctx.beginPath();
      ctx.moveTo(x1, y);
      ctx.lineTo(x2, y - 4);
      ctx.stroke();
    }

    // crown light
    const crown = ctx.createRadialGradient(210, 270, 4, 210, 270, 150);
    crown.addColorStop(0, rgba(accent, 0.12));
    crown.addColorStop(1, rgba(accent, 0));
    ctx.fillStyle = crown;
    ctx.fillRect(40, 110, 340, 300);

    // fronds
    const fronds = [
      [-2.95, 160, 15], [-2.65, 195, 18], [-2.3, 205, 20], [-1.95, 190, 18],
      [-1.6, 165, 16], [-1.22, 185, 16], [-0.88, 200, 19], [-0.52, 205, 21],
      [-0.18, 175, 17], [0.12, 140, 14]
    ];
    fronds.forEach(([angle, len, width], i) => {
      ctx.save();
      ctx.translate(210, 278);
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(len * 0.45, -width - 8, len, 18);
      ctx.quadraticCurveTo(len * 0.55, width * 0.45, 0, 0);
      ctx.closePath();
      const lg = ctx.createLinearGradient(0, 0, len, 0);
      lg.addColorStop(0, i % 2 ? leafLight : leafColor);
      lg.addColorStop(1, i % 2 ? leafColor : shade(leafColor, -0.2));
      ctx.fillStyle = lg;
      ctx.fill();
      ctx.strokeStyle = rgba(theme.accent2 || accent, 0.16);
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // vein
      ctx.beginPath();
      ctx.moveTo(4, 0);
      ctx.quadraticCurveTo(len * 0.5, -2, len * 0.94, 14);
      ctx.strokeStyle = 'rgba(200,255,245,.12)';
      ctx.stroke();
      ctx.restore();
    });

    // coconuts
    [[198, 295], [222, 292], [212, 312]].forEach(([x, y]) => {
      ctx.beginPath();
      ctx.arc(x, y, 9, 0, Math.PI * 2);
      ctx.fillStyle = '#0b0a0e';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.08)';
      ctx.stroke();
    });

    return c;
  }

  const SIGN_WORDS = ['NEON', 'APEX', 'DRIFT', 'RUSH', 'NIGHT', '88', '夜行', '赛道'];

  function drawBillboard(theme, variant) {
    const c = makeCanvas(460, 500);
    const ctx = c.getContext('2d');
    const accent = variant % 2 === 0 ? theme.accent : theme.accent2;
    const word = SIGN_WORDS[variant % SIGN_WORDS.length];

    // pole
    ctx.fillStyle = '#0b0a12';
    ctx.fillRect(214, 260, 32, 240);
    ctx.fillStyle = 'rgba(255,255,255,.06)';
    ctx.fillRect(214, 260, 4, 240);
    // cross braces
    ctx.strokeStyle = 'rgba(255,255,255,.08)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(224, 420);
    ctx.lineTo(250, 360);
    ctx.stroke();

    // panel frame
    ctx.save();
    ctx.shadowColor = accent;
    ctx.shadowBlur = 22;
    roundRect(ctx, 28, 34, 404, 232, 8);
    ctx.fillStyle = '#05060c';
    ctx.fill();
    ctx.strokeStyle = rgba(accent, 0.9);
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();

    // inner panel
    const pg = ctx.createLinearGradient(30, 36, 420, 264);
    pg.addColorStop(0, 'rgba(20,14,35,.98)');
    pg.addColorStop(0.55, 'rgba(8,8,18,.98)');
    pg.addColorStop(1, rgba(accent, 0.18));
    roundRect(ctx, 38, 44, 384, 212, 5);
    ctx.fillStyle = pg;
    ctx.fill();

    // scanline texture
    ctx.save();
    roundRect(ctx, 38, 44, 384, 212, 5);
    ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,.035)';
    for (let y = 44; y < 256; y += 5) ctx.fillRect(38, y, 384, 1);
    ctx.restore();

    // corner brackets
    ctx.strokeStyle = rgba(accent, 0.8);
    ctx.lineWidth = 2;
    [[50, 58], [410, 58], [50, 242], [410, 242]].forEach(([x, y], i) => {
      const dx = i % 2 === 0 ? 1 : -1;
      const dy = i < 2 ? 1 : -1;
      ctx.beginPath();
      ctx.moveTo(x, y + 18 * dy);
      ctx.lineTo(x, y);
      ctx.lineTo(x + 18 * dx, y);
      ctx.stroke();
    });

    // word
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'italic 900 100px Bahnschrift, "Segoe UI", sans-serif';
    ctx.shadowColor = accent;
    ctx.shadowBlur = 28;
    ctx.fillStyle = '#f4f8ff';
    ctx.fillText(word, 230, 145);
    ctx.shadowBlur = 0;
    ctx.font = '600 14px "Cascadia Mono", Consolas, monospace';
    ctx.fillStyle = rgba(accent, 0.9);
    ctx.fillText('N E O N   D I S T R I C T', 230, 213);
    ctx.restore();

    // little light dots
    for (let i = 0; i < 9; i++) {
      ctx.beginPath();
      ctx.arc(58 + i * 43, 252, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = i % 2 ? rgba(accent, 0.9) : rgba(theme.accent2, 0.75);
      ctx.fill();
    }

    return c;
  }

  function drawPylon(theme) {
    const c = makeCanvas(220, 660);
    const ctx = c.getContext('2d');
    const accent = theme.accent;
    const accent2 = theme.accent2;

    // pole
    const g = ctx.createLinearGradient(96, 0, 124, 0);
    g.addColorStop(0, '#05060b');
    g.addColorStop(0.5, '#1b2130');
    g.addColorStop(1, '#05060b');
    ctx.fillStyle = g;
    ctx.fillRect(98, 118, 24, 542);
    // base
    ctx.fillStyle = '#080910';
    ctx.beginPath();
    ctx.moveTo(78, 660);
    ctx.lineTo(142, 660);
    ctx.lineTo(130, 620);
    ctx.lineTo(90, 620);
    ctx.closePath();
    ctx.fill();

    // glowing ring head
    ctx.save();
    ctx.shadowColor = accent;
    ctx.shadowBlur = 30;
    ctx.strokeStyle = accent;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.ellipse(110, 112, 58, 72, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.shadowColor = accent2;
    ctx.shadowBlur = 18;
    ctx.strokeStyle = rgba(accent2, 0.7);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(110, 112, 38, 48, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // core light
    const core = ctx.createRadialGradient(110, 112, 2, 110, 112, 40);
    core.addColorStop(0, 'rgba(255,255,255,.95)');
    core.addColorStop(0.35, rgba(accent, 0.7));
    core.addColorStop(1, rgba(accent, 0));
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(110, 112, 40, 0, Math.PI * 2);
    ctx.fill();

    // strip lights down the pole
    ctx.save();
    ctx.shadowColor = accent2;
    ctx.shadowBlur = 10;
    ctx.fillStyle = rgba(accent2, 0.8);
    for (let i = 0; i < 5; i++) ctx.fillRect(107, 210 + i * 60, 6, 24);
    ctx.restore();

    return c;
  }

  function drawRock(theme) {
    const c = makeCanvas(520, 340);
    const ctx = c.getContext('2d');
    const rnd = seeded(theme.rockSeed || 33);

    const pts = [];
    for (let i = 0; i <= 10; i++) {
      const x = i * 52;
      const y = 300 - (i === 0 || i === 10 ? 0 : rnd() * 150);
      pts.push([x, y]);
    }

    ctx.beginPath();
    ctx.moveTo(0, 340);
    pts.forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.lineTo(520, 340);
    ctx.closePath();
    const g = ctx.createLinearGradient(0, 170, 0, 340);
    g.addColorStop(0, theme.rockColor || '#2a1018');
    g.addColorStop(1, shade(theme.rockColor || '#2a1018', -0.55));
    ctx.fillStyle = g;
    ctx.fill();

    // facets
    ctx.strokeStyle = 'rgba(255,255,255,.07)';
    ctx.lineWidth = 2;
    for (let i = 1; i < pts.length; i += 2) {
      ctx.beginPath();
      ctx.moveTo(pts[i][0], pts[i][1]);
      ctx.lineTo(pts[i][0] + 40, 340);
      ctx.stroke();
    }

    // rim light
    ctx.save();
    ctx.shadowColor = theme.accent2;
    ctx.shadowBlur = 14;
    ctx.strokeStyle = rgba(theme.accent2, 0.55);
    ctx.lineWidth = 2;
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.stroke();
    ctx.restore();

    return c;
  }

  function drawCactus(theme) {
    const c = makeCanvas(300, 620);
    const ctx = c.getContext('2d');
    const col = theme.cactusColor || '#10221c';
    const rim = rgba(theme.accent2, 0.4);

    function limb(x, y, w, h) {
      roundRect(ctx, x, y, w, h, w / 2);
      ctx.fillStyle = col;
      ctx.fill();
    }

    // main trunk
    limb(128, 90, 48, 520);
    // arms
    limb(58, 210, 34, 170);
    limb(42, 330, 60, 32);
    limb(202, 260, 34, 190);
    limb(202, 420, 62, 32);

    // ridges
    ctx.strokeStyle = 'rgba(255,255,255,.06)';
    ctx.lineWidth = 2;
    [138, 152, 166].forEach((x) => {
      ctx.beginPath();
      ctx.moveTo(x, 110);
      ctx.lineTo(x, 596);
      ctx.stroke();
    });

    // rim
    ctx.strokeStyle = rim;
    ctx.lineWidth = 2;
    roundRect(ctx, 128, 90, 48, 520, 24);
    ctx.stroke();
    roundRect(ctx, 58, 210, 34, 170, 17);
    ctx.stroke();
    roundRect(ctx, 202, 260, 34, 190, 17);
    ctx.stroke();

    // little spines
    const rnd = seeded(7);
    ctx.strokeStyle = 'rgba(220,240,255,.16)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 42; i++) {
      const x = 132 + rnd() * 40;
      const y = 120 + rnd() * 460;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (rnd() - 0.5) * 14, y - 4);
      ctx.stroke();
    }

    return c;
  }

  function drawChevron(theme, direction) {
    const c = makeCanvas(360, 340);
    const ctx = c.getContext('2d');
    const accent = theme.accent2;

    // posts
    ctx.fillStyle = '#0a0910';
    ctx.fillRect(96, 220, 14, 120);
    ctx.fillRect(250, 220, 14, 120);

    // board
    roundRect(ctx, 38, 54, 284, 192, 8);
    ctx.fillStyle = '#07070d';
    ctx.fill();
    ctx.strokeStyle = rgba(accent, 0.7);
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.save();
    ctx.translate(180, 150);
    if (direction < 0) ctx.scale(-1, 1);
    ctx.strokeStyle = accent;
    ctx.shadowColor = accent;
    ctx.shadowBlur = 18;
    ctx.lineWidth = 14;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const off = i * 52 - 52;
      ctx.beginPath();
      ctx.moveTo(off - 18, -54);
      ctx.lineTo(off + 30, 0);
      ctx.lineTo(off - 18, 54);
      ctx.stroke();
    }
    ctx.restore();

    return c;
  }

  function drawGate(theme) {
    const c = makeCanvas(1000, 520);
    const ctx = c.getContext('2d');
    const accent = theme.accent;
    const accent2 = theme.accent2;

    // pillars
    [66, 854].forEach((x, i) => {
      const g = ctx.createLinearGradient(x, 0, x + 80, 0);
      g.addColorStop(0, '#05060b');
      g.addColorStop(0.5, '#1c1f2c');
      g.addColorStop(1, '#080911');
      ctx.fillStyle = g;
      ctx.fillRect(x, 130, 80, 390);
      // neon strips
      ctx.save();
      ctx.shadowColor = accent;
      ctx.shadowBlur = 18;
      ctx.fillStyle = rgba(accent, 0.9);
      ctx.fillRect(x + (i ? 10 : 66), 150, 4, 350);
      ctx.restore();
      ctx.fillStyle = '#0a0b12';
      ctx.fillRect(x - 12, 500, 104, 20);
    });

    // beam
    const bg = ctx.createLinearGradient(0, 54, 0, 150);
    bg.addColorStop(0, '#1d2130');
    bg.addColorStop(0.55, '#090a12');
    bg.addColorStop(1, '#242838');
    roundRect(ctx, 30, 54, 940, 92, 6);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.14)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // neon trim
    ctx.save();
    ctx.shadowColor = accent;
    ctx.shadowBlur = 20;
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(42, 58);
    ctx.lineTo(958, 58);
    ctx.stroke();
    ctx.shadowColor = accent2;
    ctx.strokeStyle = rgba(accent2, 0.8);
    ctx.beginPath();
    ctx.moveTo(42, 142);
    ctx.lineTo(958, 142);
    ctx.stroke();
    ctx.restore();

    // text
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'italic 900 46px Bahnschrift, "Segoe UI", sans-serif';
    ctx.shadowColor = accent;
    ctx.shadowBlur = 22;
    ctx.fillStyle = '#f4f8ff';
    ctx.fillText('NEON APEX', 500, 100);
    ctx.shadowBlur = 0;
    ctx.font = '600 12px "Cascadia Mono", Consolas, monospace';
    ctx.fillStyle = rgba(accent2, 0.9);
    ctx.fillText('F I N I S H   L I N E', 500, 132);
    ctx.restore();

    // lights across the beam
    for (let i = 0; i < 24; i++) {
      ctx.beginPath();
      ctx.arc(90 + i * 36, 78, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = i % 3 === 0 ? rgba(accent, 0.9) : 'rgba(255,255,255,.18)';
      ctx.fill();
    }

    return c;
  }

  /* ══════════════════════════════════════════════════════
     SKYLINE / SUN / MOON
     ══════════════════════════════════════════════════════ */

  function drawSkyline(theme, layer) {
    const W = 2048;
    const H = 460;
    const c = makeCanvas(W, H);
    const ctx = c.getContext('2d');
    const rnd = seeded(theme.seed + (layer === 'far' ? 11 : 101));
    const far = layer === 'far';
    const style = theme.skyline || 'mountain';
    const col = far ? theme.mountainFar : theme.mountainNear;
    const edge = theme.mountainEdge || theme.accent;

    if (style === 'city') {
      // base
      ctx.fillStyle = shade(col, -0.4);
      ctx.fillRect(0, H - 26, W, 26);
      let x = 0;
      while (x < W) {
        const bw = 36 + rnd() * (far ? 90 : 120);
        const bh = 60 + rnd() * (far ? 220 : 340);
        const y = H - 24 - bh;
        ctx.fillStyle = col;
        ctx.fillRect(x, y, bw, bh);
        // roof neon line
        if (rnd() > 0.72) {
          ctx.save();
          ctx.shadowColor = edge;
          ctx.shadowBlur = 10;
          ctx.strokeStyle = rgba(edge, far ? 0.25 : 0.5);
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(x + 2, y + 2);
          ctx.lineTo(x + bw - 2, y + 2);
          ctx.stroke();
          ctx.restore();
        }
        // antenna
        if (rnd() > 0.8) {
          ctx.strokeStyle = shade(col, 0.1);
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(x + bw * 0.5, y);
          ctx.lineTo(x + bw * 0.5, y - 22 - rnd() * 30);
          ctx.stroke();
        }
        // windows
        if (!far) {
          const cols = Math.max(1, Math.floor(bw / 14));
          const rows = Math.max(2, Math.floor(bh / 18));
          for (let ix = 0; ix < cols; ix++) {
            for (let iy = 0; iy < rows; iy++) {
              if (rnd() > 0.72) {
                ctx.fillStyle = rnd() > 0.3 ? rgba(edge, 0.22 + rnd() * 0.25) : 'rgba(255,220,160,.25)';
                ctx.fillRect(x + 6 + ix * 14, y + 10 + iy * 18, 4, 5);
              }
            }
          }
        }
        x += bw + 4 + rnd() * 16;
      }
      // haze at base
      const hz = ctx.createLinearGradient(0, H - 130, 0, H);
      hz.addColorStop(0, rgba(theme.fog || col, 0));
      hz.addColorStop(1, rgba(theme.fog || col, 0.55));
      ctx.fillStyle = hz;
      ctx.fillRect(0, H - 130, W, 130);
    } else if (style === 'canyon') {
      // mesas
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(0, H);
      let x = 0;
      while (x < W) {
        const bw = 130 + rnd() * 280;
        const bh = 90 + rnd() * (far ? 120 : 230);
        const y = H - bh;
        ctx.lineTo(x, H - 20);
        ctx.lineTo(x + 12, y + 8);
        ctx.lineTo(x + 24, y);
        ctx.lineTo(x + bw - 30, y);
        ctx.lineTo(x + bw - 10, y + 12);
        ctx.lineTo(x + bw, y + 18);
        ctx.lineTo(x + bw, H - 20);
        x += bw + 20 + rnd() * 60;
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();

      // top rim
      ctx.save();
      ctx.shadowColor = edge;
      ctx.shadowBlur = 14;
      ctx.strokeStyle = rgba(edge, far ? 0.18 : 0.42);
      ctx.lineWidth = 2;
      x = 0;
      while (x < W) {
        const bw = 130 + rnd() * 280;
        const bh = 90 + rnd() * (far ? 120 : 230);
        const y = H - bh;
        ctx.beginPath();
        ctx.moveTo(x + 24, y + 2);
        ctx.lineTo(x + bw - 30, y + 2);
        ctx.stroke();
        x += bw + 20 + rnd() * 60;
      }
      ctx.restore();

      // strata
      ctx.strokeStyle = 'rgba(255,255,255,.04)';
      ctx.lineWidth = 1;
      for (let y = H - 200; y < H; y += 14) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }
      const hz = ctx.createLinearGradient(0, H - 120, 0, H);
      hz.addColorStop(0, rgba(theme.fog || col, 0));
      hz.addColorStop(1, rgba(theme.fog || col, 0.5));
      ctx.fillStyle = hz;
      ctx.fillRect(0, H - 120, W, 120);
    } else {
      // mountains — a smooth ridge with a neon rim
      const points = [];
      const step = far ? 90 : 68;
      for (let x = 0; x <= W; x += step) {
        const centerBias = Math.sin((x / W) * Math.PI) * (far ? 74 : 40);
        const h = (far ? 120 : 90) + rnd() * (far ? 90 : 180) + centerBias;
        points.push([x, H - 30 - h]);
      }
      points[points.length - 1][1] = points[0][1];

      ctx.beginPath();
      ctx.moveTo(0, H);
      points.forEach(([x, y]) => ctx.lineTo(x, y));
      ctx.lineTo(W, H);
      ctx.closePath();
      const mg = ctx.createLinearGradient(0, 90, 0, H);
      mg.addColorStop(0, shade(col, 0.08));
      mg.addColorStop(1, shade(col, -0.4));
      ctx.fillStyle = mg;
      ctx.fill();

      // ridge rim
      ctx.save();
      ctx.shadowColor = edge;
      ctx.shadowBlur = 12;
      ctx.strokeStyle = rgba(edge, far ? 0.22 : 0.48);
      ctx.lineWidth = 2;
      ctx.beginPath();
      points.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.stroke();
      ctx.restore();

      // snow / light facets
      if (!far) {
        ctx.fillStyle = 'rgba(255,255,255,.045)';
        for (let i = 1; i < points.length - 1; i += 3) {
          const [x, y] = points[i];
          ctx.beginPath();
          ctx.moveTo(x, y + 4);
          ctx.lineTo(x + step * 0.5, y + 40 + rnd() * 30);
          ctx.lineTo(x + step, y + 6);
          ctx.closePath();
          ctx.fill();
        }
      }
      const hz = ctx.createLinearGradient(0, H - 130, 0, H);
      hz.addColorStop(0, rgba(theme.fog || col, 0));
      hz.addColorStop(1, rgba(theme.fog || col, 0.55));
      ctx.fillStyle = hz;
      ctx.fillRect(0, H - 130, W, 130);
    }

    return c;
  }

  function drawSun(theme) {
    const c = makeCanvas(1000, 1000);
    const ctx = c.getContext('2d');
    const isMoon = theme.sunType === 'moon';
    const cx = 500;
    const cy = 500;
    const radius = isMoon ? 170 : 230;

    // halo
    const halo = ctx.createRadialGradient(cx, cy, radius * 0.4, cx, cy, 470);
    halo.addColorStop(0, rgba(isMoon ? theme.sunGlow : theme.sun, isMoon ? 0.28 : 0.55));
    halo.addColorStop(0.45, rgba(theme.sunGlow, 0.14));
    halo.addColorStop(1, rgba(theme.sunGlow, 0));
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, 1000, 1000);

    if (isMoon) {
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      const mg = ctx.createRadialGradient(cx - 50, cy - 60, 10, cx, cy, radius);
      mg.addColorStop(0, '#ffffff');
      mg.addColorStop(0.6, theme.sun);
      mg.addColorStop(1, shade(theme.sun, -0.18));
      ctx.fillStyle = mg;
      ctx.fill();

      // craters
      const rnd = seeded(71);
      ctx.fillStyle = 'rgba(90,130,170,.22)';
      for (let i = 0; i < 12; i++) {
        const a = rnd() * Math.PI * 2;
        const d = rnd() * radius * 0.7;
        const r = 8 + rnd() * 32;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, r, 0, Math.PI * 2);
        ctx.fill();
      }
      // ring
      ctx.strokeStyle = rgba(theme.sunGlow, 0.35);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, radius + 18, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      // sun disk
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.clip();
      const sg = ctx.createLinearGradient(0, cy - radius, 0, cy + radius);
      sg.addColorStop(0, theme.sunTop || '#fff2ad');
      sg.addColorStop(0.34, theme.sun || '#ffcf6a');
      sg.addColorStop(0.72, theme.sunBottom || '#ff8a5e');
      sg.addColorStop(1, theme.sunBottom || '#ff2e8a');
      ctx.fillStyle = sg;
      ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

      // retro bands across the visible disc, widening toward the horizon
      ctx.globalCompositeOperation = 'destination-out';
      const bands = 7;
      for (let i = 0; i < bands; i++) {
        const y = cy - radius * 0.64 + i * radius * 0.2;
        const h = 2.6 + i * i * 1.05;
        ctx.fillRect(cx - radius, y, radius * 2, h);
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.restore();

      // hot rim + inner glow
      const rim = ctx.createRadialGradient(cx, cy, radius * 0.82, cx, cy, radius * 1.04);
      rim.addColorStop(0, rgba(theme.sunTop || '#fff2ad', 0));
      rim.addColorStop(0.6, rgba(theme.sunTop || '#fff2ad', 0.26));
      rim.addColorStop(1, rgba(theme.sunTop || '#fff2ad', 0));
      ctx.fillStyle = rim;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.04, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = rgba('#ffffff', 0.34);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();
    }

    return c;
  }

  function drawBuilding(theme, variant) {
    const city = theme.id === 'midnight';
    const rnd = seeded(theme.seed + 2100 + variant * 53);
    const W = 448;
    const H = 960;
    const c = makeCanvas(W, H);
    const ctx = c.getContext('2d');
    const warm = city ? '#ffd8a0' : '#ffcf8c';
    const cool = city ? '#a8e8ff' : '#8ee6ff';
    const neon = [theme.accent, theme.accent2, '#ffb45c', '#ff5b8a'][variant % 4];
    const facadeBase = city ? '#080d15' : '#150d18';
    const facade = shade(facadeBase, (rnd() - 0.5) * 0.12);
    const bodyTop = 26 + Math.floor(rnd() * 80);
    const margin = 18;

    /* facade */
    const g = ctx.createLinearGradient(0, bodyTop, 0, H);
    g.addColorStop(0, shade(facade, 0.16));
    g.addColorStop(0.45, facade);
    g.addColorStop(1, shade(facade, -0.2));
    ctx.fillStyle = g;
    ctx.fillRect(margin, bodyTop, W - margin * 2, H - bodyTop);
    ctx.fillStyle = shade(facade, 0.24);
    ctx.fillRect(margin, bodyTop, 3, H - bodyTop);
    ctx.fillRect(W - margin - 3, bodyTop, 3, H - bodyTop);

    /* roof: parapet, plant boxes, antenna, beacon */
    ctx.fillStyle = shade(facade, 0.3);
    ctx.fillRect(margin - 4, bodyTop - 8, W - margin * 2 + 8, 9);
    ctx.fillStyle = shade(facade, -0.1);
    for (let i = 0; i < 3; i++) {
      const bw = 40 + rnd() * 60;
      ctx.fillRect(40 + rnd() * (W - 160), bodyTop - 26 - rnd() * 14, bw, 20 + rnd() * 10);
    }
    if (variant % 3 === 0) {
      ctx.strokeStyle = 'rgba(150,162,184,.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(W * 0.62, bodyTop - 8);
      ctx.lineTo(W * 0.62, 10);
      ctx.stroke();
      ctx.fillStyle = '#ff445e';
      ctx.fillRect(W * 0.62 - 2.5, 6, 5, 5);
    }

    /* window grid */
    const cols = 12 + (variant % 5);
    const rows = 30 + (variant % 7) * 2;
    const gridW = W - margin * 2 - 20;
    const cellW = gridW / cols;
    const cellH = (H - bodyTop - 210) / rows;

    /* recessed floors */
    for (let r = 0; r <= rows; r += 2) {
      ctx.globalAlpha = 0.16;
      ctx.fillStyle = '#02040a';
      ctx.fillRect(margin + 6, bodyTop + 14 + r * cellH, gridW, Math.max(2, cellH * 0.16));
    }
    ctx.globalAlpha = 1;

    for (let r = 0; r < rows; r++) {
      const officeRow = rnd() > 0.9;
      for (let col = 0; col < cols; col++) {
        const x = margin + 12 + col * cellW;
        const y = bodyTop + 18 + r * cellH;
        const ww = cellW - 4;
        const wh = Math.max(4, cellH - 5);
        const lit = officeRow ? 0.95 : rnd();
        if (lit > 0.58) {
          const tone = rnd() > 0.7 ? cool : warm;
          ctx.globalAlpha = 0.3 + rnd() * 0.55;
          ctx.fillStyle = tone;
          ctx.fillRect(x, y, ww, wh);
          /* window mullions */
          if (ww > 12) {
            ctx.globalAlpha *= 0.55;
            ctx.fillStyle = '#05070d';
            ctx.fillRect(x + ww * 0.5 - 0.7, y, 1.4, wh);
          }
          if (rnd() > 0.86) {
            ctx.globalAlpha = 0.12;
            ctx.fillRect(x - 2, y - 2, ww + 4, wh + 4);
          }
        } else {
          ctx.globalAlpha = 0.22;
          ctx.fillStyle = '#02040a';
          ctx.fillRect(x, y, ww, wh);
          if (rnd() > 0.8) {
            ctx.globalAlpha = 0.1;
            ctx.fillStyle = warm;
            ctx.fillRect(x, y + wh * 0.55, ww, wh * 0.25);
          }
        }
      }
    }
    ctx.globalAlpha = 1;

    /* vertical neon sign */
    if (variant % 2 === 0) {
      const sx = variant % 4 === 0 ? margin + 2 : W - margin - 34;
      ctx.fillStyle = 'rgba(4,6,12,.92)';
      ctx.fillRect(sx, bodyTop + 60, 28, 210);
      ctx.save();
      ctx.shadowColor = neon;
      ctx.shadowBlur = 18;
      ctx.fillStyle = neon;
      for (let i = 0; i < 7; i++) {
        if (rnd() > 0.22) ctx.fillRect(sx + 6, bodyTop + 72 + i * 27, 16, 15);
      }
      ctx.restore();
    }

    /* street-level shopfronts */
    const shopY = H - 165;
    ctx.fillStyle = 'rgba(4,6,11,.96)';
    ctx.fillRect(margin, shopY, W - margin * 2, 165);

    const shops = 5;
    const shopW = (W - margin * 2 - 18) / shops;
    for (let i = 0; i < shops; i++) {
      const sx = margin + 9 + i * shopW;
      const tone = i % 2 ? neon : warm;

      /* recessed frame */
      ctx.fillStyle = 'rgba(10,12,18,.92)';
      ctx.fillRect(sx, shopY + 38, shopW - 6, 120);

      /* lit glass */
      const glass = ctx.createLinearGradient(0, shopY + 44, 0, H - 10);
      glass.addColorStop(0, rgba(tone, 0.5));
      glass.addColorStop(0.45, rgba(tone, 0.16));
      glass.addColorStop(1, rgba(tone, 0.03));
      ctx.fillStyle = glass;
      ctx.fillRect(sx + 4, shopY + 44, shopW - 14, 112);

      /* interior shelves */
      ctx.globalAlpha = 0.22;
      ctx.fillStyle = '#cfe3ff';
      for (let k = 0; k < 3; k++) ctx.fillRect(sx + 8, shopY + 62 + k * 24, shopW - 24, 2);
      ctx.globalAlpha = 1;

      /* doorway */
      ctx.fillStyle = 'rgba(3,5,9,.94)';
      ctx.fillRect(sx + (shopW - 6) * 0.6, shopY + 92, (shopW - 6) * 0.26, 64);

      /* mullions */
      ctx.fillStyle = 'rgba(8,10,16,.9)';
      ctx.fillRect(sx + (shopW - 6) * 0.33, shopY + 44, 2, 112);
      ctx.fillRect(sx + (shopW - 6) * 0.66, shopY + 44, 2, 112);

      /* sign strip */
      ctx.save();
      ctx.shadowColor = tone;
      ctx.shadowBlur = 16;
      ctx.fillStyle = rgba(tone, 0.92);
      ctx.fillRect(sx + 2, shopY + 22, shopW - 8, 5);
      ctx.restore();

      /* awning */
      ctx.fillStyle = rgba(shade(tone, -0.45), 0.95);
      ctx.fillRect(sx + 1, shopY + 30, shopW - 6, 8);

      /* sign lettering blocks */
      ctx.fillStyle = 'rgba(232,242,255,.62)';
      for (let k = 0; k < 4; k++) {
        if ((i + k) % 3) ctx.fillRect(sx + 10 + k * 11, shopY + 11, 7, 3);
      }
    }

    return c;
  }

  function drawCanyonWall(theme, variant) {
    const rnd = seeded(theme.seed + 3300 + variant * 61);
    const W = 512;
    const H = 640;
    const c = makeCanvas(W, H);
    const ctx = c.getContext('2d');
    const base = shade(theme.rockColor || '#331017', (rnd() - 0.4) * 0.2);
    const lit = theme.mountainEdge || '#ff9e50';

    /* silhouette */
    ctx.beginPath();
    ctx.moveTo(-20, H + 20);
    const n = 8;
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const x = -20 + (W + 40) * i / n;
      const y = 70 + rnd() * 150 + Math.sin(i * 1.7 + variant) * 40;
      pts.push([x, y]);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W + 20, H + 20);
    ctx.closePath();

    const g = ctx.createLinearGradient(0, 40, 0, H);
    g.addColorStop(0, shade(base, 0.2));
    g.addColorStop(0.4, base);
    g.addColorStop(1, shade(base, -0.35));
    ctx.fillStyle = g;
    ctx.fill();

    ctx.save();
    ctx.clip();

    /* strata */
    for (let i = 0; i < 14; i++) {
      const y = 80 + i * 38 + rnd() * 12;
      ctx.globalAlpha = 0.12 + rnd() * 0.14;
      ctx.fillStyle = i % 3 === 0 ? shade(base, 0.28) : shade(base, -0.22);
      ctx.fillRect(-20, y, W + 40, 6 + rnd() * 13);
    }

    /* cracks */
    ctx.globalAlpha = 0.35;
    ctx.strokeStyle = '#120608';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 9; i++) {
      let x = rnd() * W;
      let y = 120 + rnd() * 380;
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let k = 0; k < 4; k++) {
        x += (rnd() - 0.5) * 50;
        y += 20 + rnd() * 40;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();

    /* sunlit rim along the crest */
    ctx.globalAlpha = 0.5;
    ctx.strokeStyle = lit;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      if (i === 0) ctx.moveTo(pts[i][0], pts[i][1]);
      else ctx.lineTo(pts[i][0], pts[i][1]);
    }
    ctx.stroke();
    ctx.globalAlpha = 1;

    /* scree at the foot */
    ctx.fillStyle = shade(base, -0.45);
    ctx.beginPath();
    ctx.moveTo(-10, H);
    for (let i = 0; i <= 10; i++) {
      ctx.lineTo(-10 + (W + 20) * i / 10, H - 10 - rnd() * 22);
    }
    ctx.lineTo(W + 10, H);
    ctx.closePath();
    ctx.fill();

    return c;
  }

  /* ── arcade pickup icons ─────────────────────────────── */

  /* One cached 128px badge per collectible. The 3D renderer uses these
     canvases directly as textures, the 2D fallback draws them to screen. */
  function drawPickup(type) {
    const c = makeCanvas(128, 128);
    const x = c.getContext('2d');
    const cfg = (typeof Track !== 'undefined' && Track.PICKUP_TYPES && Track.PICKUP_TYPES[type]) || {};
    const col = cfg.color || (type === 'checkpoint' ? '#ffc25c' : '#35e8ff');
    const rgb = hexToRgb(col);
    const rgba = (a) => `rgba(${rgb.r},${rgb.g},${rgb.b},${a})`;
    const cx = 64;
    const cy = 64;

    x.clearRect(0, 0, 128, 128);
    x.lineCap = 'round';
    x.lineJoin = 'round';

    /* soft halo shared by every badge */
    const halo = x.createRadialGradient(cx, cy, 2, cx, cy, 62);
    halo.addColorStop(0, rgba(0.5));
    halo.addColorStop(0.48, rgba(0.15));
    halo.addColorStop(1, rgba(0));
    x.fillStyle = halo;
    x.fillRect(0, 0, 128, 128);

    x.shadowColor = col;
    x.shadowBlur = 22;
    x.strokeStyle = rgba(0.95);
    x.lineWidth = 6;

    if (type === 'checkpoint') {
      x.fillStyle = rgba(0.16);
      x.fillRect(6, 42, 116, 44);
      x.strokeRect(6, 42, 116, 44);
      x.lineWidth = 5;
      x.beginPath();
      x.moveTo(12, 30); x.lineTo(12, 98);
      x.moveTo(116, 30); x.lineTo(116, 98);
      x.stroke();
      x.fillStyle = '#fff';
      x.shadowBlur = 14;
      x.fillRect(10, 60, 108, 7);
      x.fillRect(10, 74, 108, 3);
      return c;
    }

    /* coin-like rim */
    x.beginPath();
    x.arc(cx, cy, 40, 0, Math.PI * 2);
    x.fillStyle = rgba(0.13);
    x.fill();
    x.stroke();

    x.lineWidth = 2;
    x.strokeStyle = rgba(0.5);
    x.beginPath();
    x.arc(cx, cy, 31, 0, Math.PI * 2);
    x.stroke();

    x.shadowBlur = 16;
    x.fillStyle = '#ffffff';
    x.strokeStyle = '#ffffff';
    x.textAlign = 'center';
    x.textBaseline = 'middle';

    switch (type) {
      case 'ring': {
        x.lineWidth = 9;
        x.strokeStyle = rgba(1);
        x.beginPath();
        x.arc(cx, cy, 22, 0, Math.PI * 2);
        x.stroke();
        x.lineWidth = 3;
        x.strokeStyle = '#fff';
        x.beginPath();
        x.arc(cx, cy, 22, -1.1, 0.45);
        x.stroke();
        x.fillStyle = rgba(0.9);
        x.beginPath();
        x.arc(cx, cy, 7, 0, Math.PI * 2);
        x.fill();
        break;
      }
      case 'nitro': {
        x.font = 'bold 27px "Segoe UI", sans-serif';
        x.fillText('N₂O', cx, cy + 1);
        x.lineWidth = 4;
        x.beginPath();
        x.moveTo(40, 82); x.lineTo(88, 82);
        x.stroke();
        break;
      }
      case 'clock': {
        x.lineWidth = 5;
        x.beginPath();
        x.moveTo(cx, cy); x.lineTo(cx, cy - 20);
        x.moveTo(cx, cy); x.lineTo(cx + 15, cy + 8);
        x.stroke();
        x.fillStyle = '#fff';
        x.beginPath();
        x.arc(cx, cy, 4, 0, Math.PI * 2);
        x.fill();
        break;
      }
      case 'shield': {
        x.lineWidth = 5;
        x.beginPath();
        x.moveTo(cx, 40);
        x.lineTo(86, 52);
        x.lineTo(84, 76);
        x.quadraticCurveTo(80, 92, cx, 100);
        x.quadraticCurveTo(48, 92, 44, 76);
        x.lineTo(42, 52);
        x.closePath();
        x.stroke();
        x.font = 'bold 24px "Segoe UI", sans-serif';
        x.fillText('✓', cx, cy + 6);
        break;
      }
      case 'magnet': {
        x.lineWidth = 10;
        x.strokeStyle = rgba(1);
        x.beginPath();
        x.arc(cx, cy + 4, 22, Math.PI, 0);
        x.stroke();
        x.lineWidth = 9;
        x.beginPath();
        x.moveTo(42, cy + 4); x.lineTo(42, cy + 20);
        x.moveTo(86, cy + 4); x.lineTo(86, cy + 20);
        x.stroke();
        x.fillStyle = '#fff';
        x.fillRect(36, 82, 12, 8);
        x.fillRect(80, 82, 12, 8);
        break;
      }
      case 'hazard': {
        x.lineWidth = 5;
        x.beginPath();
        x.moveTo(cx, 38);
        x.lineTo(92, 94);
        x.lineTo(36, 94);
        x.closePath();
        x.stroke();
        x.font = 'bold 34px "Segoe UI", sans-serif';
        x.fillText('!', cx, cy + 12);
        break;
      }
      default: {
        x.font = 'bold 30px "Segoe UI", sans-serif';
        x.fillText('★', cx, cy + 2);
      }
    }
    return c;
  }

  function getPickup(type) {
    const key = `pickup:${type}`;
    if (cache.has(key)) return cache.get(key);
    const c = drawPickup(type);
    cache.set(key, c);
    return c;
  }

  /* ── public API ──────────────────────────────────────── */

  function getProp(trackId, type, variant = 0, theme) {
    const key = `prop:${trackId}:${type}:${variant}`;
    if (cache.has(key)) return cache.get(key);
    let c;
    switch (type) {
      case 'palm': c = drawPalm(theme); break;
      case 'billboard': c = drawBillboard(theme, variant); break;
      case 'pylon': c = drawPylon(theme); break;
      case 'rock': c = drawRock(theme); break;
      case 'cactus': c = drawCactus(theme); break;
      case 'chevron': c = drawChevron(theme, variant % 2 === 0 ? 1 : -1); break;
      case 'gate': c = drawGate(theme); break;
      case 'building': c = drawBuilding(theme, variant); break;
      case 'canyon': c = drawCanyonWall(theme, variant); break;
      default: c = drawPylon(theme);
    }
    cache.set(key, c);
    return c;
  }

  function getSkyline(theme, layer) {
    const key = `skyline:${theme.id}:${layer}`;
    if (!cache.has(key)) cache.set(key, drawSkyline(theme, layer));
    return cache.get(key);
  }

  function getSun(theme) {
    const key = `sun:${theme.id}`;
    if (!cache.has(key)) cache.set(key, drawSun(theme));
    return cache.get(key);
  }

  return { getCar, getProp, getSkyline, getSun, getPickup };
})();
