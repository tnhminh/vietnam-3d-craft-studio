// 7-pomodoro.js — Cozy Lo-Fi Focus Pomodoro Pop-Up Town + Procedural Web Audio Ambient Mixer
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { boxFold } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from './harness.js';
import { feltTextures, stitchPoly, mountStudioNav } from './materials.js';

mountStudioNav('7');

const C = {
  grass: '#9eb282', pond: '#4f919c', path: '#efe2c6', roofA: '#c9563c', roofB: '#3e6e78', roofC: '#cc9138',
  wall: '#f5ebd6', leafA: '#5f8a52', leafB: '#e3909b', leafC: '#e2a346',
};

const H = createHarness({
  ground: C.grass,
  stock: '#f4eee2',
  view: { pitch: 45, dist: 56, target: [0, 1.5, -2], fov: 26 },
  bounds: { x0: -56, x1: 56, z0: -48, z1: 38 },
  lens: { blur: 11, band: 0.46 },
  light: { key: '#ffe2ba', keyIntensity: 3.1, leak: '#6b5c42' },
  makeTextures: (r, stock) => feltTextures(r, stock, { seed: 77 }),
});

const rnd = P2.rng(707);
const popup = (pts, paint, o = {}) => H.popup(pts, paint, { thickness: 0.12, edgeWidth: 0.05, ...o });

// Printed cozy felt island & pond
H.printGround(({ g, ppu, X, Z, washes, torn }) => {
  washes([C.grass, '#8ca070', '#a9bc8d']);
  // Cozy round pond
  const pond = Array.from({ length: 32 }, (_, i) => { const a = (i / 32) * Math.PI * 2; return [-7 + Math.cos(a) * 7.5, 4 + Math.sin(a) * 5.2]; });
  torn(pond, C.pond, 'rgba(244,235,214,0.75)');
  // Circular village path
  g.save();
  g.strokeStyle = P2.rgba(C.path, 0.85); g.lineWidth = 2.1 * ppu;
  g.beginPath(); g.ellipse(X(2), Z(-2), 12 * ppu, 8.5 * ppu, 0.1, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = 'rgba(130, 96, 62, 0.45)'; g.lineWidth = 2; g.setLineDash([9, 7]); g.stroke();
  g.restore();
}, { ppu: 22, seed: 77 });

// Build 12 Unlockable Cozy Town Pieces (First 3 start unlocked; each Pomodoro pops up the next!)
const unlockables = [];
function makeCottage(x, z, roofCol, yaw, name) {
  const node = boxFold({
    w: 4.0, d: 3.2, wallH: 2.6, roofH: 1.8, paper: H.paper, seed: Math.floor(rnd() * 90),
    paints: {
      front: (P) => {
        P.fill(C.wall);
        P.draw(() => { P.g.fillStyle = '#7c4c2e'; P.g.fillRect(-0.55, 0, 1.1, 1.5); P.g.fillStyle = '#3a3028'; P.g.fillRect(0.85, 1.0, 0.85, 0.85); P.g.fillRect(-1.7, 1.0, 0.85, 0.85); });
        P.glow((g) => { g.fillStyle = '#ffd06b'; g.fillRect(0.9, 1.05, 0.75, 0.75); g.fillRect(-1.65, 1.05, 0.75, 0.75); });
      },
      side: (P) => P.fill('#eae0c8'),
      roof: (P) => { P.fill(roofCol); P.marks('scallop', { color: P2.shade(roofCol, -0.35), alpha: 0.55, size: 0.12 }); },
    },
  });
  H.glowing(node);
  const h = popup(null, null, { node, height: 4.4, x, z, yaw, sway: 0 });
  unlockables.push({ handle: h, name });
}
function makeCozyTree(x, z, col, name) {
  const pts = P2.shape.mound(rnd, { w: 4.2, h: 4.0, lobes: 7, depth: 0.18 }).map(([px, py]) => [px, py + 1.4]);
  const full = [[-0.25, 0], [0.25, 0], [0.3, 1.6], ...pts.slice(1, -1), [-0.3, 1.6]];
  const h = popup(full, (P) => {
    P.gradient(P2.shade(col, 0.14), P2.shade(col, -0.14), 0.45);
    P.draw(() => { P.g.fillStyle = '#6e4528'; P.g.fillRect(-0.3, 0, 0.6, 1.8); stitchPoly(P.g, full, { color: '#fff4dc', width: 0.05, inset: 0.12 }); });
  }, { x, z, cross: true, sway: 0.45 });
  unlockables.push({ handle: h, name });
}
function makeLantern(x, z, name) {
  const pts = [[-0.12, 0], [0.12, 0], [0.12, 3.0], [0.45, 3.2], [0.45, 3.9], [0, 4.3], [-0.45, 3.9], [-0.45, 3.2], [-0.12, 3.0]];
  const h = popup(pts, (P) => {
    P.fill('#453224');
    P.draw(() => { P.g.fillStyle = '#ffe082'; P.g.fillRect(-0.32, 3.25, 0.64, 0.6); });
    P.glow((g) => { g.fillStyle = '#ffd25a'; g.fillRect(-0.35, 3.2, 0.7, 0.7); });
  }, { x, z, cross: true, sway: 0.15 });
  H.glowing(h.group);
  unlockables.push({ handle: h, name });
}

// 12 Unlockable Cozy Milestones
makeCottage(0, -6, C.roofA, 0.05, 'Ngôi Nhà Đọc Sách');
makeCozyTree(-6, -7, C.leafB, 'Cây Anh Đào Giấy');
makeLantern(4.5, -3.5, 'Đèn Lồng Ven Đường');
makeCottage(10.5, -5.5, C.roofB, -0.25, 'Quán Trà Chiều');
makeCozyTree(14.5, -1.5, C.leafA, 'Cây Sồi Xanh');
makeCottage(-11.5, -5.5, C.roofC, 0.3, 'Xưởng Gốm Nhỏ');
makeLantern(-3.5, 1.5, 'Đèn Bờ Hồ');
makeCozyTree(7.5, 5.0, C.leafC, 'Cây Phong Vàng');
makeCottage(11.5, 3.5, C.roofA, -0.4, 'Tiệm Bánh Mì Ấm');
makeCozyTree(-14.5, 1.0, C.leafB, 'Cây Hoa Đào Tây');
makeLantern(1.5, 6.5, 'Đèn Đom Đóm');
makeCottage(1.5, -13.5, C.roofB, 0, 'Tháp Đồng Hồ Thị Trấn');

// Rain + Fireflies life layers
const rainLife = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 707, wind: [0.3, 0.1], box: { w: 40, d: 34, h: 12 } });
rainLife.fallers({ count: 55, colors: ['#b8dced', '#8ec4de'] });
const fireflyLife = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 808, wind: [0.1, 0.1], box: { w: 34, d: 28, h: 8 } });
fireflyLife.motes({ count: 28, color: '#ffe578' });

// ---- Weather / Mood Switcher ----
let curWeather = 'day';
function setWeather(w) {
  curWeather = w;
  document.querySelectorAll('[data-weather]').forEach((b) => b.classList.toggle('active', b.dataset.weather === w));
  if (!H.lights) return;
  const presets = {
    day:    { key: '#ffe2ba', ki: 3.1, fill: '#f2dcc2', fi: 0.85, sky: '#f8f0dc', leak: '#6b5c42', glow: 0.25, haze: '#dfd5bc', hazeAmt: 0.25, exp: 0.86, shadowTint: '#3b2d1f' },
    sunset: { key: '#ffad70', ki: 3.3, fill: '#9f8ec0', fi: 0.95, sky: '#ffcca0', leak: '#7c4438', glow: 1.35, haze: '#d99c7a', hazeAmt: 0.36, exp: 0.90, shadowTint: '#2b1e40' },
    night:  { key: '#9cb6f5', ki: 1.45, fill: '#5b72b5', fi: 0.72, sky: '#243773', leak: '#16224f', glow: 2.4,  haze: '#0d173b', hazeAmt: 0.72, exp: 0.92, shadowTint: '#111a42' },
    rain:   { key: '#b8ccd9', ki: 1.9, fill: '#8fa4b5', fi: 0.95, sky: '#7c94a8', leak: '#364d5e', glow: 1.45, haze: '#9fb4c2', hazeAmt: 0.45, exp: 0.84, shadowTint: '#243747' },
  };
  const p = presets[w] || presets.day;
  H.lights.key.color.set(p.key); H.lights.key.intensity = p.ki;
  H.lights.fill.color.set(p.fill); H.lights.fill.intensity = p.fi;
  H.lights.sky.color.set(p.sky); H.PAPER_LIGHT.leak.value.set(p.leak);
  if (H.post) {
    Object.assign(H.post.o, { haze: p.haze, hazeAmount: p.hazeAmt, exposure: p.exp, shadowTint: p.shadowTint });
    H.post.apply();
  }
  H.scene.traverse((o) => o.userData.setGlow?.(p.glow));
}

// ---- Pomodoro Timer + Town Growth ----
let unlocked = 3;
let secLeft = 25 * 60;
let running = false;
let timerAcc = 0;

function formatTime(s) {
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}
function unlockNext() {
  if (unlocked < unlockables.length) {
    const item = unlockables[unlocked];
    item.handle.group.visible = true;
    item.handle.reset(0);
    item.handle.setOpen(true, 0);
    unlocked++;
    document.getElementById('sessVal').textContent = String(unlocked);
    document.getElementById('buildVal').textContent = `${unlocked} / ${unlockables.length}`;
    const t = document.getElementById('toast');
    t.textContent = `Hoàn thành phiên tập trung! Đã dựng thêm: ${item.name}`; t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 2500);
    playChime();
  } else {
    const t = document.getElementById('toast');
    t.textContent = 'Thị trấn của bạn đã hoàn thiện đủ 12 công trình!'; t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 2200);
  }
}

// ---- Procedural Web Audio Lo-Fi Mixer (Rain / Wind / Campfire + Chime) ----
let actx = null;
const mixer = { rain: null, wind: null, fire: null };
function ensureAudio() {
  if (actx) { if (actx.state === 'suspended') actx.resume(); return; }
  actx = new (window.AudioContext || window.webkitAudioContext)();
  const mkLoop = (type, freq, q) => {
    const buf = actx.createBuffer(1, actx.sampleRate * 2, actx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (type === 'fire' ? (Math.random() < 0.015 ? 0.9 : 0.15) : 0.35);
    const src = actx.createBufferSource(); src.buffer = buf; src.loop = true;
    const flt = actx.createBiquadFilter(); flt.type = type === 'rain' ? 'bandpass' : 'lowpass'; flt.frequency.value = freq; flt.Q.value = q;
    const g = actx.createGain(); g.gain.value = 0;
    src.connect(flt).connect(g).connect(actx.destination); src.start();
    return g;
  };
  mixer.rain = mkLoop('rain', 1400, 0.7);
  mixer.wind = mkLoop('wind', 380, 1.2);
  mixer.fire = mkLoop('fire', 720, 0.9);
}
function playChime() {
  try {
    ensureAudio();
    const now = actx.currentTime;
    [523.25, 659.25, 783.99].forEach((f, i) => {
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.001, now + i * 0.09);
      g.gain.linearRampToValueAtTime(0.12, now + i * 0.09 + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.7);
      o.connect(g).connect(actx.destination); o.start(now + i * 0.09); o.stop(now + i * 0.09 + 0.75);
    });
  } catch {}
}

H.onStep((t, dt) => {
  rainLife.group.visible = curWeather === 'rain';
  fireflyLife.group.visible = curWeather === 'night' || curWeather === 'sunset';
  if (rainLife.group.visible) rainLife.update(dt * 1.6, H.target);
  if (fireflyLife.group.visible) fireflyLife.update(dt, H.target);
  if (running) {
    timerAcc += dt;
    if (timerAcc >= 1) {
      timerAcc -= 1; secLeft = Math.max(0, secLeft - 1);
      document.getElementById('timerTxt').textContent = formatTime(secLeft);
      if (secLeft === 0) { running = false; document.getElementById('btnTimerToggle').textContent = 'Bắt đầu'; secLeft = 25 * 60; unlockNext(); }
    }
  }
});

H.start();
// Hide locked buildings until unlocked by Pomodoro sessions!
for (let i = unlocked; i < unlockables.length; i++) {
  unlockables[i].handle.group.visible = false;
  unlockables[i].handle.reset(0);
}
setWeather('day');

document.getElementById('btnTimerToggle').addEventListener('click', (e) => {
  e.stopPropagation();
  running = !running;
  e.target.textContent = running ? 'Tạm dừng' : 'Bắt đầu';
});
document.getElementById('btnTimerReset').addEventListener('click', (e) => {
  e.stopPropagation();
  running = false; secLeft = 25 * 60;
  document.getElementById('timerTxt').textContent = '25:00';
  document.getElementById('btnTimerToggle').textContent = 'Bắt đầu';
});
document.getElementById('btnDemoGrow').addEventListener('click', (e) => { e.stopPropagation(); unlockNext(); });
window.setWeather = setWeather;
document.querySelector('.dock').addEventListener('pointerdown', (e) => e.stopPropagation());
document.querySelectorAll('[data-weather]').forEach((b) => {
  b.addEventListener('click', (e) => { e.stopPropagation(); setWeather(b.dataset.weather); });
});

for (const [id, lbl, key] of [['sRain', 'vRain', 'rain'], ['sWind', 'vWind', 'wind'], ['sFire', 'vFire', 'fire']]) {
  document.getElementById(id).addEventListener('input', (e) => {
    const v = Number(e.target.value);
    document.getElementById(lbl).textContent = `${v}%`;
    ensureAudio();
    mixer[key].gain.setTargetAtTime((v / 100) * 0.25, actx.currentTime, 0.1);
  });
}
