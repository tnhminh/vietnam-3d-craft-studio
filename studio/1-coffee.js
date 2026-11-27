// 1-coffee.js — F&B Coffee Origin QR Storytelling (Burlap & Recycled Kraft 3D Diorama)
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { layeredCard, boxFold } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from './harness.js';
import { burlapKraftTextures, stitchPoly, applique, mountStudioNav } from './materials.js';

mountStudioNav('1');

const C = {
  kraft: '#c8ab80', basalt: '#9b5c3c', leaf: '#4b6b3e', leafLight: '#738d52',
  cherry: '#c43628', roast: '#3d2214', bean: '#693c22', cream: '#f4e8d1', tin: '#b8b2a6',
};

const H = createHarness({
  ground: C.kraft,
  stock: '#efe2cb',
  view: { pitch: 44, dist: 56, target: [-10, 1.5, -4], fov: 27 },
  bounds: { x0: -60, x1: 60, z0: -52, z1: 38 },
  lens: { blur: 11, band: 0.45 },
  light: { key: '#ffddb0', keyIntensity: 3.1, leak: '#784424' },
  makeTextures: (r, stock) => burlapKraftTextures(r, stock, { seed: 11 }),
});

const rnd = P2.rng(2026);
const popup = (pts, paint, o = {}) => H.popup(pts, paint, { thickness: 0.11, edgeWidth: 0.055, ...o });

// Printed burlap/kraft ground with basalt red-soil contour terraces & meandering path
H.printGround(({ g, ppu, X, Z, washes, torn, ribbon }) => {
  washes([C.kraft, '#b99567', '#c4a478', '#a87d52']);
  // Basalt red-earth hillside zone (left)
  torn([[-38, -28], [-2, -26], [-6, 10], [-38, 12]], P2.rgba(C.basalt, 0.48), 'rgba(245,232,208,0.45)');
  // Drying courtyard burlap patch (center)
  torn([[-5, -10], [10, -10], [10, 6], [-5, 6]], P2.rgba('#d8c19a', 0.85), 'rgba(92,58,28,0.4)');
  // Stitched contour lines across the coffee hills
  g.save();
  g.strokeStyle = 'rgba(244, 232, 208, 0.52)'; g.lineWidth = 2; g.setLineDash([9, 7]);
  for (let i = 0; i < 6; i++) {
    g.beginPath();
    g.ellipse(X(-16), Z(-8), (8 + i * 4.2) * ppu, (5 + i * 2.8) * ppu, -0.25, 0, Math.PI * 2);
    g.stroke();
  }
  g.restore();
  // Kraft road connecting farm -> drying racks -> roastery -> coffee phin
  ribbon((z) => -14 + (z + 12) * 1.45 + Math.sin(z * 0.25) * 2.5, 2.2, P2.rgba('#e8d7b8', 0.78), -22, 18, 0.3);
}, { ppu: 22, seed: 41 });

// 1. Coffee Hills & Coffee Shrubs loaded with red cherries (Left: x ~ -16, z ~ -6)
const peak = (w, h, lean = 0.1) => {
  const p = [[w / 2, 0]];
  for (let i = 1; i < 20; i++) {
    const t = i / 20, x = w / 2 - t * w;
    p.push([x, h * (1 - Math.pow(Math.min(1, Math.abs(x / (w / 2) - lean)), 1.6))]);
  }
  p.push([-w / 2, 0]); return p;
};
for (const [hx, hz, hw, hh] of [[-22, -22, 16, 11], [-8, -24, 15, 10], [10, -24, 15, 9.5], [24, -18, 13, 8.5]]) {
  const layers = [0, 1, 2].map((k) => {
    const pts = peak(hw * (1 - k * 0.15), hh * (1 - k * 0.2), k % 2 ? 0.16 : -0.1);
    const col = P2.shade('#6c7f4d', -0.18 + k * 0.14);
    return {
      pts, z: k * 0.65,
      paint: (P) => { P.gradient(P2.shade(col, 0.12), P2.shade(col, -0.15), 0.4); P.draw(() => stitchPoly(P.g, pts, { color: C.cream, width: 0.05, inset: 0.15 })); },
    };
  });
  popup(null, null, { node: layeredCard(layers, H.cardOpts(hx, hz, 1, null, 0.9)), height: hh, x: hx, z: hz });
}

// Coffee shrubs (slotted cross with red coffee cherries!)
const coffeeBushPts = P2.shape.mound(rnd, { w: 3.4, h: 3.0, lobes: 7, depth: 0.2 });
const coffeeBushMat = H.printed(coffeeBushPts, (P) => {
  const { g, box } = P;
  P.gradient(C.leafLight, C.leaf, 0.45);
  P.draw(() => {
    // Red ripe coffee cherries
    for (let i = 0; i < 16; i++) {
      const cx = box.x0 + 0.5 + (i % 5) * 0.6 + (i % 2) * 0.15;
      const cy = box.y0 + 0.55 + Math.floor(i / 5) * 0.55;
      g.fillStyle = C.cherry; g.beginPath(); g.arc(cx, cy, 0.14, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ff9885'; g.beginPath(); g.arc(cx - 0.04, cy + 0.04, 0.04, 0, Math.PI * 2); g.fill();
    }
    stitchPoly(g, coffeeBushPts, { color: C.cream, width: 0.045, inset: 0.1 });
  });
}, { res: 1.0 });
for (const [bx, bz] of [
  [-18, -10], [-14, -12], [-10, -9], [-20, -4], [-15, -5], [-11, -3], [-17, 1], [-12, 2], [-7, -14], [-22, -13],
]) {
  popup(coffeeBushPts, null, { materials: coffeeBushMat, x: bx, z: bz, cross: true, scale: 0.9 + rnd() * 0.25, sway: 0.45 });
}

// 2. Drying Racks & Burlap Coffee Sacks (Center: x ~ 1, z ~ -3)
const rackPts = [[-2.1, 0], [-1.8, 0], [-1.8, 0.95], [1.8, 0.95], [1.8, 0], [2.1, 0], [2.2, 1.55], [-2.2, 1.55]];
const paintRack = (P) => {
  const { g } = P; P.fill('#9a6e42');
  applique(P, (gg) => { gg.beginPath(); gg.rect(-2.0, 0.96, 4.0, 0.55); }, C.cherry, { stitch: C.cream, stitchWidth: 0.035 });
  P.draw(() => {
    for (let x = -1.7; x <= 1.7; x += 0.32) { g.fillStyle = '#7c2015'; g.beginPath(); g.arc(x, 1.24, 0.1, 0, Math.PI * 2); g.fill(); }
  });
};
for (const [rx, rz] of [[-1.5, -5.5], [3.5, -5.0], [-0.5, -1.5], [4.2, -1.0]]) {
  popup(rackPts, paintRack, { x: rx, z: rz, yaw: (rnd() - 0.5) * 0.2, sway: 0.1 });
}

// Burlap coffee sack with printed bean emblem
const sackPts = [[-1.1, 0], [1.1, 0], [1.25, 1.4], [0.75, 2.25], [1.0, 2.65], [-1.0, 2.65], [-0.75, 2.25], [-1.25, 1.4]];
const paintSack = (P) => {
  const { g } = P; P.gradient('#d4b483', '#a68252', 0.4);
  P.draw(() => {
    g.fillStyle = C.roast; g.beginPath(); g.ellipse(0, 1.2, 0.42, 0.58, 0.25, 0, Math.PI * 2); g.fill();
    g.strokeStyle = C.cream; g.lineWidth = 0.06; g.beginPath(); g.moveTo(-0.08, 1.72); g.quadraticCurveTo(0.12, 1.2, -0.06, 0.68); g.stroke();
    g.fillStyle = '#7a3c22'; g.fillRect(-0.82, 2.15, 1.64, 0.16);
    stitchPoly(g, sackPts, { color: '#5c3a1e', width: 0.045, inset: 0.1 });
  });
};
for (const [sx, sz] of [[1.5, 2.2], [4.0, 2.8], [6.2, 1.8]]) popup(sackPts, paintSack, { x: sx, z: sz, yaw: (rnd() - 0.5) * 0.4, scale: 0.95 });

// 3. Roastery Folded House (x ~ 11, z ~ -7)
const roastery = boxFold({
  w: 5.5, d: 4.2, wallH: 3.6, roofH: 2.1, paper: H.paper, seed: 3,
  paints: {
    front: (P) => {
      P.gradient('#d9bf96', '#b8976a', 0.4);
      applique(P, (g) => { g.beginPath(); g.roundRect(-1.0, 0, 2.0, 2.2, 0.2); }, C.roast, { stitch: C.cream });
      P.draw(() => { P.g.fillStyle = '#ffbf5e'; P.g.fillRect(1.3, 1.3, 1.1, 1.1); P.g.fillRect(-2.4, 1.3, 1.1, 1.1); });
    },
    side: (P) => { P.gradient('#c6a77c', '#9e7e52', 0.4); },
    roof: (P) => { P.gradient('#7d3c28', '#522416', 0.4); P.marks('stripe', { color: '#3b180e', alpha: 0.45, size: 0.14 }); },
  },
});
popup(null, null, { node: roastery, height: 5.8, x: 11.5, z: -7.5, yaw: -0.22, sway: 0 });

// 4. Giant Hero Pop-Up Vietnamese Phin Coffee Cup (x ~ 13.5, z ~ 4.5)
const cupPts = [[-1.6, 0], [1.6, 0], [1.95, 2.4], [2.45, 2.4], [2.45, 2.75], [1.75, 2.75], [1.95, 4.75], [2.15, 5.1], [-2.15, 5.1], [-1.95, 4.75], [-1.75, 2.75], [-2.45, 2.75], [-2.45, 2.4], [-1.95, 2.4]];
const paintPhin = (P) => {
  const { g } = P;
  P.gradient('#f5ede0', '#dfd2bc', 0.45);
  // Dark coffee liquid & condensed milk layer inside cup
  applique(P, (gg) => { gg.beginPath(); gg.rect(-1.45, 0.12, 2.9, 0.62); }, '#f7ecd4', { stitch: '#c8ab80', stitchWidth: 0.03 });
  applique(P, (gg) => { gg.beginPath(); gg.rect(-1.55, 0.72, 3.1, 1.55); }, C.roast, { stitch: '#9e683e', stitchWidth: 0.035 });
  // Brushed aluminum Vietnamese Phin filter on top
  applique(P, (gg) => { gg.beginPath(); gg.rect(-2.4, 2.4, 4.8, 0.35); gg.rect(-1.85, 2.75, 3.7, 2.0); gg.rect(-2.1, 4.75, 4.2, 0.35); }, C.tin, { stitch: '#6c665c', stitchWidth: 0.035 });
  P.draw(() => stitchPoly(g, cupPts, { color: '#5c3c22', width: 0.048, inset: 0.09 }));
};
const phinHandle = popup(cupPts, paintPhin, { x: 13.5, z: 4.2, yaw: -0.35, sway: 0.15 });
H.setHero(phinHandle);

// Steam puffs rising from roastery & phin
const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 11, wind: [0.5, 0.2], box: { w: 40, d: 30, h: 10 } });
life.puffs({ at: [[11.5, 5.8, -7.5], [13.5, 5.4, 4.2]], perEmitter: 5, colors: ['#f6ebd6', '#fff4e2'] });
life.fallers({ count: 14, colors: [C.leafLight, C.cherry, C.cream] });

const STOPS = [
  { title: '1. Đồi Cà Phê Cầu Đất — 1.500m', desc: 'Hạt Arabica & Robusta chín mọng lớn lên trên nền đất đỏ bazan Tây Nguyên, tái hiện bằng từng lớp bao bố thô và lá giấy kraft.', m1: '1.500m', m2: '01 / 04', cam: { x: -14, z: -6, dist: 44 } },
  { title: '2. Phơi Nắng Giàn & Bao Bố Đay', desc: 'Trái cà phê chín đỏ được hái tay, phơi tự nhiên trên giàn lưới dưới nắng cao nguyên trước khi đóng vào những bao bố thủ công.', m1: '14 ngày', m2: '02 / 04', cam: { x: 1.5, z: -2.2, dist: 38 } },
  { title: '3. Lò Rang Mộc Thủ Công', desc: 'Mẻ rang vừa (Medium Roast) giữ trọn hương sô-cô-la và caramel tự nhiên, khói thơm lan tỏa từ nhà xưởng giấy kraft.', m1: '212°C', m2: '03 / 04', cam: { x: 11.5, z: -7.0, dist: 36 } },
  { title: '4. Ly Phin Đậm Vị Nguyên Bản', desc: 'Từng giọt cà phê phin sánh mịn hòa quyện sữa đặc. Quét QR trên ly để lưu mã giảm 20% cho lần thưởng thức tiếp theo!', m1: '100% Mộc', m2: '04 / 04', cam: { x: 13.5, z: 4.0, dist: 34 } },
];

let goal = { ...STOPS[0].cam, active: true };
function selectStop(i) {
  const s = STOPS[i];
  document.getElementById('stTitle').textContent = s.title;
  document.getElementById('stDesc').textContent = s.desc;
  document.getElementById('stMetric1').textContent = s.m1;
  document.getElementById('stMetric2').textContent = s.m2;
  document.querySelectorAll('[data-stop]').forEach((b) => b.classList.toggle('active', Number(b.dataset.stop) === i));
  goal = { ...s.cam, active: true };
}

H.onStep((t, dt) => {
  life.update(dt, H.target);
  if (goal.active) {
    const k = Math.min(1, dt * 3.8);
    H.target.x += (goal.x - H.target.x) * k;
    H.target.z += (goal.z - H.target.z) * k;
    H.view.dist += (goal.dist - H.view.dist) * k;
    if (Math.hypot(goal.x - H.target.x, goal.z - H.target.z) < 0.08 && Math.abs(goal.dist - H.view.dist) < 0.2) goal.active = false;
  }
});

H.start();
selectStop(0);

document.querySelectorAll('[data-stop]').forEach((b) => b.addEventListener('click', () => selectStop(Number(b.dataset.stop))));
document.getElementById('btnFold').addEventListener('click', () => window.__papercraft?.toggle());
document.getElementById('btnCopyCode').addEventListener('click', () => {
  navigator.clipboard?.writeText('KRAFT20').catch(() => {});
  const t = document.getElementById('toast');
  t.textContent = 'Đã lưu mã ưu đãi KRAFT20 (-20%)!'; t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2200);
});
