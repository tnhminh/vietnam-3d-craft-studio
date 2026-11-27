// 17-corp-tet.js — B2B Corporate 3D Pop-Up Tet Greeting Card (Architectural Ivory & Gold Foil + Live Brand Theme)
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { boxFold } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from './harness.js';
import { architecturalPaperTextures, stitchPoly, mountStudioNav } from './materials.js';

mountStudioNav('17');

const Q = new URLSearchParams(location.search);
let curPal = ['red', 'teal', 'emerald'].includes(Q.get('pal')) ? Q.get('pal') : 'red';

const H = createHarness({
  ground: '#e6dfd4',
  stock: '#faf7f0',
  view: { pitch: 42, dist: 52, target: [0, 2.5, -1], fov: 26 },
  bounds: { x0: -54, x1: 54, z0: -48, z1: 36 },
  lens: { blur: 9, band: 0.52 },
  light: { key: '#ffead0', keyIntensity: 3.1, leak: '#6b4e38' },
  makeTextures: (r, stock) => architecturalPaperTextures(r, stock, { seed: 171 }),
});

const popup = (pts, paint, o = {}) => H.popup(pts, paint, { thickness: 0.11, edgeWidth: 0.045, ...o });

H.printGround(({ g, ppu, X, Z, torn }) => {
  torn([[-24, -15], [24, -15], [24, 15], [-24, 15]], '#f7f3ea', 'rgba(214,164,71,0.8)');
  g.save();
  g.strokeStyle = '#d49d3b'; g.lineWidth = 3; g.setLineDash([12, 8]);
  g.strokeRect(X(-22), Z(-13), 44 * ppu, 26 * ppu);
  g.restore();
}, { ppu: 22, seed: 171 });

// 1. Folded Corporate Headquarters Tower (Center-Back)
const hqNode = boxFold({
  w: 6.4, d: 4.8, wallH: 6.8, roofH: 1.0, overhang: 0.25, paper: H.paper, seed: 17,
  paints: {
    front: (P) => {
      P.gradient('#fdfbf6', '#ece6da', 0.35);
      P.draw(() => {
        P.g.fillStyle = '#254450';
        for (let r = 0; r < 4; r++) for (let c = -2; c <= 2; c++) P.g.fillRect(c * 1.1 - 0.32, 0.9 + r * 1.4, 0.64, 0.85);
      });
      P.glow((g) => {
        g.fillStyle = '#ffd56b';
        for (let r = 0; r < 4; r++) for (let c = -2; c <= 2; c++) g.fillRect(c * 1.1 - 0.28, 0.94 + r * 1.4, 0.56, 0.77);
      });
    },
    side: (P) => P.fill('#ebe5d8'),
    roof: (P) => P.fill('#d49d3b'),
  },
});
H.glowing(hqNode);
popup(null, null, { node: hqNode, height: 7.8, x: 0, z: -4.5, sway: 0 });

// 2. Three Ascending Golden Paper Growth Pillars (Right)
for (let i = 0; i < 3; i++) {
  const h = 2.4 + i * 1.5;
  const col = boxFold({
    w: 2.0, d: 2.0, wallH: h, roofH: 0.05, overhang: 0, paper: H.paper, seed: 20 + i,
    paints: {
      front: (P) => P.gradient('#f5cc5c', '#c98e26', 0.4),
      side: (P) => P.fill('#b87d1c'),
      roof: (P) => P.fill('#fff5d6'),
    },
  });
  popup(null, null, { node: col, height: h, x: 6.2 + i * 2.6, z: 0.5 - i * 1.2, sway: 0 });
}

// 3. Flanking Golden Apricot Trees (Left & Foreground)
const maiPts = [[-0.45, 0], [0.45, 0], [0.55, 2.0], [2.9, 3.2], [2.8, 5.4], [0, 6.4], [-2.8, 5.4], [-2.9, 3.2], [-0.55, 2.0]];
const maiMat = H.printed(maiPts, (P) => {
  P.gradient('#f7d556', '#d69720', 0.45);
  P.draw(() => {
    P.g.fillStyle = '#5c361e'; P.g.fillRect(-0.5, 0, 1.0, 2.6);
    stitchPoly(P.g, maiPts, { color: '#fff6d8', width: 0.05, inset: 0.12 });
  });
}, { res: 0.95 });
popup(maiPts, null, { materials: maiMat, x: -7.5, z: -2.0, cross: true, sway: 0.35 });
popup(maiPts, null, { materials: maiMat, x: -11.5, z: 3.5, cross: true, scale: 0.85, sway: 0.4 });

// 4. Festive Red & Gold Lanterns
const lantPts = [[-0.1, 0], [0.1, 0], [0.1, 2.0], [1.0, 2.4], [1.15, 3.3], [0, 4.1], [-1.15, 3.3], [-1.0, 2.4], [-0.1, 2.0]];
const lantMat = H.printed(lantPts, (P) => {
  P.gradient('#db3829', '#a32116', 0.4);
  P.glow((g) => { g.fillStyle = '#ffd25a'; g.beginPath(); g.arc(0, 3.0, 0.55, 0, Math.PI * 2); g.fill(); });
  P.draw(() => stitchPoly(P.g, lantPts, { color: '#f2c854', width: 0.05, inset: 0.1 }));
}, { res: 0.95 });
popup(lantPts, null, { materials: lantMat, x: -4.2, z: 4.2, cross: true, sway: 0.5 });
popup(lantPts, null, { materials: lantMat, x: 4.2, z: 4.2, cross: true, sway: 0.5 });

const PALETTES = {
  red:     { accent: '#b83227', key: '#ffead0', leak: '#753328', haze: '#dfd4c4', glow: 1.2 },
  teal:    { accent: '#1f4b57', key: '#e2f2f7', leak: '#295663', haze: '#c9d7dc', glow: 1.4 },
  emerald: { accent: '#25614a', key: '#e5f5e8', leak: '#2b5e47', haze: '#cbe0d2', glow: 1.4 },
};

function applyPalette(k) {
  curPal = k;
  const p = PALETTES[k] || PALETTES.red;
  document.querySelectorAll('[data-palette]').forEach((b) => b.classList.toggle('active', b.dataset.palette === k));
  document.getElementById('outBrand').style.color = p.accent;
  if (H.lights) {
    H.lights.key.color.set(p.key);
    H.PAPER_LIGHT.leak.value.set(p.leak);
    if (H.post) { Object.assign(H.post.o, { haze: p.haze }); H.post.apply(); }
    H.scene.traverse((o) => o.userData.setGlow?.(p.glow));
  }
}

function syncCorpText() {
  document.getElementById('outBrand').textContent = document.getElementById('inBrand').value.trim() || 'Tập Đoàn An Khang';
  document.getElementById('outCeoMsg').textContent = document.getElementById('inCeoMsg').value.trim() || 'Kính Chúc Quý Đối Tác Xuân 2027 Vững Bền & Thịnh Vượng';
}

const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 171, wind: [0.3, 0.15], box: { w: 36, d: 28, h: 11 } });
life.fallers({ count: 16, colors: ['#ffd55a', '#f7f3ea', '#d64538'] });
H.onStep((t, dt) => life.update(dt, H.target));

if (Q.get('brand')) document.getElementById('inBrand').value = Q.get('brand');
if (Q.get('msg')) document.getElementById('inCeoMsg').value = Q.get('msg');
syncCorpText();

H.start();
applyPalette(curPal);

document.querySelector('.hud-card').addEventListener('pointerdown', (e) => e.stopPropagation());
document.querySelector('.dock').addEventListener('pointerdown', (e) => e.stopPropagation());
document.getElementById('inBrand').addEventListener('input', syncCorpText);
document.getElementById('inCeoMsg').addEventListener('input', syncCorpText);
document.querySelectorAll('[data-palette]').forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); applyPalette(b.dataset.palette); }));
document.getElementById('btnFoldCorp').addEventListener('click', (e) => { e.stopPropagation(); window.__papercraft?.toggle(); });
document.getElementById('btnShareCorp').addEventListener('click', (e) => {
  e.stopPropagation();
  const u = new URL(location.href);
  u.searchParams.set('brand', document.getElementById('inBrand').value.trim());
  u.searchParams.set('msg', document.getElementById('inCeoMsg').value.trim());
  u.searchParams.set('pal', curPal);
  history.replaceState(null, '', u.toString());
  navigator.clipboard?.writeText(u.toString()).catch(() => {});
  const t = document.getElementById('toast');
  t.textContent = 'Đã tạo & sao chép link thiệp Tết doanh nghiệp!'; t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2300);
});
