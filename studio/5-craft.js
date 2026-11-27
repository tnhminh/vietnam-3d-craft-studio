// 5-craft.js — Interactive 3D Exploded Craft Showcase (Vietnamese Silk & Brocade Áo Dài)
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from './harness.js';
import { silkBrocadeTextures, stitchPoly, applique, mountStudioNav } from './materials.js';

mountStudioNav('5');

const H = createHarness({
  ground: '#e2d8c7',
  stock: '#f7f1e5',
  view: { pitch: 38, dist: 44, target: [0, 3.2, 0], fov: 26 },
  bounds: { x0: -48, x1: 48, z0: -42, z1: 36 },
  lens: { blur: 9, band: 0.54 },
  light: { key: '#ffe6c6', keyIntensity: 3.1, leak: '#785a42' },
  makeTextures: (r, stock) => silkBrocadeTextures(r, stock, { seed: 55 }),
});

const popup = (pts, paint, o = {}) => H.popup(pts, paint, { thickness: 0.11, edgeWidth: 0.05, ...o });

// Printed minimalist atelier plinth mat with measurement lines
H.printGround(({ g, ppu, X, Z, torn }) => {
  torn([[-22, -16], [22, -16], [22, 16], [-22, 16]], '#efe7d8', 'rgba(180,152,115,0.5)');
  g.save();
  g.strokeStyle = 'rgba(110, 82, 54, 0.25)'; g.lineWidth = 1.6; g.setLineDash([8, 6]);
  g.beginPath(); g.arc(X(0), Z(0), 11 * ppu, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.arc(X(0), Z(0), 6.5 * ppu, 0, Math.PI * 2); g.stroke();
  g.restore();
}, { ppu: 22, seed: 55 });

// Áo Dài silhouette (layered craft pieces)
const liningPts = [[-2.1, 0], [2.1, 0], [1.45, 5.2], [2.6, 5.6], [2.3, 6.7], [0.85, 7.1], [0.55, 7.7], [-0.55, 7.7], [-0.85, 7.1], [-2.3, 6.7], [-2.6, 5.6], [-1.45, 5.2]];
const motifPts = [[-1.6, 1.4], [1.6, 1.4], [1.25, 4.9], [-1.25, 4.9]];
const collarPts = [[-0.68, 6.6], [0.68, 6.6], [0.58, 7.8], [-0.58, 7.8]];
const lotusPts = [[-2.6, 0.5], [2.6, 0.5], [3.1, 2.4], [1.7, 3.6], [0, 4.4], [-1.7, 3.6], [-3.1, 2.4]];

const PALETTES = {
  indigo: { title: 'Áo Dài Thổ Cẩm — Chàm Tây Bắc', main: '#244b5e', dark: '#173240', motif: '#c84232', gold: '#e8bc52' },
  lacquer: { title: 'Áo Dài Gấm — Đỏ Son Cung Đình', main: '#a82d24', dark: '#751a14', motif: '#1f4454', gold: '#f0c458' },
  silk: { title: 'Áo Dài Lụa — Vàng Tơ Hội An', main: '#c9963a', dark: '#966b20', motif: '#b83728', gold: '#fff1b8' },
};

const layerSpecs = [
  { name: 'lotus', offsetZ: -2.8, offsetX: -5.4 },
  { name: 'lining', offsetZ: -1.4, offsetX: -2.6 },
  { name: 'body', offsetZ: 0.0, offsetX: 0.0 },
  { name: 'motif', offsetZ: 1.5, offsetX: 2.7 },
  { name: 'collar', offsetZ: 2.9, offsetX: 5.2 },
];

const craftRoot = new THREE.Group();
let layerMeshes = [];

function buildLayers(colKey) {
  for (const m of layerMeshes) craftRoot.remove(m);
  layerMeshes = [];
  const pal = PALETTES[colKey];

  // 1. Back Lotus / Scent Halo Card
  const cLotus = makeCard(lotusPts, {
    ...H.cardOpts(0, 0, 1.15, null, 1.0),
    paint: (P) => {
      P.gradient('#f7dce0', '#df9ea8', 0.45);
      P.draw(() => stitchPoly(P.g, lotusPts, { color: '#fff6f0', width: 0.055, inset: 0.14 }));
    },
  });
  cLotus.position.y = 1.0;

  // 2. Cream Silk Lining
  const cLining = makeCard(liningPts, {
    ...H.cardOpts(0, 0, 1.0, null, 1.0),
    paint: (P) => {
      P.gradient('#fcf6ea', '#e8dcc6', 0.45);
      P.draw(() => stitchPoly(P.g, liningPts, { color: '#b89f7a', width: 0.045, inset: 0.12 }));
    },
  });

  // 3. Hand-Dyed Main Dress Body
  const cBody = makeCard(liningPts, {
    ...H.cardOpts(0, 0, 1.0, null, 1.1),
    paint: (P) => {
      const { g } = P;
      P.gradient(pal.main, pal.dark, 0.45);
      P.marks('stripe', { color: P2.shade(pal.main, 0.25), alpha: 0.2, size: 0.08 });
      P.draw(() => {
        // Center seam & sash
        g.strokeStyle = pal.gold; g.lineWidth = 0.07; g.setLineDash([0.16, 0.09]);
        g.beginPath(); g.moveTo(0, 0.2); g.lineTo(0, 7.2); g.stroke();
        g.setLineDash([]);
        stitchPoly(g, liningPts, { color: pal.gold, width: 0.055, inset: 0.12 });
      });
    },
  });

  // 4. Embroidered Brocade Appliqué Panel (geometric diamond patterns!)
  const cMotif = makeCard(motifPts, {
    ...H.cardOpts(0, 0, 1.0, null, 1.1),
    paint: (P) => {
      const { g } = P;
      P.fill(pal.motif);
      P.draw(() => {
        for (let row = 0; row < 3; row++) {
          const cy = 2.1 + row * 1.05;
          for (let col = -1; col <= 1; col++) {
            const cx = col * 0.8;
            g.fillStyle = pal.gold;
            g.beginPath(); g.moveTo(cx, cy + 0.36); g.lineTo(cx + 0.32, cy); g.lineTo(cx, cy - 0.36); g.lineTo(cx - 0.32, cy); g.closePath(); g.fill();
            g.fillStyle = pal.main;
            g.beginPath(); g.arc(cx, cy, 0.12, 0, Math.PI * 2); g.fill();
          }
        }
        stitchPoly(g, motifPts, { color: '#fff4d4', width: 0.05, inset: 0.08, skipBottom: false });
      });
    },
  });

  // 5. Gold-Stitched Collar & Jade Clasp
  const cCollar = makeCard(collarPts, {
    ...H.cardOpts(0, 0, 1.0, null, 1.1),
    paint: (P) => {
      const { g } = P;
      P.gradient(pal.gold, P2.shade(pal.gold, -0.2), 0.4);
      P.draw(() => {
        g.fillStyle = '#3a8c6c'; g.beginPath(); g.arc(0, 7.15, 0.22, 0, Math.PI * 2); g.fill();
        g.strokeStyle = '#fff8dc'; g.lineWidth = 0.05; g.stroke();
        stitchPoly(g, collarPts, { color: '#5c3c18', width: 0.045, inset: 0.08, skipBottom: false });
      });
    },
  });

  layerMeshes = [cLotus, cLining, cBody, cMotif, cCollar];
  for (const m of layerMeshes) craftRoot.add(m);
  document.getElementById('prodTitle').textContent = pal.title;
}

const craftHandle = popup(null, null, { node: craftRoot, height: 8.0, x: 0, z: 0, yaw: 0, sway: 0.12 });
H.setHero(craftHandle);
buildLayers('indigo');

const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 55, wind: [0.3, 0.15], box: { w: 28, d: 24, h: 10 } });
life.fallers({ count: 14, colors: ['#f7dce0', '#f0c458', '#fcf6ea'] });

let explodeTarget = 0;
let explodeCur = 0;

H.onStep((t, dt) => {
  life.update(dt, H.target);
  explodeCur += (explodeTarget - explodeCur) * Math.min(1, dt * 5.0);
  // Gentle showcase rotation + smooth 3D layer separation!
  craftRoot.rotation.y = Math.sin(t * 0.45) * 0.28;
  for (let i = 0; i < layerMeshes.length; i++) {
    const sp = layerSpecs[i];
    const baseZ = (i - 2) * 0.18;
    layerMeshes[i].position.z = baseZ + sp.offsetZ * explodeCur;
    layerMeshes[i].position.x = sp.offsetX * explodeCur * 0.65;
  }
});

H.start();

const slider = document.getElementById('expSlider');
const btnExp = document.getElementById('btnExplodeToggle');
function setExplode(pct) {
  explodeTarget = pct / 100;
  slider.value = String(pct);
  document.getElementById('expLbl').textContent = pct === 0 ? '0% (Hoàn chỉnh)' : `${pct}% (Đang tách lớp)`;
  btnExp.textContent = pct >= 50 ? 'Thu Gọn Lớp' : 'Tách Lớp Tự Động';
}
slider.addEventListener('input', (e) => setExplode(Number(e.target.value)));
btnExp.addEventListener('click', (e) => { e.stopPropagation(); setExplode(explodeTarget > 0.5 ? 0 : 100); });
document.querySelectorAll('[data-col]').forEach((b) => {
  b.addEventListener('click', () => {
    document.querySelectorAll('[data-col]').forEach((x) => x.classList.toggle('active', x === b));
    buildLayers(b.dataset.col);
  });
});
document.getElementById('btnBuy').addEventListener('click', () => {
  const t = document.getElementById('toast');
  t.textContent = 'Đã thêm tác phẩm thủ công vào giỏ đặt may!'; t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2200);
});
