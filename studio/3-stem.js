// 3-stem.js — Interactive STEM Climate & Water Cycle Felt Diorama
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { layeredCard, boxFold } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from './harness.js';
import { feltTextures, stitchPoly, applique, mountStudioNav } from './materials.js';

mountStudioNav('3');

const C = {
  grass: '#9db97e', delta: '#c6cf85', sand: '#e7d5a8', sea: '#3a7d96', seaDeep: '#24596f',
  mountain: '#6a7f8a', snow: '#f2f7fa', roof: '#d45a3a', wall: '#f6ebd6', tree: '#55874c',
};

const H = createHarness({
  ground: C.grass,
  stock: '#f4f0e7',
  view: { pitch: 44, dist: 58, target: [0, 2, -2], fov: 27 },
  bounds: { x0: -58, x1: 58, z0: -52, z1: 38 },
  lens: { blur: 10, band: 0.48 },
  light: { key: '#ffe6c4', keyIntensity: 3.1, leak: '#4e6c78' },
  makeTextures: (r, stock) => feltTextures(r, stock, { seed: 37 }),
});

const rnd = P2.rng(303);
const popup = (pts, paint, o = {}) => H.popup(pts, paint, { thickness: 0.13, edgeWidth: 0.055, ...o });

// Printed stitched-felt landscape: Glacier Mountain (top) -> Delta Village (mid) -> Ocean (bottom)
H.printGround(({ g, ppu, X, Z, washes, torn }) => {
  washes([C.grass, '#8ca86e', '#a9c288']);
  // Golden coastal rice delta
  torn([[-34, -8], [34, -8], [34, 8], [-34, 8]], C.delta, 'rgba(246,240,224,0.65)');
  // Sandy beach strip
  torn([[-40, 6], [40, 6], [40, 10.5], [-40, 10.5]], C.sand, 'rgba(255,250,236,0.7)');
  // Ocean bed
  torn([[-55, 9.5], [55, 9.5], [55, 36], [-55, 36]], C.sea, 'rgba(240,248,252,0.7)');
  torn([[-55, 16], [55, 16], [55, 36], [-55, 36]], C.seaDeep);
  // Stitched rice field grid on delta
  g.save(); g.strokeStyle = 'rgba(248,242,226,0.55)'; g.lineWidth = 2; g.setLineDash([8, 6]);
  for (let x = -22; x <= 22; x += 6) { g.beginPath(); g.moveTo(X(x), Z(-6)); g.lineTo(X(x), Z(5.5)); g.stroke(); }
  for (let z = -5; z <= 5; z += 3.5) { g.beginPath(); g.moveTo(X(-24), Z(z)); g.lineTo(X(24), Z(z)); g.stroke(); }
  g.restore();
}, { ppu: 22, seed: 37 });

// 1. Glacier Mountain Range (Back: z ~ -18) — Separate Felt Mountain + Melting Ice Cap!
const peakPts = (w, h) => [[-w / 2, 0], [w / 2, 0], [w * 0.25, h * 0.65], [0, h], [-w * 0.28, h * 0.62]];
const glacierCaps = [];
for (const [mx, mz, mw, mh] of [[-14, -18, 16, 13], [0, -21, 20, 16], [15, -17, 15, 12.5]]) {
  const mPts = peakPts(mw, mh);
  popup(mPts, (P) => {
    P.gradient('#788e99', '#526570', 0.45);
    P.draw(() => stitchPoly(P.g, mPts, { color: '#e6f0f5', width: 0.06, inset: 0.16 }));
  }, { x: mx, z: mz, sway: 0 });

  // Felt ice cap card in front of mountain peak that shrinks as temperature rises!
  const capPts = [[-mw * 0.26, mh * 0.45], [mw * 0.26, mh * 0.45], [0, mh * 1.02]];
  const cap = popup(capPts, (P) => {
    P.gradient('#ffffff', '#d8ecf5', 0.4);
    P.draw(() => stitchPoly(P.g, capPts, { color: '#8ab8cc', width: 0.055, inset: 0.12, skipBottom: false }));
  }, { x: mx, z: mz + 0.55, sway: 0 });
  glacierCaps.push({ handle: cap, baseY: mh * 0.45 });
}

// 2. Coastal Delta Village Houses (z ~ 1 to 6 — vulnerable to sea level rise!)
for (const [hx, hz, yaw] of [[-11, 2.5, 0.08], [-4, 4.2, -0.05], [4.5, 3.0, 0.06], [11.5, 4.5, -0.1]]) {
  const house = boxFold({
    w: 3.4, d: 2.6, wallH: 2.2, roofH: 1.4, paper: H.paper, seed: Math.floor(rnd() * 80),
    paints: {
      front: (P) => { P.fill(C.wall); P.draw(() => { P.g.fillStyle = '#5c422c'; P.g.fillRect(-0.5, 0, 1.0, 1.3); P.g.fillStyle = '#74b8cf'; P.g.fillRect(0.75, 0.85, 0.65, 0.65); }); },
      side: (P) => P.fill('#ebdcb8'),
      roof: (P) => { P.fill(C.roof); P.marks('scallop', { color: '#9c361e', alpha: 0.55, size: 0.12 }); },
    },
  });
  popup(null, null, { node: house, height: 3.6, x: hx, z: hz, yaw, sway: 0 });
}

// 3. Protective Mangrove Barrier (initially folded flat — pops up when student clicks "Trồng rừng ngập mặn"!)
const mangPts = P2.shape.mound(rnd, { w: 3.2, h: 3.4, lobes: 7, depth: 0.22 });
const mangMat = H.printed(mangPts, (P) => {
  P.gradient('#669e56', '#3d6e35', 0.45);
  applique(P, (g) => { g.beginPath(); g.ellipse(0, 1.9, 0.85, 0.65, 0, 0, Math.PI * 2); }, '#89bf6d', { stitch: '#f4f0dc' });
  P.draw(() => stitchPoly(P.g, mangPts, { color: '#f4f0dc', width: 0.05, inset: 0.1 }));
}, { res: 1.0 });
const mangroves = [];
for (let i = 0; i < 11; i++) {
  const x = -18 + i * 3.6 + (rnd() - 0.5) * 0.6, z = 7.8 + (i % 2) * 0.9;
  const h = popup(mangPts, null, { materials: mangMat, x, z, cross: true, scale: 0.95, sway: 0.5 });
  mangroves.push(h);
}

// 4. Floating Felt Clouds (evaporation / condensation)
const cloudPts = P2.shape.mound(rnd, { w: 5.5, h: 2.5, lobes: 5, depth: 0.22 });
const cloudMat = H.printed(cloudPts, (P) => {
  P.gradient('#ffffff', '#dce8ef', 0.4);
  P.draw(() => stitchPoly(P.g, cloudPts, { color: '#9bb8c8', width: 0.05, inset: 0.12, skipBottom: false }));
}, { res: 0.9 });
const clouds = [];
for (let i = 0; i < 5; i++) {
  const c = popup(cloudPts, null, { materials: cloudMat, x: -16 + i * 8, z: -8 + (i % 2) * 5, sway: 0.2 });
  c.group.position.y = 8.5 + (i % 2) * 1.4;
  clouds.push({ handle: c, baseX: -16 + i * 8, speed: 0.7 + i * 0.15 });
}

// 5. Dynamic Rising Ocean Felt Sheet
const seaGeo = new THREE.PlaneGeometry(116, 48);
seaGeo.rotateX(-Math.PI / 2);
const seaMesh = new THREE.Mesh(seaGeo, new THREE.MeshLambertMaterial({ color: '#3b8ca8', transparent: true, opacity: 0.82 }));
seaMesh.position.set(0, 0.12, 16);
seaMesh.receiveShadow = true;
H.scene.add(seaMesh);

// Rain particles (Water Cycle)
const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 303, wind: [0.4, 0.2], box: { w: 42, d: 34, h: 12 } });
life.fallers({ count: 35, colors: ['#9cd2e6', '#d8eff7', '#6eb4cf'] });

let temp = 0.5;
let mangroveOn = false;
let rainOn = true;

function updateClimate() {
  const shield = mangroveOn ? 0.62 : 1.0;
  const seaRiseCm = Math.round(temp * 42 * shield);
  const icePct = Math.max(8, Math.round(100 - temp * 23));
  const landPct = Math.max(15, Math.round(100 - temp * 21 * shield));

  const stateTag = temp <= 1.2 ? 'An toàn' : temp <= 2.5 ? 'Cảnh báo' : 'Nguy cấp!';
  document.getElementById('tempLbl').textContent = `+${temp.toFixed(1)}°C (${stateTag})`;
  document.getElementById('seaVal').textContent = `+${seaRiseCm} cm`;
  document.getElementById('iceVal').textContent = `${icePct}%`;
  document.getElementById('landVal').textContent = `${landPct}%`;
  document.getElementById('mangVal').textContent = mangroveOn ? 'Đã chắn sóng (-38%)' : 'Chưa trồng';

  // Shift sunlight slightly warmer/harsher as global temp increases
  if (H.lights) {
    const hot = temp / 4;
    H.lights.key.color.setRGB(1.0, 0.90 - hot * 0.14, 0.77 - hot * 0.24);
  }
}

H.onStep((t, dt) => {
  life.group.visible = rainOn;
  if (rainOn) life.update(dt * (0.8 + temp * 0.35), H.target);

  const shield = mangroveOn ? 0.62 : 1.0;
  // Ocean advances inland (z moves negative) and rises in y
  const goalSeaY = 0.08 + (temp / 4) * 1.45 * shield;
  const goalSeaZ = 28 - (temp / 4) * 17.5 * shield;
  seaMesh.position.y += (goalSeaY - seaMesh.position.y) * Math.min(1, dt * 3.5);
  seaMesh.position.z += (goalSeaZ - seaMesh.position.z) * Math.min(1, dt * 3.5);

  // Glaciers melt as temp increases
  const iceScale = Math.max(0.08, 1 - (temp / 4) * 0.88);
  for (const g of glacierCaps) {
    g.handle.group.scale.y += (iceScale - g.handle.group.scale.y) * Math.min(1, dt * 3.5);
    g.handle.group.position.y = (1 - g.handle.group.scale.y) * g.baseY * 0.85;
  }

  // Drift felt clouds across sky
  for (const c of clouds) {
    c.handle.group.position.x = ((c.baseX + t * c.speed + 24) % 48) - 24;
  }
});

H.start();
// Start with mangroves folded flat until clicked!
setTimeout(() => { for (const m of mangroves) m.setOpen(false, 0); }, 100);
updateClimate();

document.getElementById('tempSlider').addEventListener('input', (e) => { temp = Number(e.target.value); updateClimate(); });
document.getElementById('btnMangrove').addEventListener('click', (e) => {
  mangroveOn = !mangroveOn;
  for (let i = 0; i < mangroves.length; i++) mangroves[i].setOpen(mangroveOn, i * 0.04);
  e.target.classList.toggle('active', mangroveOn);
  e.target.textContent = mangroveOn ? 'Đã trồng rừng ngập mặn ✓' : 'Trồng rừng ngập mặn chắn sóng';
  updateClimate();
});
document.getElementById('btnRain').addEventListener('click', (e) => {
  rainOn = !rainOn;
  e.target.classList.toggle('active', rainOn);
  e.target.textContent = rainOn ? 'Vòng tuần hoàn mưa: Bật' : 'Vòng tuần hoàn mưa: Tắt';
});
document.getElementById('btnResetLab').addEventListener('click', () => {
  temp = 0; document.getElementById('tempSlider').value = '0'; updateClimate();
});
