/* ═══════════════════════════════════════════════════════════
   NEON APEX — One-Finger Touch Control
   One pointer does everything:
     · horizontal drag  -> analogue steering
     · drag up          -> nitrous (hold)
     · drag down        -> brake (hold)
     · hard steer       -> automatic drift
     · throttle         -> automatic, no pedal to hold
   The classic 6-button layout stays available as a fallback.
   ═══════════════════════════════════════════════════════════ */

const TouchEasy = (() => {
  'use strict';

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  const hooks = { sync: () => {}, isActive: () => false, isDrifting: () => false };

  const S = {
    layer: null,
    stick: null,
    knob: null,
    hint: null,
    stateText: null,
    pointerId: null,
    startX: 0,
    startY: 0,
    x: 0,
    y: 0,
    steer: 0,
    boost: false,
    brake: false,
    active: false,
    hintTimer: 0,
    hintShown: false,
    viewW: 1
  };

  /* Horizontal travel needed for full lock. Scales with screen width so a
     thumb on a small phone and a thumb on a tablet feel the same. */
  function travel() { return clamp(S.viewW * 0.22, 70, 170); }
  function verticalThreshold() { return clamp(S.viewW * 0.055, 26, 52); }

  function reset() {
    S.pointerId = null;
    S.steer = 0;
    S.boost = false;
    S.brake = false;
    S.active = false;
    S.x = 0;
    S.y = 0;
    write();
    paint();
  }

  function write() {
    hooks.sync();
  }

  function values() {
    return { steer: S.steer, boost: S.boost, brake: S.brake };
  }

  /* Reflect the *actual* drift state: a full-lock swipe near the road edge
     must not advertise a drift that the physics refused. */
  function refresh() {
    if (!S.stateText) return;
    const bits = [];
    if (S.active) {
      if (S.boost) bits.push('N₂O');
      if (S.brake) bits.push('BRAKE');
      if (!S.boost && !S.brake && hooks.isDrifting()) bits.push('DRIFT');
    }
    if (S.stateText.textContent !== bits.join(' · ')) S.stateText.textContent = bits.join(' · ');
    S.stateText.classList.toggle('on', bits.length > 0);
  }

  function paint() {
    if (!S.layer) return;
    S.layer.classList.toggle('engaged', S.active);
    if (S.stick) {
      S.stick.style.opacity = S.active ? '1' : '0';
      S.stick.style.left = S.startX + 'px';
      S.stick.style.top = S.startY + 'px';
    }
    if (S.knob) {
      S.knob.style.transform = `translate(${clamp(S.x, -travel(), travel())}px, ${clamp(S.y, -70, 70)}px)`;
    }
    if (S.stateText) {
      S.stateText.style.left = S.startX + 'px';
      S.stateText.style.top = S.startY + 'px';
    }
    refresh();
  }

  function onDown(e) {
    if (!hooks.isActive() || S.pointerId !== null) return;
    /* HUD buttons sit above this layer and keep their own pointer events. */
    if (e.target.closest('button')) return;
    S.pointerId = e.pointerId;
    S.startX = e.clientX;
    S.startY = e.clientY;
    S.x = 0;
    S.y = 0;
    S.active = true;
    S.steer = 0;
    S.boost = false;
    S.brake = false;
    try { S.layer.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    dismissHint();
    write();
    paint();
  }

  function onMove(e) {
    if (S.pointerId !== e.pointerId || !S.active) return;
    S.x = e.clientX - S.startX;
    S.y = e.clientY - S.startY;
    const dead = travel() * 0.07;
    const raw = Math.abs(S.x) < dead ? 0
      : Math.sign(S.x) * (Math.abs(S.x) - dead) / (travel() - dead);
    S.steer = clamp(raw, -1, 1);
    const vt = verticalThreshold();
    S.boost = S.y < -vt;
    S.brake = S.y > vt;
    write();
    paint();
  }

  function onUp(e) {
    if (S.pointerId !== e.pointerId) return;
    try { S.layer.releasePointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    reset();
  }

  function dismissHint() {
    if (!S.hint || !S.hintShown) return;
    S.hint.classList.add('gone');
  }

  function showHint() {
    if (!S.hint || S.hintShown) return;
    S.hintShown = true;
    S.hint.classList.remove('gone');
    clearTimeout(S.hintTimer);
    S.hintTimer = setTimeout(dismissHint, 5200);
  }

  function init(customHooks) {
    Object.assign(hooks, customHooks || {});
    S.layer = document.getElementById('easy-touch');
    if (!S.layer) return;
    S.stick = document.getElementById('easy-stick');
    S.knob = document.getElementById('easy-knob');
    S.hint = document.getElementById('easy-hint');
    S.stateText = document.getElementById('easy-state');

    S.layer.addEventListener('pointerdown', onDown);
    S.layer.addEventListener('pointermove', onMove);
    S.layer.addEventListener('pointerup', onUp);
    S.layer.addEventListener('pointercancel', onUp);
    S.layer.addEventListener('lostpointercapture', onUp);
    S.layer.addEventListener('contextmenu', (e) => e.preventDefault());
    window.addEventListener('resize', () => { S.viewW = window.innerWidth; });
    S.viewW = window.innerWidth;
    paint();
  }

  function setVisible(on) {
    if (!S.layer) return;
    S.layer.classList.toggle('hidden', !on);
    if (!on) {
      reset();
      if (S.hint) S.hint.classList.add('gone');
    } else {
      showHint();
    }
  }

  return {
    init,
    reset,
    values,
    setVisible,
    showHint,
    refresh
  };
})();
