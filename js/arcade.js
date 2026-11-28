/* ═══════════════════════════════════════════════════════════
   NEON APEX — Arcade Layer
   Collectible trails, combo scoring, random challenges, pick-up
   buffs, checkpoint time attacks and the arcade HUD.
   Requires Track (MODES / PICKUP_TYPES / buildArcadeLayout) and
   Sprites.getPickup(); runs on top of the classic race loop.
   ═══════════════════════════════════════════════════════════ */

const Arcade = (() => {
  'use strict';

  const mod = (n, m) => ((n % m) + m) % m;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, p) => a + (b - a) * p;
  const $ = (id) => document.getElementById(id);

  const MISSION_POOL = [
    { id: 'rings', label: '收集 12 个能量环', goal: 12, get: (s, st) => st.rings },
    { id: 'combo', label: '连击达到 6', goal: 6, get: (s, st) => st.maxCombo },
    {
      id: 'drift', label: '单次漂移 2.5 秒', goal: 2.5,
      get: (s, st) => st.maxDriftHold, fmt: (v) => v.toFixed(1) + 's'
    },
    { id: 'speed', label: '时速突破 300 KM/H', goal: 300, get: (s, st) => st.maxSpeedKmh },
    {
      id: 'boost', label: '氮气累计 5 秒', goal: 5,
      get: (s, st) => st.boostTime, fmt: (v) => v.toFixed(1) + 's'
    },
    { id: 'overtake', label: '超越 3 台对手', goal: 3, get: (s, st) => st.overtakes },
    { id: 'clean', label: '零碰撞跑完 1 圈', goal: 1, get: (s, st) => st.cleanLaps }
  ];

  const noop = () => {};
  const hooks = {
    popup: noop,
    flash: noop,
    sfx: noop,
    burst: noop,
    onTimeUp: noop
  };

  const st = {
    active: false,
    finished: false,
    modeId: 'gp',
    mode: null,
    track: null,
    pickups: [],
    checkpoints: [],
    missions: [],
    score: 0,
    combo: 0,
    maxCombo: 0,
    comboTimer: 0,
    rings: 0,
    hazards: 0,
    buffs: { shield: 0, magnet: 0 },
    timeLeft: 0,
    timeMax: 34,
    timeup: false,
    cpPassed: 0,
    lap: 1,
    prevCarZ: 0,
    bestPlace: 7,
    overtakes: 0,
    boostTime: 0,
    driftHold: 0,
    maxDriftHold: 0,
    maxSpeedKmh: 0,
    lapCollisions: 0,
    cleanLaps: 0,
    summary: null,
    hudClock: -10,
    dom: null,
    missionCache: '',
    buffCache: ''
  };

  function init(customHooks) {
    Object.assign(hooks, customHooks || {});
    st.dom = {
      arcadeHud: $('arcade-hud'),
      arcMode: $('arc-mode'),
      arcMissionCount: $('arc-mission-count'),
      arcScore: $('arc-score'),
      arcCombo: $('arc-combo'),
      arcComboFill: $('arc-combo-fill'),
      arcGoalLabel: $('arc-goal-label'),
      arcGoalFill: $('arc-goal-fill'),
      arcBuffs: $('arc-buffs'),
      arcMissions: $('arc-missions')
    };
    updateHUD(true);
  }

  function pickMissions() {
    const pool = MISSION_POOL.slice();
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = pool[i];
      pool[i] = pool[j];
      pool[j] = t;
    }
    return pool.slice(0, 3).map((m) => Object.assign({}, m, { done: false, value: 0 }));
  }

  function comboMult() {
    return Math.min(5, 1 + Math.floor(st.combo / 3) * 0.5);
  }

  function addScore(n) {
    if (!st.active || st.finished) return;
    st.score = Math.max(0, st.score + Math.round(n));
  }

  function breakCombo(silent) {
    if (st.combo >= 3 && !silent) {
      hooks.popup('连击中断', `${st.combo} COMBO LOST`, 'pink');
    }
    st.combo = 0;
    st.comboTimer = 0;
  }

  function reset(modeId, track, layout) {
    st.modeId = modeId;
    st.mode = Track.MODES.find((m) => m.id === modeId) || Track.MODES[0];
    st.active = modeId !== 'gp';
    st.finished = false;
    st.track = track;
    st.pickups = layout.items;
    st.checkpoints = layout.checkpoints;
    st.missions = pickMissions();
    st.score = 0;
    st.combo = 0;
    st.maxCombo = 0;
    st.comboTimer = 0;
    st.rings = 0;
    st.hazards = 0;
    st.buffs.shield = 0;
    st.buffs.magnet = 0;
    st.timeMax = st.mode.startTime || 34;
    st.timeLeft = st.timeMax;
    st.timeup = false;
    st.cpPassed = 0;
    st.lap = 1;
    st.prevCarZ = mod(Track.PLAYER_Z, track.length);
    st.bestPlace = 7;
    st.overtakes = 0;
    st.boostTime = 0;
    st.driftHold = 0;
    st.maxDriftHold = 0;
    st.maxSpeedKmh = 0;
    st.lapCollisions = 0;
    st.cleanLaps = 0;
    st.summary = null;
    st.missionCache = '';
    st.buffCache = '';
    st.hudClock = -10;
    updateHUD(true);
  }

  function stop() {
    st.active = false;
    if (st.dom && st.dom.arcadeHud) st.dom.arcadeHud.classList.add('hidden');
  }

  function applyPickup(item, state) {
    const cfg = Track.PICKUP_TYPES[item.type];

    if (item.type === 'hazard') {
      state.speed *= 0.82;
      addScore(cfg.score);
      st.hazards++;
      breakCombo(true);
      hooks.flash('#ff3b5c', 0.24);
      hooks.sfx('hazard');
      hooks.popup('路障 -250', 'COMBO BREAK', 'pink');
      hooks.burst('hazard');
      return;
    }

    if (item.type === 'ring') {
      st.rings++;
      st.combo++;
      st.maxCombo = Math.max(st.maxCombo, st.combo);
      st.comboTimer = 3.4;
      const mult = comboMult();
      addScore(cfg.score * mult);
      state.nitro = Math.min(100, state.nitro + cfg.nitro);
      if (st.combo % 5 === 0) {
        hooks.sfx('combo');
        hooks.popup(`${st.combo} 连击`, `x${mult.toFixed(1)} 分数倍率`, 'cyan');
      } else {
        hooks.sfx('pickup');
      }
      hooks.burst('pickup');
      return;
    }

    addScore(cfg.score);
    if (cfg.nitro) state.nitro = Math.min(100, state.nitro + cfg.nitro);
    if (cfg.time) {
      if (st.modeId === 'rush') {
        st.timeLeft += cfg.time;
        st.timeMax = Math.max(st.timeMax, st.timeLeft);
      } else {
        addScore(cfg.score); // time chips are pure score outside TIME RUSH
      }
    }
    if (cfg.buff) st.buffs[cfg.buff] = cfg.duration;
    const sub = st.modeId === 'rush' && cfg.time
      ? `+${cfg.time}S · +${cfg.score} PTS`
      : `+${cfg.score} PTS`;
    hooks.sfx('powerup');
    hooks.popup(cfg.label, sub, item.type === 'magnet' ? 'green' : 'amber');
    hooks.burst('powerup');
  }

  function update(state, dt) {
    if (!st.active || st.finished || !state.track) return;
    const len = state.track.length;
    const prev = st.prevCarZ;
    const carZ = mod(state.position + Track.PLAYER_Z, len);
    let travelled = mod(carZ - prev, len);
    if (travelled > len * 0.5) travelled = 0;
    st.prevCarZ = carZ;

    /* new lap: respawn the whole trail and reset checkpoints */
    if (state.lap !== st.lap) {
      st.lap = state.lap;
      if (st.lapCollisions === 0) st.cleanLaps++;
      st.lapCollisions = 0;
      for (const it of st.pickups) it.taken = false;
      for (const cp of st.checkpoints) cp.passed = false;
      st.cpPassed = 0;
    }

    /* buff / combo timers */
    if (st.buffs.shield > 0) st.buffs.shield = Math.max(0, st.buffs.shield - dt);
    if (st.buffs.magnet > 0) st.buffs.magnet = Math.max(0, st.buffs.magnet - dt);
    if (st.comboTimer > 0) {
      st.comboTimer -= dt;
      if (st.comboTimer <= 0) breakCombo(false);
    }

    /* running stats for the challenge cards */
    if (state.boosting) st.boostTime += dt;
    if (state.drifting) {
      st.driftHold += dt;
      st.maxDriftHold = Math.max(st.maxDriftHold, st.driftHold);
    } else {
      st.driftHold = 0;
    }
    st.maxSpeedKmh = Math.max(st.maxSpeedKmh, state.speedKmh || 0);
    st.bestPlace = Math.min(st.bestPlace, state.place || 7);
    st.overtakes = Math.max(0, 7 - st.bestPlace);

    /* TIME RUSH: countdown and checkpoint gates */
    if (st.modeId === 'rush' && state.mode === 'racing') {
      st.timeLeft = Math.max(0, st.timeLeft - dt);
      if (st.timeLeft <= 0 && !st.timeup) {
        st.timeup = true;
        hooks.sfx('timeup');
        hooks.flash('#ff4b5c', 0.5);
        hooks.popup('时间耗尽', 'TIME UP', 'pink');
        hooks.onTimeUp();
        return;
      }
      if (travelled > 0) {
        for (const cp of st.checkpoints) {
          if (cp.passed) continue;
          if (mod(cp.z - prev, len) > travelled) continue;
          cp.passed = true;
          st.cpPassed++;
          st.timeLeft += st.mode.cpBonus;
          st.timeMax = Math.max(st.timeMax, st.timeLeft);
          addScore(300);
          hooks.sfx('checkpoint');
          hooks.popup(`CHECKPOINT +${st.mode.cpBonus}S`, `${cp.id} / ${st.checkpoints.length}`, 'amber');
          hooks.burst('checkpoint');
        }
      }
    }

    /* collectibles — swept collision so no item can be skipped at high fps */
    if (travelled > 0) {
      const magnet = st.buffs.magnet > 0;
      for (const it of st.pickups) {
        if (it.taken) continue;
        if (mod(it.z - prev, len) > travelled) continue;
        const radius = it.type === 'hazard' ? 0.34 : (magnet ? 1.15 : 0.4);
        if (Math.abs(it.lane - state.playerX) > radius) continue;
        it.taken = true;
        applyPickup(it, state);
      }
    }

    /* challenges */
    for (const m of st.missions) {
      if (m.done) continue;
      m.value = m.get(state, st);
      if (m.value >= m.goal) {
        m.done = true;
        addScore(1200);
        hooks.sfx('mission');
        hooks.popup('挑战完成 +1200', m.label, 'amber');
        hooks.burst('mission');
      }
    }

    updateHUD(false);
  }

  function finish() {
    if (!st.active || st.finished) return st.summary;
    if (st.modeId === 'hunt' && st.rings >= (st.mode.goal || 24)) {
      addScore(3000);
      hooks.popup('目标达成 +3000', 'HUNT COMPLETE', 'cyan');
    }
    if (st.modeId === 'rush') addScore(Math.round(st.timeLeft * 200));
    st.finished = true;
    const score = st.score;
    const grade = score >= 14000 ? 'S' : score >= 9000 ? 'A' : score >= 5000 ? 'B' : 'C';
    st.summary = {
      score,
      grade,
      rings: st.rings,
      maxCombo: st.maxCombo,
      missionsDone: st.missions.filter((m) => m.done).length,
      missionsTotal: st.missions.length,
      timeLeft: st.timeLeft,
      timeup: st.timeup,
      hazards: st.hazards
    };
    return st.summary;
  }

  function hasShield() { return st.active && st.buffs.shield > 0; }
  function onCollision() {
    if (!st.active || st.finished) return;
    st.lapCollisions++;
    breakCombo(true);
  }
  function onShieldBlock() {
    if (!st.active) return;
    st.buffs.shield = 0;
    hooks.sfx('powerup');
    hooks.popup('护盾抵挡', 'NO DAMAGE', 'green');
    hooks.burst('powerup');
  }

  /* ── HUD ─────────────────────────────────────────────── */

  function updateHUD(force) {
    const d = st.dom;
    if (!d || !d.arcadeHud) return;
    d.arcadeHud.classList.toggle('hidden', !st.active);
    if (!st.active) return;
    const now = performance.now() / 1000;
    if (!force && now - st.hudClock < 0.08) return;
    st.hudClock = now;

    d.arcMode.textContent = `${st.mode.name} · ${st.mode.cn}`;
    if (d.arcMissionCount) {
      d.arcMissionCount.textContent =
        `挑战 ${st.missions.filter((m) => m.done).length}/${st.missions.length}`;
    }
    d.arcScore.textContent = st.score.toLocaleString('en-US');
    d.arcCombo.textContent = st.combo > 0
      ? `x${comboMult().toFixed(1)} · ${st.combo} 连`
      : 'x1.0 · 等待连击';
    d.arcComboFill.style.width = clamp((st.comboTimer / 3.4) * 100, 0, 100) + '%';

    if (st.modeId === 'rush') {
      d.arcGoalLabel.textContent = `TIME ${st.timeLeft.toFixed(1)}s · CP ${st.cpPassed}/${st.checkpoints.length}`;
      const pct = clamp((st.timeLeft / Math.max(1, st.timeMax)) * 100, 0, 100);
      d.arcGoalFill.style.width = pct + '%';
      d.arcGoalFill.classList.toggle('danger', st.timeLeft < 8);
    } else {
      const goal = st.mode.goal || 24;
      d.arcGoalLabel.textContent = `RINGS ${Math.min(st.rings, 99)}/${goal} · SCORE ${st.score.toLocaleString('en-US')}`;
      d.arcGoalFill.style.width = clamp((st.rings / goal) * 100, 0, 100) + '%';
      d.arcGoalFill.classList.remove('danger');
    }

    const buffs = [];
    if (st.buffs.shield > 0) buffs.push(`<span class="arc-buff shield">护盾 ${st.buffs.shield.toFixed(1)}s</span>`);
    if (st.buffs.magnet > 0) buffs.push(`<span class="arc-buff magnet">磁吸 ${st.buffs.magnet.toFixed(1)}s</span>`);
    const buffHtml = buffs.join('');
    if (buffHtml !== st.buffCache) {
      st.buffCache = buffHtml;
      d.arcBuffs.innerHTML = buffHtml;
    }

    const missionHtml = st.missions.map((m) => {
      const v = Math.min(m.value, m.goal);
      const shown = m.fmt ? m.fmt(v) : `${Math.floor(v)}/${m.goal}`;
      return `<li class="${m.done ? 'done' : ''}"><i></i><span>${m.label}</span><b>${m.done ? 'OK' : shown}</b></li>`;
    }).join('');
    if (missionHtml !== st.missionCache) {
      st.missionCache = missionHtml;
      d.arcMissions.innerHTML = missionHtml;
    }
  }

  /* ── 2D fallback rendering (pseudo-3D projection) ────── */

  function projectItem(state, z, lane) {
    const track = state.track;
    const len = track.length;
    const segLen = track.segmentLength;
    const carZ = mod(state.position + Track.PLAYER_Z, len);
    const dist = mod(z - carZ, len);
    if (dist > 16000) return null;
    const seg = track.segments[Math.floor(z / segLen) % track.segments.length];
    const pct = (z % segLen) / segLen;
    const a = seg.p1.screen;
    const b = seg.p2.screen;
    if (!a || !b || !(a.scale > 0) || !(b.scale > 0) ||
        !isFinite(a.x) || !isFinite(b.x) || !isFinite(a.w)) return null;
    return {
      x: lerp(a.x, b.x, pct) + lerp(a.w, b.w, pct) * lane,
      y: lerp(a.y, b.y, pct),
      w: lerp(a.w, b.w, pct),
      alpha: clamp(1 - dist / 16000, 0.12, 1)
    };
  }

  function render2D(ctx, state) {
    if (!st.active || !state.track) return;
    const t = state.time;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    for (const cp of st.checkpoints) {
      if (cp.passed) continue;
      const p = projectItem(state, cp.z, 0);
      if (!p) continue;
      const h = clamp(p.w * 0.1, 12, 150);
      ctx.globalAlpha = p.alpha * 0.85;
      ctx.drawImage(Sprites.getPickup('checkpoint'),
        p.x - p.w * 1.05, p.y - h * 0.9, p.w * 2.1, h * 1.5);
    }

    for (const it of st.pickups) {
      if (it.taken) continue;
      const p = projectItem(state, it.z, it.lane);
      if (!p) continue;
      const size = clamp(p.w * 0.115, 7, 120);
      const bob = Math.sin(t * 3 + it.phase) * size * 0.09;
      ctx.globalAlpha = p.alpha;
      ctx.drawImage(Sprites.getPickup(it.type),
        p.x - size / 2, p.y - size * 1.02 + bob, size, size);
    }
    ctx.restore();
  }

  return {
    init,
    reset,
    stop,
    update,
    finish,
    updateHUD,
    render2D,
    addScore,
    hasShield,
    onCollision,
    onShieldBlock,
    getPickups: () => st.pickups,
    getCheckpoints: () => st.checkpoints,
    summary: () => st.summary,
    isTimeUp: () => st.timeup,
    get active() { return st.active; }
  };
})();
