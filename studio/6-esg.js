// 6-esg.js — Minimalist Ivory Cardstock 3D Corporate ESG & Annual Report (Interactive Year Data + Spinning Turbines + Growing Forest)
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, boxFold } from 'papercraft/lib/paperkit-3d.js';
import { createHarness } from './harness.js';
import { architecturalPaperTextures, mountStudioNav } from './materials.js';

mountStudioNav('6');

const C = {
  ivory: '#f4f1e8', emerald: '#25614a', sage: '#7ca88b', copper: '#c98b3a', teal: '#3b7e90', slate: '#4a555c',
};

const H = createHarness({
  ground: '#eae6dc',
  stock: '#faf8f2',
  view: { pitch: 44, dist: 62, target: [0, 2.0, -3], fov: 26 },
  bounds: { x0: -60, x1: 60, z0: -52, z1: 38 },
  lens: { blur: 9, band: 0.5, saturation: 0.94 },
  light: { key: '#fff2de', keyIntensity: 3.0, leak: '#5c726c' },
  makeTextures: (r, stock) => architecturalPaperTextures(r, stock, { seed: 66 }),
});

const rnd = P2.rng(606);
const popup = (pts, paint, o = {}) => H.popup(pts, paint, { thickness: 0.1, edgeWidth: 0.045, ...o });

// Printed minimalist editorial report grid & 3 colored ESG sector mats
H.printGround(({ g, W, H: HH, ppu, X, Z, torn }) => {
  g.strokeStyle = 'rgba(42, 74, 62, 0.08)'; g.lineWidth = 1;
  for (let x = 0; x < W; x += 2.5 * ppu) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, HH); g.stroke(); }
  for (let y = 0; y < HH; y += 2.5 * ppu) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  // 3 clean geometric sector zones: Growth Bars (Left), Renewable Energy (Center), Forest (Right)
  torn([[-26, -12], [-6, -12], [-6, 8], [-26, 8]], 'rgba(201, 139, 58, 0.14)', 'rgba(201, 139, 58, 0.45)');
  torn([[-4, -14], [10, -14], [10, 8], [-4, 8]], 'rgba(59, 126, 144, 0.14)', 'rgba(59, 126, 144, 0.45)');
  torn([[12, -14], [30, -14], [30, 10], [12, 10]], 'rgba(37, 97, 74, 0.16)', 'rgba(37, 97, 74, 0.5)');
}, { ppu: 22, seed: 66 });

// 1. 3D Folded Bar Chart Towers (Left: x = -22..-10)
const barCols = ['#94b4a2', '#528d74', '#2e6b54', C.copper];
const barNodes = [];
for (let i = 0; i < 4; i++) {
  const bx = -22 + i * 3.8, bz = -2;
  const box = boxFold({
    w: 2.5, d: 2.5, wallH: 8.5, roofH: 0.05, overhang: 0, paper: H.paper, seed: 10 + i,
    paints: {
      front: (P) => { P.gradient(P2.shade(barCols[i], 0.12), P2.shade(barCols[i], -0.1), 0.35); },
      side: (P) => { P.fill(P2.shade(barCols[i], -0.14)); },
      roof: (P) => { P.fill('#fbf9f3'); },
    },
  });
  const h = popup(null, null, { node: box, height: 8.5, x: bx, z: bz, sway: 0 });
  barNodes.push({ handle: h, box });
}

// 2. Spinning 3D Paper Wind Turbines + Solar Panel Cards (Center: x = 0..8)
const towerPts = [[-0.28, 0], [0.28, 0], [0.14, 7.2], [-0.14, 7.2]];
const bladePts = [[-0.18, 0], [0.18, 0], [0.12, 3.1], [0, 3.35], [-0.12, 3.1]];
const bladeMat = H.printed(bladePts, (P) => P.gradient('#ffffff', '#e6e2d8', 0.3), { res: 1.0 });
const rotors = [];
for (const [tx, tz, sc] of [[0, -9, 1.05], [5.5, -5.5, 0.92], [1.5, 1.5, 0.96]]) {
  const towerNode = new THREE.Group();
  const towerCard = makeCard(towerPts, { paint: (P) => P.gradient('#ffffff', '#e5e0d4', 0.35), ...H.cardOpts(tx, tz, sc, null, 1.0) });
  const rotor = new THREE.Group();
  rotor.position.set(0, 7.0, 0.25);
  for (let b = 0; b < 3; b++) {
    const bl = makeCard(bladePts, { materials: bladeMat, ...H.cardOpts(tx, tz, sc, null, 1.0) });
    bl.rotation.z = (b / 3) * Math.PI * 2;
    rotor.add(bl);
  }
  towerNode.add(towerCard, rotor);
  popup(null, null, { node: towerNode, height: 9.5 * sc, x: tx, z: tz, scale: sc, sway: 0 });
  rotors.push(rotor);
}

// Paper solar panels
const solarPts = [[-1.6, 0], [1.6, 0], [1.6, 2.0], [-1.6, 2.0]];
const solarMat = H.printed(solarPts, (P) => {
  const { g } = P; P.fill(C.teal);
  P.draw(() => {
    g.strokeStyle = '#d4eef5'; g.lineWidth = 0.06;
    for (let x = -1.2; x <= 1.2; x += 0.6) { g.beginPath(); g.moveTo(x, 0.1); g.lineTo(x, 1.9); g.stroke(); }
    for (let y = 0.5; y <= 1.5; y += 0.5) { g.beginPath(); g.moveTo(-1.5, y); g.lineTo(1.5, y); g.stroke(); }
  });
}, { res: 1.0 });
for (const [sx, sz] of [[-1.2, 5.2], [3.5, 5.5], [7.8, 3.8]]) {
  const sh = popup(solarPts, null, { materials: solarMat, x: sx, z: sz, yaw: -0.15, sway: 0 });
  sh.pivot.rotation.x = -0.35;
}

// 3. Growing Paper Forest (Right: x = 14..28) — dynamically pops up more trees per year!
const treePts = [[-0.18, 0], [0.18, 0], [0.22, 1.1], [1.7, 1.2], [1.1, 2.6], [1.45, 2.65], [0.75, 4.1], [1.05, 4.15], [0, 5.6], [-1.05, 4.15], [-0.75, 4.1], [-1.45, 2.65], [-1.1, 2.6], [-1.7, 1.2], [-0.22, 1.1]];
const treeMats = [C.emerald, C.sage, '#3a7a61'].map((col) => H.printed(treePts, (P) => {
  P.gradient(P2.shade(col, 0.15), P2.shade(col, -0.12), 0.45);
  P.draw(() => { P.g.fillStyle = '#7d5c3e'; P.g.fillRect(-0.2, 0, 0.4, 1.2); });
}, { res: 0.95 }));
const forestTrees = [];
for (let i = 0; i < 20; i++) {
  const tx = 14.5 + (i % 5) * 3.1 + (rnd() - 0.5) * 1.1;
  const tz = -10 + Math.floor(i / 5) * 4.8 + (rnd() - 0.5) * 1.2;
  const h = popup(treePts, null, { materials: treeMats[i % treeMats.length], x: tx, z: tz, cross: true, scale: 0.8 + rnd() * 0.45, sway: 0.35 });
  forestTrees.push(h);
}

// ESG Dataset per Year
const DATA = {
  2023: { bars: [0.35, 0.42, 0.38, 0.45], renew: '42%', spin: 0.8, treesN: 6, treesTxt: '250.000', co2: '-22%', rev: '1.950 tỷ' },
  2024: { bars: [0.48, 0.58, 0.62, 0.66], renew: '65%', spin: 1.5, treesN: 11, treesTxt: '520.000', co2: '-39%', rev: '2.680 tỷ' },
  2025: { bars: [0.62, 0.74, 0.80, 0.85], renew: '86%', spin: 2.2, treesN: 16, treesTxt: '780.000', co2: '-55%', rev: '3.450 tỷ' },
  2026: { bars: [0.72, 0.85, 0.94, 1.00], renew: '100%', spin: 3.1, treesN: 20, treesTxt: '1.000.000', co2: '-68%', rev: '4.200 tỷ' },
};

let curYr = 2026;
function setYear(yr) {
  curYr = yr;
  const d = DATA[yr];
  document.getElementById('esgTitle').textContent = `Báo Cáo Phát Triển Bền Vững ${yr}`;
  document.getElementById('yrLbl').textContent = `Năm ${yr}`;
  document.getElementById('sRenew').textContent = d.renew;
  document.getElementById('sTrees').textContent = d.treesTxt;
  document.getElementById('sCo2').textContent = d.co2;
  document.getElementById('sRev').textContent = d.rev;
  document.querySelectorAll('[data-yr]').forEach((b) => b.classList.toggle('active', Number(b.dataset.yr) === yr));
  // Pop up trees matching the selected year's reforestation milestone!
  for (let i = 0; i < forestTrees.length; i++) forestTrees[i].setOpen(i < d.treesN, (i % 5) * 0.05);
}

const FOCUSES = {
  all:    { x: 1, z: -2, dist: 64 },
  bars:   { x: -16, z: -2, dist: 34 },
  energy: { x: 3, z: -3, dist: 34 },
  forest: { x: 20, z: -2, dist: 38 },
};
let camGoal = null;

H.onStep((t, dt) => {
  const d = DATA[curYr];
  // Smoothly scale 3D bar towers to year data
  for (let i = 0; i < barNodes.length; i++) {
    const sy = barNodes[i].box.scale.y;
    barNodes[i].box.scale.y = sy + (d.bars[i] - sy) * Math.min(1, dt * 4.5);
  }
  // Spin wind turbines
  for (let i = 0; i < rotors.length; i++) rotors[i].rotation.z -= d.spin * dt;
  if (camGoal) {
    const k = Math.min(1, dt * 4);
    H.target.x += (camGoal.x - H.target.x) * k;
    H.target.z += (camGoal.z - H.target.z) * k;
    H.view.dist += (camGoal.dist - H.view.dist) * k;
    if (Math.hypot(camGoal.x - H.target.x, camGoal.z - H.target.z) < 0.08 && Math.abs(camGoal.dist - H.view.dist) < 0.2) camGoal = null;
  }
});

H.start();
setTimeout(() => setYear(2026), 120);

document.querySelectorAll('[data-yr]').forEach((b) => b.addEventListener('click', () => setYear(Number(b.dataset.yr))));
document.querySelectorAll('[data-focus]').forEach((b) => {
  b.addEventListener('click', () => {
    camGoal = { ...FOCUSES[b.dataset.focus] };
    document.querySelectorAll('[data-focus]').forEach((x) => x.classList.toggle('active', x === b));
  });
});
document.getElementById('btnFoldEsg').addEventListener('click', () => window.__papercraft?.toggle());
