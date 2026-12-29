// ===== Switch Runner engine =====
const cv = document.getElementById('game'), ctx = cv.getContext('2d');
const W = cv.width, H = cv.height;
const $ = id => document.getElementById(id);

// ---------- Input ----------
const keys = {}, pressed = {};
addEventListener('keydown', e => {
  if (!keys[e.code]) pressed[e.code] = true;
  keys[e.code] = true;
  if (['Space', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault();
});
addEventListener('keyup', e => keys[e.code] = false);
const left = () => keys.ArrowLeft || keys.KeyA;
const right = () => keys.ArrowRight || keys.KeyD;
const jumpHeld = () => keys.Space || keys.ArrowUp || keys.KeyW;
const jumpPressed = () => pressed.Space || pressed.ArrowUp || pressed.KeyW;

// ---------- Physics ----------
const GRAV = 2200, MOVE = 420, ACCEL = 3200, FRICTION = 2800, JUMP_V = 820, COYOTE = 0.1, BUFFER = 0.12;

// ---------- State ----------
let L, phaseIdx = 0, mode = 'menu';
let P, plats, orbs, cam, cp, step, deaths, time, timeLeft, trail, particles, portal, hz = [], tps = [], tpCd = 0, boosts = [];
// Electric barriers: active unless pulsing-off or power cut by a switch channel
// ch: barrier is ON while channel OFF;  inv: true flips it (ON while channel ON)
const hzActive = h => {
  if (h.pulse && (time + (h.pulse.offset || 0)) % (h.pulse.on + h.pulse.off) >= h.pulse.on) return false;
  if (h.ch && chOn(h.ch) !== !!h.inv) return false;
  return true;
};
const hzWarn = h => { // about to switch on
  if (h.ch && !h.inv) { const l = chLeft(h.ch); return l > 0 && l < 1.5; }
  if (!h.pulse) return false;
  const t = (time + (h.pulse.offset || 0)) % (h.pulse.on + h.pulse.off);
  return t >= h.pulse.on && h.pulse.on + h.pulse.off - t < 0.5;
};
// Switch channels: each switch/platform may have ch: 'R' | 'Y' | 'B' (default channel 0)
const CH = { R: '#ff3b3b', Y: '#ffd60a', B: '#3a86ff' };
const CH_NAME = { R: 'RED', Y: 'YELLOW', B: 'BLUE' };
let sws = {}, cpSw = {}, switches = [], flash = 0, flashCol = '#fff';
const chOn = ch => !!sws[ch || 0];
const chCol = (ch, on) => CH[ch] || (on ? '#ff2a6d' : '#39ff14');
const portalLocked = () => !!L.portal.requires && !L.portal.requires.every(c => sws[c]);
const solidNow = p => (!p.solid || (p.solid === 'on') === chOn(p.ch)) && !(p.gone > 0) && blinkOn(p);
const blinkOn = p => !p.blink || (time + p.blink.offset) % (p.blink.on + p.blink.off) < p.blink.on;
const CRUMBLE_TIME = 0.5, CRUMBLE_RESPAWN = 2.5;
const useKey = () => pressed.KeyE || pressed.KeyS || pressed.ArrowDown;
const flipKey = () => pressed.ShiftLeft || pressed.ShiftRight || pressed.KeyF;
let cpGrav = 1;

function loadPhase(i) {
  phaseIdx = i; L = PHASES[i];
  plats = L.platforms.map(p => ({ ...p, bx: p.x, by: p.y, bw: p.w, dx: 0, dy: 0, rt: 0, active: false }));
  orbs = L.orbs.map(([x, y]) => ({ x, y, got: false }));
  portal = { x: L.portal.x, y: L.portal.y, w: 70, h: 120 };
  switches = (L.switches || []).map(s => ({ ...s, near: false }));
  hz = (L.hazards || []).map(h => h.bot
    ? { ...h, w: 34, h: h.bot.fly ? 24 : 38, y: h.bot.fly ? h.y : h.y - 38, bx: h.x, by: h.bot.fly ? h.y : h.y - 38, dir: 1 }
    : { ...h, bx: h.x, by: h.y });
  tps = (L.teleports || []).map(t => ({ ...t, col: t.col || '#00f5d4' }));
  boosts = (L.boosts || []).map(b => ({ ...b, cd: 0 }));
  tpCd = 0;
  sws = {}; cpSw = {}; flash = 0;
  P = { x: L.start.x, y: L.start.y, w: 32, h: 40, vx: 0, vy: 0, ground: false, on: null, coyote: 0, buffer: 0, jumps: 0, grav: 1, canFlip: true, boost: 0, boostMult: 1.75, face: 1 };
  cpGrav = 1;
  cam = 0; cp = 0; step = -1; deaths = 0; time = 0; timeLeft = L.countdown || 0; trail = []; particles = [];
  $('phaseName').textContent = L.name;
  $('levelName').textContent = `LEVEL ${lvlOf(i) + 1} · ${LEVELS[lvlOf(i)].name}`;
  const best = JSON.parse(localStorage.getItem('sr_best') || '{}');
  $('bestTime').textContent = best[i] ? `BEST ${fmtTime(best[i])}` : '';
  show('menu', false); show('complete', false); show('hud', true);
  mode = 'play';
}

function show(id, on) { $(id).classList.toggle('hidden', !on); }
const lvlOf = i => PHASES[i].level || 0;
const theme = () => LEVELS[L ? lvlOf(phaseIdx) : 0].theme;

function respawn() {
  deaths++;
  burst(P.x + 16, P.y + 20, '#ff2a6d', 30);
  const c = L.checkpoints[cp];
  P.grav = cpGrav; P.canFlip = true; P.boost = 0;
  P.x = c.x; P.y = cpGrav > 0 ? c.y - P.h - 20 : c.y + 20; P.vx = P.vy = 0; P.on = null;
  sws = { ...cpSw };
  for (const s of switches) if (s.timer) { s.left = 0; sws[s.ch || 0] = false; }
  for (const p of plats) { p.ct = null; p.gone = 0; p.rt = 0; p.active = false; }
}

function burst(x, y, col, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, s = 100 + Math.random() * 300;
    particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, l: 0.6, col });
  }
}

function collide(axis) {
  for (const p of plats) {
    if (!solidNow(p)) continue;
    if (P.x < p.x + p.w && P.x + P.w > p.x && P.y < p.y + p.h && P.y + P.h > p.y) {
      if (axis === 'x') { P.x = P.vx > 0 ? p.x - P.w : p.x + p.w; P.vx = 0; }
      else if (P.vy * P.grav >= 0) {
        P.y = P.grav > 0 ? p.y - P.h : p.y + p.h;
        P.ground = true; P.on = p; P.vy = 0;
      } else {
        P.y = P.grav > 0 ? p.y + p.h : p.y - P.h;
        P.vy = 0;
      }
    }
  }
}

// ---------- Update ----------
function update(dt) {
  if (mode !== 'play') return;
  if (pressed.Escape) return toMenu();
  if (pressed.KeyR) return loadPhase(phaseIdx);
  time += dt;
  if (L.countdown) {
    timeLeft = Math.max(0, timeLeft - dt);
    if (timeLeft <= 0) return timeUp();
  }

  // moving platforms (and carry the rider)
  for (const p of plats) {
    let nx, ny;
    if (p.move) {
      const k = (Math.sin(time * p.move.speed + (p.move.phase || 0)) + 1) / 2;
      nx = p.bx + p.move.dx * k; ny = p.by + p.move.dy * k;
    } else if (p.orbit) {
      const a = time * p.orbit.speed + (p.orbit.phase || 0);
      nx = p.bx + Math.cos(a) * p.orbit.r; ny = p.by + Math.sin(a) * p.orbit.r;
    } else if (p.ride) {
      if (p.active && p.rt < 1) p.rt = Math.min(1, p.rt + p.ride.speed * dt / Math.hypot(p.ride.dx, p.ride.dy));
      nx = p.bx + p.ride.dx * p.rt; ny = p.by + p.ride.dy * p.rt;
    } else if (p.morph) {
      const k = (Math.sin(time * p.morph.speed + (p.morph.phase || 0)) + 1) / 2;
      const nw = p.morph.w2 != null ? p.bw + (p.morph.w2 - p.bw) * k : p.bw;
      nx = p.bx + (p.bw - nw) / 2;
      ny = p.by + (p.morph.dy || 0) * k;
      p.w = nw;
    } else continue;
    p.dx = nx - p.x; p.dy = ny - p.y; p.x = nx; p.y = ny;
  }
  if (P.on) {
    P.x += P.on.dx || 0; P.y += P.on.dy || 0;
    if (P.on.conveyor) P.x += P.on.conveyor * dt;
    if (P.on.ride && !P.on.active) { P.on.active = true; burst(P.on.x + P.on.w / 2, P.on.y + 24, '#00f5d4', 15); }
  }

  // horizontal (with speed boost)
  if (P.boost > 0) P.boost = Math.max(0, P.boost - dt);
  const maxSpd = P.boost > 0 ? MOVE * P.boostMult : MOVE;
  const accel = P.boost > 0 ? ACCEL * 1.8 : ACCEL;
  const dir = (right() ? 1 : 0) - (left() ? 1 : 0);
  if (dir) { P.vx = Math.max(-maxSpd, Math.min(maxSpd, P.vx + dir * accel * dt)); P.face = dir; }
  else { const f = FRICTION * dt; P.vx = Math.abs(P.vx) <= f ? 0 : P.vx - Math.sign(P.vx) * f; }

  // jump & gravity flip
  if (P.ground) { P.jumps = L.doubleJump ? 1 : 0; P.canFlip = true; }
  if (L.gravityFlip && flipKey() && P.canFlip) {
    P.grav *= -1; P.canFlip = false; P.ground = false; P.on = null; P.vy = P.grav * 160;
    flash = 0.5; flashCol = '#00f5d4';
    burst(P.x + 16, P.y + 20, '#00f5d4', 22);
  }
  P.coyote = P.ground ? COYOTE : P.coyote - dt;
  P.buffer = jumpPressed() ? BUFFER : P.buffer - dt;
  if (P.buffer > 0 && P.coyote > 0) {
    P.vy = -JUMP_V * P.grav; P.buffer = P.coyote = 0; P.on = null;
    burst(P.x + 16, P.y + (P.grav > 0 ? 40 : 0), '#05d9e8', 10);
  } else if (P.buffer > 0 && P.jumps > 0) {
    P.vy = -JUMP_V * 0.92 * P.grav; P.buffer = 0; P.jumps--;
    burst(P.x + 16, P.y + (P.grav > 0 ? 40 : 0), '#ff2a6d', 16);
  }
  if (!jumpHeld() && P.vy * P.grav < 0) P.vy += GRAV * 1.6 * P.grav * dt;
  P.vy = Math.max(-1400, Math.min(1400, P.vy + GRAV * P.grav * dt));

  P.x += P.vx * dt; collide('x');
  P.ground = false; P.on = null;
  P.y += P.vy * dt + P.grav; collide('y');
  if (!P.ground) P.y -= P.grav;
  if (P.x < 0) P.x = 0;
  // crumbling platforms
  for (const p of plats) {
    if (p.invis) {
      if (P.on === p) p.reveal = 1.8;
      else if (p.reveal > 0) p.reveal = Math.max(0, p.reveal - dt);
    }
    if (!p.crumble) continue;
    if (P.on === p && p.ct == null && !(p.gone > 0)) p.ct = typeof p.crumble === 'number' ? p.crumble : CRUMBLE_TIME;
    if (p.ct != null && (p.ct -= dt) <= 0) {
      p.ct = null; p.gone = CRUMBLE_RESPAWN;
      burst(p.x + p.w / 2, p.y + 12, '#c8d6ff', 25);
    }
    if (p.gone > 0) p.gone -= dt;
  }
  if (P.y > H + 100 || P.y < -140) respawn();

  // electric barriers, lasers & robots
  for (const h of hz) {
    if (h.move) {
      const k = (Math.sin(time * h.move.speed + (h.move.phase || 0)) + 1) / 2;
      h.x = h.bx + h.move.dx * k; h.y = h.by + h.move.dy * k;
    } else if (h.bot && hzActive(h)) {
      const dist = Math.abs(h.bot.range) || 1;
      const cycle = ((time * h.bot.speed + (h.bot.phase || 0)) % (dist * 2) + dist * 2) % (dist * 2);
      const pos = cycle <= dist ? cycle : dist * 2 - cycle;
      h.dir = cycle <= dist ? 1 : -1;
      h.x = h.bx + pos;
      if (h.bot.fly) h.y = h.by + Math.sin(time * 4 + h.bx) * 10;
    }
  }
  for (const h of hz) {
    if (!hzActive(h)) continue;
    let hit = false;
    if (h.spin) {
      const px = P.x + P.w / 2, py = P.y + P.h / 2, arms = h.spin.arms || 2;
      for (let i = 0; i < arms; i++) {
        const a = time * h.spin.speed + (h.spin.phase || 0) + i * Math.PI * 2 / arms;
        const dx = Math.cos(a) * h.spin.r, dy = Math.sin(a) * h.spin.r;
        const t = Math.max(0, Math.min(1, ((px - h.x) * dx + (py - h.y) * dy) / (h.spin.r * h.spin.r)));
        if (Math.hypot(px - (h.x + dx * t), py - (h.y + dy * t)) < 18) { hit = true; break; }
      }
    } else if (h.laser) {
      const px = P.x + P.w / 2, py = P.y + P.h / 2, a = laserAngle(h);
      const dx = Math.cos(a) * h.laser.len, dy = Math.sin(a) * h.laser.len;
      const t = Math.max(0, Math.min(1, ((px - h.x) * dx + (py - h.y) * dy) / (h.laser.len * h.laser.len)));
      if (Math.hypot(px - (h.x + dx * t), py - (h.y + dy * t)) < 16) hit = true;
    } else if (P.x + 4 < h.x + h.w && P.x + P.w - 4 > h.x && P.y + 4 < h.y + h.h && P.y + P.h - 2 > h.y) {
      hit = true;
    }
    if (hit) {
      burst(P.x + 16, P.y + 20, '#fff6a0', 40); flash = 1; flashCol = '#fff6a0';
      respawn(); break;
    }
  }

  // checkpoints
  L.checkpoints.forEach((c, i) => {
    if (i > cp && P.x >= c.x && P.ground) { cp = i; cpSw = { ...sws }; cpGrav = P.grav; burst(c.x, c.y - 40 * P.grav, '#39ff14', 20); }
  });
  // switches
  for (const s of switches) {
    const sy = s.ceil ? P.y : P.y + P.h;
    s.near = Math.abs(P.x + P.w / 2 - s.x) < 40 && Math.abs(sy - s.y) < 12;
    if (s.near && useKey()) toggleSwitch(s);
  }
  // timed switches count down, then switch their channel back OFF
  for (const s of switches) if (s.left > 0 && (s.left -= dt) <= 0) {
    s.left = 0;
    if (chLeft(s.ch) === 0) {
      sws[s.ch || 0] = false; flash = 0.6; flashCol = '#888888';
      burst(s.x, s.y - 20, '#888', 20); unstick();
    }
  }
  flash = Math.max(0, flash - dt * 3);

  // tutorial prompts
  const ns = L.tutorial.reduce((a, t, i) => P.x >= t.x ? i : a, 0);
  if (ns > step) { step = ns; showPrompt(); }
  // orbs
  for (const o of orbs) if (!o.got && Math.hypot(P.x + 16 - o.x, P.y + 20 - o.y) < 32) { o.got = true; burst(o.x, o.y, '#f9f871', 15); }
  // teleportation portals
  if (tpCd > 0) tpCd -= dt;
  else for (const t of tps) {
    const px = P.x + P.w / 2, py = P.y + P.h / 2;
    const hitA = Math.hypot(px - t.a.x, py - t.a.y) < 34;
    const hitB = !t.oneWay && Math.hypot(px - t.b.x, py - t.b.y) < 34;
    if (hitA || hitB) {
      const dst = hitA ? t.b : t.a, src = hitA ? t.a : t.b;
      burst(src.x, src.y, t.col, 24);
      P.x = dst.x - P.w / 2; P.y = dst.y - P.h / 2; P.vy *= 0.3; P.ground = false; P.on = null;
      if (t.flip) { P.grav *= -1; P.canFlip = true; }
      burst(dst.x, dst.y, t.col, 28);
      flash = 0.55; flashCol = t.col; tpCd = 0.45;
      break;
    }
  }
  // teleportation portals
  for (const t of tps) {
    for (const [end, isB] of [[t.a, false], [t.b, true]]) {
      glow(t.col, 24); ctx.strokeStyle = t.col; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(end.x, end.y, 18 + Math.sin(time * 6) * 3, 34, 0, 0, 7); ctx.stroke();
      ctx.fillStyle = t.col + '33'; ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(end.x, end.y, 10, time * 4, time * 4 + 4.2); ctx.stroke();
      ctx.shadowBlur = 0;
      if (t.flip) {
        ctx.fillStyle = '#fff'; ctx.font = 'bold 12px Segoe UI'; ctx.textAlign = 'center';
        ctx.fillText('⇅', end.x, end.y - 42);
      } else if (t.oneWay && isB) {
        ctx.fillStyle = t.col; ctx.font = 'bold 11px Segoe UI'; ctx.textAlign = 'center';
        ctx.fillText('OUT', end.x, end.y - 42);
      }
    }
  }

  // speed boost pads
  for (const b of boosts) {
    if (b.cd > 0) { b.cd -= dt; continue; }
    if (Math.hypot(P.x + 16 - b.x, P.y + 20 - b.y) < 36) {
      P.boost = b.dur || 2.5; P.boostMult = b.mult || 1.75;
      P.vx = P.face * MOVE * P.boostMult;
      b.cd = 0.6; flash = 0.4; flashCol = '#f9f871';
      burst(b.x, b.y, '#f9f871', 22);
    }
  }
  // portal
  if (P.x + P.w > portal.x && P.x < portal.x + portal.w && P.y + P.h > portal.y && !portalLocked()) finish();

  // fx + camera
  trail.push({ x: P.x, y: P.y }); if (trail.length > 10) trail.shift();
  particles = particles.filter(p => (p.l -= dt) > 0);
  particles.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 600 * dt; });
  cam += ((P.x - W * 0.35) - cam) * Math.min(1, dt * 6); cam = Math.max(0, cam);

  updateHUD();
}

function toggleSwitch(s) {
  const k = s.ch || 0;
  if (s.timer) { sws[k] = true; s.left = s.timer; } // timed: (re)start countdown
  else sws[k] = !sws[k];
  flash = 1; flashCol = chCol(s.ch, sws[k]);
  burst(s.x, s.y - 20, flashCol, 30);
  if (L.portal.requires && !portalLocked()) burst(portal.x + 35, portal.y + 60, '#d300c5', 50);
  unstick();
}

// never trap the player inside a platform that just became solid
function unstick() {
  for (const p of plats) {
    if (solidNow(p) && p.solid && P.x < p.x + p.w && P.x + P.w > p.x && P.y < p.y + p.h && P.y + P.h > p.y) {
      P.x = P.x + P.w / 2 < p.x + p.w / 2 ? p.x - P.w : p.x + p.w;
    }
  }
}

// seconds left on the longest-running timed switch of a channel
function chLeft(ch) {
  let m = 0;
  for (const s of switches) if ((s.ch || 0) === (ch || 0) && s.left > m) m = s.left;
  return m;
}

function showPrompt() {
  const t = L.tutorial[step], el = $('prompt');
  $('promptTitle').textContent = t.t;
  $('promptText').textContent = t.s;
  $('promptStep').textContent = `STEP ${step + 1} / ${L.tutorial.length}`;
  show('prompt', true);
  el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; // restart pop anim
}

function fmtTime(t) {
  const m = Math.floor(t / 60), s = Math.floor(t % 60), cs = Math.floor((t % 1) * 100);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
}

function updateHUD() {
  const got = orbs.filter(o => o.got).length;
  const gravStr = L.gravityFlip ? `GRAV ${P.grav > 0 ? '↓' : '↑'}   ` : '';
  const bstStr = P.boost > 0 ? `BOOST ${P.boost.toFixed(1)}s   ` : '';
  $('stats').textContent = bstStr + gravStr + switchHUD() + `ORBS ${got}/${orbs.length}   FALLS ${deaths}`;
  $('progress').style.width = Math.min(100, P.x / portal.x * 100) + '%';
  const tEl = $('timer');
  tEl.textContent = L.countdown ? fmtTime(timeLeft) : fmtTime(time);
  tEl.classList.toggle('warn', !!(L.countdown && timeLeft < 10));
}

function switchHUD() {
  if (!switches.length) return '';
  const chs = [...new Set(switches.map(s => s.ch || 0))];
  return chs.map(c => `${CH_NAME[c] ? CH_NAME[c] + ' ' : 'SWITCH '}${chOn(c) ? (chLeft(c) > 0 ? chLeft(c).toFixed(1) + 's' : 'ON') : 'OFF'}`).join('  ') + '   ';
}

function finish() {
  mode = 'done';
  burst(portal.x + 35, portal.y + 60, '#d300c5', 80);
  const got = orbs.filter(o => o.got).length;
  const best = JSON.parse(localStorage.getItem('sr_best') || '{}');
  const prev = best[phaseIdx];
  const isBest = !prev || time < prev;
  if (isBest) { best[phaseIdx] = time; localStorage.setItem('sr_best', JSON.stringify(best)); }
  localStorage.setItem('sr_unlocked', Math.max(+localStorage.getItem('sr_unlocked') || 0, phaseIdx + 1));
  const last = phaseIdx === PHASES.length - 1 || lvlOf(phaseIdx + 1) !== lvlOf(phaseIdx);
  $('completeTitle').textContent = phaseIdx === PHASES.length - 1 ? 'SWITCH RUNNER COMPLETE!' : last ? `LEVEL ${lvlOf(phaseIdx) + 1} COMPLETE!` : `PHASE ${phaseIdx + 1} COMPLETE`;
  const extra = L.countdown ? ` (${fmtTime(timeLeft)} left)` : '';
  const delta = prev ? (isBest ? ` (-${(prev - time).toFixed(2)}s NEW BEST!)` : ` (+${(time - prev).toFixed(2)}s)`) : ' (FIRST CLEAR!)';
  $('completeStats').textContent = `Time ${fmtTime(time)}${extra}${delta}  ·  Orbs ${got}/${orbs.length}  ·  Falls ${deaths}`;
  show('btnNext', phaseIdx < PHASES.length - 1);
  show('prompt', false); show('complete', true);
}

function timeUp() {
  mode = 'failed';
  flash = 1; flashCol = '#ff2a6d';
  burst(P.x + 16, P.y + 20, '#ff2a6d', 60);
  $('completeTitle').textContent = 'MELTDOWN — TIME UP!';
  $('completeStats').textContent = `Reached ${Math.round(P.x / portal.x * 100)}%  ·  Falls ${deaths}  ·  Press ENTER or R to retry`;
  show('btnNext', false);
  show('prompt', false); show('complete', true);
}

// ---------- Menu ----------
function toMenu() {
  mode = 'menu';
  show('hud', false); show('prompt', false); show('complete', false); show('menu', true);
  const best = JSON.parse(localStorage.getItem('sr_best') || '{}');
  const unlocked = +localStorage.getItem('sr_unlocked') || 0;
  const doneCount = Object.keys(best).length;
  const sumTime = Object.values(best).reduce((a, b) => a + b, 0);
  $('totalTime').textContent = doneCount ? `CLEARED ${doneCount}/${PHASES.length}  ·  TOTAL BEST ${fmtTime(sumTime)}` : '';
  const list = $('phaseList'); list.innerHTML = '';
  let lastLvl = -1;
  PHASES.forEach((ph, i) => {
    if (lvlOf(i) !== lastLvl) {
      lastLvl = lvlOf(i);
      const h = document.createElement('div');
      h.className = 'lvl-head';
      h.textContent = `LEVEL ${lastLvl + 1} · ${LEVELS[lastLvl].name}`;
      list.appendChild(h);
    }
    const b = document.createElement('button');
    const locked = i > unlocked;
    b.className = 'btn' + (locked ? ' alt' : '');
    b.disabled = locked;
    b.innerHTML = `${locked ? '🔒 ' : ''}${ph.name}<small>${ph.desc}${best[i] ? ` · Best ${best[i].toFixed(2)}s` : ''}</small>`;
    b.onclick = () => loadPhase(i);
    list.appendChild(b);
  });
}
$('btnNext').onclick = () => loadPhase(phaseIdx + 1);
$('btnRetry').onclick = () => loadPhase(phaseIdx);
$('btnRestart').onclick = e => { e.currentTarget.blur(); loadPhase(phaseIdx); };
$('btnMenu').onclick = toMenu;
addEventListener('keydown', e => {
  if (mode === 'done' && e.code === 'Enter') loadPhase(phaseIdx < PHASES.length - 1 ? phaseIdx + 1 : phaseIdx);
  if ((mode === 'done' || mode === 'failed') && (e.code === 'KeyR' || (mode === 'failed' && e.code === 'Enter'))) loadPhase(phaseIdx);
});

// ---------- Render ----------
function glow(col, b) { ctx.shadowColor = col; ctx.shadowBlur = b; }

function draw() {
  ctx.shadowBlur = 0;
  const T = theme();
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, T.bg[0]); g.addColorStop(1, T.bg[1]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

  // parallax grid
  const c = cam || 0;
  ctx.strokeStyle = T.grid; ctx.lineWidth = 1;
  for (let x = -(c * 0.3) % 60; x < W; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = 0; y < H; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  if (!L) return;
  if (T.gears) drawGears(c);
  if (T.city) drawCity(c);
  if (T.lab) drawLab(c);
  if (T.rift) drawRift(c);

  // void glow at bottom
  const vg = ctx.createLinearGradient(0, H - 120, 0, H);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, T.void);
  ctx.fillStyle = vg; ctx.fillRect(0, H - 120, W, 120);
  if (T.sparks) { // electrified floor
    glow('#ffd60a', 15); ctx.strokeStyle = '#fff6a0'; ctx.lineWidth = 2; ctx.beginPath();
    for (let x = 0; x <= W; x += 20) ctx.lineTo(x, H - 12 + (Math.random() - 0.5) * 14);
    ctx.stroke(); ctx.shadowBlur = 0;
  }

  ctx.save();
  if (L.countdown && timeLeft < 5 && mode === 'play') ctx.translate((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 4);
  ctx.translate(-c, 0);

  // platforms
  for (const p of plats) {
    let col = p.solid === 'on' ? '#ff2a6d' : p.solid === 'off' ? '#39ff14' : p.move ? '#f9a825' : '#05d9e8';
    if (p.crumble) col = '#c8d6ff';
    if (p.blink) col = '#b967ff';
    if (p.ch && CH[p.ch]) col = CH[p.ch];
    if (p.conveyor) col = '#ff9f1c';
    if (p.orbit) col = '#f9a825';
    if (p.ride) col = '#00f5d4';
    if (p.morph) col = '#ff4dff';
    if (!solidNow(p)) { // ghost outline
      ctx.setLineDash([8, 8]); ctx.strokeStyle = col; ctx.globalAlpha = 0.3; ctx.lineWidth = 2;
      ctx.strokeRect(p.x, p.y, p.w, p.h); ctx.setLineDash([]); ctx.globalAlpha = 1;
      continue;
    }
    if (p.invis) {
      const dist = Math.hypot(P.x + P.w / 2 - (p.x + p.w / 2), P.y + P.h / 2 - (p.y + p.h / 2));
      const nearA = Math.max(0, 1 - dist / 210);
      const scanA = (time % 2.8) < 0.45 ? 0.55 * Math.sin(((time % 2.8) / 0.45) * Math.PI) : 0;
      const a = Math.min(1, Math.max(nearA, (p.reveal || 0) / 1.8, scanA));
      // faint corner brackets as permanent visual hint
      ctx.strokeStyle = 'rgba(0,245,212,0.35)'; ctx.lineWidth = 2;
      const m = 8;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y + m); ctx.lineTo(p.x, p.y); ctx.lineTo(p.x + m, p.y);
      ctx.moveTo(p.x + p.w - m, p.y); ctx.lineTo(p.x + p.w, p.y); ctx.lineTo(p.x + p.w, p.y + m);
      ctx.moveTo(p.x, p.y + p.h - m); ctx.lineTo(p.x, p.y + p.h); ctx.lineTo(p.x + m, p.y + p.h);
      ctx.moveTo(p.x + p.w - m, p.y + p.h); ctx.lineTo(p.x + p.w, p.y + p.h); ctx.lineTo(p.x + p.w, p.y + p.h - m);
      ctx.stroke();
      if (a > 0.02) {
        ctx.globalAlpha = a;
        ctx.fillStyle = 'rgba(0,245,212,0.18)'; ctx.fillRect(p.x, p.y, p.w, p.h);
        glow('#00f5d4', 16 * a); ctx.strokeStyle = '#00f5d4'; ctx.lineWidth = 2.5;
        ctx.strokeRect(p.x, p.y, p.w, p.h);
        ctx.shadowBlur = 0; ctx.globalAlpha = 1;
      }
      continue;
    }
    ctx.fillStyle = p.ch && CH[p.ch] ? CH[p.ch] + '33' : p.solid ? (p.solid === 'on' ? '#3a0820' : '#0a2a0a') : '#120530';
    ctx.save();
    if (p.ct != null) ctx.translate((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 3); // shake
    if (p.blink) { // flicker during the last 0.5s before vanishing
      const t = (time + p.blink.offset) % (p.blink.on + p.blink.off);
      if (p.blink.on - t < 0.5 && Math.floor(time * 16) % 2) ctx.globalAlpha = 0.35;
    }
    if (p.solid === 'on' && chLeft(p.ch) > 0 && chLeft(p.ch) < 1.5 && Math.floor(time * 16) % 2) ctx.globalAlpha = 0.35; // timer running out
    ctx.fillRect(p.x, p.y, p.w, p.h);
    glow(col, 18); ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.strokeRect(p.x, p.y, p.w, p.h);
    if (p.move) { // movement rail
      ctx.shadowBlur = 0; ctx.setLineDash([6, 8]); ctx.strokeStyle = 'rgba(249,168,37,0.35)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(p.bx + p.w / 2, p.by + 12); ctx.lineTo(p.bx + p.move.dx + p.w / 2, p.by + p.move.dy + 12); ctx.stroke();
      ctx.setLineDash([]);
    }
    if (p.orbit || p.ride) { // orbit ring / lift track
      ctx.shadowBlur = 0; ctx.setLineDash([6, 8]); ctx.strokeStyle = col + '59'; ctx.lineWidth = 2; ctx.beginPath();
      if (p.orbit) ctx.arc(p.bx + p.w / 2, p.by + 12, p.orbit.r, 0, 7);
      else { ctx.moveTo(p.bx + p.w / 2, p.by + 12); ctx.lineTo(p.bx + p.ride.dx + p.w / 2, p.by + p.ride.dy + 12); }
      ctx.stroke(); ctx.setLineDash([]);
    }
    if (p.conveyor) { // scrolling chevrons
      ctx.shadowBlur = 0; ctx.save(); ctx.beginPath(); ctx.rect(p.x, p.y, p.w, 24); ctx.clip();
      ctx.strokeStyle = 'rgba(255,159,28,0.7)'; ctx.lineWidth = 3;
      const d = Math.sign(p.conveyor), off = ((time * p.conveyor) % 30 + 30) % 30;
      for (let x = p.x - 30 + off; x < p.x + p.w + 30; x += 30) {
        ctx.beginPath(); ctx.moveTo(x - 5 * d, p.y + 5); ctx.lineTo(x + 5 * d, p.y + 12); ctx.lineTo(x - 5 * d, p.y + 19); ctx.stroke();
      }
      ctx.restore();
    }
    if (p.crumble) { // cracks
      ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(200,214,255,0.5)'; ctx.lineWidth = 1; ctx.beginPath();
      for (let i = 1; i < 4; i++) { const cx = p.x + p.w * i / 4; ctx.moveTo(cx, p.y); ctx.lineTo(cx + (i % 2 ? 6 : -6), p.y + p.h); }
      ctx.stroke();
    }
    ctx.restore();
    ctx.shadowBlur = 0;
  }

  // electric barriers
  for (const h of hz) drawBarrier(h);

  // checkpoints
  L.checkpoints.forEach((ck, i) => {
    if (!i) return;
    const on = i <= cp; glow(on ? '#39ff14' : '#555', on ? 15 : 0);
    ctx.fillStyle = on ? '#39ff14' : '#444';
    ctx.fillRect(ck.x, ck.y - 70, 4, 70); ctx.fillRect(ck.x + 4, ck.y - 70, 22, 14);
    ctx.shadowBlur = 0;
  });

  // switches
  for (const s of switches) {
    const on = chOn(s.ch), col = chCol(s.ch, on), d = s.ceil ? -1 : 1;
    ctx.save(); ctx.translate(s.x, s.y); ctx.scale(1, d);
    ctx.fillStyle = '#222'; ctx.fillRect(-20, -10, 40, 10);
    if (CH[s.ch]) { ctx.fillStyle = on ? col : '#444'; ctx.fillRect(-16, -6, 32, 3); } // status light
    glow(col, on || !CH[s.ch] ? 20 : 4); ctx.fillStyle = col;
    ctx.save(); ctx.translate(0, -10); ctx.rotate(on ? 0.5 : -0.5);
    ctx.fillRect(-3, -28, 6, 28); ctx.beginPath(); ctx.arc(0, -30, 7, 0, 7); ctx.fill(); ctx.restore();
    ctx.restore();
    ctx.shadowBlur = 0;
    if (s.timer) { // countdown ring
      const cx = s.x, cy = s.y - 90 * d, f = (s.left || 0) / s.timer;
      ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.beginPath(); ctx.arc(cx, cy, 15, 0, 7); ctx.fill();
      ctx.strokeStyle = '#444'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx, cy, 15, 0, 7); ctx.stroke();
      if (f > 0) {
        glow(col, 12); ctx.strokeStyle = s.left < 1.5 && Math.floor(time * 10) % 2 ? '#fff' : col;
        ctx.beginPath(); ctx.arc(cx, cy, 15, -Math.PI / 2, -Math.PI / 2 + f * Math.PI * 2); ctx.stroke(); ctx.shadowBlur = 0;
      }
      ctx.fillStyle = '#fff'; ctx.font = 'bold 12px Segoe UI'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(f > 0 ? Math.ceil(s.left) : s.timer + 's', cx, cy); ctx.textBaseline = 'alphabetic';
    }
    if (s.near) {
      ctx.fillStyle = '#fff'; ctx.font = 'bold 16px Segoe UI'; ctx.textAlign = 'center';
      ctx.fillText('[E]', s.x, s.y - 55 * d + Math.sin(time * 6) * 3);
    }
  }

  // orbs
  for (const o of orbs) if (!o.got) {
    glow('#f9f871', 20); ctx.fillStyle = '#f9f871';
    ctx.beginPath(); ctx.arc(o.x, o.y + Math.sin(time * 4 + o.x) * 5, 8, 0, 7); ctx.fill();
  }

  // teleportation portals
  for (const t of tps) {
    for (const [end, isB] of [[t.a, false], [t.b, true]]) {
      glow(t.col, 24); ctx.strokeStyle = t.col; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(end.x, end.y, 18 + Math.sin(time * 6) * 3, 34, 0, 0, 7); ctx.stroke();
      ctx.fillStyle = t.col + '33'; ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(end.x, end.y, 10, time * 4, time * 4 + 4.2); ctx.stroke();
      ctx.shadowBlur = 0;
      if (t.flip) {
        ctx.fillStyle = '#fff'; ctx.font = 'bold 12px Segoe UI'; ctx.textAlign = 'center';
        ctx.fillText('⇅', end.x, end.y - 42);
      } else if (t.oneWay && isB) {
        ctx.fillStyle = t.col; ctx.font = 'bold 11px Segoe UI'; ctx.textAlign = 'center';
        ctx.fillText('OUT', end.x, end.y - 42);
      }
    }
  }

  // speed boost pads
  for (const b of boosts) {
    glow('#f9f871', 20); ctx.strokeStyle = '#f9f871'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(b.x, b.y, 20 + Math.sin(time * 8) * 2, 0, 7); ctx.stroke();
    ctx.fillStyle = 'rgba(249,248,113,0.18)'; ctx.fill();
    for (let k = -1; k <= 0; k++) {
      const cx = b.x + k * 9 + 4;
      ctx.beginPath(); ctx.moveTo(cx - 5, b.y - 7); ctx.lineTo(cx + 3, b.y); ctx.lineTo(cx - 5, b.y + 7); ctx.stroke();
    }
    ctx.shadowBlur = 0;
  }

  // portal
  const locked = portalLocked(), pc = locked ? '#555' : '#d300c5';
  glow(pc, locked ? 5 : 40); ctx.strokeStyle = pc; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(portal.x + 35, portal.y + 60, 30 + (locked ? 0 : Math.sin(time * 5) * 4), 60, 0, 0, 7); ctx.stroke();
  ctx.fillStyle = locked ? 'rgba(80,80,80,0.25)' : 'rgba(211,0,197,0.25)'; ctx.fill(); ctx.shadowBlur = 0;
  if (L.portal.requires) { // lock indicator lights above the portal
    const req = L.portal.requires;
    req.forEach((c, i) => {
      const x = portal.x + 35 + (i - (req.length - 1) / 2) * 26, on = !!sws[c];
      glow(CH[c], on ? 18 : 0); ctx.fillStyle = on ? CH[c] : '#333';
      ctx.beginPath(); ctx.arc(x, portal.y - 20, 8, 0, 7); ctx.fill();
    });
    ctx.shadowBlur = 0;
    if (locked) {
      ctx.strokeStyle = '#777'; ctx.lineWidth = 3;
      for (let i = 0; i < 4; i++) { const x = portal.x + 12 + i * 15; ctx.beginPath(); ctx.moveTo(x, portal.y + 5); ctx.lineTo(x, portal.y + 115); ctx.stroke(); }
      if (Math.abs(P.x - portal.x) < 250) {
        ctx.fillStyle = '#fff'; ctx.font = 'bold 14px Segoe UI'; ctx.textAlign = 'center';
        ctx.fillText('LOCKED — ALL SWITCHES ON', portal.x + 35, portal.y - 40);
      }
    }
  }

  // player
  const pCol = P.boost > 0 ? '#f9f871' : P.grav < 0 ? '#00f5d4' : '#05d9e8';
  trail.forEach((t, i) => {
    ctx.fillStyle = P.boost > 0 ? `rgba(249,248,113,${i / 24})` : P.grav < 0 ? `rgba(0,245,212,${i / 40})` : `rgba(5,217,232,${i / 40})`;
    ctx.fillRect(t.x, t.y, P.w, P.h);
  });
  if (L.doubleJump && !P.ground && P.jumps > 0) { // air-jump ready indicator
    glow('#ff2a6d', 12); ctx.strokeStyle = '#ff2a6d'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(P.x + P.w / 2, P.y + (P.grav > 0 ? P.h + 6 : -6), 14, 4, 0, 0, 7); ctx.stroke(); ctx.shadowBlur = 0;
  }
  glow(pCol, 25); ctx.fillStyle = pCol; ctx.fillRect(P.x, P.y, P.w, P.h);
  ctx.shadowBlur = 0; ctx.fillStyle = '#0b0221'; ctx.fillRect(P.x + (P.face > 0 ? 20 : 6), P.y + (P.grav > 0 ? 10 : P.h - 16), 6, 6);

  // particles
  particles.forEach(p => { ctx.globalAlpha = p.l / 0.6; ctx.fillStyle = p.col; ctx.fillRect(p.x, p.y, 4, 4); });
  ctx.globalAlpha = 1;
  ctx.restore();

  if (flash > 0) { ctx.globalAlpha = flash * 0.2; ctx.fillStyle = flashCol; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  // meltdown alarm vignette when countdown < 10s
  if (L && L.countdown && timeLeft < 10 && mode === 'play') {
    const pulse = (Math.sin(time * (timeLeft < 5 ? 14 : 7)) + 1) / 2;
    ctx.strokeStyle = `rgba(255,42,109,${0.2 + pulse * 0.45})`;
    ctx.lineWidth = 18; ctx.strokeRect(0, 0, W, H);
  }
}

function drawBarrier(h) {
  if (h.spin) return drawSpinner(h);
  if (h.laser) return drawLaser(h);
  if (h.bot) return drawBot(h);
  const on = hzActive(h), col = CH[h.ch] || '#ffd60a', vert = h.h >= h.w;
  // emitter posts
  ctx.fillStyle = '#333'; ctx.strokeStyle = col; ctx.lineWidth = 2;
  const posts = vert ? [[h.x - 5, h.y - 8, h.w + 10, 10], [h.x - 5, h.y + h.h - 2, h.w + 10, 10]]
                     : [[h.x - 8, h.y - 5, 10, h.h + 10], [h.x + h.w - 2, h.y - 5, 10, h.h + 10]];
  for (const [x, y, w, hh] of posts) { ctx.fillRect(x, y, w, hh); ctx.strokeRect(x, y, w, hh); }
  if (!on) {
    ctx.setLineDash([4, 6]); ctx.globalAlpha = hzWarn(h) && Math.floor(time * 20) % 2 ? 0.8 : 0.2;
    ctx.strokeRect(h.x, h.y, h.w, h.h); ctx.setLineDash([]); ctx.globalAlpha = 1;
    return;
  }
  glow(col, 25); ctx.fillStyle = col + '40'; ctx.fillRect(h.x, h.y, h.w, h.h);
  for (let b = 0; b < 2; b++) { // crackling bolts along the barrier
    ctx.strokeStyle = b ? col : '#ffffff'; ctx.lineWidth = b ? 3 : 1.5; ctx.beginPath();
    const len = vert ? h.h : h.w, n = Math.max(3, Math.floor(len / 18));
    for (let i = 0; i <= n; i++) {
      const t = i / n, j = (Math.random() - 0.5) * (vert ? h.w : h.h) * 1.4;
      if (vert) ctx.lineTo(h.x + h.w / 2 + j, h.y + t * h.h); else ctx.lineTo(h.x + t * h.w, h.y + h.h / 2 + j);
    }
    ctx.stroke();
  }
  ctx.shadowBlur = 0;
}

function laserAngle(h) {
  const L = h.laser;
  if (L.sweep) return L.a + Math.sin(time * L.sweep.speed + (L.sweep.phase || 0)) * L.sweep.arc;
  return L.a;
}

function drawBot(h) {
  const on = hzActive(h), col = CH[h.ch] || '#ff2a6d';
  ctx.save();
  if (!on) ctx.globalAlpha = 0.3;
  // body
  glow(col, on ? 16 : 0);
  ctx.fillStyle = '#1a1a2e'; ctx.strokeStyle = col; ctx.lineWidth = 2.5;
  ctx.fillRect(h.x, h.y, h.w, h.h); ctx.strokeRect(h.x, h.y, h.w, h.h);
  // glowing visor facing movement direction
  ctx.fillStyle = on ? col : '#444';
  const vx = h.dir > 0 ? h.x + h.w - 14 : h.x + 4;
  ctx.fillRect(vx, h.y + 7, 10, 6);
  ctx.shadowBlur = 0;
  if (h.bot.fly) { // thruster glow underneath
    if (on) {
      ctx.fillStyle = '#05d9e8';
      ctx.fillRect(h.x + 8, h.y + h.h, 6, 4 + Math.random() * 5);
      ctx.fillRect(h.x + h.w - 14, h.y + h.h, 6, 4 + Math.random() * 5);
    }
  } else { // wheels + antenna
    ctx.fillStyle = '#444';
    ctx.beginPath(); ctx.arc(h.x + 8, h.y + h.h, 5, 0, 7); ctx.arc(h.x + h.w - 8, h.y + h.h, 5, 0, 7); ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(h.x + h.w / 2, h.y); ctx.lineTo(h.x + h.w / 2, h.y - 8); ctx.stroke();
    ctx.fillStyle = on ? col : '#444'; ctx.beginPath(); ctx.arc(h.x + h.w / 2, h.y - 10, 3, 0, 7); ctx.fill();
  }
  ctx.restore();
}

function drawLaser(h) {
  const on = hzActive(h), col = CH[h.ch] || '#ff1744', a = laserAngle(h);
  const ex = h.x + Math.cos(a) * h.laser.len, ey = h.y + Math.sin(a) * h.laser.len;
  if (!on) {
    const warn = hzWarn(h);
    ctx.setLineDash(warn ? [8, 6] : [4, 10]); ctx.strokeStyle = col;
    ctx.globalAlpha = warn ? (Math.floor(time * 20) % 2 ? 0.9 : 0.35) : 0.18;
    ctx.lineWidth = warn ? 2.5 : 1.5;
    ctx.beginPath(); ctx.moveTo(h.x, h.y); ctx.lineTo(ex, ey); ctx.stroke();
    ctx.setLineDash([]); ctx.globalAlpha = 1;
  } else {
    glow(col, 24);
    ctx.strokeStyle = col; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(h.x, h.y); ctx.lineTo(ex, ey); ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(h.x, h.y); ctx.lineTo(ex, ey); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex, ey, 5, 0, 7); ctx.fill();
  }
  // emitter turret
  glow(col, on ? 16 : 4);
  ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(a);
  ctx.fillStyle = '#1b1b2f'; ctx.strokeStyle = col; ctx.lineWidth = 2;
  ctx.fillRect(-10, -10, 22, 20); ctx.strokeRect(-10, -10, 22, 20);
  ctx.fillStyle = on ? '#fff' : '#444'; ctx.fillRect(10, -4, 6, 8);
  ctx.restore(); ctx.shadowBlur = 0;
}

// background machinery (Electric Factory)
function drawSpinner(h) {
  const on = hzActive(h), col = CH[h.ch] || '#ff6b35', arms = h.spin.arms || 2;
  const base = time * h.spin.speed + (h.spin.phase || 0);
  for (let i = 0; i < arms; i++) {
    const a = base + i * Math.PI * 2 / arms;
    const ex = h.x + Math.cos(a) * h.spin.r, ey = h.y + Math.sin(a) * h.spin.r;
    if (!on) {
      ctx.setLineDash([5, 6]); ctx.strokeStyle = col;
      ctx.globalAlpha = hzWarn(h) && Math.floor(time * 20) % 2 ? 0.8 : 0.2;
      ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(h.x, h.y); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.setLineDash([]); ctx.globalAlpha = 1;
      continue;
    }
    glow(col, 22);
    for (let b = 0; b < 2; b++) {
      ctx.strokeStyle = b ? col : '#ffffff'; ctx.lineWidth = b ? 7 : 2; ctx.beginPath();
      const n = Math.max(3, Math.floor(h.spin.r / 20));
      for (let k = 0; k <= n; k++) {
        const t = k / n, j = k === 0 || k === n ? 0 : (Math.random() - 0.5) * 6;
        const px = h.x + Math.cos(a) * h.spin.r * t - Math.sin(a) * j;
        const py = h.y + Math.sin(a) * h.spin.r * t + Math.cos(a) * j;
        if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex, ey, 5, 0, 7); ctx.fill();
  }
  // central hub
  glow(col, on ? 18 : 4);
  ctx.fillStyle = '#222'; ctx.strokeStyle = col; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(h.x, h.y, 14, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = on ? col : '#444'; ctx.beginPath(); ctx.arc(h.x, h.y, 5, 0, 7); ctx.fill();
  ctx.shadowBlur = 0;
}

// background dimensional rift (Final Dimension)
function drawRift(c) {
  ctx.save();
  const cx = W * 0.55 - (c * 0.04) % 240, cy = H * 0.45;
  for (let i = 1; i <= 6; i++) {
    ctx.strokeStyle = i % 2 ? 'rgba(255,77,255,0.14)' : 'rgba(255,214,10,0.10)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx, cy, i * 65, i * 36, time * (i % 2 ? 0.25 : -0.2), 0, 7);
    ctx.stroke();
  }
  ctx.restore();
}

// background lab rings & zero-G motes (Gravity Lab)
function drawLab(c) {
  ctx.save();
  for (let i = 0; i < 6; i++) {
    const x = ((i * 420 - c * 0.2) % 2520 + 2520) % 2520 - 100;
    const y = 180 + (i * 113) % 340 + Math.sin(time * 1.2 + i) * 18;
    const r = 45 + (i % 3) * 24;
    ctx.strokeStyle = 'rgba(0,245,212,0.14)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
    ctx.setLineDash([8, 12]);
    ctx.beginPath(); ctx.arc(x, y, r * 0.65, time * 0.6, time * 0.6 + 5); ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
}

// background skyline (Cyber City)
function drawCity(c) {
  ctx.save();
  for (let i = 0; i < 16; i++) {
    const bw = 70 + (i * 37) % 60, bh = 180 + (i * 97) % 280;
    const x = ((i * 170 - c * 0.18) % 2720 + 2720) % 2720 - 150, y = H - bh;
    ctx.fillStyle = '#090d24'; ctx.fillRect(x, y, bw, bh);
    ctx.strokeStyle = i % 2 ? 'rgba(5,217,232,0.22)' : 'rgba(255,42,109,0.22)';
    ctx.lineWidth = 2; ctx.strokeRect(x, y, bw, bh);
    ctx.fillStyle = i % 2 ? 'rgba(5,217,232,0.28)' : 'rgba(255,42,109,0.28)';
    for (let wy = y + 18; wy < H - 40; wy += 24) {
      for (let wx = x + 12; wx < x + bw - 16; wx += 20) {
        if ((i + wx + wy) % 3 !== 0) ctx.fillRect(wx, wy, 8, 10);
      }
    }
  }
  ctx.restore();
}

function drawGears(c) {
  ctx.save(); ctx.strokeStyle = 'rgba(255,214,10,0.12)'; ctx.lineWidth = 6;
  for (let i = 0; i < 7; i++) {
    const r = 50 + (i % 3) * 30;
    const x = ((i * 380 - c * 0.2) % 2660 + 2660) % 2660 - 200, y = 130 + (i * 137) % 380;
    const a = time * (i % 2 ? 0.4 : -0.4);
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, r * 0.3, 0, 7); ctx.stroke();
    for (let t = 0; t < 10; t++) {
      const ta = a + t * Math.PI / 5;
      ctx.beginPath(); ctx.moveTo(x + Math.cos(ta) * r, y + Math.sin(ta) * r);
      ctx.lineTo(x + Math.cos(ta) * (r + 14), y + Math.sin(ta) * (r + 14)); ctx.stroke();
    }
  }
  ctx.restore();
}

// ---------- Loop ----------
let last = performance.now();
function loop(now) {
  const dt = Math.min(0.033, (now - last) / 1000); last = now;
  update(dt); draw();
  for (const k in pressed) delete pressed[k];
  requestAnimationFrame(loop);
}
toMenu();
requestAnimationFrame(loop);
