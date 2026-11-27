// 13-family.js — Vintage Linen 3D Family Tree & Memory Scrapbook Album
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from './harness.js';
import { burlapKraftTextures, stitchPoly, applique, mountStudioNav } from './materials.js';

mountStudioNav('13');

const C = {
  linen: '#d8c5a8', page: '#f6ebd6', sepia: '#755338', olive: '#6a8255', gold: '#cf9b42', rose: '#c46c62',
};

const H = createHarness({
  ground: C.linen,
  stock: '#f4e9d6',
  view: { pitch: 44, dist: 54, target: [0, 2.0, -2], fov: 26 },
  bounds: { x0: -56, x1: 56, z0: -48, z1: 36 },
  lens: { blur: 10, band: 0.5 },
  light: { key: '#ffe2b6', keyIntensity: 3.1, leak: '#754e2e' },
  makeTextures: (r, stock) => burlapKraftTextures(r, stock, { seed: 131 }),
});

const popup = (pts, paint, o = {}) => H.popup(pts, paint, { thickness: 0.12, edgeWidth: 0.05, ...o });

// Printed open vintage scrapbook spread with stitched gold branches connecting the 4 photo frames
H.printGround(({ g, ppu, X, Z, torn }) => {
  torn([[-26, -16], [26, -16], [26, 16], [-26, 16]], C.page, 'rgba(130,92,54,0.45)');
  // Center book spine crease
  g.save();
  g.strokeStyle = 'rgba(110, 74, 42, 0.35)'; g.lineWidth = 4;
  g.beginPath(); g.moveTo(X(0), Z(-16)); g.lineTo(X(0), Z(16)); g.stroke();
  // Stitched golden family-tree ribbons radiating from center tree to 4 memory frames
  g.strokeStyle = C.gold; g.lineWidth = 3; g.setLineDash([10, 7]);
  for (const [tx, tz] of [[-11, -7], [11, -7], [-10, 6], [10, 6]]) {
    g.beginPath(); g.moveTo(X(0), Z(-3)); g.lineTo(X(tx), Z(tz)); g.stroke();
  }
  g.restore();
}, { ppu: 22, seed: 131 });

// 1. Centerpiece 3D Stitched Family Tree (Cây Gia Phả)
const treePts = [[-0.7, 0], [0.7, 0], [0.85, 2.8], [4.2, 4.2], [4.5, 6.8], [2.4, 8.6], [0, 9.2], [-2.4, 8.6], [-4.5, 6.8], [-4.2, 4.2], [-0.85, 2.8]];
popup(treePts, (P) => {
  const { g } = P;
  P.gradient('#849e6b', C.olive, 0.45);
  P.draw(() => {
    g.fillStyle = C.sepia; g.fillRect(-0.75, 0, 1.5, 3.6);
    g.strokeStyle = C.sepia; g.lineWidth = 0.25;
    g.beginPath(); g.moveTo(0, 3.0); g.lineTo(-2.5, 5.8); g.moveTo(0, 3.2); g.lineTo(2.5, 5.8); g.stroke();
    // Little golden heart leaves for family members
    for (const [lx, ly] of [[-2.2, 6.2], [0, 7.6], [2.2, 6.2], [-1.2, 4.8], [1.2, 4.8]]) {
      g.fillStyle = C.gold; g.beginPath(); g.arc(lx, ly, 0.45, 0, Math.PI * 2); g.fill();
      g.fillStyle = C.rose; g.beginPath(); g.arc(lx, ly, 0.22, 0, Math.PI * 2); g.fill();
    }
    stitchPoly(g, treePts, { color: '#f8efd8', width: 0.055, inset: 0.14 });
  });
}, { x: 0, z: -3.5, cross: true, sway: 0.25 });

// 2. Four Vintage Framed Sepia Photo Cards around the album spread
const framePts = [[-2.6, 0], [2.6, 0], [2.6, 4.0], [-2.6, 4.0]];
function photoFrame(x, z, yaw, bgCol, drawArt) {
  popup(framePts, (P) => {
    const { g } = P; P.fill('#fbf5e6');
    applique(P, (gg) => { gg.beginPath(); gg.rect(-2.15, 0.9, 4.3, 2.7); }, bgCol, { stitch: C.gold, stitchWidth: 0.035 });
    P.draw(() => {
      drawArt(g);
      stitchPoly(g, framePts, { color: C.sepia, width: 0.048, inset: 0.1 });
    });
  }, { x, z, yaw, sway: 0.18 });
}

// Frame 1: 1978 Ông Bà (Vintage house & warm sepia sun)
photoFrame(-11, -7, 0.28, '#c9ad88', (g) => {
  g.fillStyle = '#755338'; g.fillRect(-1.1, 1.1, 2.2, 1.2);
  g.fillStyle = '#a84e38'; g.beginPath(); g.moveTo(-1.4, 2.3); g.lineTo(0, 3.1); g.lineTo(1.4, 2.3); g.closePath(); g.fill();
});
// Frame 2: 2005 Đám Cưới Bố Mẹ (Two rings & blush flowers)
photoFrame(11, -7, -0.28, '#e8cbc6', (g) => {
  g.strokeStyle = C.gold; g.lineWidth = 0.14;
  g.beginPath(); g.arc(-0.45, 2.2, 0.65, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.arc(0.45, 2.2, 0.65, 0, Math.PI * 2); g.stroke();
});
// Frame 3: 2024 Chuyến Biển Đầu Tiên (Sea, sail & golden sun)
photoFrame(-10, 6, 0.22, '#82b6c8', (g) => {
  g.fillStyle = '#ffd566'; g.beginPath(); g.arc(1.1, 2.9, 0.45, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#faf4e6'; g.beginPath(); g.moveTo(-0.8, 1.5); g.lineTo(-0.8, 2.9); g.lineTo(0.4, 1.7); g.closePath(); g.fill();
});
// Frame 4: 2025 Sinh Nhật 1 Tuổi Của Bé (Cute cake & star)
photoFrame(10, 6, -0.22, '#f2d9b6', (g) => {
  g.fillStyle = C.rose; g.fillRect(-0.9, 1.2, 1.8, 1.1);
  g.fillStyle = '#ffe066'; g.fillRect(-0.1, 2.3, 0.2, 0.65);
  g.beginPath(); g.arc(0, 3.1, 0.2, 0, Math.PI * 2); g.fill();
});

const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 131, wind: [0.3, 0.1], box: { w: 36, d: 28, h: 10 } });
life.fallers({ count: 14, colors: [C.gold, C.page, C.olive] });

const MEMS = {
  tree:    { title: 'Cây Gia Phả & Sách Kỷ Niệm', desc: 'Cây gia phả 3 thế hệ bằng vải lanh & chỉ vàng nằm ở trung tâm cuốn album, kết nối 4 khung ảnh kỷ niệm quan trọng nhất.', cam: { x: 0, z: -2, dist: 54 } },
  grand:   { title: '1978 • Mái Nhà Ông Bà Nội Ngoại', desc: 'Ngôi nhà ngói đỏ nơi khởi nguồn của cả đại gia đình, lưu giữ những mùa Tết sum vầy ấm áp bên bếp lửa.', cam: { x: -11, z: -7, dist: 28 } },
  parents: { title: '2005 • Ngày Chung Đôi Của Bố Mẹ', desc: 'Kỷ niệm đám cưới mùa thu năm 2005 — khởi đầu cho tổ ấm nhỏ tràn ngập tiếng cười.', cam: { x: 11, z: -7, dist: 28 } },
  trip:    { title: '2024 • Chuyến Đi Biển Đầu Tiên', desc: 'Cả nhà cùng đón bình minh trên biển, xây lâu đài cát và ghi lại những khung hình rực rỡ nhất mùa hè.', cam: { x: -10, z: 6, dist: 28 } },
  baby:    { title: '2025 • Sinh Nhật 1 Tuổi Của Bé', desc: 'Chiếc bánh kem đầu tiên và ngọn nến nhỏ đánh dấu hành trình 1 năm đầu đời đầy yêu thương.', cam: { x: 10, z: 6, dist: 28 } },
};

let camGoal = null, memCount = 4;
H.onStep((t, dt) => {
  life.update(dt, H.target);
  if (camGoal) {
    const k = Math.min(1, dt * 4);
    H.target.x += (camGoal.x - H.target.x) * k;
    H.target.z += (camGoal.z - H.target.z) * k;
    H.view.dist += (camGoal.dist - H.view.dist) * k;
    if (Math.hypot(camGoal.x - H.target.x, camGoal.z - H.target.z) < 0.08 && Math.abs(camGoal.dist - H.view.dist) < 0.2) camGoal = null;
  }
});

H.start();

document.querySelectorAll('[data-mem]').forEach((b) => b.addEventListener('click', (e) => {
  e.stopPropagation();
  const m = MEMS[b.dataset.mem];
  document.getElementById('famTitle').textContent = m.title;
  document.getElementById('famDesc').textContent = m.desc;
  camGoal = { ...m.cam };
  document.querySelectorAll('[data-mem]').forEach((x) => x.classList.toggle('active', x === b));
}));
document.getElementById('btnFoldAlbum').addEventListener('click', (e) => { e.stopPropagation(); window.__papercraft?.toggle(); });
document.getElementById('btnAddMem').addEventListener('click', (e) => {
  e.stopPropagation();
  const txt = document.getElementById('inMem').value.trim();
  if (!txt) return;
  memCount++;
  document.getElementById('memCnt').textContent = `${memCount} dấu mốc`;
  document.getElementById('famTitle').textContent = `Kỷ niệm mới #${memCount}`;
  document.getElementById('famDesc').textContent = `"${txt}" — Đã được ghim vào trang album vải lanh của gia đình!`;
  document.getElementById('inMem').value = '';
  const t = document.getElementById('toast');
  t.textContent = 'Đã lưu thêm 1 dấu mốc kỷ niệm mới!'; t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2200);
});
