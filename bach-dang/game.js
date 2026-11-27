// game.js — Mini-Game Chiến Thuật 3D Chất Liệu Vải: Trận Bạch Đằng 938 (Cắm Cọc -> Nhử Địch -> Tổng Phản Công)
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
  hanTrim: '#7a3524', hanFlag: '#3a2b42', vietRed: '#c63628', vietGold: '#e7b64a',
};

const riverX = (z) => -3.5 + z * 0.4 + Math.sin(z * 0.11 + 0.5) * 3.8 + Math.sin(z * 0.19 - 0.8) * 2.1;
const riverHalf = (z) => 8.8 + Math.sin(z * 0.14 + 1.1) * 1.1;
const inRiver = (x, z, margin = 1.2) => Math.abs(x - riverX(z)) < riverHalf(z) - margin && z > -22 && z < 16;

const H = createHarness({
  ground: C.linen,
  stock: '#f4ece0',
  view: { pitch: 52, dist: 64, target: [-1.5, 1.0, -2.5], fov: 28 },
  bounds: { x0: -68, x1: 68, z0: -64, z1: 42 },
  play: false,
  mood: 'day',
  subject: [-1.5, -2.5],
  lens: { blur: 9, band: 0.55 },
  makeTextures: (renderer, stock) => fabricTextures(renderer, { color: stock, seed: 29, unitsPerTile: 4.0, normalStrength: 4.6, pitch: 6, weaveDepth: 0.11 }),
});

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
  torn([[H.bounds.x0, H.bounds.z0], ...leftBank, [H.bounds.x0, H.bounds.z1]], P2.rgba(C.moss, 0.8), 'rgba(244,232,206,0.45)');
  torn([[H.bounds.x1, H.bounds.z0], ...rightBank, [H.bounds.x1, H.bounds.z1]], P2.rgba(C.moss, 0.84), 'rgba(244,232,206,0.45)');
  g.save();
  g.strokeStyle = 'rgba(245, 236, 214, 0.22)'; g.lineWidth = 1.4; g.setLineDash([8, 7]);
  const step = 3.6 * ppu;
  for (let x = -HH; x < W + HH; x += step) {
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x + HH, HH); g.stroke();
    g.beginPath(); g.moveTo(x + HH, 0); g.lineTo(x, HH); g.stroke();
  }
  g.restore();
  torn(band(riverX, (z) => riverHalf(z) + 1.2), '#dfd1b4');
  torn(band(riverX, (z) => riverHalf(z)), C.indigoLight, 'rgba(246,236,214,0.4)');
  torn(band(riverX, (z) => riverHalf(z) * 0.78), C.indigo, 'rgba(235,224,200,0.22)');
  ribbon(riverX, 8.2, P2.rgba(C.indigoDeep, 0.65), undefined, undefined, 0.6);
  g.save();
  g.strokeStyle = 'rgba(244, 232, 204, 0.8)'; g.lineWidth = 2.2; g.setLineDash([10, 7]);
  for (const side of [-1, 1]) {
    g.beginPath();
    for (let z = H.bounds.z0; z <= H.bounds.z1; z += 1.2) {
      const px = X(riverX(z) + side * (riverHalf(z) + 0.5)), py = Z(z);
      if (z === H.bounds.z0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.stroke();
  }
  g.restore();
  for (let z = H.bounds.z0 + 3; z < H.bounds.z1 - 3; z += 2.8) {
    const cx = riverX(z), hw = riverHalf(z) * 0.76;
    for (let k = -2; k <= 2; k++) {
      const x = cx + k * (hw * 0.42) + (grnd() - 0.5) * 1.4, zz = z + (grnd() - 0.5) * 1.1;
      drawSashikoWave(g, X(x), Z(zz), (0.85 + grnd() * 0.4) * ppu, { color: C.linenLight, width: 1.7, alpha: 0.4, rings: 2 });
    }
  }
}, { ppu: 22, seed: 938 });

// ---- Dynamic Tide Cloth ----
const tideCanvas = fabricSheet({ size: 512, color: '#2b5d6e', seed: 77, pitch: 5, weaveDepth: 0.12, mottle: 0.08 });
const tg = tideCanvas.getContext('2d');
for (let y = 24; y < 512; y += 44) for (let x = 24; x < 512; x += 56) drawSashikoWave(tg, x + (y % 88 ? 28 : 0), y, 22, { color: '#eef0e0', width: 2.2, alpha: 0.58, rings: 2 });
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
  const mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: tideTex, normalMap: tideNormal, normalScale: new THREE.Vector2(0.45, 0.45), transparent: true, opacity: 0.72 }));
  mesh.receiveShadow = true; mesh.position.y = 0.08; H.scene.add(mesh); return mesh;
})();

// ---- Shared Stitched Piece Definitions ----
const stakePts = [[-0.22, 0], [0.22, 0], [0.2, 1.75], [0.02, 2.55], [-0.18, 1.78]];
const stakeMat = H.printed(stakePts, (P) => {
  const { g, box } = P;
  P.gradient(P2.shade(C.woodDark, 0.14), P2.shade(C.woodDark, -0.18), 0.3); weaveOverlay(P, { step: 0.07, alpha: 0.16 });
  applique(P, (gg) => { gg.beginPath(); gg.rect(box.x0 - 0.1, box.y0 + box.h * 0.65, box.w + 0.2, box.h * 0.42); }, C.iron, { stitch: '#f5f0e2', stitchAlpha: 0.95, stitchWidth: 0.04, dash: 0.09, gap: 0.06, lip: 0.85 });
  P.draw(() => { g.fillStyle = '#3a2415'; g.fillRect(box.x0, box.y0 + box.h * 0.62, box.w, box.h * 0.06); });
}, { res: 1.0 });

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

const flamePts = [[-0.75, 0], [0.75, 0], [0.95, 0.95], [0.35, 1.85], [0.05, 2.45], [-0.45, 1.65], [-0.9, 0.85]];
const flameMat = H.printed(flamePts, (P) => {
  P.gradient('#f2a535', '#cf3b20', 0.35);
  applique(P, (gg) => { gg.beginPath(); gg.moveTo(-0.42, 0.12); gg.lineTo(0.42, 0.12); gg.lineTo(0.18, 1.35); gg.lineTo(-0.18, 1.15); gg.closePath(); }, '#ffe082', { stitch: '#fff6d6', stitchAlpha: 0.9, stitchWidth: 0.038, dash: 0.09, gap: 0.06, shadow: 0.1 });
  P.draw(() => stitchPoly(P.g, flamePts, { color: '#ffdf88', width: 0.045, dash: 0.11, gap: 0.07, inset: 0.08, alpha: 0.9 }));
}, { res: 0.9 });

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

// ---- Environment Dressing (Karsts, Mangroves, Ngô Quyền) ----
function mangroveTree(x, z, { h = 5.2, col = C.mossDark } = {}) {
  const w = h * 0.78;
  const pts = P2.roughen(P2.shape.mound(rnd, { w, h: h * 0.72, lobes: 7, depth: 0.16 }).map(([px, py]) => [px, py + h * 0.28]), rnd);
  const fullPts = [[-w * 0.12, 0], [w * 0.12, 0], [w * 0.14, h * 0.34], ...pts.slice(1, -1), [-w * 0.14, h * 0.34]];
  return popup(fullPts, (P) => {
    const { g } = P; P.gradient(P2.shade(col, 0.14), P2.shade(col, -0.18), 0.45); weaveOverlay(P, { step: 0.1, alpha: 0.14 });
    P.draw(() => { g.fillStyle = C.woodDark; g.fillRect(-w * 0.16, 0, w * 0.32, h * 0.38); stitchPoly(g, fullPts, { color: C.linenLight, width: 0.048, dash: 0.16, gap: 0.1, inset: 0.12, alpha: 0.72 }); });
  }, { x, z, cross: true, sway: 0.5 });
}
const CMD = { x: 14.5, z: -2.5 };
const ngoRobe = [[-0.95, 0], [0.95, 0], [0.75, 2.25], [0.38, 2.6], [0.42, 3.25], [0, 3.55], [-0.42, 3.25], [-0.38, 2.6], [-0.75, 2.25]];
H.setHero(popup(ngoRobe, (P) => {
  const { g } = P; P.gradient('#c63628', '#962318', 0.35);
  applique(P, (gg) => { gg.beginPath(); gg.rect(-0.48, 1.35, 0.96, 1.0); }, C.vietGold, { stitch: '#5c2810', stitchWidth: 0.032, dash: 0.09, gap: 0.06 });
  P.draw(() => { g.fillStyle = '#f2d9b8'; g.beginPath(); g.arc(0, 2.9, 0.32, 0, Math.PI * 2); g.fill(); stitchPoly(g, ngoRobe, { color: C.vietGold, width: 0.04, dash: 0.11, gap: 0.07, inset: 0.08 }); });
}, { x: CMD.x, z: CMD.z, yaw: -0.45, sway: 0.15 }));
popup(bannerPts, paintBanner, { x: CMD.x + 1.8, z: CMD.z - 1.1, yaw: -0.25, sway: 0.65 });

const shoreDist = (x, z) => Math.abs(x - riverX(z)) - riverHalf(z);
for (let i = 0; i < 42; i++) {
  const x = between(-34, 34), z = between(-26, 18);
  if (shoreDist(x, z) < 1.8 || Math.hypot(x - CMD.x, z - CMD.z) < 4.5 || !H.inFrame(x, z, 0.15)) continue;
  mangroveTree(x, z, { h: between(4.2, 6.4), col: rnd() < 0.55 ? C.mossDark : C.moss });
}

// ---- Player Decoy Boat (Thuyền Nhử Địch Quân Việt) ----
const vietHullMat = H.printed(vietHullPts, paintVietHull, { res: 1.0 });
const vietSailMat = H.printed(vietSailPts, paintVietSail, { res: 1.0 });
const playerNode = new THREE.Group();
const pSail = makeCard(vietSailPts, { materials: vietSailMat, ...H.cardOpts(0, 0, 1.12, null, 1.0) }); pSail.position.z = -0.14;
const pHull = makeCard(vietHullPts, { materials: vietHullMat, ...H.cardOpts(0, 0, 1.12, null, 1.0) }); pHull.position.z = 0.14;
playerNode.add(pSail, pHull);
const playerRing = new THREE.Mesh(
  new THREE.RingGeometry(1.8, 2.25, 28),
  new THREE.MeshBasicMaterial({ color: '#f3c653', side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
);
playerRing.rotation.x = -Math.PI / 2; playerRing.position.y = 0.15;
playerNode.add(playerRing);
const playerBoat = popup(null, null, { node: playerNode, height: 3.1, x: 4.5, z: 9.5, yaw: -0.4, scale: 1.12, sway: 0.35 });

// ---- 5 Southern Han Warships ----
const hanHullMat = H.printed(hanHullPts, paintHanHull, { res: 1.0 });
const hanSailMat = H.printed(hanSailPts, paintHanSail, { res: 1.0 });
const hanFlagMat = H.printed(hanFlagPts, paintHanFlag, { res: 1.0 });

const hanShips = Array.from({ length: 5 }, (_, i) => {
  const startX = riverX(-24 - i * 4.5) + (i % 2 === 0 ? -2.2 : 2.2);
  const startZ = -24 - i * 4.2;
  const shipNode = new THREE.Group();
  const sail = makeCard(hanSailPts, { materials: hanSailMat, ...H.cardOpts(0, 0, 1.08, null, 1.0) }); sail.position.z = -0.22;
  const flag = makeCard(hanFlagPts, { materials: hanFlagMat, ...H.cardOpts(0, 0, 1.08, null, 1.0) }); flag.position.z = -0.18;
  const hull = makeCard(hanHullPts, { materials: hanHullMat, ...H.cardOpts(0, 0, 1.08, null, 1.0) }); hull.position.z = 0.16;
  const flame = makeCard(flamePts, { materials: flameMat, ...H.cardOpts(0, 0, 0.9, null, 0.9) });
  flame.position.set(0.2, 1.1, 0.35); flame.scale.setScalar(0.001); flame.visible = false;
  const trapGlow = new THREE.Mesh(
    new THREE.RingGeometry(2.4, 3.0, 24),
    new THREE.MeshBasicMaterial({ color: '#e85d38', side: THREE.DoubleSide, transparent: true, opacity: 0.0 })
  );
  trapGlow.rotation.x = -Math.PI / 2; trapGlow.position.y = 0.25;
  shipNode.add(sail, flag, hull, flame, trapGlow);
  const handle = popup(null, null, { node: shipNode, height: 5.2, x: startX, z: startZ, yaw: 0.35, scale: 1.08, sway: 0.25 });
  return {
    handle, shipNode, flame, trapGlow,
    startX, startZ,
    speed: 3.1 + (i % 3) * 0.35,
    laneOffset: (i - 2) * 1.6,
    phase: i * 1.4,
    trapped: false,
    destroyed: false,
    tiltDir: i % 2 === 0 ? 0.38 : -0.36,
  };
});

// ---- Fire Arrows (Phase 3) ----
const arrowGeo = new THREE.PlaneGeometry(1.15, 0.22);
const arrowMat = paperMaterial({ color: '#ff9436', emissive: '#ff5e1a', emissiveIntensity: 1.8, side: THREE.DoubleSide });
const fireArrows = Array.from({ length: 16 }, (_, i) => {
  const m = new THREE.Mesh(arrowGeo, arrowMat); m.visible = false; H.scene.add(m);
  const fromRight = i % 2 === 0;
  return { mesh: m, start: new THREE.Vector3(fromRight ? between(11, 17) : between(-17, -11), between(1.5, 3.5), between(-12, 6)), shipIdx: i % hanShips.length, phase: (i / 16) * 2.2, speed: between(0.6, 0.9) };
});

// ---- Hover Placement Cursor Ring (Phase 1) ----
const hoverRing = new THREE.Mesh(
  new THREE.RingGeometry(1.75, 2.25, 28),
  new THREE.MeshBasicMaterial({ color: '#f4c752', side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
);
hoverRing.rotation.x = -Math.PI / 2;
hoverRing.position.y = 0.22;
hoverRing.visible = false;
H.scene.add(hoverRing);

// ---- Player-Planted Stake Clusters ----
const MAX_CLUSTERS = 10;
const TRAP_RADIUS = 4.1;
const plantedClusters = []; // { x, z, group, ripple, anim }

// Simple Web Audio feedback
let actx = null;
function playPop(freq = 160, dur = 0.12) {
  try {
    if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
    const now = actx.currentTime, osc = actx.createOscillator(), g = actx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.45, now + dur);
    g.gain.setValueAtTime(0.18, now); g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g).connect(actx.destination); osc.start(now); osc.stop(now + dur + 0.02);
  } catch {}
}

function plantCluster(x, z) {
  if (plantedClusters.length >= MAX_CLUSTERS) return false;
  // Prevent stacking directly on top of an existing cluster
  if (plantedClusters.some((c) => Math.hypot(c.x - x, c.z - z) < 2.3)) {
    showToast('Cụm cọc quá gần nhau — hãy rải đều dọc lòng sông!');
    return false;
  }
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  const offsets = [[0, 0], [-0.95, 0.65], [0.95, -0.55]];
  for (const [ox, oz] of offsets) {
    const card = makeCard(stakePts, { materials: stakeMat, ...H.cardOpts(x + ox, z + oz, 1.0, null, 1.0) });
    card.position.set(ox, 0, oz);
    card.rotation.y = (Math.random() - 0.5) * 0.6;
    group.add(card);
  }
  group.scale.y = 0.05;
  H.scene.add(group);

  // Subtle stitched gold ripple visible on the high-tide surface so player remembers their own traps
  const ripple = new THREE.Mesh(
    new THREE.RingGeometry(1.5, 1.85, 24),
    new THREE.MeshBasicMaterial({ color: '#f3d27a', side: THREE.DoubleSide, transparent: true, opacity: 0.0 })
  );
  ripple.rotation.x = -Math.PI / 2;
  ripple.position.set(x, 2.9, z);
  H.scene.add(ripple);

  plantedClusters.push({ x, z, group, ripple, anim: 0 });
  playPop(210, 0.13);
  updateHUD();
  return true;
}

// ---- Game State Machine ----
// phase: 1 = PLANT, 2 = LURE, 3 = AMBUSH
let phase = 1;
let lureTimer = 22.0;
let curTideY = 0.08;
let curTideOp = 0.72;
let boatTarget = null;
const keysHeld = new Set();

const toastEl = document.getElementById('toast');
let toastTimeout = null;
function showToast(msg) {
  toastEl.textContent = msg; toastEl.classList.add('show');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toastEl.classList.remove('show'), 2200);
}

function updateHUD() {
  const left = MAX_CLUSTERS - plantedClusters.length;
  const inTrap = hanShips.filter((s) => s.trapped || s.destroyed).length;
  if (phase === 1) {
    document.getElementById('phaseTag').textContent = 'Pha 1 / 3 • Triều Rút';
    document.getElementById('phaseTitle').textContent = 'Cắm bãi cọc bịt sắt';
    document.getElementById('phaseDesc').textContent = 'Click lên lòng sông vải chàm để cắm 10 cụm cọc gỗ bịt sắt. Hãy rải theo hình chữ chi giữa luồng nước!';
    document.getElementById('stat1Lbl').textContent = 'Cụm cọc còn lại';
    document.getElementById('stat1Val').textContent = `${left}`;
    document.getElementById('stat2Lbl').textContent = 'Đã cắm';
    document.getElementById('stat2Val').textContent = `${plantedClusters.length} / ${MAX_CLUSTERS}`;
    document.getElementById('btnStartLure').disabled = plantedClusters.length < 3;
  } else if (phase === 2) {
    document.getElementById('phaseTag').textContent = 'Pha 2 / 3 • Triều Cường';
    document.getElementById('phaseTitle').textContent = 'Lái thuyền nhẹ nhử địch';
    document.getElementById('phaseDesc').textContent = 'Dùng phím WASD / mũi tên hoặc CLICK lên sông để lái thuyền nhẹ dẫn dụ 5 chiến thuyền Nam Hán vào đúng vòng cọc ngầm!';
    document.getElementById('stat1Lbl').textContent = 'Cọc đang ẩn';
    document.getElementById('stat1Val').textContent = `${plantedClusters.length * 3} cọc`;
    document.getElementById('stat2Lbl').textContent = 'Tàu địch trong bẫy';
    document.getElementById('stat2Val').textContent = `${inTrap} / 5`;
  } else {
    const sunk = hanShips.filter((s) => s.destroyed).length;
    document.getElementById('phaseTag').textContent = 'Pha 3 / 3 • Triều Rút Mạnh';
    document.getElementById('phaseTitle').textContent = 'Tổng phản công Bạch Đằng!';
    document.getElementById('phaseDesc').textContent = 'Thủy triều rút nhanh để lộ bãi cọc sắt đâm thủng chiến thuyền địch!';
    document.getElementById('stat1Lbl').textContent = 'Chiến công';
    document.getElementById('stat1Val').textContent = `${Math.round((sunk / 5) * 100)}%`;
    document.getElementById('stat2Lbl').textContent = 'Đã đánh chìm';
    document.getElementById('stat2Val').textContent = `${sunk} / 5`;
  }
}

function startLurePhase() {
  if (phase !== 1) return;
  phase = 2;
  lureTimer = 22.0;
  hoverRing.visible = false;
  document.getElementById('btnAutoPlant').classList.add('hidden');
  document.getElementById('btnStartLure').classList.add('hidden');
  document.getElementById('btnAmbush').classList.remove('hidden');
  document.getElementById('tideMeter').classList.add('show');
  // Put decoy boat ready in mid-river
  playerBoat.group.position.set(riverX(2), 2.8, 2);
  boatTarget = null;
  playPop(110, 0.35);
  showToast('Triều cường đã dâng! Lái thuyền nhẹ nhử địch vào bãi cọc ngầm!');
  updateHUD();
}

function triggerAmbush() {
  if (phase !== 2) return;
  phase = 3;
  document.getElementById('btnAmbush').classList.add('hidden');
  document.getElementById('tideMeter').classList.remove('show');
  document.getElementById('btnReplayBar').classList.remove('hidden');
  playPop(82, 0.45);

  let sunk = 0;
  for (const s of hanShips) {
    const p = s.handle.group.position;
    const hit = plantedClusters.some((c) => Math.hypot(p.x - c.x, p.z - c.z) <= TRAP_RADIUS);
    s.destroyed = hit;
    s.trapped = hit;
    if (hit) sunk++;
  }
  updateHUD();
  showToast(`TỔNG PHẢN CÔNG! Đánh chìm ${sunk} / 5 chiến thuyền Nam Hán!`);

  setTimeout(() => {
    const rank = sunk === 5 ? 'Thiên Tài Quân Sự • 938' : sunk >= 3 ? 'Chiến Thắng Vang Dội' : 'Cần Bày Trận Chặt Hơn';
    const title = sunk === 5 ? 'Đại Thắng Sông Bạch Đằng!' : sunk >= 3 ? 'Đánh Tan Thủy Quân Nam Hán!' : 'Một Số Chiến Thuyền Đã Thoát!';
    const desc = sunk === 5
      ? 'Xuất sắc! Toàn bộ 5 đại chiến thuyền của Lưu Hoằng Tháo đều mắc kẹt trên bãi cọc gỗ bịt sắt bạn bố trí. Cờ đỏ Đại Việt tung bay khắp cửa biển!'
      : sunk >= 3
      ? `Bạn đã nhấn chìm ${sunk}/5 đại chiến thuyền địch ngay trong vùng bãi cọc. Thử cắm thêm cọc ở khúc quanh giữa sông để diệt gọn toàn bộ hạm đội!`
      : `Chỉ có ${sunk}/5 chiến thuyền rơi vào bãi cọc. Mẹo: hãy cắm cọc thành hình chữ chi giữa lòng sông và lái thuyền nhẹ dụ địch đi chậm qua vùng vòng tròn vàng trước khi phất cờ!`;
    document.getElementById('resRank').textContent = rank;
    document.getElementById('resTitle').textContent = title;
    document.getElementById('resScore').textContent = `${sunk} / 5`;
    document.getElementById('resDesc').textContent = desc;
    document.getElementById('resultOverlay').classList.add('open');
  }, 2400);
}

function resetGame() {
  for (const c of plantedClusters) { H.scene.remove(c.group); H.scene.remove(c.ripple); }
  plantedClusters.length = 0;
  for (const s of hanShips) {
    s.handle.group.position.set(s.startX, 0, s.startZ);
    s.shipNode.rotation.z = 0;
    s.trapped = false; s.destroyed = false;
    s.flame.visible = false; s.flame.scale.setScalar(0.001);
    s.trapGlow.material.opacity = 0;
  }
  playerBoat.group.position.set(4.5, 0, 9.5);
  boatTarget = null;
  phase = 1;
  document.getElementById('resultOverlay').classList.remove('open');
  document.getElementById('btnAutoPlant').classList.remove('hidden');
  document.getElementById('btnStartLure').classList.remove('hidden');
  document.getElementById('btnAmbush').classList.add('hidden');
  document.getElementById('btnReplayBar').classList.add('hidden');
  document.getElementById('tideMeter').classList.remove('show');
  updateHUD();
}

// ---- Pointer Raycasting (Plant Stakes in Phase 1 / Click-to-Sail in Phase 2) ----
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const waterPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const hitPt = new THREE.Vector3();

function rayToRiver(e) {
  const rect = H.renderer.domElement.getBoundingClientRect();
  pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, H.camera);
  return raycaster.ray.intersectPlane(waterPlane, hitPt) ? hitPt : null;
}

H.renderer.domElement.addEventListener('pointermove', (e) => {
  if (phase !== 1) { hoverRing.visible = false; return; }
  const pt = rayToRiver(e);
  if (pt && inRiver(pt.x, pt.z)) {
    hoverRing.visible = true;
    hoverRing.position.set(pt.x, 0.22, pt.z);
  } else {
    hoverRing.visible = false;
  }
});

H.renderer.domElement.addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return;
  const pt = rayToRiver(e);
  if (!pt) return;
  if (phase === 1) {
    if (inRiver(pt.x, pt.z)) {
      plantCluster(pt.x, pt.z);
      if (plantedClusters.length === MAX_CLUSTERS) showToast('Đã cắm đủ 10 cụm cọc! Bấm "Triều dâng — Bắt đầu nhử địch"!');
    } else {
      showToast('Hãy click vào vùng lòng sông vải chàm để cắm cọc!');
    }
  } else if (phase === 2) {
    if (inRiver(pt.x, pt.z, 0.6)) {
      boatTarget = new THREE.Vector3(pt.x, 0, pt.z);
    }
  }
});

// UI Buttons & Keyboard
document.getElementById('btnAutoPlant').addEventListener('click', () => {
  const zRows = [-14, -11.5, -9, -6.5, -4, -1.5, 1, 3.5, 6, 8.5];
  const off = [-3.2, 2.8, -2.5, 3.0, -3.0, 2.6, -2.8, 3.1, -2.2, 2.4];
  for (let i = 0; i < zRows.length; i++) {
    if (plantedClusters.length >= MAX_CLUSTERS) break;
    const z = zRows[i], x = riverX(z) + off[i];
    if (inRiver(x, z) && !plantedClusters.some((c) => Math.hypot(c.x - x, c.z - z) < 2.2)) plantCluster(x, z);
  }
  showToast('Đã cắm đủ 10 cụm cọc chữ chi! Sẵn sàng nhử địch.');
});
document.getElementById('btnStartLure').addEventListener('click', startLurePhase);
document.getElementById('btnAmbush').addEventListener('click', triggerAmbush);
document.getElementById('btnReplayBar').addEventListener('click', resetGame);
document.getElementById('btnReplayModal').addEventListener('click', resetGame);

window.addEventListener('keydown', (e) => {
  keysHeld.add(e.code);
  if (e.code === 'Space' && phase === 2) { e.preventDefault(); triggerAmbush(); }
});
window.addEventListener('keyup', (e) => keysHeld.delete(e.code));

// ---- Living Birds & Main Fixed-Step Game Loop ----
const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 938, wind: [0.85, 0.35], box: { w: 46, d: 38, h: 10 } });
life.flock({ count: 5, colors: ['#f7f0e2', '#e8dec8'] });

H.onStep((t, dt) => {
  life.update(dt, H.target);

  // Tide height per phase
  const goalTideY = phase === 2 ? 2.85 : phase === 3 ? 0.22 : 0.08;
  const goalTideOp = phase === 2 ? 0.96 : 0.76;
  curTideY += (goalTideY - curTideY) * Math.min(1, dt * 2.8);
  curTideOp += (goalTideOp - curTideOp) * Math.min(1, dt * 2.8);
  tideMesh.position.y = curTideY + Math.sin(t * 1.4) * 0.04;
  tideMesh.material.opacity = curTideOp;
  tideTex.offset.y = (tideTex.offset.y + dt * 0.05) % 1;
  tideNormal.offset.y = tideTex.offset.y;

  // Animate newly planted stake clusters popping up + ripple markers in Phase 2
  for (const c of plantedClusters) {
    if (c.anim < 1) {
      c.anim = Math.min(1, c.anim + dt * 5.2);
      const overs = 1 + Math.sin(c.anim * Math.PI) * 0.16;
      c.group.scale.y = Math.max(0.05, c.anim * overs);
    } else {
      c.group.scale.y = 1;
    }
    const wantRip = phase === 2 ? 0.42 + Math.sin(t * 3 + c.x) * 0.12 : 0;
    c.ripple.material.opacity += (wantRip - c.ripple.material.opacity) * Math.min(1, dt * 5);
    c.ripple.position.y = curTideY + 0.08;
  }

  // Player decoy boat movement in Phase 2
  const pp = playerBoat.group.position;
  pp.y = Math.max(0, curTideY - 0.1) + Math.sin(t * 2.5) * 0.05;
  playerRing.visible = phase === 2;

  if (phase === 2) {
    let vx = 0, vz = 0;
    if (keysHeld.has('KeyW') || keysHeld.has('ArrowUp')) vz -= 1;
    if (keysHeld.has('KeyS') || keysHeld.has('ArrowDown')) vz += 1;
    if (keysHeld.has('KeyA') || keysHeld.has('ArrowLeft')) vx -= 1;
    if (keysHeld.has('KeyD') || keysHeld.has('ArrowRight')) vx += 1;
    if (vx || vz) {
      boatTarget = null;
      const len = Math.hypot(vx, vz);
      const nx = pp.x + (vx / len) * 9.5 * dt, nz = pp.z + (vz / len) * 9.5 * dt;
      if (inRiver(nx, nz, 0.8)) { pp.x = nx; pp.z = nz; }
      playerBoat.group.rotation.y = Math.atan2(vx, vz);
    } else if (boatTarget) {
      const dx = boatTarget.x - pp.x, dz = boatTarget.z - pp.z, d = Math.hypot(dx, dz);
      if (d > 0.35) {
        const step = Math.min(d, 9.5 * dt);
        const nx = pp.x + (dx / d) * step, nz = pp.z + (dz / d) * step;
        if (inRiver(nx, nz, 0.8)) { pp.x = nx; pp.z = nz; }
        playerBoat.group.rotation.y = Math.atan2(dx, dz);
      } else {
        boatTarget = null;
      }
    }

    // Southern Han Warships actively pursue the player decoy boat down the river!
    let trappedCount = 0;
    for (let i = 0; i < hanShips.length; i++) {
      const s = hanShips[i], sp = s.handle.group.position;
      const aimX = Math.max(riverX(sp.z) - riverHalf(sp.z) + 2.2, Math.min(riverX(sp.z) + riverHalf(sp.z) - 2.2, pp.x + s.laneOffset * 0.65));
      const aimZ = pp.z - 2.4 - (i % 3) * 2.2;
      const dx = aimX - sp.x, dz = aimZ - sp.z, d = Math.hypot(dx, dz) || 1;
      if (d > 0.8) {
        sp.x += (dx / d) * s.speed * dt;
        sp.z += (dz / d) * s.speed * dt;
      }
      // Keep inside river channel
      const cx = riverX(sp.z), maxOff = riverHalf(sp.z) - 2.0;
      sp.x = Math.max(cx - maxOff, Math.min(cx + maxOff, sp.x));
      sp.y = Math.max(0, curTideY - 0.14) + Math.sin(t * 1.8 + s.phase) * 0.06;

      // Live trap check
      s.trapped = plantedClusters.some((c) => Math.hypot(sp.x - c.x, sp.z - c.z) <= TRAP_RADIUS);
      if (s.trapped) trappedCount++;
      s.trapGlow.material.opacity = s.trapped ? 0.72 + Math.sin(t * 6) * 0.18 : 0;
    }
    document.getElementById('stat2Val').textContent = `${trappedCount} / 5`;

    // Tide timer countdown
    lureTimer = Math.max(0, lureTimer - dt);
    document.getElementById('tideTimerTxt').textContent = `${Math.ceil(lureTimer)}s`;
    document.getElementById('tideBarFill').style.width = `${(lureTimer / 22) * 100}%`;
    if (lureTimer <= 0) triggerAmbush();
  } else if (phase === 3) {
    for (const s of hanShips) {
      const sp = s.handle.group.position;
      sp.y = Math.max(0, curTideY - (s.destroyed ? 0.22 : 0.05)) + Math.sin(t * 2 + s.phase) * 0.05;
      s.trapGlow.material.opacity = 0;
      if (s.destroyed) {
        s.shipNode.rotation.z += (s.tiltDir - s.shipNode.rotation.z) * Math.min(1, dt * 4);
        const fs = s.flame.scale.x + (1.0 - s.flame.scale.x) * Math.min(1, dt * 5);
        s.flame.scale.setScalar(fs); s.flame.visible = true;
      } else {
        // Escaping ship flees back upstream
        sp.z -= 2.4 * dt;
      }
    }
    for (const a of fireArrows) {
      const target = hanShips[a.shipIdx];
      if (!target.destroyed) { a.mesh.visible = false; continue; }
      a.mesh.visible = true;
      const u = (t * a.speed + a.phase) % 1, dst = target.handle.group.position;
      a.mesh.position.set(
        a.start.x + (dst.x - a.start.x) * u,
        a.start.y + (dst.y + 1.4 - a.start.y) * u + Math.sin(u * Math.PI) * 6.0,
        a.start.z + (dst.z - a.start.z) * u
      );
      a.mesh.lookAt(H.camera.position);
    }
  } else {
    for (const a of fireArrows) a.mesh.visible = false;
  }
});

H.start();
updateHUD();
