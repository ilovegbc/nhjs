/* ═══════════════════════════════════════════════════════════
   NEON APEX — Procedural Audio Engine
   All engine notes, SFX and the synthwave soundtrack are
   synthesized live with the Web Audio API. No audio files.
   ═══════════════════════════════════════════════════════════ */

const AudioEngine = (() => {
  let ctx = null;
  let master = null;
  let sfxBus = null;
  let musicBus = null;
  let engineBus = null;
  let musicDelay = null;
  let noiseBuffer = null;

  let engine = null;
  let muted = false;
  let ducked = false;

  const music = {
    running: false,
    timer: null,
    nextTime: 0,
    step: 0,
    bar: 0
  };

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);

  function makeNoiseBuffer() {
    const len = Math.floor(ctx.sampleRate * 2);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = 0.92 * last + 0.08 * white;
      data[i] = last * 2.2;
    }
    return buf;
  }

  function init() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();

    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.9;
    master.connect(ctx.destination);

    sfxBus = ctx.createGain();
    sfxBus.gain.value = 0.9;
    sfxBus.connect(master);

    musicBus = ctx.createGain();
    musicBus.gain.value = 0.5;
    musicBus.connect(master);

    engineBus = ctx.createGain();
    engineBus.gain.value = 0.85;
    engineBus.connect(master);

    // A little stereo-ish echo for the arpeggios.
    musicDelay = ctx.createDelay(1.5);
    musicDelay.delayTime.value = 0.32;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.32;
    const wet = ctx.createGain();
    wet.gain.value = 0.22;
    const damp = ctx.createBiquadFilter();
    damp.type = 'lowpass';
    damp.frequency.value = 2400;
    musicBus.connect(musicDelay);
    musicDelay.connect(damp);
    damp.connect(feedback);
    feedback.connect(musicDelay);
    damp.connect(wet);
    wet.connect(master);

    noiseBuffer = makeNoiseBuffer();
  }

  function unlock() {
    init();
    if (ctx && ctx.state === 'suspended') ctx.resume();
  }

  function setMuted(value) {
    muted = !!value;
    if (master) master.gain.setTargetAtTime(muted ? 0 : 0.9, ctx.currentTime, 0.05);
  }

  function toggleMuted() {
    setMuted(!muted);
    return muted;
  }

  /* ── engine drone ────────────────────────────────────── */

  function startEngine() {
    if (!ctx) return;
    if (engine) return;

    const now = ctx.currentTime;
    const gain = ctx.createGain();
    gain.gain.value = 0;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 600;
    filter.Q.value = 4;

    const o1 = ctx.createOscillator();
    o1.type = 'sawtooth';
    o1.frequency.value = 58;

    const o2 = ctx.createOscillator();
    o2.type = 'sawtooth';
    o2.frequency.value = 58;
    o2.detune.value = 11;

    const sub = ctx.createOscillator();
    sub.type = 'triangle';
    sub.frequency.value = 29;

    const subGain = ctx.createGain();
    subGain.gain.value = 0.55;

    o1.connect(filter);
    o2.connect(filter);
    sub.connect(subGain);
    subGain.connect(filter);
    filter.connect(gain);
    gain.connect(engineBus);

    // gentle wobble for a combustion feel
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 7.5;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 16;
    lfo.connect(lfoGain);
    lfoGain.connect(o1.frequency);
    lfoGain.connect(o2.frequency);

    // wind
    const wind = ctx.createBufferSource();
    wind.buffer = noiseBuffer;
    wind.loop = true;
    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.value = 750;
    windFilter.Q.value = 0.7;
    const windGain = ctx.createGain();
    windGain.gain.value = 0;
    wind.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(engineBus);

    // tire squeal
    const skid = ctx.createBufferSource();
    skid.buffer = noiseBuffer;
    skid.loop = true;
    const skidFilter = ctx.createBiquadFilter();
    skidFilter.type = 'bandpass';
    skidFilter.frequency.value = 1900;
    skidFilter.Q.value = 6;
    const skidGain = ctx.createGain();
    skidGain.gain.value = 0;
    skid.connect(skidFilter);
    skidFilter.connect(skidGain);
    skidGain.connect(engineBus);

    // boost rush
    const boost = ctx.createBufferSource();
    boost.buffer = noiseBuffer;
    boost.loop = true;
    const boostFilter = ctx.createBiquadFilter();
    boostFilter.type = 'highpass';
    boostFilter.frequency.value = 2200;
    const boostGain = ctx.createGain();
    boostGain.gain.value = 0;
    boost.connect(boostFilter);
    boostFilter.connect(boostGain);
    boostGain.connect(engineBus);

    [o1, o2, sub, lfo, wind, skid, boost].forEach((node) => {
      if (node.start) node.start(now);
    });

    engine = { o1, o2, sub, filter, gain, windGain, skidGain, boostGain };
  }

  function setEngine(ratio = 0, throttle = false, boost = false, drifting = false, offroad = false) {
    if (!ctx || !engine) return;
    const t = ctx.currentTime;
    const r = clamp(ratio, 0, 1.6);

    // Fake gearbox: the pitch climbs then drops as gears change.
    const geared = r * 5.2;
    const gear = Math.min(5, Math.floor(geared));
    const gearPos = geared - gear;
    const rpm = 0.24 + gearPos * 0.76;

    const base = 48 + rpm * 116 + gear * 3.5 + (boost ? 12 : 0);
    engine.o1.frequency.setTargetAtTime(base, t, 0.035);
    engine.o2.frequency.setTargetAtTime(base * 1.008, t, 0.035);
    engine.sub.frequency.setTargetAtTime(base * 0.5, t, 0.035);
    engine.filter.frequency.setTargetAtTime(
      240 + rpm * 1500 + (throttle ? 420 : 0) + (boost ? 1100 : 0),
      t, 0.06
    );

    const load = 0.03 + (throttle ? 0.028 : 0.006) + rpm * 0.012 + (boost ? 0.018 : 0);
    engine.gain.gain.setTargetAtTime(load, t, 0.1);

    engine.windGain.gain.setTargetAtTime(clamp(r * r * 0.075, 0, 0.09), t, 0.12);
    engine.skidGain.gain.setTargetAtTime(
      drifting ? 0.032 : (offroad ? 0.024 : 0),
      t, drifting ? 0.05 : 0.16
    );
    engine.boostGain.gain.setTargetAtTime(boost ? 0.055 : 0, t, 0.1);
  }

  function stopEngine() {
    if (!engine) return;
    const t = ctx.currentTime;
    const { gain, windGain, skidGain, boostGain } = engine;
    [gain, windGain, skidGain, boostGain].forEach((g) => {
      g.gain.cancelScheduledValues(t);
      g.gain.setTargetAtTime(0, t, 0.12);
    });
    const old = engine;
    engine = null;
    setTimeout(() => {
      try {
        old.o1.stop();
        old.o2.stop();
        old.sub.stop();
      } catch (e) { /* already stopped */ }
    }, 500);
  }

  function setDucked(value) {
    ducked = !!value;
    if (!ctx) return;
    const t = ctx.currentTime;
    if (musicBus) musicBus.gain.setTargetAtTime(ducked ? 0.14 : 0.5, t, 0.2);
    if (engineBus) engineBus.gain.setTargetAtTime(ducked ? 0.25 : 0.85, t, 0.2);
  }

  /* ── tiny synth helpers ──────────────────────────────── */

  function tone({ freq = 440, type = 'sine', dur = 0.15, vol = 0.1, when = 0, attack = 0.005, dest = sfxBus, slide = null, filter = null }) {
    if (!ctx) return;
    const t = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slide), t + dur);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    let last = osc;
    if (filter) {
      const f = ctx.createBiquadFilter();
      f.type = filter.type || 'lowpass';
      f.frequency.value = filter.freq || 900;
      f.Q.value = filter.q || 0.7;
      osc.connect(f);
      last = f;
    }
    last.connect(g);
    g.connect(dest || sfxBus);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  function noiseBurst({ dur = 0.2, vol = 0.12, when = 0, type = 'lowpass', freq = 1000, q = 0.8, dest = sfxBus }) {
    if (!ctx) return;
    const t = ctx.currentTime + when;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f);
    f.connect(g);
    g.connect(dest || sfxBus);
    src.start(t);
    src.stop(t + dur + 0.05);
  }

  /* ── game SFX ────────────────────────────────────────── */

  function sfx(name) {
    if (!ctx) return;
    switch (name) {
      case 'beep':
        tone({ freq: 520, type: 'square', dur: 0.13, vol: 0.055, filter: { freq: 2200 } });
        break;
      case 'go':
        tone({ freq: 1040, type: 'sawtooth', dur: 0.55, vol: 0.075, filter: { freq: 2800 } });
        tone({ freq: 1560, type: 'triangle', dur: 0.4, vol: 0.04, when: 0.03 });
        break;
      case 'crash':
        noiseBurst({ dur: 0.32, vol: 0.22, type: 'lowpass', freq: 700 });
        tone({ freq: 95, type: 'sine', dur: 0.35, vol: 0.22, slide: 32 });
        tone({ freq: 240, type: 'square', dur: 0.12, vol: 0.07, slide: 90 });
        break;
      case 'boost':
        noiseBurst({ dur: 0.6, vol: 0.1, type: 'bandpass', freq: 1800, q: 0.8 });
        tone({ freq: 180, type: 'sawtooth', dur: 0.55, vol: 0.045, slide: 880, filter: { freq: 1600 } });
        break;
      case 'empty':
        tone({ freq: 150, type: 'square', dur: 0.07, vol: 0.04 });
        tone({ freq: 110, type: 'square', dur: 0.09, vol: 0.04, when: 0.08 });
        break;
      case 'lap':
        tone({ freq: 740, type: 'triangle', dur: 0.18, vol: 0.08 });
        tone({ freq: 1110, type: 'triangle', dur: 0.3, vol: 0.075, when: 0.1 });
        break;
      case 'finish':
        [523, 659, 784, 1046, 1318].forEach((f, i) => {
          tone({ freq: f, type: 'triangle', dur: 0.5, vol: 0.08, when: i * 0.11 });
        });
        noiseBurst({ dur: 0.8, vol: 0.04, type: 'highpass', freq: 3000, when: 0.1 });
        break;
      case 'record':
        [880, 1174, 1568, 2093].forEach((f, i) => {
          tone({ freq: f, type: 'sine', dur: 0.35, vol: 0.05, when: i * 0.09 });
        });
        break;
      case 'click':
        tone({ freq: 1350, type: 'sine', dur: 0.04, vol: 0.035 });
        break;
      case 'start':
        tone({ freq: 120, type: 'sawtooth', dur: 0.8, vol: 0.04, slide: 420, filter: { freq: 1200 } });
        break;
      case 'drift':
        noiseBurst({ dur: 0.18, vol: 0.05, type: 'bandpass', freq: 1600, q: 3 });
        break;
      /* ── arcade SFX ─────────────────────────────────── */
      case 'pickup':
        tone({ freq: 880, type: 'sine', dur: 0.12, vol: 0.055 });
        tone({ freq: 1320, type: 'triangle', dur: 0.16, vol: 0.045, when: 0.055 });
        break;
      case 'combo':
        [1046, 1318, 1568].forEach((f, i) => {
          tone({ freq: f, type: 'sine', dur: 0.18, vol: 0.05, when: i * 0.055 });
        });
        break;
      case 'powerup':
        tone({ freq: 330, type: 'sawtooth', dur: 0.42, vol: 0.05, slide: 990, filter: { freq: 2200 } });
        tone({ freq: 1568, type: 'triangle', dur: 0.22, vol: 0.04, when: 0.1 });
        break;
      case 'hazard':
        noiseBurst({ dur: 0.24, vol: 0.14, type: 'lowpass', freq: 520 });
        tone({ freq: 150, type: 'square', dur: 0.22, vol: 0.09, slide: 60 });
        break;
      case 'checkpoint':
        tone({ freq: 784, type: 'triangle', dur: 0.16, vol: 0.06 });
        tone({ freq: 1175, type: 'triangle', dur: 0.26, vol: 0.055, when: 0.09 });
        break;
      case 'mission':
        [659, 880, 1174, 1568].forEach((f, i) => {
          tone({ freq: f, type: 'sine', dur: 0.28, vol: 0.05, when: i * 0.075 });
        });
        break;
      case 'timeup':
        tone({ freq: 440, type: 'sawtooth', dur: 0.7, vol: 0.08, slide: 110, filter: { freq: 1100 } });
        break;
      default:
        break;
    }
  }

  /* ── synthwave soundtrack ────────────────────────────── */

  const BPM = 104;
  const STEP = 60 / BPM / 4;
  const CHORDS = [
    { root: 45, notes: [57, 60, 64, 69] },   // Am
    { root: 41, notes: [53, 57, 60, 65] },   // F
    { root: 48, notes: [55, 60, 64, 67] },   // C
    { root: 43, notes: [55, 59, 62, 67] }    // G
  ];
  const ARP_PATTERN = [0, 1, 2, 3, 2, 1, 3, 2, 0, 2, 1, 3, 2, 1, 3, 2];

  function padNote(freq, t, dur, vol) {
    for (let d = -7; d <= 7; d += 14) {
      const o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = freq;
      o.detune.value = d;
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.setValueAtTime(700, t);
      f.frequency.linearRampToValueAtTime(1500, t + dur * 0.35);
      f.frequency.linearRampToValueAtTime(600, t + dur);
      f.Q.value = 2;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.45);
      g.gain.setValueAtTime(vol, t + dur * 0.6);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(f);
      f.connect(g);
      g.connect(musicBus);
      o.start(t);
      o.stop(t + dur + 0.05);
    }
  }

  function scheduleStep(step, time, barIndex) {
    const chord = CHORDS[barIndex % 4];
    const t = time;
    const barStep = step % 16;

    // pads, one chord per bar
    if (barStep === 0) {
      chord.notes.forEach((n, i) => {
        padNote(midi(n), t, 3.4, i === 0 ? 0.018 : 0.012);
      });
    }

    // bass groove
    if (barStep === 0 || barStep === 3 || barStep === 6 || barStep === 8 || barStep === 11 || barStep === 14) {
      const octave = (barStep === 6 || barStep === 14) ? 12 : 0;
      const f = midi(chord.root - 12 + octave);
      const o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = f;
      const flt = ctx.createBiquadFilter();
      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(280, t);
      flt.frequency.exponentialRampToValueAtTime(720, t + 0.05);
      flt.frequency.exponentialRampToValueAtTime(240, t + 0.16);
      flt.Q.value = 4;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.075, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
      o.connect(flt);
      flt.connect(g);
      g.connect(musicBus);
      o.start(t);
      o.stop(t + 0.24);
    }

    // arpeggio
    const ni = ARP_PATTERN[barStep];
    const note = chord.notes[ni] + 12;
    const f = midi(note);
    const when = Math.max(0, t - ctx.currentTime);
    tone({
      freq: f,
      type: 'triangle',
      dur: 0.17,
      vol: 0.018,
      when,
      dest: musicDelay
    });
    // a soft octave sparkle every other step
    if (barStep % 4 === 2) {
      tone({ freq: f * 2, type: 'sine', dur: 0.22, vol: 0.008, when, dest: musicDelay });
    }

    // drums
    if (barStep === 0 || barStep === 8 || (barStep === 14 && barIndex % 2 === 1)) {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(135, t);
      o.frequency.exponentialRampToValueAtTime(42, t + 0.15);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.27, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      o.connect(g);
      g.connect(musicBus);
      o.start(t);
      o.stop(t + 0.26);
    }

    if (barStep === 4 || barStep === 12) {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer;
      src.loop = true;
      const f2 = ctx.createBiquadFilter();
      f2.type = 'bandpass';
      f2.frequency.value = 1800;
      f2.Q.value = 1.4;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.095, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
      src.connect(f2);
      f2.connect(g);
      g.connect(musicBus);
      src.start(t);
      src.stop(t + 0.16);
    }

    if (barStep % 2 === 1) {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer;
      src.loop = true;
      const f2 = ctx.createBiquadFilter();
      f2.type = 'highpass';
      f2.frequency.value = 7000;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.018, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
      src.connect(f2);
      f2.connect(g);
      g.connect(musicBus);
      src.start(t);
      src.stop(t + 0.06);
    }
  }

  function scheduler() {
    if (!ctx || !music.running) return;
    while (music.nextTime < ctx.currentTime + 0.22) {
      scheduleStep(music.step % 16, music.nextTime, music.bar);
      music.nextTime += STEP;
      music.step++;
      if (music.step % 16 === 0) music.bar++;
    }
  }

  function startMusic() {
    if (!ctx || music.running) return;
    music.running = true;
    music.step = 0;
    music.bar = 0;
    music.nextTime = ctx.currentTime + 0.12;
    music.timer = setInterval(scheduler, 50);
    scheduler();
  }

  function stopMusic() {
    music.running = false;
    if (music.timer) clearInterval(music.timer);
    music.timer = null;
  }

  return {
    init,
    unlock,
    sfx,
    startEngine,
    stopEngine,
    setEngine,
    startMusic,
    stopMusic,
    setDucked,
    setMuted,
    toggleMuted,
    get muted() { return muted; },
    get ready() { return !!ctx; }
  };
})();
