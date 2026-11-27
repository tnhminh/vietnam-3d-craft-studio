// 16-yearreview.js — 3D Pop-Up "Year in Review 2026" 4-Season Book + Glowing 2027 Wish Star
import { boxFold } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from './harness.js';
import { feltTextures, stitchPoly, mountStudioNav } from './materials.js';

mountStudioNav('16');

const H = createHarness({
  ground: '#dfd4c2',
  stock: '#f8f2e6',
  view: { pitch: 44, dist: 54, target: [0, 2.0, -1], fov: 26 },
  bounds: { x0: -56, x1: 56, z0: -48, z1: 36 },
  lens: { blur: 10, band: 0.5 },
  light: { key: '#ffe6c0', keyIntensity: 3.1, leak: '#6f5a44' },
  makeTextures: (r, stock) => feltTextures(r, stock, { seed: 161 }),
});

const popup = (pts, paint, o = {}) => H.popup(pts, paint, { thickness: 0.12, edgeWidth: 0.05, ...o });

H.printGround(({ g, ppu, X, Z, torn }) => {
  torn([[-26, -15], [0, -15], [0, 0], [-26, 0]], '#e8d8d6', 'rgba(255,250,242,0.7)');
  torn([[0, -15], [26, -15], [26, 0], [0, 0]], '#bfe0e6', 'rgba(255,250,242,0.7)');
  torn([[-26, 0], [0, 0], [0, 15], [-26, 15]], '#e8cfa6', 'rgba(255,250,242,0.7)');
  torn([[0, 0], [26, 0], [26, 15], [0, 15]], '#c9d6e4', 'rgba(255,250,242,0.7)');
  g.save();
  g.strokeStyle = 'rgba(110, 82, 54, 0.35)'; g.lineWidth = 3; g.setLineDash([10, 7]);
  g.beginPath(); g.moveTo(X(0), Z(-15)); g.lineTo(X(0), Z(15)); g.moveTo(X(-26), Z(0)); g.lineTo(X(26), Z(0)); g.stroke();
  g.restore();
}, { ppu: 22, seed: 161 });

// Centerpiece 2027 Golden Wish Star
const starPts = [];
for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 === 0 ? 3.2 : 1.35; starPts.push([Math.cos(a) * r, 3.8 + Math.sin(a) * r]); }
const wishStar = popup(starPts, (P) => {
  P.gradient('#ffe882', '#d99824', 0.4);
  P.draw(() => stitchPoly(P.g, starPts, { color: '#fff8dc', width: 0.06, inset: 0.14, skipBottom: false }));
  P.glow((g) => { g.fillStyle = '#ffe56b'; g.beginPath(); g.arc(0, 3.8, 2.2, 0, Math.PI * 2); g.fill(); });
}, { x: 0, z: -1.0, cross: true, sway: 0.2 });
H.glowing(wishStar.group);

// Q1: Spring — Pink Blossom Tree (-11, -7)
const sprPts = [[-0.4, 0], [0.4, 0], [0.5, 2.0], [2.8, 3.2], [2.6, 5.4], [0, 6.4], [-2.6, 5.4], [-2.8, 3.2], [-0.5, 2.0]];
popup(sprPts, (P) => { P.gradient('#f7bcc8', '#df7c92', 0.45); P.draw(() => { P.g.fillStyle = '#633c26'; P.g.fillRect(-0.45, 0, 0.9, 2.5); stitchPoly(P.g, sprPts, { color: '#fff6f4', width: 0.05, inset: 0.1 }); }); }, { x: -11, z: -7, cross: true, sway: 0.4 });

// Q2: Summer — Paper Sailboat (11, -7)
const boatPts = [[-2.4, 0.5], [-1.7, 0], [1.7, 0], [2.4, 0.5], [0.15, 0.5], [0.15, 4.8], [2.1, 1.0], [0.15, 1.0], [-0.1, 0.5]];
popup(boatPts, (P) => { P.fill('#fff8ec'); P.draw(() => { P.g.fillStyle = '#2d6c80'; P.g.fillRect(-2.4, 0, 4.8, 0.55); stitchPoly(P.g, boatPts, { color: '#d4823a', width: 0.05, inset: 0.1 }); }); }, { x: 11, z: -7, yaw: -0.25, sway: 0.4 });

// Q3: Autumn — Golden Maple Tree (-11, 7)
popup(sprPts, (P) => { P.gradient('#f2a544', '#c85028', 0.45); P.draw(() => { P.g.fillStyle = '#5e3820'; P.g.fillRect(-0.45, 0, 0.9, 2.5); stitchPoly(P.g, sprPts, { color: '#fff2d2', width: 0.05, inset: 0.1 }); }); }, { x: -11, z: 7, cross: true, sway: 0.4 });

// Q4: Winter — Warm Glowing Cottage (11, 7)
const cot = boxFold({
  w: 4.4, d: 3.4, wallH: 2.8, roofH: 1.9, paper: H.paper, seed: 16,
  paints: {
    front: (P) => { P.fill('#f6efe0'); P.glow((g) => { g.fillStyle = '#ffd266'; g.fillRect(-1.4, 1.0, 1.0, 1.0); g.fillRect(0.4, 1.0, 1.0, 1.0); }); },
    side: (P) => P.fill('#e8dec8'),
    roof: (P) => P.fill('#3b5d75'),
  },
});
H.glowing(cot);
popup(null, null, { node: cot, height: 4.8, x: 11, z: 7, yaw: -0.22, sway: 0 });

const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 161, wind: [0.35, 0.15], box: { w: 40, d: 32, h: 12 } });
life.fallers({ count: 22, colors: ['#f7bcc8', '#f2a544', '#ffffff', '#ffe56b'] });

const SEASONS = {
  all:    { badge: '4 Mùa', title: 'Nhìn Lại Năm 2026 — 4 Mùa Rực Rỡ', desc: 'Cả 4 mùa kỷ niệm hội tụ quanh Ngôi Sao Điều Ước 2027 ở trung tâm cuốn sách.', cam: { x: 0, z: -1, dist: 54 } },
  spring: { badge: 'Mùa Xuân', title: 'Xuân 2026 — Khởi Đầu Đầy Cảm Hứng', desc: 'Những dự định mới chớm nở cùng sắc hoa đào ngày đầu năm.', cam: { x: -11, z: -7, dist: 30 } },
  summer: { badge: 'Mùa Hạ', title: 'Hạ 2026 — Ra Khơi & Bứt Phá', desc: 'Chuyến đi biển rực nắng và những cột mốc đáng tự hào giữa năm.', cam: { x: 11, z: -7, dist: 30 } },
  autumn: { badge: 'Mùa Thu', title: 'Thu 2026 — Gặt Hái Thành Quả', desc: 'Mùa lá vàng chín rộ — lúc nhìn lại những trái ngọt sau nhiều tháng bền bỉ.', cam: { x: -11, z: 7, dist: 30 } },
  winter: { badge: 'Mùa Đông', title: 'Đông 2026 — Ấm Áp & Sẵn Sàng Đón Tết', desc: 'Quây quần bên ánh đèn ấm, khép lại năm cũ để chào đón năm mới 2027.', cam: { x: 11, z: 7, dist: 30 } },
};

let camGoal = null;
H.onStep((t, dt) => {
  life.update(dt, H.target);
  wishStar.group.rotation.y += 0.55 * dt;
  if (camGoal) {
    const k = Math.min(1, dt * 4);
    H.target.x += (camGoal.x - H.target.x) * k;
    H.target.z += (camGoal.z - H.target.z) * k;
    H.view.dist += (camGoal.dist - H.view.dist) * k;
    if (Math.hypot(camGoal.x - H.target.x, camGoal.z - H.target.z) < 0.08 && Math.abs(camGoal.dist - H.view.dist) < 0.2) camGoal = null;
  }
});

H.start();

document.querySelector('.hud-card').addEventListener('pointerdown', (e) => e.stopPropagation());
document.querySelector('.dock').addEventListener('pointerdown', (e) => e.stopPropagation());
document.querySelectorAll('[data-season]').forEach((b) => b.addEventListener('click', (e) => {
  e.stopPropagation();
  const s = SEASONS[b.dataset.season];
  document.getElementById('seasonBadge').textContent = s.badge;
  document.getElementById('yrTitle').textContent = s.title;
  document.getElementById('yrDesc').textContent = s.desc;
  camGoal = { ...s.cam };
  document.querySelectorAll('[data-season]').forEach((x) => x.classList.toggle('active', x === b));
}));
document.getElementById('btnFoldBook').addEventListener('click', (e) => { e.stopPropagation(); window.__papercraft?.toggle(); });
document.getElementById('btnLightWish').addEventListener('click', (e) => {
  e.stopPropagation();
  const wish = document.getElementById('inWish').value.trim() || 'An Khang Thịnh Vượng 2027!';
  document.getElementById('wishState').textContent = 'Đã thắp sáng ✨';
  document.getElementById('yrTitle').textContent = 'Điều Ước 2027 Đã Thắp Sáng!';
  document.getElementById('yrDesc').textContent = `"${wish}" — Ngôi sao vàng ở giữa cuốn sách đã bừng sáng đón giao thừa!`;
  if (H.lights) { H.lights.key.color.set('#a8bef5'); H.lights.key.intensity = 1.6; H.scene.traverse((o) => o.userData.setGlow?.(2.6)); }
  camGoal = { x: 0, z: -1, dist: 38 };
  const t = document.getElementById('toast');
  t.textContent = '✨ Đã thắp sáng Ngôi Sao Điều Ước 2027!'; t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2500);
});
