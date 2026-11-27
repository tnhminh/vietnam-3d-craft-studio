// 9-portfolio.js — 3D Pop-Up Creative Desk Portfolio (Cardstock & Balsa Wood)
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { boxFold } from 'papercraft/lib/paperkit-3d.js';
import { createHarness } from './harness.js';
import { architecturalPaperTextures, stitchPoly, applique, mountStudioNav } from './materials.js';

mountStudioNav('9');

const C = {
  desk: '#d6bc98', mat: '#32525e', ivory: '#f8f4ec', balsa: '#cfa574', terracotta: '#c85838', gold: '#dfa640',
};

const H = createHarness({
  ground: C.desk,
  stock: '#f7f3eb',
  view: { pitch: 44, dist: 50, target: [0, 1.8, -1], fov: 26 },
  bounds: { x0: -52, x1: 52, z0: -46, z1: 36 },
  lens: { blur: 9, band: 0.52 },
  light: { key: '#ffe8c6', keyIntensity: 3.1, leak: '#705842' },
  makeTextures: (r, stock) => architecturalPaperTextures(r, stock, { seed: 99 }),
});

const popup = (pts, paint, o = {}) => H.popup(pts, paint, { thickness: 0.11, edgeWidth: 0.045, ...o });

// Cutting-mat desk surface with ruler grid
H.printGround(({ g, ppu, X, Z, torn }) => {
  torn([[-22, -13], [22, -13], [22, 11], [-22, 11]], C.mat, 'rgba(246,240,228,0.65)');
  g.save();
  g.strokeStyle = 'rgba(240, 246, 248, 0.18)'; g.lineWidth = 1.2;
  for (let x = -20; x <= 20; x += 2) { g.beginPath(); g.moveTo(X(x), Z(-12)); g.lineTo(X(x), Z(10)); g.stroke(); }
  for (let z = -12; z <= 10; z += 2) { g.beginPath(); g.moveTo(X(-20), Z(z)); g.lineTo(X(20), Z(z)); g.stroke(); }
  g.restore();
}, { ppu: 22, seed: 99 });

// 1. Paper Laptop (Center: Web 3D Projects)
const lapPts = [[-3.6, 0], [3.6, 0], [3.2, 0.55], [3.2, 4.6], [-3.2, 4.6], [-3.2, 0.55]];
const lapH = popup(lapPts, (P) => {
  const { g } = P;
  P.gradient('#ece8e0', '#d4cec2', 0.4);
  applique(P, (gg) => { gg.beginPath(); gg.rect(-2.85, 0.9, 5.7, 3.35); }, '#1e3c47', { stitch: '#7ac4d4', stitchWidth: 0.035 });
  P.draw(() => {
    // Mini 3D mountain wireframe on laptop screen
    g.strokeStyle = C.gold; g.lineWidth = 0.08;
    g.beginPath(); g.moveTo(-2.1, 1.5); g.lineTo(-0.6, 3.4); g.lineTo(0.7, 2.3); g.lineTo(1.8, 3.6); g.lineTo(2.4, 1.5); g.stroke();
  });
  P.glow((gg) => { gg.fillStyle = '#48a4b8'; gg.fillRect(-2.4, 1.3, 4.8, 2.5); });
}, { x: 0, z: -2.5, sway: 0.08 });
H.glowing(lapH.group);

// 2. Open Sketchbook & Pencil Cup (Left: UI/UX & Brand Design)
const bookPts = [[-3.2, 0], [3.2, 0], [3.4, 3.6], [0, 3.1], [-3.4, 3.6]];
popup(bookPts, (P) => {
  const { g } = P; P.fill(C.ivory);
  P.draw(() => {
    g.strokeStyle = '#8a7a68'; g.lineWidth = 0.06; g.beginPath(); g.moveTo(0, 0.1); g.lineTo(0, 3.1); g.stroke();
    g.fillStyle = C.terracotta; g.fillRect(-2.6, 1.9, 2.0, 1.1);
    g.fillStyle = C.gold; g.beginPath(); g.arc(1.6, 2.1, 0.72, 0, Math.PI * 2); g.fill();
    stitchPoly(g, bookPts, { color: '#9c8a74', width: 0.045, inset: 0.1 });
  });
}, { x: -9.5, z: 0.5, yaw: 0.25, sway: 0.12 });

// 3. Architectural Paper Mini-Tower (Right: Architecture & 3D Masterplans)
const tower = boxFold({
  w: 4.2, d: 3.6, wallH: 5.4, roofH: 0.8, overhang: 0.25, paper: H.paper, seed: 31,
  paints: {
    front: (P) => {
      P.fill(C.ivory);
      P.draw(() => {
        P.g.fillStyle = C.mat;
        for (let r = 0; r < 3; r++) for (let c = -1; c <= 1; c++) P.g.fillRect(c * 1.15 - 0.35, 0.9 + r * 1.45, 0.7, 0.9);
      });
    },
    side: (P) => P.fill('#ebe5d8'),
    roof: (P) => P.fill(C.balsa),
  },
});
popup(null, null, { node: tower, height: 6.2, x: 9.8, z: -3.2, yaw: -0.28, sway: 0 });

// 4. Golden Paper Trophy (Back-Left: Awards & Achievements)
const trophyPts = [[-1.1, 0], [1.1, 0], [0.85, 0.65], [0.3, 0.65], [0.3, 1.7], [1.65, 2.6], [1.5, 4.3], [-1.5, 4.3], [-1.65, 2.6], [-0.3, 1.7], [-0.3, 0.65], [-0.85, 0.65]];
popup(trophyPts, (P) => {
  P.gradient('#f6cd58', '#c48622', 0.4);
  P.draw(() => stitchPoly(P.g, trophyPts, { color: '#fff6d4', width: 0.05, inset: 0.1 }));
}, { x: -8.5, z: -7.5, cross: true, sway: 0.15 });

// 5. Desk Plant & Coffee Mug (Foreground)
const plantPts = [[-0.9, 0], [0.9, 0], [1.05, 1.3], [1.8, 2.6], [0.7, 3.6], [0, 4.2], [-0.7, 3.6], [-1.8, 2.6], [-1.05, 1.3]];
popup(plantPts, (P) => {
  P.gradient('#6ea162', '#3f6e3a', 0.45);
  P.draw(() => { P.g.fillStyle = C.terracotta; P.g.fillRect(-1.1, 0, 2.2, 1.35); stitchPoly(P.g, plantPts, { color: '#f5efe0', width: 0.045, inset: 0.1 }); });
}, { x: 8.2, z: 4.5, cross: true, sway: 0.4 });

const ITEMS = {
  desk:   { title: 'Minh Studio — Creative Developer', desc: 'Không gian bàn làm việc 3D thu nhỏ bằng giấy & gỗ balsa. Chọn từng vật thể bên dưới để khám phá các dự án đã triển khai.', role: 'Creative Tech', year: '6+ năm', cam: { x: 0, z: -1, dist: 50 } },
  laptop: { title: 'Dự án 01: Web 3D & Interactive Storytelling', desc: 'Xây dựng hơn 15 trải nghiệm WebGL Three.js siêu nhẹ (Bạch Đằng 938, Sa bàn BĐS, Thiệp 3D) chạy mượt 60fps trên mọi trình duyệt.', role: 'Lead WebGL', year: '2024–2026', cam: { x: 0, z: -2.5, dist: 28 } },
  sketch: { title: 'Dự án 02: Hệ Thống Thiết Kế & Brand UI', desc: 'Thiết kế giao diện cảm xúc (tactile UI), hệ thống nhận diện thương hiệu thủ công và trải nghiệm QR tương tác cho các thương hiệu F&B & Du lịch.', role: 'UI/UX Designer', year: '12+ Brands', cam: { x: -9.5, z: 0.5, dist: 28 } },
  model:  { title: 'Dự án 03: Sa Bàn Kiến Trúc & Bảo Tàng Số', desc: 'Số hóa sa bàn quy hoạch nghỉ dưỡng và bảo tàng di sản bằng mô hình giấy/vải 3D giúp tăng 3x thời gian tương tác của khách hàng.', role: '3D Architect', year: '8 Dự Án', cam: { x: 9.8, z: -3.2, dist: 30 } },
  trophy: { title: 'Giải Thưởng & Ghi Nhận Chuyên Môn', desc: 'Top Website of the Month (Awwwards Nominee), Giải Nhất Hackathon Di Sản Số Việt Nam & Diễn giả về Creative Coding.', role: '4 Giải Thưởng', year: 'Top 1%', cam: { x: -8.5, z: -7.5, dist: 28 } },
};

let camGoal = null;
H.onStep((t, dt) => {
  if (camGoal) {
    const k = Math.min(1, dt * 4);
    H.target.x += (camGoal.x - H.target.x) * k;
    H.target.z += (camGoal.z - H.target.z) * k;
    H.view.dist += (camGoal.dist - H.view.dist) * k;
    if (Math.hypot(camGoal.x - H.target.x, camGoal.z - H.target.z) < 0.08 && Math.abs(camGoal.dist - H.view.dist) < 0.2) camGoal = null;
  }
});

H.start();

document.querySelectorAll('[data-item]').forEach((b) => {
  b.addEventListener('click', () => {
    const it = ITEMS[b.dataset.item];
    document.getElementById('pfTitle').textContent = it.title;
    document.getElementById('pfDesc').textContent = it.desc;
    document.getElementById('pfRole').textContent = it.role;
    document.getElementById('pfYear').textContent = it.year;
    camGoal = { ...it.cam };
    document.querySelectorAll('[data-item]').forEach((x) => x.classList.toggle('active', x === b));
  });
});
document.getElementById('btnHire').addEventListener('click', () => {
  const t = document.getElementById('toast');
  t.textContent = 'Đã sao chép email liên hệ: hello@vietnamcraft.studio!'; t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2300);
});
