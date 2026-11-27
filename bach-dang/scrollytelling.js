// scrollytelling.js — Scroll-driven 3D Fabric Diorama of the Battle of Bạch Đằng (938)
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, layeredCard, paperMaterial } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from './harness.js';
import {
  fabricTextures, fabricSheet, weaveOverlay, stitchLine, stitchPoly,
  quiltDiamonds, applique, drawSashikoWave,
} from './fabric.js?v=2';

const C = {
  linen: '#cfc1a6', linenLight: '#ebe0c8', moss: '#7c8e62', mossDark: '#4f6441', bamboo: '#8ea15f',
  indigo: '#2e5a6b', indigoDeep: '#1d3e4d', indigoLight: '#4e7f8e',
  karstDark: '#4d6063', karstMid: '#6b7e7c', karstLight: '#8e9f98',
  woodDark: '#4c2f1d', woodMid: '#7d4d2c', iron: '#9ca8ae',
  hanSail: '#c69958', hanTrim: '#7a3524', hanFlag: '#3a2b42',
  vietRed: '#c63628', vietGold: '#e7b64a',
};

const riverX = (z) => -4 + z * 0.42 + Math.sin(z * 0.11 + 0.5) * 4.2 + Math.sin(z * 0.19 - 0.8) * 2.4;
const riverHalf = (z) => 8.4 + Math.sin(z * 0.14 + 1.1) * 1.15;

const H = createHarness({
  ground: C.linen,
  stock: '#f4ece0',
  view: { pitch: 46, dist: 68, target: [-1.5, 1.4, -3], fov: 27 },
  bounds: { x0: -68, x1: 68, z0: -64, z1: 42 },
  play: false,
  mood: 'day',
  subject: [-2, -2],
  lens: { blur: 12, band: 0.44 },
  makeTextures: (renderer, stock) => fabricTextures(renderer, { color: stock, seed: 29, unitsPerTile: 4.0, normalStrength: 4.8, pitch: 6, weaveDepth: 0.11 }),
});
// Move canvas into #stage so scroll content floats smoothly over it
document.getElementById('stage').appendChild(H.renderer.domElement);

let rnd = P2.rng(938);
const between = (a, b) => a + rnd() * (b - a);
const popup = (pts, paint, o = {}) => H.popup(pts, paint, { thickness: 0.11, edgeWidth: 0.055, ...o });

// ---- Quilted Ground ----
H.printGround(({ g, W, H: HH, ppu, X, Z, rnd: grnd, washes, torn, band, ribbon }) => {
  washes([C.linen, '#d5c7ad', '#bfb091', '#9ba77a']);
  const leftBank = [], rightBank = [];
  for (let z = H.bounds.z0; z <= H.bounds.z1; z += 2) {
    leftBank.push([riverX(z) - riverHalf(z) - 1.2, z]);
    rightBank.push([riverX(z) + riverHalf(z) + 1.2, z]);
  }
  torn([[H.bounds.x0, H.bounds.z0], ...leftBank, [H.bounds.x0, H.bounds.z1]], P2.rgba(C.moss, 0.78), 'rgba(244,232,206,0.45)');
  torn([[H.bounds.x1, H.bounds.z0], ...rightBank, [H.bounds.x1, H.bounds.z1]], P2.rgba(C.moss, 0.82), 'rgba(244,232,206,0.45)');
  g.save();
  g.strokeStyle = 'rgba(245, 236, 214, 0.24)'; g.lineWidth = 1.4; g.setLineDash([8, 7]);
  const step = 3.6 * ppu;
  for (let x = -HH; x < W + HH; x += step) {
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x + HH, HH); g.stroke();
    g.beginPath(); g.moveTo(x + HH, 0); g.lineTo(x, HH); g.stroke();
  }
  g.restore();
  torn(band(riverX, (z) => riverHalf(z) + 1.25), '#dfd1b4');
  torn(band(riverX, (z) => riverHalf(z)), C.indigoLight, 'rgba(246,236,214,0.4)');
  torn(band(riverX, (z) => riverHalf(z) * 0.76), C.indigo, 'rgba(235,224,200,0.22)');
  ribbon(riverX, 7.6, P2.rgba(C.indigoDeep, 0.65), undefined, undefined, 0.6);
  g.save();
  g.strokeStyle = 'rgba(244, 232, 204, 0.78)'; g.lineWidth = 2.2; g.lineCap = 'round'; g.setLineDash([10, 7]);
  for (const side of [-1, 1]) {
    g.beginPath();
    for (let z = H.bounds.z0; z <= H.bounds.z1; z += 1.2) {
      const px = X(riverX(z) + side * (riverHalf(z) + 0.55)), py = Z(z);
      if (z === H.bounds.z0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.stroke();
  }
  g.restore();
  for (let z = H.bounds.z0 + 3; z < H.bounds.z1 - 3; z += 2.6) {
    const cx = riverX(z), hw = riverHalf(z) * 0.78;
    for (let k = -2; k <= 2; k++) {
      const x = cx + k * (hw * 0.42) + (grnd() - 0.5) * 1.4, zz = z + (grnd() - 0.5) * 1.1;
      drawSashikoWave(g, X(x), Z(zz), (0.85 + grnd() * 0.45) * ppu, {
        color: grnd() < 0.7 ? C.linenLight : '#8ec0cc', width: 1.8, alpha: 0.45, rings: grnd() < 0.5 ? 2 : 1,
      });
    }
  }
}, { ppu: 22, seed: 938 });

// ---- Dynamic Tide Cloth ----
const tideCanvas = fabricSheet({ size: 512, color: '#2b5d6e', seed: 77, pitch: 5, weaveDepth: 0.12, mottle: 0.08 });
const tg = tideCanvas.getContext('2d');
for (let y = 24; y < 512; y += 44) {
  for (let x = 24; x < 512; x += 56) {
    drawSashikoWave(tg, x + (y % 88 ? 28 : 0), y, 22, { color: '#eef0e0', width: 2.2, alpha: 0.58, rings: 2 });
  }
}
const tideTex = new THREE.CanvasTexture(tideCanvas);
tideTex.wrapS = tideTex.wrapT = THREE.RepeatWrapping; tideTex.repeat.set(9, 14); tideTex.colorSpace = THREE.SRGBColorSpace;
const tideNormal = new THREE.CanvasTexture(P2.normalMap(tideCanvas, 4.0));
tideNormal.wrapS = tideNormal.wrapT = THREE.RepeatWrapping; tideNormal.repeat.set(9, 14);

const tideMesh = (() => {
  const segsZ = 48, z0 = -52, z1 = 34, pos = [], uvs = [], idx = [];
  for (let i = 0; i <= segsZ; i++) {
    const t = i / segsZ, z = z0 + (z1 - z0) * t, cx = riverX(z), hw = riverHalf(z) + 0.35;
    pos.push(cx - hw, 0, z, cx + hw, 0, z); uvs.push(0, t * 4.5, 1, t * 4.5);
    if (i < segsZ) { const a = i * 2, b = a + 1, c = a + 2, d = a + 3; idx.push(a, c, b, b, c, d); }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(idx); geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: tideTex, normalMap: tideNormal, normalScale: new THREE.Vector2(0.45, 0.45), transparent: true, opacity: 0.88 }));
  mesh.receiveShadow = true; mesh.position.y = 0.08; H.scene.add(mesh); return mesh;
})();

// ---- Fabric Pieces ----
const peakPts = (w, h, lean = 0.12) => {
  const p = [[w / 2, 0]];
  for (let i = 1; i < 24; i++) {
    const t = i / 24, x = w / 2 - t * w, k = Math.min(1, Math.abs(x / (w / 2) - lean));
    p.push([x, h * (1 - Math.pow(k, 1.55)) * (0.94 + 0.06 * Math.sin(t * 9))]);
  }
  p.push([-w / 2, 0]); return p;
};
const paintKarst = (col, pts) => (P) => {
  const { g, box } = P;
  P.gradient(P2.shade(col, 0.14), P2.shade(col, -0.18), 0.45); weaveOverlay(P, { step: 0.14, alpha: 0.13 });
  applique(P, (gg) => { gg.beginPath(); gg.moveTo(box.x0 + box.w * 0.48, box.y1); gg.lineTo(box.x1 + 0.2, box.y0); gg.lineTo(box.x0 + box.w * 0.32, box.y0); gg.closePath(); }, P2.shade(col, -0.22), { stitch: C.linenLight, stitchAlpha: 0.55, stitchWidth: 0.045, dash: 0.18, gap: 0.12 });
  quiltDiamonds(P, { step: 0.85, color: C.linenLight, alpha: 0.22, width: 0.03 });
  P.draw(() => stitchPoly(g, pts, { color: C.linenLight, width: 0.055, dash: 0.2, gap: 0.12, inset: 0.16, alpha: 0.82 }));
};
function placeKarstRange(x, z, { w = 11, h = 9.5, n = 3, yaw = 0 } = {}) {
  const cols = [C.karstDark, C.karstMid, C.karstLight];
  const layers = Array.from({ length: n }, (_, k) => {
    const pts = peakPts(w * (1 - k * 0.14), h * (1 - k * 0.2), (k % 2 ? 0.18 : -0.12));
    return { pts: pts.map(([px, py]) => [px + (k - 1) * w * 0.12, py]), paint: paintKarst(cols[k % cols.length], pts), z: k * 0.65 };
  });
  return popup(null, null, { node: layeredCard(layers, H.cardOpts(x, z, 1, null, 0.9)), height: h, x, z, yaw });
}

const stakePts = (h = 2.5, lean = 0.07) => [[-0.22, 0], [0.22, 0], [0.19 + lean, h * 0.68], [0.02 + lean * 1.4, h], [-0.17 + lean, h * 0.7]];
const paintStake = () => (P) => {
  const { g, box } = P;
  P.gradient(P2.shade(C.woodDark, 0.12), P2.shade(C.woodDark, -0.18), 0.3); weaveOverlay(P, { step: 0.07, alpha: 0.16 });
  P.draw(() => stitchLine(g, box.x0 + box.w * 0.4, box.y0 + 0.12, box.x0 + box.w * 0.44, box.y0 + box.h * 0.66, { color: '#9c6a42', width: 0.03, dash: 0.12, gap: 0.08, alpha: 0.75 }));
  applique(P, (gg) => { gg.beginPath(); gg.rect(box.x0 - 0.1, box.y0 + box.h * 0.66, box.w + 0.2, box.h * 0.4); }, C.iron, { stitch: '#f5f0e2', stitchAlpha: 0.95, stitchWidth: 0.04, dash: 0.09, gap: 0.06, lip: 0.85 });
  P.draw(() => { g.fillStyle = '#3a2415'; g.fillRect(box.x0, box.y0 + box.h * 0.63, box.w, box.h * 0.06); });
};

const hanHullPts = [[-2.6, 0.38], [-2.1, 0], [2.1, 0], [2.9, 0.46], [2.6, 1.38], [1.2, 1.12], [-1.3, 1.12], [-2.5, 1.55]];
const paintHanHull = (P) => {
  const { g, box } = P; P.gradient('#5c3823', '#3a2214', 0.35); weaveOverlay(P, { step: 0.09, alpha: 0.16 });
  applique(P, (gg) => { gg.beginPath(); gg.rect(box.x0, box.y0 + box.h * 0.42, box.w, box.h * 0.26); }, C.hanTrim, { stitch: C.vietGold, stitchAlpha: 0.8, stitchWidth: 0.04, dash: 0.15, gap: 0.1 });
  P.draw(() => { for (let x = -1.6; x <= 1.6; x += 0.64) { g.fillStyle = '#2d1c12'; g.beginPath(); g.arc(x, 0.86, 0.18, 0, Math.PI * 2); g.fill(); g.strokeStyle = C.vietGold; g.lineWidth = 0.04; g.stroke(); } stitchPoly(g, hanHullPts, { color: C.linenLight, width: 0.045, dash: 0.16, gap: 0.1, inset: 0.1, alpha: 0.78 }); });
};
const hanSailPts = [[-1.55, 1.05], [1.45, 1.05], [1.75, 2.55], [1.2, 4.15], [-1.25, 4.05], [-1.7, 2.45]];
const paintHanSail = (P) => {
  const { g, box } = P; P.gradient('#d4ab68', '#a87b3e', 0.4); weaveOverlay(P, { step: 0.08, alpha: 0.18, diagonal: true });
  P.draw(() => {
    for (let y = 1.55; y <= 3.7; y += 0.55) { g.strokeStyle = P2.rgba('#4f2e18', 0.85); g.lineWidth = 0.08; g.beginPath(); g.moveTo(box.x0, y); g.lineTo(box.x1, y + 0.06); g.stroke(); }
    g.fillStyle = C.hanFlag; g.beginPath(); g.arc(0, 2.6, 0.55, 0, Math.PI * 2); g.fill();
    g.strokeStyle = C.vietGold; g.lineWidth = 0.05; g.setLineDash([0.1, 0.07]); g.stroke(); g.setLineDash([]);
    stitchPoly(g, hanSailPts, { color: '#5c3318', width: 0.045, dash: 0.14, gap: 0.09, inset: 0.1, alpha: 0.85, skipBottom: false });
  });
};
const hanFlagPts = [[-0.08, 3.9], [0.08, 3.9], [0.08, 5.1], [1.25, 4.72], [0.08, 4.32], [-0.08, 4.32]];
const paintHanFlag = (P) => { P.fill(C.hanFlag); P.draw(() => stitchPoly(P.g, hanFlagPts, { color: C.vietGold, width: 0.04, dash: 0.11, gap: 0.07, inset: 0.08, skipBottom: false })); };

const vietHullPts = [[-1.85, 0.34], [-1.35, 0], [1.35, 0], [2.05, 0.42], [1.65, 0.82], [-1.55, 0.82]];
const paintVietHull = (P) => {
  const { g, box } = P; P.gradient('#9e673b', '#6c4222', 0.4); weaveOverlay(P, { step: 0.08, alpha: 0.15 });
  applique(P, (gg) => { gg.beginPath(); gg.rect(box.x0, box.y0 + box.h * 0.48, box.w, box.h * 0.24); }, C.vietRed, { stitch: C.vietGold, stitchAlpha: 0.9, stitchWidth: 0.036, dash: 0.12, gap: 0.08 });
  P.draw(() => stitchPoly(g, vietHullPts, { color: C.linenLight, width: 0.04, dash: 0.14, gap: 0.09, inset: 0.08, alpha: 0.8 }));
};
const vietSailPts = [[-0.95, 0.72], [0.95, 0.72], [1.05, 2.35], [-0.25, 2.85], [-1.05, 1.85]];
const paintVietSail = (P) => {
  const { g } = P; P.gradient('#f6ecd6', '#dfcfb0', 0.4); weaveOverlay(P, { step: 0.07, alpha: 0.14 });
  applique(P, (gg) => { gg.beginPath(); gg.moveTo(-0.55, 2.25); gg.lineTo(0.75, 1.9); gg.lineTo(-0.55, 1.45); gg.closePath(); }, C.vietRed, { stitch: C.vietGold, stitchAlpha: 0.95, stitchWidth: 0.038, dash: 0.1, gap: 0.07 });
  P.draw(() => stitchPoly(g, vietSailPts, { color: '#7a5838', width: 0.04, dash: 0.13, gap: 0.08, inset: 0.09, alpha: 0.75, skipBottom: false }));
};

const bannerPts = [[-0.1, 0], [0.1, 0], [0.1, 5.4], [2.4, 4.95], [1.9, 4.15], [2.35, 3.35], [0.1, 3.05], [-0.1, 3.05]];
const paintBanner = (P) => {
  const { g } = P; P.fill(C.vietRed); weaveOverlay(P, { step: 0.08, alpha: 0.15, diagonal: true });
  P.draw(() => {
    g.fillStyle = C.woodDark; g.fillRect(-0.14, 0, 0.28, 5.45);
    g.strokeStyle = C.vietGold; g.fillStyle = C.vietGold; g.lineWidth = 0.06;
    g.beginPath(); g.arc(1.05, 4.15, 0.42, 0, Math.PI * 2); g.fill();
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; g.beginPath(); g.moveTo(1.05 + Math.cos(a) * 0.46, 4.15 + Math.sin(a) * 0.46); g.lineTo(1.05 + Math.cos(a) * 0.72, 4.15 + Math.sin(a) * 0.72); g.stroke(); }
    stitchPoly(g, bannerPts, { color: C.vietGold, width: 0.055, dash: 0.14, gap: 0.08, inset: 0.1, alpha: 0.95, skipBottom: false });
  });
};

const flamePts = [[-0.75, 0], [0.75, 0], [0.95, 0.95], [0.35, 1.85], [0.05, 2.45], [-0.45, 1.65], [-0.9, 0.85]];
const paintFlame = (P) => {
  P.gradient('#f2a535', '#cf3b20', 0.35);
  applique(P, (gg) => { gg.beginPath(); gg.moveTo(-0.42, 0.12); gg.lineTo(0.42, 0.12); gg.lineTo(0.18, 1.35); gg.lineTo(-0.18, 1.15); gg.closePath(); }, '#ffe082', { stitch: '#fff6d6', stitchAlpha: 0.9, stitchWidth: 0.038, dash: 0.09, gap: 0.06, shadow: 0.1 });
  P.draw(() => stitchPoly(P.g, flamePts, { color: '#ffdf88', width: 0.045, dash: 0.11, gap: 0.07, inset: 0.08, alpha: 0.9 }));
};

function buildNgoQuyen(x, z) {
  const robePts = [[-0.95, 0], [0.95, 0], [0.75, 2.25], [0.38, 2.6], [0.42, 3.25], [0, 3.55], [-0.42, 3.25], [-0.38, 2.6], [-0.75, 2.25]];
  const paintHero = (P) => {
    const { g } = P; P.gradient('#c63628', '#962318', 0.35); weaveOverlay(P, { step: 0.06, alpha: 0.14, diagonal: true });
    applique(P, (gg) => { gg.beginPath(); gg.moveTo(-0.52, 1.35); gg.lineTo(0.52, 1.35); gg.lineTo(0.45, 2.4); gg.lineTo(-0.45, 2.4); gg.closePath(); }, C.vietGold, { stitch: '#5c2810', stitchAlpha: 0.85, stitchWidth: 0.032, dash: 0.09, gap: 0.06 });
    P.draw(() => {
      g.fillStyle = '#f2d9b8'; g.beginPath(); g.arc(0, 2.9, 0.32, 0, Math.PI * 2); g.fill();
      g.fillStyle = C.indigoDeep; g.beginPath(); g.arc(0, 3.04, 0.35, Math.PI, 0); g.fill();
      stitchPoly(g, robePts, { color: C.vietGold, width: 0.042, dash: 0.11, gap: 0.07, inset: 0.08, alpha: 0.9 });
    });
  };
  const swordPts = [[0.45, 1.7], [1.65, 2.75], [1.52, 2.9], [0.35, 1.85]];
  const node = layeredCard([{ pts: robePts, paint: paintHero }, { pts: swordPts, paint: (P) => P.fill('#c8d2d6'), z: 0.22 }], H.cardOpts(x, z, 1.05, null, 1.1));
  return popup(null, null, { node, height: 3.6, x, z, yaw: -0.45, sway: 0.15 });
}

function mangroveTree(x, z, { h = 5.4, col = C.mossDark } = {}) {
  const w = h * 0.78;
  const pts = P2.roughen(P2.shape.mound(rnd, { w, h: h * 0.72, lobes: 7, depth: 0.16 }).map(([px, py]) => [px, py + h * 0.28]), rnd);
  const fullPts = [[-w * 0.12, 0], [w * 0.12, 0], [w * 0.14, h * 0.34], ...pts.slice(1, -1), [-w * 0.14, h * 0.34]];
  const paint = (P) => {
    const { g } = P; P.gradient(P2.shade(col, 0.14), P2.shade(col, -0.18), 0.45); weaveOverlay(P, { step: 0.1, alpha: 0.14 });
    P.draw(() => { g.fillStyle = C.woodDark; g.fillRect(-w * 0.16, 0, w * 0.32, h * 0.38); });
    applique(P, (gg) => { gg.beginPath(); gg.ellipse(-w * 0.12, h * 0.64, w * 0.28, h * 0.19, -0.15, 0, Math.PI * 2); }, P2.mix(col, '#d4c982', 0.38), { stitch: C.linenLight, stitchAlpha: 0.72, stitchWidth: 0.04, dash: 0.13, gap: 0.09, shadow: 0.22 });
    P.draw(() => stitchPoly(g, fullPts, { color: C.linenLight, width: 0.048, dash: 0.16, gap: 0.1, inset: 0.12, alpha: 0.72 }));
  };
  return popup(fullPts, paint, { x, z, cross: true, sway: 0.55 });
}

function reedClump(x, z, { w = 3.2, h = 2.4, col = C.bamboo } = {}) {
  const pts = P2.shape.mound(rnd, { w, h, lobes: 7, depth: 0.36 });
  return popup(pts, (P) => { P.gradient(P2.shade(col, 0.18), P2.shade(col, -0.18), 0.5); weaveOverlay(P, { step: 0.08, alpha: 0.13 }); P.draw(() => stitchPoly(P.g, pts, { color: C.linenLight, width: 0.04, dash: 0.12, gap: 0.08, inset: 0.08, alpha: 0.75 })); }, { x, z, sway: 0.8 });
}

function ambushSoldier(x, z, yaw = 0) {
  const pts = [[-0.52, 0], [0.52, 0], [0.44, 1.35], [0.22, 1.55], [0.24, 1.95], [0, 2.15], [-0.24, 1.95], [-0.22, 1.55], [-0.44, 1.35]];
  const paint = (P) => {
    const { g } = P; P.fill('#5b4632');
    P.draw(() => { g.fillStyle = C.vietRed; g.fillRect(-0.42, 0.75, 0.84, 0.24); g.fillStyle = '#efd5b4'; g.beginPath(); g.arc(0, 1.74, 0.2, 0, Math.PI * 2); g.fill(); g.fillStyle = '#c9a66b'; g.beginPath(); g.moveTo(-0.46, 1.88); g.lineTo(0, 2.2); g.lineTo(0.46, 1.88); g.closePath(); g.fill(); stitchPoly(g, pts, { color: C.linenLight, width: 0.036, dash: 0.1, gap: 0.07, inset: 0.07, alpha: 0.8 }); });
  };
  return popup(pts, paint, { x, z, yaw, sway: 0.2 });
}

// ---- Populate World ----
const stakeCache = Array.from({ length: 4 }, (_, i) => {
  const pts = stakePts(2.05 + i * 0.18, (i - 1.5) * 0.06);
  return { pts, mats: H.printed(pts, paintStake(), { res: 1.0 }) };
});
for (let row = 0; row < 8; row++) {
  const z = -15.5 + row * 3.1, cx = riverX(z), hw = riverHalf(z) * 0.72, count = 6 + (row % 2);
  for (let j = 0; j < count; j++) {
    const x = cx + ((j / (count - 1) - 0.5) * 2) * hw + (rnd() - 0.5) * 1.1, zz = z + (rnd() - 0.5) * 1.0;
    const v = stakeCache[(row * 3 + j) % stakeCache.length];
    popup(v.pts, null, { materials: v.mats, x, z: zz, yaw: (rnd() - 0.5) * 0.5, scale: between(0.88, 1.08), sway: 0 });
  }
}

const hanConfigs = [
  { act: [[-10, -24, 0.3], [-2.8, -1.5, 0.38], [-2.5, -1.0, 0.42]], tilt3: 0.34, scale: 1.18 },
  { act: [[-14, -20, 0.25], [-5.8, -7.2, 0.32], [-5.4, -6.5, 0.36]], tilt3: -0.32, scale: 1.08 },
  { act: [[-6, -26, 0.35], [0.2, 3.2, 0.44], [0.5, 3.8, 0.48]], tilt3: 0.38, scale: 1.2 },
  { act: [[-16, -25, 0.28], [-7.5, -12.5, 0.3], [-7.2, -11.8, 0.35]], tilt3: -0.26, scale: 1.02 },
  { act: [[-4, -22, 0.32], [2.4, 7.6, 0.42], [2.8, 8.2, 0.5]], tilt3: -0.36, scale: 1.06 },
];
const hanShips = hanConfigs.map((cfg, i) => {
  const [x0, z0, yaw0] = cfg.act[0];
  const shipNode = layeredCard([
    { pts: hanSailPts, paint: paintHanSail, z: -0.22 },
    { pts: hanFlagPts, paint: paintHanFlag, z: -0.18 },
    { pts: hanHullPts, paint: paintHanHull, z: 0.16 },
  ], H.cardOpts(x0, z0, cfg.scale, null, 1.0));
  const handle = popup(null, null, { node: shipNode, height: 5.2 * cfg.scale, x: x0, z: z0, yaw: yaw0, scale: cfg.scale, sway: 0.35 });
  const flameCard = makeCard(flamePts, { paint: paintFlame, ...H.cardOpts(x0, z0, 0.85, null, 0.85) });
  flameCard.position.set(0.2, 1.1, 0.35); flameCard.scale.setScalar(0.001); shipNode.add(flameCard);
  return { handle, shipNode, flameCard, cfg, phase: i * 1.3 };
});

const vietHullMat = H.printed(vietHullPts, paintVietHull, { res: 1.0 });
const vietSailMat = H.printed(vietSailPts, paintVietSail, { res: 1.0 });
const vietConfigs = [
  { act: [[7.5, 2.5, -0.8], [3.2, 7.8, -0.6], [2.4, 1.8, -0.9]], scale: 0.95 },
  { act: [[-11.5, 5.5, 0.7], [-2.5, 9.2, 0.5], [-5.2, 0.5, 0.85]], scale: 0.92 },
  { act: [[10.2, -9.5, -1.1], [9.8, -9.2, -1.1], [2.6, -7.2, -1.25]], scale: 0.95 },
  { act: [[11.5, -3.2, -1.0], [11.0, -3.0, -1.0], [4.4, -2.6, -1.15]], scale: 1.0 },
  { act: [[-14.5, -7.5, 1.1], [-14.0, -7.2, 1.1], [-9.2, -6.4, 1.05]], scale: 0.95 },
  { act: [[7.8, -15.5, -1.2], [7.5, -15.2, -1.2], [0.5, -13.5, -1.2]], scale: 0.92 },
];
const vietBoats = vietConfigs.map((cfg, i) => {
  const [x0, z0, yaw0] = cfg.act[0];
  const node = new THREE.Group();
  const sail = makeCard(vietSailPts, { materials: vietSailMat, ...H.cardOpts(x0, z0, cfg.scale, null, 1.0) }); sail.position.z = -0.14;
  const hull = makeCard(vietHullPts, { materials: vietHullMat, ...H.cardOpts(x0, z0, cfg.scale, null, 1.0) }); hull.position.z = 0.14;
  node.add(sail, hull);
  return { handle: popup(null, null, { node, height: 2.9 * cfg.scale, x: x0, z: z0, yaw: yaw0, scale: cfg.scale, sway: 0.5 }), cfg, phase: i * 1.1 };
});

const CMD = { x: 13.5, z: -2.2 };
H.setHero(buildNgoQuyen(CMD.x, CMD.z));
popup(bannerPts, paintBanner, { x: CMD.x + 1.8, z: CMD.z - 1.1, yaw: -0.25, sway: 0.65 });
for (const [sx, sz, syaw] of [[11.4, -0.8, -0.5], [12.8, 0.9, -0.4], [14.8, -0.4, -0.5], [10.6, -7.8, -0.6], [-14.2, -3.8, 0.5], [-15.4, -5.8, 0.45]]) ambushSoldier(sx, sz, syaw);

placeKarstRange(-26, -28, { w: 15, h: 12.5, n: 3, yaw: 0.12 });
placeKarstRange(-6, -34, { w: 16, h: 13.5, n: 3, yaw: -0.05 });
placeKarstRange(15, -31, { w: 15, h: 12.0, n: 3, yaw: -0.15 });
placeKarstRange(27, -18, { w: 13, h: 10.5, n: 3, yaw: -0.22 });
placeKarstRange(-29, -12, { w: 12, h: 9.8, n: 3, yaw: 0.22 });

const shoreDist = (x, z) => Math.abs(x - riverX(z)) - riverHalf(z);
for (let i = 0; i < 55; i++) {
  const x = between(-34, 34), z = between(-26, 18);
  const d = shoreDist(x, z);
  if (d < 1.4 || Math.hypot(x - CMD.x, z - CMD.z) < 4.5) continue;
  if (!H.inFrame(x, z, 0.18)) continue;
  if (d < 3.6 && rnd() < 0.65) reedClump(x, z, { w: between(2.6, 4.2), h: between(1.8, 2.8), col: rnd() < 0.5 ? C.bamboo : C.moss });
  else mangroveTree(x, z, { h: between(4.2, 6.8), col: rnd() < 0.55 ? C.mossDark : C.moss });
}
for (const [fx, fz, fw, fh] of [[-18, 18.5, 7.5, 4.8], [-7, 20.5, 6.2, 3.8], [9, 19.5, 7.0, 4.4], [20, 17.5, 8.0, 5.2]]) reedClump(fx, fz, { w: fw, h: fh, col: C.mossDark });

const arrowGeo = new THREE.PlaneGeometry(1.15, 0.22);
const arrowMat = paperMaterial({ color: '#ff9436', emissive: '#ff5e1a', emissiveIntensity: 1.8, side: THREE.DoubleSide });
const fireArrows = Array.from({ length: 16 }, (_, i) => {
  const m = new THREE.Mesh(arrowGeo, arrowMat); m.visible = false; H.scene.add(m);
  const fromRight = i % 2 === 0;
  return { mesh: m, start: new THREE.Vector3(fromRight ? between(11, 17) : between(-17, -11), between(1.5, 3.5), between(-12, 4)), targetShip: hanShips[i % hanShips.length], phase: (i / 16) * 2.4, speed: between(0.55, 0.85) };
});

const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 938, wind: [0.85, 0.35], box: { w: 46, d: 38, h: 10 } });
life.fallers({ count: 18, colors: [C.linenLight, C.vietGold, '#8fa368'] });
life.flock({ count: 6, colors: ['#f7f0e2', '#e8dec8'] });
H.onStep((t, dt) => life.update(dt, H.target));
H.onRestart(() => life.reset(H.target));

// ---- Scroll Keyframes (6 Story Beats) ----
const BEATS = [
  { label: 'Mở đầu',     cam: { x: -1.5, z: -4.0, dist: 72, yaw: 0 },   tideY: 0.55, tideOp: 0.78, actIdx: 0, fire: false },
  { label: 'Bãi cọc',    cam: { x: -2.0, z: -4.5, dist: 42, yaw: -8 },  tideY: 0.06, tideOp: 0.70, actIdx: 0, fire: false },
  { label: 'Bờ Đông',    cam: { x: 11.5, z: -2.5, dist: 38, yaw: 14 },  tideY: 0.20, tideOp: 0.75, actIdx: 0, fire: false },
  { label: 'Triều dâng', cam: { x: -2.5, z: -2.0, dist: 56, yaw: -4 },  tideY: 2.85, tideOp: 0.96, actIdx: 1, fire: false },
  { label: 'Đại phá',    cam: { x: -0.5, z: -1.0, dist: 50, yaw: 6 },   tideY: 0.22, tideOp: 0.80, actIdx: 2, fire: true  },
  { label: 'Khải hoàn',  cam: { x: -1.0, z: -3.0, dist: 70, yaw: 0 },   tideY: 0.35, tideOp: 0.82, actIdx: 2, fire: true  },
];

// Build progress rail dots
const rail = document.getElementById('rail');
const beatEls = [...document.querySelectorAll('.beat')];
const railDots = BEATS.map((b, i) => {
  const d = document.createElement('div');
  d.className = 'rail-dot' + (i === 0 ? ' active' : '');
  d.innerHTML = `<span>${b.label}</span>`;
  d.addEventListener('click', () => beatEls[i].scrollIntoView({ behavior: 'smooth' }));
  rail.appendChild(d);
  return d;
});

let scrollBeatF = 0;
let activeBeat = 0;
let artifactOverride = null; // { x, z, dist } when inspecting an artifact

function updateScroll() {
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const frac = Math.max(0, Math.min(1, window.scrollY / maxScroll));
  scrollBeatF = frac * (BEATS.length - 1);
  const nearest = Math.round(scrollBeatF);
  if (nearest !== activeBeat) {
    activeBeat = nearest;
    beatEls.forEach((el, i) => el.classList.toggle('active', i === activeBeat));
    railDots.forEach((d, i) => d.classList.toggle('active', i === activeBeat));
    if (soundOn) playDrumTap(activeBeat >= 4 ? 1.0 : 0.45);
  }
}
window.addEventListener('scroll', updateScroll, { passive: true });

// ---- Artifact Inspection ----
const ARTIFACTS = {
  stake: { title: 'Cọc Gỗ Lim Bịt Sắt', body: 'Thân gỗ lim rắn chắc được vạt nhọn, bọc mũi sắt sắc bén, đóng nghiêng đón hướng thuyền địch xuôi dòng khi triều rút. Khi nước cạn, mũi cọc đâm thủng đáy thuyền gỗ lớn.', spec: 'Chất liệu mô hình: Vải nâu gỗ khâu dọc + mũi vải xám bạc thêu chỉ sáng.', cam: { x: -3.2, z: -5.5, dist: 32 } },
  river: { title: 'Cửa Biển Sông Bạch Đằng', body: 'Cửa sông rộng, hai bên có núi đá vôi và rừng đước rậm rạp che khuất tầm nhìn, biên độ thủy triều lên xuống tới 2–3 mét — điều kiện lý tưởng cho thế trận phục kích.', spec: 'Chất liệu mô hình: 3 lớp vải chàm ghép + sóng thêu tay Sashiko.', cam: { x: -2.0, z: -8.0, dist: 58 } },
  banner: { title: 'Cờ Đại Tướng Trống Đồng', body: 'Cờ hiệu đỏ rực phất cao từ đồi chỉ huy bờ Đông làm tín hiệu cho toàn quân Đại Việt đồng loạt xuất kích khi thủy triều bắt đầu rút mạnh.', spec: 'Chất liệu mô hình: Vải gấm đỏ son thêu họa tiết mặt trời chỉ vàng.', cam: { x: 14.5, z: -2.8, dist: 30 } },
  vietboat: { title: 'Thuyền Nhẹ Quân Đại Việt', body: 'Thuyền đáy nông, mũi nhọn, cơ động cao nên dễ dàng luồn lách qua bãi cọc ngầm để khiêu chiến nhử địch và áp sát hỏa công.', spec: 'Chất liệu mô hình: Vải lanh kem + cờ đuôi nheo khâu đắp.', cam: { x: 4.0, z: 2.0, dist: 34 } },
  hanship: { title: 'Đại Chiến Thuyền Nam Hán', body: 'Thuyền chiến cỡ lớn của thái tử Lưu Hoằng Tháo, mớn nước sâu và xoay trở chậm — cực kỳ dễ mắc cạn và vỡ đáy khi gặp bãi cọc ngầm lúc triều rút.', spec: 'Chất liệu mô hình: Vải gấm vàng úa sọc nan tre + thân vải nâu đỏ đính khiên.', cam: { x: -2.5, z: -1.5, dist: 34 } },
};
const modal = document.getElementById('artifactModal');
document.querySelectorAll('.artifact-chip').forEach((btn) => {
  btn.addEventListener('click', () => {
    const a = ARTIFACTS[btn.dataset.artifact]; if (!a) return;
    document.getElementById('artTitle').textContent = a.title;
    document.getElementById('artBody').textContent = a.body;
    document.getElementById('artSpec').textContent = a.spec;
    modal.classList.add('open');
    artifactOverride = a.cam;
  });
});
document.getElementById('artClose').addEventListener('click', () => { modal.classList.remove('open'); artifactOverride = null; });

// ---- Optional Procedural Sound (Ocean + War Drum via Web Audio) ----
let audioCtx = null, soundOn = false, oceanGain = null;
function initSound() {
  if (audioCtx) return;
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  const buf = audioCtx.createBuffer(1, audioCtx.sampleRate * 2, audioCtx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * 0.25;
  const src = audioCtx.createBufferSource(); src.buffer = buf; src.loop = true;
  const filter = audioCtx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 340;
  oceanGain = audioCtx.createGain(); oceanGain.gain.value = 0.0;
  src.connect(filter).connect(oceanGain).connect(audioCtx.destination);
  src.start();
}
function playDrumTap(strength = 0.7) {
  if (!audioCtx || !soundOn) return;
  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator(), g = audioCtx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(115, now);
  osc.frequency.exponentialRampToValueAtTime(42, now + 0.28);
  g.gain.setValueAtTime(0.28 * strength, now);
  g.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
  osc.connect(g).connect(audioCtx.destination);
  osc.start(now); osc.stop(now + 0.36);
}
document.getElementById('btnSound').addEventListener('click', (e) => {
  initSound();
  soundOn = !soundOn;
  if (audioCtx.state === 'suspended') audioCtx.resume();
  oceanGain.gain.setTargetAtTime(soundOn ? 0.14 : 0, audioCtx.currentTime, 0.25);
  e.target.classList.toggle('on', soundOn);
  e.target.textContent = soundOn ? 'Tắt âm thanh' : 'Bật âm thanh';
  if (soundOn) playDrumTap(0.6);
});

// ---- Continuous Smooth Scroll Interpolation Loop ----
let curTideY = BEATS[0].tideY, curTideOp = BEATS[0].tideOp;
const lerp = (a, b, t) => a + (b - a) * t;

H.onStep((t, dt) => {
  const i0 = Math.floor(scrollBeatF), i1 = Math.min(BEATS.length - 1, i0 + 1), f = scrollBeatF - i0;
  const b0 = BEATS[i0], b1 = BEATS[i1];
  const k = Math.min(1, dt * 4.0);

  // Camera smoothly follows scroll beat (or artifact inspect override)
  const gx = artifactOverride ? artifactOverride.x : lerp(b0.cam.x, b1.cam.x, f);
  const gz = artifactOverride ? artifactOverride.z : lerp(b0.cam.z, b1.cam.z, f);
  const gd = artifactOverride ? artifactOverride.dist : lerp(b0.cam.dist, b1.cam.dist, f);
  const gyaw = artifactOverride ? 0 : lerp(b0.cam.yaw, b1.cam.yaw, f);
  H.target.x += (gx - H.target.x) * k;
  H.target.z += (gz - H.target.z) * k;
  H.view.dist += (gd - H.view.dist) * k;
  H.view.tyaw += (gyaw - H.view.tyaw) * k;

  // Tide height & scrolling sashiko wave texture
  const goalTideY = lerp(b0.tideY, b1.tideY, f);
  const goalTideOp = lerp(b0.tideOp, b1.tideOp, f);
  curTideY += (goalTideY - curTideY) * k;
  curTideOp += (goalTideOp - curTideOp) * k;
  tideMesh.position.y = curTideY + Math.sin(t * 1.4) * 0.04;
  tideMesh.material.opacity = curTideOp;
  tideTex.offset.y = (tideTex.offset.y + dt * 0.045) % 1;
  tideNormal.offset.y = tideTex.offset.y;

  const actIdx = BEATS[activeBeat].actIdx;
  const fireActive = BEATS[activeBeat].fire;

  for (const s of hanShips) {
    const [tx, tz, tyaw] = s.cfg.act[actIdx];
    const p = s.handle.group.position;
    p.x += (tx - p.x) * Math.min(1, dt * 2.5);
    p.z += (tz - p.z) * Math.min(1, dt * 2.5);
    p.y = Math.max(0, curTideY - (actIdx === 2 ? 0.22 : 0.12)) + Math.sin(t * 1.8 + s.phase) * 0.07;
    s.handle.group.rotation.y += (tyaw - s.handle.group.rotation.y) * k;
    const tilt = actIdx === 2 ? s.cfg.tilt3 + Math.sin(t * 2.6 + s.phase) * 0.03 : Math.sin(t * 1.4 + s.phase) * 0.035;
    s.shipNode.rotation.z += (tilt - s.shipNode.rotation.z) * k;
    const fg = fireActive ? 0.95 + Math.sin(t * 9 + s.phase) * 0.14 : 0.001;
    const fs = s.flameCard.scale.x + (fg - s.flameCard.scale.x) * Math.min(1, dt * 5);
    s.flameCard.scale.setScalar(fs); s.flameCard.visible = fs > 0.02;
  }

  for (const b of vietBoats) {
    const [tx, tz, tyaw] = b.cfg.act[actIdx];
    const p = b.handle.group.position;
    p.x += (tx - p.x) * Math.min(1, dt * 2.5);
    p.z += (tz - p.z) * Math.min(1, dt * 2.5);
    p.y = Math.max(0, curTideY - 0.08) + Math.sin(t * 2.4 + b.phase) * 0.05;
    b.handle.group.rotation.y += (tyaw - b.handle.group.rotation.y) * k;
  }

  for (const a of fireArrows) {
    a.mesh.visible = fireActive;
    if (!fireActive) continue;
    const u = ((t * a.speed + a.phase) % 1), dst = a.targetShip.handle.group.position;
    a.mesh.position.set(lerp(a.start.x, dst.x, u), lerp(a.start.y, dst.y + 1.4, u) + Math.sin(u * Math.PI) * 6.5, lerp(a.start.z, dst.z, u));
    a.mesh.lookAt(H.camera.position);
  }
});

H.start();
updateScroll();
