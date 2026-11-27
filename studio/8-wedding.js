// 8-wedding.js — 3D Pop-Up Wedding Invitation (White Silk, Rose Gold Foil & Floral Arch)
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { boxFold, paperMaterial } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from './harness.js';
import { silkBrocadeTextures, stitchPoly, applique, mountStudioNav } from './materials.js';

mountStudioNav('8');

const C = {
  ivory: '#faf5ec', blush: '#e7b5b9', rose: '#c96b75', sage: '#7c9a83', gold: '#d6a447', tux: '#2c3640',
};

const H = createHarness({
  ground: '#efe6dc',
  stock: '#fcf9f3',
  view: { pitch: 42, dist: 50, target: [0, 2.2, -1], fov: 26 },
  bounds: { x0: -52, x1: 52, z0: -46, z1: 36 },
  lens: { blur: 10, band: 0.5 },
  light: { key: '#ffebd2', keyIntensity: 3.1, leak: '#9c7872' },
  makeTextures: (r, stock) => silkBrocadeTextures(r, stock, { seed: 88 }),
});

const popup = (pts, paint, o = {}) => H.popup(pts, paint, { thickness: 0.11, edgeWidth: 0.045, ...o });

// Printed embossed wedding card base with rose-gold aisle & floral lace border
H.printGround(({ g, ppu, X, Z, torn }) => {
  torn([[-26, -16], [26, -16], [26, 16], [-26, 16]], C.ivory, 'rgba(214,164,71,0.75)');
  // Blush floral aisle runner leading to arch
  torn([[-3.2, -4], [3.2, -4], [4.2, 14], [-4.2, 14]], P2.rgba(C.blush, 0.52), 'rgba(214,164,71,0.7)');
  g.save();
  g.strokeStyle = C.gold; g.lineWidth = 3; g.setLineDash([12, 8]);
  g.strokeRect(X(-24), Z(-14), 48 * ppu, 28 * ppu);
  g.restore();
}, { ppu: 22, seed: 88 });

// 1. Grand Floral Wedding Arch (Cổng Hoa Cưới Ép Kim)
const archPts = [[-5.2, 0], [-3.8, 0], [-3.6, 5.2], [-2.2, 7.2], [0, 7.9], [2.2, 7.2], [3.6, 5.2], [3.8, 0], [5.2, 0], [5.0, 5.6], [3.2, 8.4], [0, 9.3], [-3.2, 8.4], [-5.0, 5.6]];
popup(archPts, (P) => {
  const { g } = P;
  P.gradient('#fdfbf6', '#efe5d6', 0.4);
  P.draw(() => {
    // Eucalyptus sage leaves + blush roses clustered around top of arch
    for (let i = 0; i < 18; i++) {
      const a = Math.PI * 0.12 + (i / 17) * Math.PI * 0.76;
      const fx = Math.cos(a) * 4.2, fy = 4.6 + Math.sin(a) * 4.0;
      g.fillStyle = C.sage; g.beginPath(); g.ellipse(fx + 0.35, fy - 0.1, 0.55, 0.25, a, 0, Math.PI * 2); g.fill();
      g.fillStyle = i % 2 === 0 ? C.blush : C.rose;
      g.beginPath(); g.arc(fx, fy, 0.45, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#fff5f0'; g.beginPath(); g.arc(fx - 0.1, fy + 0.1, 0.14, 0, Math.PI * 2); g.fill();
    }
    stitchPoly(g, archPts, { color: C.gold, width: 0.055, inset: 0.1 });
  });
}, { x: 0, z: -4.2, sway: 0.15 });

// 2. Bride & Groom Paper Figurines standing under the arch
const bridePts = [[-1.35, 0], [1.35, 0], [0.75, 2.5], [0.45, 2.8], [0.42, 3.5], [0, 3.8], [-0.42, 3.5], [-0.45, 2.8], [-0.75, 2.5]];
popup(bridePts, (P) => {
  const { g } = P; P.gradient('#ffffff', '#f5e8e8', 0.35);
  P.draw(() => {
    g.fillStyle = '#f5d9c4'; g.beginPath(); g.arc(0, 3.25, 0.32, 0, Math.PI * 2); g.fill();
    g.fillStyle = C.rose; g.beginPath(); g.arc(0.35, 2.15, 0.26, 0, Math.PI * 2); g.fill();
    stitchPoly(g, bridePts, { color: C.gold, width: 0.045, inset: 0.09 });
  });
}, { x: -1.15, z: -2.0, yaw: 0.15, sway: 0.12 });

const groomPts = [[-0.85, 0], [0.85, 0], [0.75, 2.6], [0.42, 2.95], [0.4, 3.7], [0, 4.0], [-0.4, 3.7], [-0.42, 2.95], [-0.75, 2.6]];
popup(groomPts, (P) => {
  const { g } = P; P.gradient('#374552', C.tux, 0.35);
  P.draw(() => {
    g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(-0.35, 2.75); g.lineTo(0.35, 2.75); g.lineTo(0, 1.85); g.closePath(); g.fill();
    g.fillStyle = C.rose; g.beginPath(); g.arc(0, 2.65, 0.11, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#f2d3bc'; g.beginPath(); g.arc(0, 3.45, 0.32, 0, Math.PI * 2); g.fill();
    stitchPoly(g, groomPts, { color: C.gold, width: 0.04, inset: 0.08 });
  });
}, { x: 1.15, z: -2.0, yaw: -0.15, sway: 0.12 });

// 3. Reception Pavilion & Floral Columns flanking the aisle
for (const [px, pz, side] of [[-9.5, -2, 0.2], [9.5, -2, -0.2]]) {
  const pav = boxFold({
    w: 4.8, d: 3.8, wallH: 3.2, roofH: 1.4, overhang: 0.3, paper: H.paper, seed: 12,
    paints: {
      front: (P) => { P.fill('#fbf8f2'); P.draw(() => { P.g.strokeStyle = C.gold; P.g.lineWidth = 0.12; P.g.strokeRect(-1.8, 0.25, 3.6, 2.4); }); },
      side: (P) => P.fill('#f2ebe0'),
      roof: (P) => P.gradient(C.blush, '#d699a0', 0.4),
    },
  });
  popup(null, null, { node: pav, height: 4.8, x: px, z: pz, yaw: side, sway: 0 });
}

// 4. White Rose Flower Stands along the aisle
const standPts = [[-0.2, 0], [0.2, 0], [0.25, 1.5], [1.1, 1.9], [1.0, 2.9], [0, 3.4], [-1.0, 2.9], [-1.1, 1.9], [-0.25, 1.5]];
const standMat = H.printed(standPts, (P) => {
  const { g } = P; P.fill(C.sage);
  P.draw(() => {
    g.fillStyle = C.gold; g.fillRect(-0.22, 0, 0.44, 1.6);
    for (const [rx, ry] of [[-0.45, 2.3], [0.45, 2.35], [0, 2.85]]) {
      g.fillStyle = C.blush; g.beginPath(); g.arc(rx, ry, 0.36, 0, Math.PI * 2); g.fill();
    }
    stitchPoly(g, standPts, { color: '#fff8ec', width: 0.045, inset: 0.08 });
  });
}, { res: 0.95 });
for (const [fx, fz] of [[-5.2, 3.2], [5.2, 3.2], [-5.8, 8.2], [5.8, 8.2]]) {
  popup(standPts, null, { materials: standMat, x: fx, z: fz, cross: true, sway: 0.35 });
}

// Petal Burst Particles
const petals = [];
const petalGeo = new THREE.PlaneGeometry(0.4, 0.28);
function tossPetals() {
  for (let i = 0; i < 36; i++) {
    const col = i % 3 === 0 ? '#f7d2d6' : i % 3 === 1 ? '#e28894' : '#f5d278';
    const m = new THREE.Mesh(petalGeo, paperMaterial({ color: col, side: THREE.DoubleSide }));
    m.position.set((Math.random() - 0.5) * 10, 7 + Math.random() * 4, -2 + (Math.random() - 0.5) * 6);
    H.scene.add(m);
    petals.push({ m, vx: (Math.random() - 0.5) * 2.5, vy: -1.4 - Math.random() * 1.4, vz: (Math.random() - 0.5) * 2.5, life: 3.4 });
  }
}

const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 88, wind: [0.35, 0.15], box: { w: 34, d: 28, h: 11 } });
life.fallers({ count: 20, colors: [C.blush, '#fff8f0', C.gold] });
life.motes({ count: 18, color: '#ffe588' });

H.onStep((t, dt) => {
  life.update(dt, H.target);
  for (let i = petals.length - 1; i >= 0; i--) {
    const p = petals[i];
    p.m.position.x += (p.vx + Math.sin(t * 3 + i) * 0.8) * dt;
    p.m.position.y += p.vy * dt;
    p.m.position.z += p.vz * dt;
    p.m.rotation.x += 2.8 * dt; p.m.rotation.z += 2.2 * dt;
    p.life -= dt;
    if (p.life <= 0 || p.m.position.y < 0.05) { H.scene.remove(p.m); petals.splice(i, 1); }
  }
});

// Procedural decorative QR code canvas for wedding gift modal
(function drawFakeQR() {
  const cv = document.getElementById('qrCanvas'), g = cv.getContext('2d'), r = P2.rng(2026);
  g.fillStyle = '#fffcf5'; g.fillRect(0, 0, 160, 160);
  g.fillStyle = '#2b211b';
  const cell = 8, n = 16, pad = 16;
  const finder = (ox, oy) => {
    g.fillRect(pad + ox * cell, pad + oy * cell, 5 * cell, 5 * cell);
    g.fillStyle = '#fffcf5'; g.fillRect(pad + (ox + 1) * cell, pad + (oy + 1) * cell, 3 * cell, 3 * cell);
    g.fillStyle = '#2b211b'; g.fillRect(pad + (ox + 2) * cell, pad + (oy + 2) * cell, cell, cell);
  };
  finder(0, 0); finder(n - 5, 0); finder(0, n - 5);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    if ((x < 6 && y < 6) || (x > n - 7 && y < 6) || (x < 6 && y > n - 7)) continue;
    if (r() < 0.48) g.fillRect(pad + x * cell, pad + y * cell, cell - 1, cell - 1);
  }
})();

H.start();

// Live ticking countdown to Wedding Day (2026-12-20 18:00 ICT)
const wedDate = new Date('2026-12-20T18:00:00+07:00').getTime();
function tickCountdown() {
  const diff = Math.max(0, wedDate - Date.now());
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  document.getElementById('daysLeft').textContent = `${d}d ${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
tickCountdown();
setInterval(tickCountdown, 1000);

document.querySelector('.hud-card').addEventListener('pointerdown', (e) => e.stopPropagation());
document.querySelector('.dock').addEventListener('pointerdown', (e) => e.stopPropagation());

let rsvpCount = 128;
document.getElementById('inCouple').addEventListener('input', (e) => {
  document.getElementById('coupleNames').textContent = e.target.value || 'Minh Khôi & Thanh Trúc';
});
document.getElementById('guestSlider').addEventListener('input', (e) => {
  document.getElementById('guestCntLbl').textContent = `${e.target.value} khách`;
});
document.getElementById('btnRsvp').addEventListener('click', () => {
  const guest = document.getElementById('inGuest').value.trim() || 'Quý khách';
  const add = Number(document.getElementById('guestSlider').value);
  rsvpCount += add;
  document.getElementById('rsvpTotal').textContent = String(rsvpCount);
  tossPetals();
  const t = document.getElementById('toast');
  t.textContent = `Cảm ơn ${guest} đã xác nhận tham dự (${add} khách)!`; t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2500);
});
document.getElementById('btnFoldWed').addEventListener('click', () => window.__papercraft?.toggle());
document.getElementById('btnPetals').addEventListener('click', tossPetals);
document.getElementById('btnQr').addEventListener('click', () => document.getElementById('qrModal').classList.add('open'));
document.getElementById('btnCloseQr').addEventListener('click', () => document.getElementById('qrModal').classList.remove('open'));
