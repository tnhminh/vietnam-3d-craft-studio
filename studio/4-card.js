// 4-card.js — Personalized 3D Pop-Up Greeting Card (Tết / Trung Thu / Sinh Nhật) with Shareable URL & Fireworks
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { layeredCard, boxFold, paperMaterial } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from './harness.js';
import { silkBrocadeTextures, stitchPoly, applique, mountStudioNav } from './materials.js';

mountStudioNav('4');

const Q = new URLSearchParams(location.search);
let activeTheme = ['tet', 'midautumn', 'birthday'].includes(Q.get('theme')) ? Q.get('theme') : 'tet';

const H = createHarness({
  ground: '#b93b2d',
  stock: '#f9f1e2',
  view: { pitch: 42, dist: 50, target: [0, 2.2, -1], fov: 27 },
  bounds: { x0: -52, x1: 52, z0: -46, z1: 36 },
  lens: { blur: 10, band: 0.5 },
  light: { key: '#ffe2b0', keyIntensity: 3.2, leak: '#78261e' },
  makeTextures: (r, stock) => silkBrocadeTextures(r, stock, { seed: 43 }),
});

const rnd = P2.rng(404);
const popup = (pts, paint, o = {}) => H.popup(pts, paint, { thickness: 0.12, edgeWidth: 0.05, ...o });

// Printed embossed greeting card base (cream card sheet with gold border + fold crease down center!)
H.printGround(({ g, ppu, X, Z, torn }) => {
  torn([[-26, -16], [26, -16], [26, 16], [-26, 16]], '#f5ebd6', 'rgba(220,175,78,0.85)');
  g.save();
  g.strokeStyle = '#d49d3b'; g.lineWidth = 3.5; g.setLineDash([12, 8]);
  g.strokeRect(X(-24), Z(-14), 48 * ppu, 28 * ppu);
  // Center horizontal greeting-card fold crease
  g.strokeStyle = 'rgba(130, 82, 42, 0.28)'; g.lineWidth = 2.5; g.setLineDash([]);
  g.beginPath(); g.moveTo(X(-26), Z(0)); g.lineTo(X(26), Z(0)); g.stroke();
  g.restore();
}, { ppu: 22, seed: 44 });

const groups = { tet: [], midautumn: [], birthday: [] };

// ---- THEME 1: TẾT NGUYÊN ĐÁN (Cây Mai Vàng, Bánh Chưng, Lồng Đèn Đỏ) ----
const maiPts = [[-0.5, 0], [0.5, 0], [0.65, 2.4], [3.8, 3.6], [4.2, 6.2], [2.4, 8.2], [0, 8.8], [-2.6, 8.0], [-4.2, 5.8], [-3.6, 3.4], [-0.65, 2.4]];
const paintMai = (P) => {
  const { g } = P;
  P.gradient('#f6d458', '#d99824', 0.45);
  P.draw(() => {
    g.fillStyle = '#5c341d'; g.fillRect(-0.55, 0, 1.1, 3.2);
    g.strokeStyle = '#5c341d'; g.lineWidth = 0.25;
    g.beginPath(); g.moveTo(0, 2.5); g.lineTo(-2.4, 5.4); g.moveTo(0, 2.9); g.lineTo(2.5, 5.6); g.moveTo(0, 3.2); g.lineTo(0, 7.2); g.stroke();
    // 5-petal golden apricot blossoms
    for (let i = 0; i < 24; i++) {
      const a = i * 1.9, r = 0.8 + (i % 5) * 0.65, fx = Math.cos(a) * r, fy = 5.4 + Math.sin(a) * r * 0.72;
      g.fillStyle = i % 3 === 0 ? '#fff2a6' : '#ffd238';
      g.beginPath(); g.arc(fx, fy, 0.34, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#c83c24'; g.beginPath(); g.arc(fx, fy, 0.09, 0, Math.PI * 2); g.fill();
    }
    stitchPoly(g, maiPts, { color: '#fff4d4', width: 0.055, inset: 0.12 });
  });
};
groups.tet.push(popup(maiPts, paintMai, { x: 0, z: -3.5, cross: true, sway: 0.35 }));

// Bánh Chưng folded boxes
for (const [bx, bz, by] of [[-5.5, 1.5, 0.25], [5.5, 1.8, -0.2]]) {
  const bc = boxFold({
    w: 3.4, d: 3.4, wallH: 1.6, roofH: 0.15, overhang: 0.05, paper: H.paper, seed: 5,
    paints: {
      front: (P) => { P.fill('#4b7c42'); P.draw(() => { P.g.strokeStyle = '#f2e4bd'; P.g.lineWidth = 0.16; P.g.beginPath(); P.g.moveTo(-0.5, 0); P.g.lineTo(-0.5, 1.6); P.g.moveTo(0.5, 0); P.g.lineTo(0.5, 1.6); P.g.stroke(); }); },
      side: (P) => { P.fill('#3d6a36'); },
      roof: (P) => { P.fill('#598e4e'); P.draw(() => { P.g.strokeStyle = '#f2e4bd'; P.g.lineWidth = 0.18; P.g.beginPath(); P.g.moveTo(-1.7, 0); P.g.lineTo(1.7, 0); P.g.moveTo(0, -1.7); P.g.lineTo(0, 1.7); P.g.stroke(); }); },
    },
  });
  groups.tet.push(popup(null, null, { node: bc, height: 1.8, x: bx, z: bz, yaw: by, sway: 0 }));
}
// Red Tet Lanterns
const lantPts = [[-0.1, 0], [0.1, 0], [0.1, 2.2], [1.2, 2.6], [1.45, 3.7], [1.1, 4.7], [0, 5.1], [-1.1, 4.7], [-1.45, 3.7], [-1.2, 2.6], [-0.1, 2.2]];
const lantMat = H.printed(lantPts, (P) => {
  P.gradient('#e03b28', '#a82214', 0.4);
  P.draw(() => { P.g.fillStyle = '#f0bc42'; P.g.fillRect(-0.8, 2.45, 1.6, 0.25); P.g.fillRect(-0.8, 4.6, 1.6, 0.25); stitchPoly(P.g, lantPts, { color: '#ffd966', width: 0.05, inset: 0.1 }); });
  P.glow((g) => { g.fillStyle = '#ffbf54'; g.beginPath(); g.ellipse(0, 3.65, 0.75, 0.8, 0, 0, Math.PI * 2); g.fill(); });
}, { res: 1.0 });
for (const [lx, lz] of [[-9.5, -2.5], [9.5, -2.5]]) {
  const lh = popup(lantPts, null, { materials: lantMat, x: lx, z: lz, cross: true, sway: 0.55 });
  H.glowing(lh.group);
  groups.tet.push(lh);
}

// ---- THEME 2: TRUNG THU (Trăng Rằm Khổng Lồ, Đèn Ông Sao & Thỏ Ngọc) ----
const moonPts = Array.from({ length: 28 }, (_, i) => { const a = (i / 28) * Math.PI * 2; return [Math.cos(a) * 4.6, 4.8 + Math.sin(a) * 4.6]; });
const moonH = popup(moonPts, (P) => {
  P.gradient('#fff3b0', '#f0b844', 0.4);
  P.glow((g) => { g.fillStyle = '#ffe588'; g.beginPath(); g.arc(0, 4.8, 3.9, 0, Math.PI * 2); g.fill(); });
  P.draw(() => stitchPoly(P.g, moonPts, { color: '#fff9e0', width: 0.06, inset: 0.15, skipBottom: false }));
}, { x: 0, z: -6, sway: 0.15 });
H.glowing(moonH.group);
groups.midautumn.push(moonH);

const starPts = [];
for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 === 0 ? 2.6 : 1.05; starPts.push([Math.cos(a) * r, 3.0 + Math.sin(a) * r]); }
for (const [sx, sz, col] of [[-6.5, 0.5, '#df3d2b'], [6.5, 0.5, '#2b8096']]) {
  const sh = popup(starPts, (P) => {
    P.fill(col);
    P.draw(() => stitchPoly(P.g, starPts, { color: '#ffe066', width: 0.06, inset: 0.12, skipBottom: false }));
  }, { x: sx, z: sz, sway: 0.5 });
  groups.midautumn.push(sh);
}

// ---- THEME 3: SINH NHẬT (Bánh Kem 3 Tầng Pop-Up + Nến Sáng + Bóng Bay) ----
const cakePts = [[-3.4, 0], [3.4, 0], [3.4, 2.0], [2.4, 2.0], [2.4, 3.6], [1.45, 3.6], [1.45, 5.0], [0.22, 5.0], [0.22, 6.4], [0, 7.2], [-0.22, 6.4], [-0.22, 5.0], [-1.45, 5.0], [-1.45, 3.6], [-2.4, 3.6], [-2.4, 2.0], [-3.4, 2.0]];
const cakeH = popup(cakePts, (P) => {
  const { g } = P;
  P.gradient('#fff7ea', '#f4d5cb', 0.4);
  applique(P, (gg) => { gg.beginPath(); gg.rect(-3.4, 1.4, 6.8, 0.62); gg.rect(-2.4, 3.0, 4.8, 0.62); gg.rect(-1.45, 4.45, 2.9, 0.58); }, '#eb7a8d', { stitch: '#fff6e4' });
  P.draw(() => {
    g.fillStyle = '#4298b5'; g.fillRect(-0.22, 5.0, 0.44, 1.4);
    g.fillStyle = '#ffcf48'; g.beginPath(); g.ellipse(0, 6.75, 0.24, 0.42, 0, 0, Math.PI * 2); g.fill();
    stitchPoly(g, cakePts, { color: '#d48492', width: 0.05, inset: 0.1 });
  });
  P.glow((gg) => { gg.fillStyle = '#ffe066'; gg.beginPath(); gg.arc(0, 6.75, 0.36, 0, Math.PI * 2); gg.fill(); });
}, { x: 0, z: -2.0, cross: true, sway: 0.15 });
H.glowing(cakeH.group);
groups.birthday.push(cakeH);

const balPts = [[-0.06, 0], [0.06, 0], [0.06, 2.8], [1.3, 4.2], [1.35, 5.6], [0, 6.5], [-1.35, 5.6], [-1.3, 4.2], [-0.06, 2.8]];
for (const [bx, bz, col] of [[-7.2, -1.0, '#e85a6b'], [-4.5, -4.5, '#f2b844'], [5.0, -4.2, '#4ea3b8'], [7.5, -0.8, '#8a6ec4']]) {
  groups.birthday.push(popup(balPts, (P) => {
    P.gradient(P2.shade(col, 0.16), P2.shade(col, -0.14), 0.4);
    P.draw(() => stitchPoly(P.g, balPts, { color: '#fff6e4', width: 0.05, inset: 0.12 }));
  }, { x: bx, z: bz, sway: 0.85 }));
}

// ---- Confetti / Fireworks Paper Burst ----
const sparks = [];
const sparkGeo = new THREE.PlaneGeometry(0.45, 0.45);
const sparkCols = ['#ffcf48', '#eb4b3b', '#52b8cf', '#f792a6', '#fff6d6'];
function launchFireworks() {
  for (let b = 0; b < 2; b++) {
    const ox = (b === 0 ? -5 : 5) + (Math.random() - 0.5) * 4, oy = 7 + Math.random() * 3, oz = -4;
    for (let i = 0; i < 24; i++) {
      const m = new THREE.Mesh(sparkGeo, paperMaterial({ color: sparkCols[i % sparkCols.length], emissive: sparkCols[i % sparkCols.length], emissiveIntensity: 0.8, side: THREE.DoubleSide }));
      m.position.set(ox, oy, oz);
      H.scene.add(m);
      const a = Math.random() * Math.PI * 2, elev = (Math.random() - 0.3) * Math.PI;
      const spd = 4 + Math.random() * 6;
      sparks.push({ m, vx: Math.cos(a) * Math.cos(elev) * spd, vy: Math.sin(elev) * spd + 3, vz: Math.sin(a) * Math.cos(elev) * spd, life: 1.8 });
    }
  }
}

const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 404, wind: [0.4, 0.2], box: { w: 36, d: 28, h: 12 } });
life.fallers({ count: 22, colors: ['#ffd248', '#f5788a', '#fff6dc'] });

const DEFAULT_MSGS = {
  tet: 'Chúc Mừng Năm Mới — Vạn Sự Như Ý!',
  midautumn: 'Trung Thu Đoàn Viên — Trăng Rằm Hạnh Phúc!',
  birthday: 'Chúc Mừng Sinh Nhật — Luôn Rạng Rỡ!',
};
function setTheme(th, updateMsg = false) {
  activeTheme = th;
  for (const [k, arr] of Object.entries(groups)) {
    const show = k === th;
    for (let i = 0; i < arr.length; i++) {
      arr[i].group.visible = show;
      if (show) arr[i].reset(0);
      arr[i].setOpen(show, show ? 0.08 + i * 0.08 : 0);
    }
  }
  document.querySelectorAll('[data-theme]').forEach((b) => b.classList.toggle('active', b.dataset.theme === th));
  if (updateMsg) {
    document.getElementById('inMsg').value = DEFAULT_MSGS[th];
    syncText();
  }
  launchFireworks();
}

function syncText() {
  document.getElementById('cardTo').textContent = `Gửi tặng: ${document.getElementById('inTo').value || 'Bạn'}`;
  document.getElementById('cardMsg').textContent = document.getElementById('inMsg').value || DEFAULT_MSGS[activeTheme];
  document.getElementById('cardFrom').textContent = `— Từ: ${document.getElementById('inFrom').value || 'Bạn thân'}`;
}

H.onStep((t, dt) => {
  life.update(dt, H.target);
  for (let i = sparks.length - 1; i >= 0; i--) {
    const s = sparks[i];
    s.vy -= 9.5 * dt;
    s.m.position.x += s.vx * dt; s.m.position.y += s.vy * dt; s.m.position.z += s.vz * dt;
    s.m.rotation.x += 5 * dt; s.m.rotation.z += 4 * dt;
    s.life -= dt;
    s.m.scale.setScalar(Math.max(0.01, s.life / 1.8));
    if (s.life <= 0) { H.scene.remove(s.m); sparks.splice(i, 1); }
  }
});

// Load URL custom greeting if shared!
if (Q.get('to')) document.getElementById('inTo').value = Q.get('to');
if (Q.get('msg')) document.getElementById('inMsg').value = Q.get('msg');
if (Q.get('from')) document.getElementById('inFrom').value = Q.get('from');
syncText();

H.start();
setTimeout(() => setTheme(activeTheme, false), 150);

document.querySelectorAll('[data-theme]').forEach((b) => b.addEventListener('click', () => setTheme(b.dataset.theme, true)));
['inTo', 'inMsg', 'inFrom'].forEach((id) => document.getElementById(id).addEventListener('input', syncText));
document.getElementById('btnFoldCard').addEventListener('click', () => {
  const arr = groups[activeTheme];
  const anyOpen = arr.some((h) => h.isOpen !== false);
  arr.forEach((h, i) => { h.isOpen = !anyOpen; h.setOpen(!anyOpen, i * 0.06); });
});
document.getElementById('btnFireworks').addEventListener('click', launchFireworks);
document.getElementById('btnShare').addEventListener('click', () => {
  const u = new URL(location.href);
  u.searchParams.set('theme', activeTheme);
  u.searchParams.set('to', document.getElementById('inTo').value);
  u.searchParams.set('msg', document.getElementById('inMsg').value);
  u.searchParams.set('from', document.getElementById('inFrom').value);
  history.replaceState(null, '', u.toString());
  navigator.clipboard?.writeText(u.toString()).catch(() => {});
  const t = document.getElementById('toast');
  t.textContent = 'Đã tạo & sao chép link thiệp cá nhân hóa!'; t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2400);
});
