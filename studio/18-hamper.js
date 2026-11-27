// 18-hamper.js — 3D Pop-Up "Talking Tết Gift Hamper" (4 Regional Vietnamese Specialties inside a Red Silk Box)
import { boxFold } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from './harness.js';
import { silkBrocadeTextures, stitchPoly, applique, mountStudioNav } from './materials.js';

mountStudioNav('18');

const C = { box: '#a82820', tray: '#f6ebd4', gold: '#ebc04c' };

const H = createHarness({
  ground: '#9e261e',
  stock: '#f9f1e2',
  view: { pitch: 44, dist: 48, target: [0, 2.0, -1], fov: 26 },
  bounds: { x0: -52, x1: 52, z0: -46, z1: 36 },
  lens: { blur: 9, band: 0.54 },
  light: { key: '#ffe2b4', keyIntensity: 3.1, leak: '#6e1e18' },
  makeTextures: (r, stock) => silkBrocadeTextures(r, stock, { seed: 181 }),
});

const popup = (pts, paint, o = {}) => H.popup(pts, paint, { thickness: 0.12, edgeWidth: 0.05, ...o });

// Printed luxury red lacquer box & cream satin inner tray
H.printGround(({ g, ppu, X, Z, torn }) => {
  torn([[-19, -13], [19, -13], [19, 12], [-19, 12]], C.box, 'rgba(235,192,76,0.9)');
  torn([[-16, -10.5], [16, -10.5], [16, 9.5], [-16, 9.5]], C.tray, 'rgba(235,192,76,0.75)');
  g.save();
  g.strokeStyle = C.gold; g.lineWidth = 2.5; g.setLineDash([10, 7]);
  g.strokeRect(X(-15), Z(-9.5), 14.5 * ppu, 9 * ppu);
  g.strokeRect(X(0.5), Z(-9.5), 14.5 * ppu, 9 * ppu);
  g.strokeRect(X(-15), Z(0), 14.5 * ppu, 8.8 * ppu);
  g.strokeRect(X(0.5), Z(0), 14.5 * ppu, 8.8 * ppu);
  g.restore();
}, { ppu: 22, seed: 181 });

function specialtyBox(x, z, mainCol, lidCol, labelCol, seed) {
  const node = boxFold({
    w: 5.2, d: 3.8, wallH: 3.8, roofH: 0.4, overhang: 0.2, paper: H.paper, seed,
    paints: {
      front: (P) => {
        P.gradient(mainCol, mainCol, 0.35);
        applique(P, (g) => { g.beginPath(); g.roundRect(-1.5, 0.8, 3.0, 2.1, 0.2); }, labelCol, { stitch: C.gold });
      },
      side: (P) => P.fill(mainCol),
      roof: (P) => { P.fill(lidCol); P.draw(() => { P.g.strokeStyle = C.gold; P.g.lineWidth = 0.14; P.g.strokeRect(-2.1, -1.4, 4.2, 2.8); }); },
    },
  });
  return popup(null, null, { node, height: 4.4, x, z, yaw: (x < 0 ? 0.12 : -0.12), sway: 0 });
}

// 4 Vietnamese Specialty Boxes inside the tray
specialtyBox(-7.8, -5.0, '#2a6b52', '#1f523e', '#f6ebd4', 1); // Trà Shan Tuyết Hà Giang
specialtyBox(7.8, -5.0, '#6e4226', '#4f2c16', '#f2dcb8', 2);  // Cà Phê Cầu Đất
specialtyBox(-7.8, 4.5, '#b8372c', '#8c241b', '#fae7c8', 3);  // Mứt Gừng Huế
specialtyBox(7.8, 4.5, '#cc8e32', '#9e6b20', '#fbf0d8', 4);   // Hạt Điều Bình Phước

// Standing embossed Tết Greeting Card at the back of the gift box
const cardPts = [[-5.0, 0], [5.0, 0], [5.0, 5.2], [-5.0, 5.2]];
popup(cardPts, (P) => {
  P.gradient('#df3b2c', '#a82317', 0.4);
  P.draw(() => {
    P.g.fillStyle = C.gold; P.g.beginPath(); P.g.arc(0, 2.8, 1.35, 0, Math.PI * 2); P.g.fill();
    P.g.fillStyle = '#a82317'; P.g.beginPath(); P.g.arc(0, 2.8, 0.85, 0, Math.PI * 2); P.g.fill();
    stitchPoly(P.g, cardPts, { color: C.gold, width: 0.06, inset: 0.16, skipBottom: false });
  });
}, { x: 0, z: -11.2, sway: 0.12 });

const GIFTS = {
  all:    { title: 'Hộp Quà Tết Ngũ Phúc Sum Vầy', desc: 'Quét mã QR trong hộp quà để nghe câu chuyện nguồn gốc của 4 đặc sản vùng miền và lời nhắn riêng từ người tặng.', orig: '4 Vùng Miền', cam: { x: 0, z: -1, dist: 48 } },
  tea:    { title: 'Trà Shan Tuyết Cổ Thụ Hà Giang', desc: 'Búp trà trắng tuyết thu hái trên độ cao 1.400m vùng Tây Côn Lĩnh, vị thanh ngọt hậu sâu thích hợp tiếp khách ngày Xuân.', orig: 'Hà Giang', cam: { x: -7.8, z: -5.0, dist: 28 } },
  coffee: { title: 'Cà Phê Arabica Rang Mộc Cầu Đất', desc: 'Hạt cà phê chín mọng phơi giàn nắng cao nguyên Lâm Đồng, hương caramel & sô-cô-la đậm đà cho sáng mùng Một.', orig: 'Đà Lạt', cam: { x: 7.8, z: -5.0, dist: 28 } },
  jam:    { title: 'Mứt Gừng Sẻ Cố Đô Huế', desc: 'Lát gừng sẻ cay nồng hòa quyện đường mía thủ công, giúp ấm bụng và cân bằng vị ngọt cùng tách trà nóng.', orig: 'Thừa Thiên Huế', cam: { x: -7.8, z: 4.5, dist: 28 } },
  cashew: { title: 'Hạt Điều Rang Củi Bình Phước', desc: 'Hạt điều loại A vỏ lụa giòn rụm rang củi truyền thống, bùi béo tự nhiên cho khay mứt sum vầy ngày Tết.', orig: 'Bình Phước', cam: { x: 7.8, z: 4.5, dist: 28 } },
};

const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 181, wind: [0.3, 0.15], box: { w: 34, d: 28, h: 10 } });
life.fallers({ count: 16, colors: [C.gold, '#fff2c4', '#e04a38'] });

let camGoal = null;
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

document.querySelector('.hud-card').addEventListener('pointerdown', (e) => e.stopPropagation());
document.querySelector('.dock').addEventListener('pointerdown', (e) => e.stopPropagation());
document.getElementById('inGiftNote').addEventListener('input', (e) => {
  document.getElementById('giftNoteOut').textContent = `"${e.target.value || 'Chúc Mừng Năm Mới!'}"`;
});
document.querySelectorAll('[data-gift]').forEach((b) => b.addEventListener('click', (e) => {
  e.stopPropagation();
  const g = GIFTS[b.dataset.gift];
  document.getElementById('giftTitle').textContent = g.title;
  document.getElementById('giftDesc').textContent = g.desc;
  document.getElementById('giftOrig').textContent = g.orig;
  camGoal = { ...g.cam };
  document.querySelectorAll('[data-gift]').forEach((x) => x.classList.toggle('active', x === b));
}));
document.getElementById('btnFoldBox').addEventListener('click', (e) => { e.stopPropagation(); window.__papercraft?.toggle(); });
