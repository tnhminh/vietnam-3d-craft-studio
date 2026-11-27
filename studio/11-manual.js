// 11-manual.js — Interactive 3D Step-by-Step Furniture Assembly Manual (Blueprint Grid & Plywood/Balsa)
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';
import { createHarness } from './harness.js';
import { architecturalPaperTextures, stitchPoly, mountStudioNav } from './materials.js';

mountStudioNav('11');

const C = {
  blueprint: '#e4ebf0', wood: '#d9b382', woodDark: '#a67b4b', accent: '#df6634', steel: '#5d7382',
};

const H = createHarness({
  ground: C.blueprint,
  stock: '#f4f7f9',
  view: { pitch: 38, dist: 42, target: [0, 3.0, 0], fov: 26 },
  bounds: { x0: -48, x1: 48, z0: -42, z1: 36 },
  lens: { blur: 8, band: 0.56, saturation: 0.94 },
  light: { key: '#fff2df', keyIntensity: 3.1, leak: '#5e7688' },
  makeTextures: (r, stock) => architecturalPaperTextures(r, stock, { seed: 111 }),
});

const popup = (pts, paint, o = {}) => H.popup(pts, paint, { thickness: 0.14, edgeWidth: 0.05, ...o });

// Technical Blueprint Grid Ground
H.printGround(({ g, W, H: HH, ppu, X, Z }) => {
  g.strokeStyle = 'rgba(42, 86, 118, 0.13)'; g.lineWidth = 1;
  for (let x = 0; x < W; x += 2 * ppu) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, HH); g.stroke(); }
  for (let y = 0; y < HH; y += 2 * ppu) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  g.strokeStyle = 'rgba(42, 86, 118, 0.35)'; g.lineWidth = 2; g.setLineDash([10, 6]);
  g.beginPath(); g.arc(X(0), Z(0), 8.5 * ppu, 0, Math.PI * 2); g.stroke();
}, { ppu: 22, seed: 111 });

const paintWood = (pts, col = C.wood) => (P) => {
  P.gradient(P2.shade(col, 0.12), P2.shade(col, -0.14), 0.4);
  P.marks('stripe', { color: C.woodDark, alpha: 0.32, size: 0.08 });
  P.draw(() => stitchPoly(P.g, pts, { color: '#5c4024', width: 0.045, inset: 0.08, skipBottom: false }));
};

// Build 5 Assembleable Plywood Chair Parts inside one rotating assembly root
const chairRoot = new THREE.Group();
const framePts = [[-1.6, 0], [-1.05, 0], [-1.05, 3.2], [1.05, 3.2], [1.05, 0], [1.6, 0], [1.6, 3.8], [-1.05, 3.8], [-1.05, 7.6], [-1.65, 7.6]];
const railPts = [[-2.4, 0], [2.4, 0], [2.4, 0.65], [-2.4, 0.65]];
const seatPts = [[-2.6, 0], [2.6, 0], [2.6, 3.4], [-2.6, 3.4]];
const backPts = [[-2.5, 0], [2.5, 0], [2.35, 1.9], [-2.35, 1.9]];

const partLeft = makeCard(framePts, { paint: paintWood(framePts, C.wood), ...H.cardOpts(0, 0, 1, null, 1.1) });
partLeft.rotation.y = Math.PI / 2;

const partRight = makeCard(framePts, { paint: paintWood(framePts, C.wood), ...H.cardOpts(0, 0, 1, null, 1.1) });
partRight.rotation.y = Math.PI / 2;

const partRail = makeCard(railPts, { paint: paintWood(railPts, C.woodDark), ...H.cardOpts(0, 0, 1, null, 1.1) });

const partSeat = makeCard(seatPts, { paint: paintWood(seatPts, '#e5c496'), ...H.cardOpts(0, 0, 1, null, 1.1) });
partSeat.rotation.x = -Math.PI / 2;

const partBack = makeCard(backPts, {
  ...H.cardOpts(0, 0, 1, null, 1.1),
  paint: (P) => {
    P.gradient('#eb7844', C.accent, 0.4);
    P.draw(() => stitchPoly(P.g, backPts, { color: '#fff4e0', width: 0.055, inset: 0.1, skipBottom: false }));
  },
});

const PARTS = [
  { mesh: partLeft,  assembled: [-2.3, 0, 0],    explode: [-5.8, 0.6, 0],  title: 'Bước 1 / 5: Khung Chân Trái', desc: 'Đặt khung chân gỗ sồi trái đứng vững trên mặt phẳng làm việc. Chú ý hai lỗ chốt mộng hướng vào trong.' },
  { mesh: partRight, assembled: [2.3, 0, 0],     explode: [5.8, 0.6, 0],   title: 'Bước 2 / 5: Khung Chân Phải', desc: 'Đặt khung chân phải song song với khung trái, giữ khoảng cách chuẩn 46 cm để lắp thanh giằng.' },
  { mesh: partRail,  assembled: [0, 1.5, 0],     explode: [0, 1.5, 4.2],   title: 'Bước 3 / 5: Thanh Giằng Ngang', desc: 'Gắn thanh giằng gỗ sẫm cố định 2 khung chân bằng 4 vít lục giác đi kèm.' },
  { mesh: partSeat,  assembled: [0, 3.65, 1.65], explode: [0, 6.2, 1.65],  title: 'Bước 4 / 5: Mặt Ghế Gỗ Ép', desc: 'Hạ tấm mặt ghế gỗ ép uốn cong xuống khớp chốt mộng và siết chặt ốc từ mặt dưới.' },
  { mesh: partBack,  assembled: [0, 5.5, -1.35], explode: [0, 8.2, -4.4],  title: 'Bước 5 / 5: Tựa Lưng Bọc Đệm Cam', desc: 'Lắp tựa lưng màu cam nổi bật vào hai thanh đứng phía sau — hoàn thành chiếc ghế thủ công!' },
];
for (const p of PARTS) {
  p.mesh.position.set(...p.explode);
  chairRoot.add(p.mesh);
}

popup(null, null, { node: chairRoot, height: 8.0, x: 0, z: 0, sway: 0 });

let stepIdx = 1;
let explodeAmt = 0;

function setStep(s) {
  stepIdx = Math.max(1, Math.min(5, s));
  const info = PARTS[stepIdx - 1];
  document.getElementById('manTitle').textContent = info.title;
  document.getElementById('manDesc').textContent = info.desc;
  document.getElementById('manProg').textContent = `${stepIdx * 20}%`;
  document.getElementById('manParts').textContent = `${stepIdx} / 5`;
  document.querySelectorAll('[data-step]').forEach((b) => b.classList.toggle('active', Number(b.dataset.step) === stepIdx));
}

H.onStep((t, dt) => {
  chairRoot.rotation.y = Math.sin(t * 0.45) * 0.55;
  const k = Math.min(1, dt * 5.2);
  for (let i = 0; i < PARTS.length; i++) {
    const p = PARTS[i];
    const shown = i < stepIdx;
    p.mesh.visible = shown;
    if (!shown) continue;
    const gx = p.assembled[0] + (p.explode[0] - p.assembled[0]) * explodeAmt;
    const gy = p.assembled[1] + (p.explode[1] - p.assembled[1]) * explodeAmt;
    const gz = p.assembled[2] + (p.explode[2] - p.assembled[2]) * explodeAmt;
    p.mesh.position.x += (gx - p.mesh.position.x) * k;
    p.mesh.position.y += (gy - p.mesh.position.y) * k;
    p.mesh.position.z += (gz - p.mesh.position.z) * k;
  }
});

H.start();
setStep(1);

document.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); setStep(Number(b.dataset.step)); }));
document.getElementById('btnPrev').addEventListener('click', (e) => { e.stopPropagation(); setStep(stepIdx - 1); });
document.getElementById('btnNext').addEventListener('click', (e) => { e.stopPropagation(); setStep(stepIdx + 1); });
document.getElementById('manExp').addEventListener('input', (e) => {
  explodeAmt = Number(e.target.value) / 100;
  document.getElementById('manExpLbl').textContent = `${e.target.value}%`;
});
