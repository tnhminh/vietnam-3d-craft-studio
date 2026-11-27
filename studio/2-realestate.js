// 2-realestate.js — Architectural Ivory Cardstock & Balsa Wood 3D Masterplan (Live Sun Slider + Foldable Zones)
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { boxFold, platform } from 'papercraft/lib/paperkit-3d.js';
import { createHarness } from './harness.js';
import { architecturalPaperTextures, mountStudioNav } from './materials.js';

mountStudioNav('2');

const C = {
  base: '#e8e4da', ivory: '#f7f4ee', balsa: '#d6b082', balsaDark: '#b28758',
  bay: '#67a6b2', bayDeep: '#488492', park: '#c8d4be', ink: '#4a453e', window: '#ffc766',
};

const H = createHarness({
  ground: C.base,
  stock: '#f7f5f0',
  view: { pitch: 46, dist: 62, target: [0, 1.2, -3], fov: 26 },
  bounds: { x0: -60, x1: 60, z0: -52, z1: 38 },
  lens: { blur: 10, band: 0.48, saturation: 0.92 },
  light: { key: '#fff0d8', keyIntensity: 3.0, leak: '#6f7c8c' },
  makeTextures: (r, stock) => architecturalPaperTextures(r, stock, { seed: 23 }),
});

const rnd = P2.rng(202);
const popup = (pts, paint, o = {}) => H.popup(pts, paint, { thickness: 0.1, edgeWidth: 0.045, ...o });

// Printed architectural site plan (contour lines, bay shoreline, promenade grid, pool outline)
H.printGround(({ g, W, H: HH, ppu, X, Z, torn }) => {
  // Subtle architectural grid on ivory board
  g.strokeStyle = 'rgba(90, 86, 78, 0.08)'; g.lineWidth = 1;
  for (let x = 0; x < W; x += 2.5 * ppu) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, HH); g.stroke(); }
  for (let y = 0; y < HH; y += 2.5 * ppu) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }

  // Curved turquoise bay water across the bottom-left / foreground
  torn([[-58, 6], [-20, 4], [0, 8], [22, 5], [58, 9], [58, 36], [-58, 36]], C.bay, 'rgba(247,244,238,0.8)');
  torn([[-58, 12], [-15, 10], [8, 14], [58, 13], [58, 36], [-58, 36]], P2.rgba(C.bayDeep, 0.65), 'rgba(255,255,255,0.2)');

  // Balsa wood beachfront boardwalk
  torn([[-28, 2.5], [28, 2.5], [28, 6.2], [-28, 6.2]], C.balsa, 'rgba(255,250,242,0.5)');
  // Central green park lawn (pale celadon paper)
  torn([[-22, -20], [4, -20], [4, -1], [-22, -1]], P2.rgba(C.park, 0.72), 'rgba(255,255,255,0.6)');
  // Infinity pool deck
  torn([[7, -9], [19, -9], [19, 1], [7, 1]], '#dfe4e0');
  torn([[9, -7], [17, -7], [17, -1], [9, -1]], '#55b0c4', 'rgba(255,255,255,0.9)');
}, { ppu: 22, seed: 23 });

const zones = { villas: [], club: [], park: [], marina: [] };

// Helper: Architectural white-paper & balsa villa
function addVilla(x, z, yaw = 0, w = 4.6, d = 3.4, h = 2.6) {
  const node = boxFold({
    w, d, wallH: h, roofH: 0.7, overhang: 0.35, paper: H.paper, seed: Math.floor(rnd() * 99),
    paints: {
      front: (P) => {
        P.gradient('#fbf9f4', '#ebe6dc', 0.35);
        P.draw(() => {
          P.g.fillStyle = '#38464d'; P.g.fillRect(-w * 0.34, 0.35, w * 0.68, h * 0.52);
          P.g.strokeStyle = C.balsa; P.g.lineWidth = 0.1; P.g.strokeRect(-w * 0.34, 0.35, w * 0.68, h * 0.52);
        });
        P.glow((g) => { g.fillStyle = C.window; g.fillRect(-w * 0.31, 0.42, w * 0.62, h * 0.46); });
      },
      side: (P) => { P.gradient('#f2eee5', '#dfd9cc', 0.35); P.marks('stripe', { color: C.balsaDark, alpha: 0.25, size: 0.14 }); },
      roof: (P) => { P.gradient('#d9b689', '#bc9362', 0.35); },
    },
  });
  H.glowing(node);
  const handle = popup(null, null, { node, height: h + 0.8, x, z, yaw, sway: 0 });
  zones.villas.push(handle);
}

for (const [vx, vz, vy] of [[-18, -14, 0.1], [-10, -15, 0.05], [-2, -14, -0.05], [-16, -6, 0.08], [-8, -6.5, 0], [0, -6, -0.08]]) {
  addVilla(vx, vz, vy);
}

// Zone 2: Clubhouse pavilion (large balsa-roofed modern hall)
const clubNode = boxFold({
  w: 7.4, d: 4.8, wallH: 3.4, roofH: 1.1, overhang: 0.65, paper: H.paper, seed: 88,
  paints: {
    front: (P) => {
      P.gradient('#fdfbf7', '#ebe6db', 0.4);
      P.draw(() => { P.g.fillStyle = '#2c414a'; P.g.fillRect(-2.8, 0.3, 5.6, 2.3); });
      P.glow((g) => { g.fillStyle = '#ffd27a'; g.fillRect(-2.6, 0.4, 5.2, 2.1); });
    },
    side: (P) => { P.fill('#f0ece2'); },
    roof: (P) => { P.gradient('#d5ae7e', '#b58b58', 0.4); },
  },
});
H.glowing(clubNode);
zones.club.push(popup(null, null, { node: clubNode, height: 4.6, x: 13.0, z: -12.5, yaw: -0.15, sway: 0 }));
// Poolside umbrellas (tiny folded balsa/white cones)
const umbPts = [[-0.08, 0], [0.08, 0], [0.08, 1.35], [1.15, 1.35], [0, 1.95], [-1.15, 1.35], [-0.08, 1.35]];
const umbMat = H.printed(umbPts, (P) => { P.fill('#faf7f0'); P.draw(() => { P.g.fillStyle = C.balsaDark; P.g.fillRect(-0.08, 0, 0.16, 1.35); }); }, { res: 0.9 });
for (const [ux, uz] of [[7.6, -4], [7.6, -1.5], [18.4, -4], [18.4, -1.5]]) {
  zones.club.push(popup(umbPts, null, { materials: umbMat, x: ux, z: uz, cross: true, sway: 0.15 }));
}

// Zone 3: Architectural White/Sage Paper Trees (Park)
const archTreePts = [[-0.14, 0], [0.14, 0], [0.16, 1.1], [1.3, 1.3], [1.45, 2.5], [0.85, 3.6], [0, 4.1], [-0.85, 3.6], [-1.45, 2.5], [-1.3, 1.3], [-0.16, 1.1]];
const archTreeMat = H.printed(archTreePts, (P) => {
  P.gradient('#f8f6f0', '#dde4d5', 0.45);
  P.draw(() => { P.g.fillStyle = C.balsaDark; P.g.fillRect(-0.18, 0, 0.36, 1.25); });
}, { res: 1.0 });
for (const [tx, tz, sc] of [
  [-22, -9, 1.1], [-21, -2, 0.95], [-13, -10.5, 1.0], [-4, -10.5, 0.95], [4, -14, 1.15], [4.5, -5, 1.0],
  [21, -11, 1.1], [22, -4, 0.9], [-24, -16, 1.2], [18, -17, 1.05], [-12, 0.5, 0.85], [-3, 0.5, 0.9],
]) {
  zones.park.push(popup(archTreePts, null, { materials: archTreeMat, x: tx, z: tz, cross: true, scale: sc, sway: 0.25 }));
}

// Zone 4: Balsa Marina Pier & Paper Yachts
const pier = platform({ w: 3.4, d: 11.0, h: 0.9, paper: H.paper, paints: { deck: (P) => { P.fill(C.balsa); P.marks('stripe', { color: C.balsaDark, alpha: 0.45, size: 0.12 }); } } });
zones.marina.push(popup(null, null, { node: pier, height: 1.0, x: -6, z: 11.5, yaw: 0.08, sway: 0 }));
const yachtPts = [[-1.9, 0.4], [-1.4, 0], [1.6, 0], [2.2, 0.45], [0.1, 0.45], [0.1, 3.8], [1.45, 0.8], [0.1, 0.8], [-0.08, 0.8], [-0.08, 3.2], [-1.25, 0.75], [-0.08, 0.45]];
const yachtMat = H.printed(yachtPts, (P) => {
  P.gradient('#ffffff', '#ebe7de', 0.35);
  P.draw(() => { P.g.fillStyle = '#254d5a'; P.g.fillRect(-2.0, 0, 4.3, 0.48); });
}, { res: 1.0 });
for (const [yx, yz, yy] of [[-11.5, 12.5, 0.2], [-1.0, 14.0, -0.15], [8.5, 12.2, 0.12]]) {
  zones.marina.push(popup(yachtPts, null, { materials: yachtMat, x: yx, z: yz, yaw: yy, sway: 0.4 }));
}

// Sun time-of-day dynamic lighting controller
function updateSun(hour) {
  if (!H.lights) return;
  const t = (hour - 6) / 14; // 0 (06:00) -> 1 (20:00)
  const az = -1.35 + t * 2.55; // east to west arc
  const el = Math.max(0.18, Math.sin(t * Math.PI) * 1.15);
  const dir = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).normalize();
  H.lights.key.position.copy(H.lights.key.target.position).addScaledVector(dir, H.lightCfg.distance);

  const isDusk = hour >= 17.5 || hour <= 7.0;
  const isNight = hour >= 18.75;
  const col = isNight ? '#8aa6e8' : isDusk ? '#ffb273' : '#fff0d8';
  H.lights.key.color.set(col);
  H.lights.key.intensity = isNight ? 1.5 : isDusk ? 3.2 : 3.0;
  H.lights.sky.color.set(isNight ? '#344c8f' : isDusk ? '#ffd2a8' : '#f8f5ef');
  H.PAPER_LIGHT.leak.value.set(isNight ? '#213163' : isDusk ? '#8a5248' : '#6c7c8c');

  // Turn on warm villa windows at dusk/night!
  const glowVal = isNight ? 2.1 : isDusk ? 1.2 : 0.18;
  H.scene.traverse((o) => o.userData.setGlow?.(glowVal));

  const hh = String(Math.floor(hour)).padStart(2, '0');
  const mm = String(Math.round((hour % 1) * 60)).padStart(2, '0');
  const tag = isNight ? 'Đêm lên đèn' : hour >= 16.5 ? 'Hoàng hôn' : hour >= 11 ? 'Nắng trưa' : 'Nắng sáng';
  document.getElementById('sunLbl').textContent = `${hh}:${mm} (${tag})`;
}

// Zone fold / pop toggles
const zoneOpen = { villas: true, club: true, park: true, marina: true };
function setZone(name, open) {
  zoneOpen[name] = open;
  for (const h of zones[name]) h.setOpen(open, 0);
  const count = Object.values(zoneOpen).filter(Boolean).length;
  document.getElementById('zoneCount').textContent = `${count} / 4`;
}

const CAMS = [
  { x: 0, z: -3, dist: 62 },
  { x: -9, z: -10, dist: 38 },
  { x: 13, z: -7, dist: 36 },
  { x: -3, z: 12, dist: 38 },
];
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
updateSun(9.5);

document.getElementById('sunSlider').addEventListener('input', (e) => updateSun(Number(e.target.value)));
document.querySelectorAll('[data-zone]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const z = btn.dataset.zone, next = !zoneOpen[z];
    setZone(z, next);
    btn.classList.toggle('active', next);
    btn.textContent = next ? 'Đang mở' : 'Đã gấp';
  });
});
document.querySelectorAll('[data-cam]').forEach((btn) => {
  btn.addEventListener('click', () => {
    camGoal = { ...CAMS[Number(btn.dataset.cam)] };
    document.querySelectorAll('[data-cam]').forEach((b) => b.classList.toggle('active', b === btn));
  });
});
document.getElementById('btnFoldAll').addEventListener('click', () => window.__papercraft?.toggle());
