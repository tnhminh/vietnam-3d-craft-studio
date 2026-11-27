// 15-ongdo.js — 3D Pop-Up Phố Ông Đồ Calligraphy Booth + Live Red Paper Scroll + PNG Wallpaper Export
import * as THREE from 'three';
import { makeCard, boxFold } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from './harness.js';
import { burlapKraftTextures, stitchPoly, mountStudioNav } from './materials.js';

mountStudioNav('15');

const C = {
  gold: '#ebc04c', peach: '#e88b98',
};

const H = createHarness({
  ground: '#cbb698',
  stock: '#f4e9d6',
  view: { pitch: 40, dist: 46, target: [0, 2.8, -1], fov: 26 },
  bounds: { x0: -50, x1: 50, z0: -44, z1: 36 },
  lens: { blur: 9, band: 0.54 },
  light: { key: '#ffe2b6', keyIntensity: 3.1, leak: '#75462a' },
  makeTextures: (r, stock) => burlapKraftTextures(r, stock, { seed: 151 }),
});

const popup = (pts, paint, o = {}) => H.popup(pts, paint, { thickness: 0.12, edgeWidth: 0.05, ...o });

H.printGround(({ g, ppu, X, Z, torn }) => {
  torn([[-26, -15], [26, -15], [26, 15], [-26, 15]], '#c48662', 'rgba(244,233,214,0.6)');
  torn([[-10, -7], [10, -7], [10, 8], [-10, 8]], '#dfd0ad', 'rgba(130,92,50,0.5)');
  g.save();
  g.strokeStyle = 'rgba(100, 56, 34, 0.22)'; g.lineWidth = 1.5;
  for (let x = -24; x <= 24; x += 3) { g.beginPath(); g.moveTo(X(x), Z(-14)); g.lineTo(X(x), Z(14)); g.stroke(); }
  for (let z = -14; z <= 14; z += 3) { g.beginPath(); g.moveTo(X(-24), Z(z)); g.lineTo(X(24), Z(z)); g.stroke(); }
  g.restore();
}, { ppu: 22, seed: 151 });

// 1. Bamboo & Thatch Ông Đồ Booth behind the scroll
const booth = boxFold({
  w: 11.5, d: 4.5, wallH: 5.5, roofH: 2.2, overhang: 0.5, paper: H.paper, seed: 15,
  paints: {
    front: (P) => { P.fill('#e8d5b0'); P.marks('stripe', { color: '#9c7844', alpha: 0.35, size: 0.14 }); },
    side: (P) => P.fill('#d8c298'),
    roof: (P) => { P.fill('#9a7342'); P.marks('hatch', { color: '#5c401e', alpha: 0.45, size: 0.09, angle: 0.6 }); },
  },
});
popup(null, null, { node: booth, height: 7.8, x: 0, z: -8.5, sway: 0 });

// 2. Flanking Peach Blossom Trees (Cây Đào Nhật Tân)
const peachPts = [[-0.45, 0], [0.45, 0], [0.6, 2.2], [3.2, 3.6], [3.4, 5.8], [1.6, 7.2], [0, 7.6], [-1.8, 7.0], [-3.4, 5.6], [-3.0, 3.4], [-0.6, 2.2]];
const peachMat = H.printed(peachPts, (P) => {
  const { g } = P; P.gradient('#f5b4be', C.peach, 0.45);
  P.draw(() => {
    g.fillStyle = '#5a3420'; g.fillRect(-0.5, 0, 1.0, 2.8);
    for (let i = 0; i < 20; i++) {
      const a = i * 2.1, r = 0.7 + (i % 5) * 0.55;
      g.fillStyle = i % 2 === 0 ? '#ffdce2' : '#df6276';
      g.beginPath(); g.arc(Math.cos(a) * r, 5.0 + Math.sin(a) * r * 0.65, 0.28, 0, Math.PI * 2); g.fill();
    }
    stitchPoly(g, peachPts, { color: '#fff4f2', width: 0.05, inset: 0.12 });
  });
}, { res: 1.0 });
popup(peachPts, null, { materials: peachMat, x: -11.5, z: -4.5, cross: true, sway: 0.4 });
popup(peachPts, null, { materials: peachMat, x: 11.5, z: -4.5, cross: true, sway: 0.4 });

// 3. Centerpiece Dynamic Red Calligraphy Scroll
const scrollPts = [[-3.1, 0], [3.1, 0], [3.1, 6.8], [-3.1, 6.8]];
const scrollRoot = new THREE.Group();
let scrollMesh = null;

function renderScrollCanvas(word, subtitle) {
  const cv = document.createElement('canvas'); cv.width = 720; cv.height = 1080;
  const g = cv.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 720, 1080);
  grad.addColorStop(0, '#d83a2c'); grad.addColorStop(1, '#9e1f15');
  g.fillStyle = grad; g.fillRect(0, 0, 720, 1080);
  g.strokeStyle = '#f2c854'; g.lineWidth = 10; g.strokeRect(36, 36, 648, 1008);
  g.setLineDash([14, 10]); g.lineWidth = 4; g.strokeRect(56, 56, 608, 968); g.setLineDash([]);
  for (let i = 0; i < 16; i++) {
    g.fillStyle = 'rgba(248, 212, 108, 0.22)';
    g.beginPath(); g.arc(100 + (i * 97) % 520, 120 + (i * 131) % 820, 16 + (i % 3) * 8, 0, Math.PI * 2); g.fill();
  }
  g.fillStyle = '#1b1410';
  g.font = 'italic 700 185px "Playfair Display", Georgia, serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(word, 360, 480);
  g.lineWidth = 3; g.strokeStyle = 'rgba(248, 212, 108, 0.55)'; g.strokeText(word, 360, 480);
  g.fillStyle = '#f2c854'; g.fillRect(495, 595, 76, 76);
  g.fillStyle = '#a82218'; g.font = '700 28px sans-serif'; g.fillText('XUÂN', 533, 635);
  g.fillStyle = '#fff3d4'; g.font = '600 32px "Be Vietnam Pro", sans-serif';
  g.fillText(subtitle, 360, 790);
  g.font = '500 22px "Be Vietnam Pro", sans-serif'; g.fillStyle = 'rgba(255, 240, 200, 0.8)';
  g.fillText('Vietnam 3D Craft Studio • Tết Nguyên Đán', 360, 960);
  return cv;
}

const WORDS = {
  'AN':   { title: 'Chữ AN — Tâm An Vạn Sự An', desc: 'Cầu chúc một năm mới bình an trong tâm hồn, gia đạo yên ấm, mọi hành trình đều thuận buồm xuôi gió.', sub: 'Tâm An Vạn Sự An' },
  'LỘC':  { title: 'Chữ LỘC — Tấn Tài Tấn Lộc', desc: 'Chúc lộc xuân gõ cửa, công việc hanh thông, làm ăn phát đạt và gặp nhiều cơ hội mới rực rỡ.', sub: 'Tấn Tài Tấn Lộc' },
  'PHÚC': { title: 'Chữ PHÚC — Phúc Đức Tràn Đầy', desc: 'Chúc gia đình sum vầy hạnh phúc, tiếng cười rộn rã, phúc lành lan tỏa suốt bốn mùa xuân hạ thu đông.', sub: 'Phúc Lộc Thọ Toàn' },
  'TÀI':  { title: 'Chữ TÀI — Tài Trí Vươn Xa', desc: 'Chúc năm mới học hành tấn tới, sáng tạo không ngừng, gặt hái nhiều thành tựu nổi bật trong sự nghiệp.', sub: 'Tài Trí Vươn Xa' },
  'TÂM':  { title: 'Chữ TÂM — Giữ Trọn Tĩnh Tâm', desc: 'Chúc lòng luôn sáng trong, vững vàng trước mọi sóng gió và lan tỏa năng lượng tử tế đến mọi người.', sub: 'Giữ Trọn Tĩnh Tâm' },
  'ĐẠT':  { title: 'Chữ ĐẠT — Mã Đáo Thành Đạt', desc: 'Chúc mọi mục tiêu ấp ủ đều cán đích ngoạn mục, công thành danh toại trong năm mới!', sub: 'Mã Đáo Thành Đạt' },
};

let curWord = 'AN';
function setWord(w) {
  curWord = w;
  const info = WORDS[w];
  document.getElementById('wordTitle').textContent = info.title;
  document.getElementById('wordDesc').textContent = info.desc;
  document.getElementById('wordBadge').textContent = w;
  document.querySelectorAll('[data-word]').forEach((b) => b.classList.toggle('active', b.dataset.word === w));
  if (scrollMesh) scrollRoot.remove(scrollMesh);
  scrollMesh = makeCard(scrollPts, {
    ...H.cardOpts(0, 0, 1, null, 1.15),
    paint: (P) => {
      const { g } = P;
      P.gradient('#db3c2d', '#a62116', 0.4);
      P.draw(() => {
        g.save();
        g.scale(1, -1);
        g.fillStyle = '#1d1410';
        g.font = 'italic 700 1.75px Georgia, serif';
        g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(w, 0, -3.7);
        g.fillStyle = C.gold; g.fillRect(1.25, -2.5, 0.72, 0.72);
        g.restore();
        stitchPoly(g, scrollPts, { color: C.gold, width: 0.06, inset: 0.14, skipBottom: false });
      });
    },
  });
  scrollRoot.add(scrollMesh);
}

popup(null, null, { node: scrollRoot, height: 7.0, x: 0, z: 0.5, sway: 0.12 });
setWord('AN');

const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 151, wind: [0.35, 0.15], box: { w: 36, d: 28, h: 11 } });
life.fallers({ count: 18, colors: [C.peach, '#ffdce2', C.gold] });
H.onStep((t, dt) => life.update(dt, H.target));

H.start();

document.querySelector('.hud-card').addEventListener('pointerdown', (e) => e.stopPropagation());
document.querySelector('.dock').addEventListener('pointerdown', (e) => e.stopPropagation());
document.querySelectorAll('[data-word]').forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); setWord(b.dataset.word); }));
document.getElementById('btnDownloadCalli').addEventListener('click', (e) => {
  e.stopPropagation();
  const cv = renderScrollCanvas(curWord, WORDS[curWord].sub);
  const a = document.createElement('a');
  a.download = `chu-${curWord.toLowerCase()}-tet-3d.png`;
  a.href = cv.toDataURL('image/png');
  a.click();
  const t = document.getElementById('toast');
  t.textContent = `Đã xuất ảnh thư pháp chữ ${curWord} (PNG)!`; t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2300);
});
