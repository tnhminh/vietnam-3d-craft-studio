// 10-festival.js — 3D Pop-Up Festival & Event QR Map (Colorful Craft Paper + Spinning Ferris Wheel + Night Concert Mode)
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, boxFold } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from './harness.js';
import { feltTextures, stitchPoly, mountStudioNav } from './materials.js';

mountStudioNav('10');

const C = {
  lawn: '#a4bb84', path: '#f4e7cb', red: '#d94d3d', yellow: '#f0b942', teal: '#368296', purple: '#6f528c', cream: '#faf4e6',
};

const H = createHarness({
  ground: C.lawn,
  stock: '#f7f2e6',
  view: { pitch: 46, dist: 62, target: [0, 1.8, -2], fov: 27 },
  bounds: { x0: -60, x1: 60, z0: -52, z1: 38 },
  lens: { blur: 10, band: 0.48 },
  light: { key: '#ffe6c2', keyIntensity: 3.1, leak: '#5a6c4e' },
  makeTextures: (r, stock) => feltTextures(r, stock, { seed: 101 }),
});

const popup = (pts, paint, o = {}) => H.popup(pts, paint, { thickness: 0.11, edgeWidth: 0.05, ...o });

// Printed festival grounds with central plaza & colorful radial paths
H.printGround(({ g, ppu, X, Z, washes, torn }) => {
  washes([C.lawn, '#92aa72', '#b0c492']);
  const plaza = Array.from({ length: 28 }, (_, i) => { const a = (i / 28) * Math.PI * 2; return [Math.cos(a) * 10, -2 + Math.sin(a) * 8]; });
  torn(plaza, C.path, 'rgba(255,250,238,0.7)');
  g.save();
  g.strokeStyle = P2.rgba(C.path, 0.9); g.lineWidth = 2.4 * ppu; g.lineCap = 'round';
  for (const [tx, tz] of [[-16, -12], [16, -11], [-14, 9], [14, 9]]) {
    g.beginPath(); g.moveTo(X(0), Z(-2)); g.lineTo(X(tx), Z(tz)); g.stroke();
  }
  g.restore();
}, { ppu: 22, seed: 101 });

// 1. Main Concert Stage (Top Center: z ~ -13)
const stageNode = boxFold({
  w: 10.5, d: 5.2, wallH: 4.8, roofH: 1.6, overhang: 0.4, paper: H.paper, seed: 14,
  paints: {
    front: (P) => {
      const { g } = P; P.fill('#2a2338');
      g.fillStyle = C.yellow; g.fillRect(-4.6, 0, 9.2, 0.9);
      P.glow((gg) => {
        gg.fillStyle = '#ff6b7a'; gg.beginPath(); gg.arc(-2.6, 3.6, 0.7, 0, Math.PI * 2); gg.fill();
        gg.fillStyle = '#5ee0f5'; gg.beginPath(); gg.arc(0, 3.8, 0.85, 0, Math.PI * 2); gg.fill();
        gg.fillStyle = '#ffd55a'; gg.beginPath(); gg.arc(2.6, 3.6, 0.7, 0, Math.PI * 2); gg.fill();
      });
    },
    side: (P) => P.fill(C.purple),
    roof: (P) => { P.fill(C.red); P.marks('stripe', { color: C.yellow, alpha: 0.65, size: 0.14 }); },
  },
});
H.glowing(stageNode);
popup(null, null, { node: stageNode, height: 6.5, x: 0, z: -13.5, sway: 0 });

// 2. Food Stalls (Left: striped red/cream tents)
for (const [fx, fz, col] of [[-14, -4, C.red], [-16, 2, C.yellow], [-11, 7, C.red]]) {
  const stall = boxFold({
    w: 3.8, d: 3.0, wallH: 2.3, roofH: 1.5, overhang: 0.3, paper: H.paper, seed: 22,
    paints: {
      front: (P) => { P.fill(C.cream); P.glow((g) => { g.fillStyle = '#ffd06b'; g.fillRect(-1.3, 0.8, 2.6, 1.1); }); },
      side: (P) => P.fill('#efe4cc'),
      roof: (P) => { P.fill(col); P.marks('stripe', { color: C.cream, alpha: 0.75, size: 0.15 }); },
    },
  });
  H.glowing(stall);
  popup(null, null, { node: stall, height: 3.8, x: fx, z: fz, yaw: 0.3, sway: 0 });
}

// 3. Book Fair & Workshop Pavilions (Right: teal/cream)
for (const [bx, bz] of [[13, -5], [15, 2], [11, 8]]) {
  const tent = boxFold({
    w: 4.2, d: 3.2, wallH: 2.5, roofH: 1.4, overhang: 0.25, paper: H.paper, seed: 33,
    paints: {
      front: (P) => { P.fill(C.cream); P.draw(() => { P.g.fillStyle = C.teal; P.g.fillRect(-1.5, 0.2, 3.0, 1.7); }); P.glow((g) => { g.fillStyle = '#ffe28c'; g.fillRect(-1.3, 0.4, 2.6, 1.3); }); },
      side: (P) => P.fill('#ede3ce'),
      roof: (P) => P.fill(C.teal),
    },
  });
  H.glowing(tent);
  popup(null, null, { node: tent, height: 4.0, x: bx, z: bz, yaw: -0.3, sway: 0 });
}

// 4. Spinning 3D Paper Ferris Wheel (Top-Right Landmark!)
const wheelGroup = new THREE.Group();
const legPts = [[-2.4, 0], [-1.7, 0], [0, 5.2], [1.7, 0], [2.4, 0], [0.5, 5.8], [-0.5, 5.8]];
wheelGroup.add(makeCard(legPts, { paint: (P) => P.fill('#f5efe2'), ...H.cardOpts(13, -12, 1, null, 1.0) }));
const rim = new THREE.Group();
rim.position.set(0, 5.5, 0.35);
const rimPts = Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2; return [Math.cos(a) * 3.8, Math.sin(a) * 3.8]; });
const rimCard = makeCard(rimPts, {
  ...H.cardOpts(13, -12, 1, null, 1.0),
  paint: (P) => {
    const { g } = P; P.fill('rgba(255,250,240,0.22)');
    P.draw(() => {
      g.strokeStyle = C.red; g.lineWidth = 0.22; g.beginPath(); g.arc(0, 0, 3.55, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = C.yellow; g.lineWidth = 0.1;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 3.5, Math.sin(a) * 3.5); g.stroke();
        g.fillStyle = i % 2 === 0 ? C.teal : C.red;
        g.beginPath(); g.arc(Math.cos(a) * 3.55, Math.sin(a) * 3.55, 0.48, 0, Math.PI * 2); g.fill();
      }
    });
    P.glow((gg) => { gg.strokeStyle = '#ffd55a'; gg.lineWidth = 0.18; gg.beginPath(); gg.arc(0, 0, 3.55, 0, Math.PI * 2); gg.stroke(); });
  },
});
rim.add(rimCard);
wheelGroup.add(rim);
H.glowing(wheelGroup);
popup(null, null, { node: wheelGroup, height: 9.5, x: 14.5, z: -13.5, yaw: -0.25, sway: 0 });

const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 101, wind: [0.4, 0.2], box: { w: 42, d: 34, h: 12 } });
life.fallers({ count: 20, colors: [C.red, C.yellow, C.teal, '#fff7e6'] });

const SLOTS = {
  afternoon: { lbl: '16:00 • Hội chợ chiều', show: 'Acoustic Indie', key: '#ffe6c2', ki: 3.1, sky: '#f8f2e0', leak: '#5a6c4e', glow: 0.3, haze: '#dfd7c0', hazeAmt: 0.22 },
  sunset:    { lbl: '18:00 • Hoàng hôn rực rỡ', show: 'Trình diễn Áo Dài', key: '#ffb075', ki: 3.2, sky: '#ffcfa6', leak: '#7c483d', glow: 1.35, haze: '#d99e82', hazeAmt: 0.35 },
  concert:   { lbl: '20:30 • Đêm nhạc ánh sáng', show: 'Live Band & DJ', key: '#9db8f5', ki: 1.45, sky: '#243570', leak: '#1a2352', glow: 2.5, haze: '#10183d', hazeAmt: 0.68 },
};
function setSlot(k) {
  const s = SLOTS[k];
  document.getElementById('slotLbl').textContent = s.lbl;
  document.getElementById('liveShow').textContent = s.show;
  document.querySelectorAll('[data-slot]').forEach((b) => b.classList.toggle('active', b.dataset.slot === k));
  if (!H.lights) return;
  H.lights.key.color.set(s.key); H.lights.key.intensity = s.ki;
  H.lights.sky.color.set(s.sky); H.PAPER_LIGHT.leak.value.set(s.leak);
  if (H.post) { Object.assign(H.post.o, { haze: s.haze, hazeAmount: s.hazeAmt }); H.post.apply(); }
  H.scene.traverse((o) => o.userData.setGlow?.(s.glow));
}

const ZONES = {
  all:   { x: 0, z: -2, dist: 62 },
  stage: { x: 0, z: -12, dist: 34 },
  food:  { x: -13, z: 1, dist: 34 },
  books: { x: 13, z: 1, dist: 34 },
  wheel: { x: 14, z: -13, dist: 32 },
};
let camGoal = null;

H.onStep((t, dt) => {
  life.update(dt, H.target);
  rim.rotation.z -= 0.55 * dt;
  if (camGoal) {
    const k = Math.min(1, dt * 4);
    H.target.x += (camGoal.x - H.target.x) * k;
    H.target.z += (camGoal.z - H.target.z) * k;
    H.view.dist += (camGoal.dist - H.view.dist) * k;
    if (Math.hypot(camGoal.x - H.target.x, camGoal.z - H.target.z) < 0.08 && Math.abs(camGoal.dist - H.view.dist) < 0.2) camGoal = null;
  }
});

H.start();
setSlot('afternoon');

document.querySelectorAll('[data-slot]').forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); setSlot(b.dataset.slot); }));
document.querySelectorAll('[data-zone]').forEach((b) => b.addEventListener('click', (e) => {
  e.stopPropagation();
  camGoal = { ...ZONES[b.dataset.zone] };
  document.querySelectorAll('[data-zone]').forEach((x) => x.classList.toggle('active', x === b));
}));
