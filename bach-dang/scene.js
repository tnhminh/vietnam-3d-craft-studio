// scene.js — Trận Bạch Đằng (938) — Tranh Vải Nổi 3D (Fabric Pop-Up Diorama)
// Built on the papercraft 3D kit, re-imagined in Vietnamese woven linen, indigo cloth, felt & hand-stitched appliqué.
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, layeredCard, crossCard, paperMaterial } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from './harness.js';
import {
  fabricTextures, fabricSheet, weaveOverlay, stitchLine, stitchPoly,
  quiltDiamonds, applique, drawSashikoWave,
} from './fabric.js?v=2';

// ---- 1. Bảng màu vải truyền thống Việt Nam (Vietnamese Textile Palette) -------------------------------------------
const C = {
  linen: '#cfc1a6',         // vải bố mộc nền bãi bồi
  linenLight: '#ebe0c8',    // chỉ thêu / vải lanh kem
  moss: '#7c8e62',          // vải dạ xanh rêu bờ sông
  mossDark: '#4f6441',      // vải rêu sẫm tán đước
  bamboo: '#8ea15f',        // vải lanh xanh tre
  indigo: '#2e5a6b',        // vải chàm sông Bạch Đằng
  indigoDeep: '#1d3e4d',    // vải chàm sâu lòng lạch
  indigoLight: '#4e7f8e',   // vải chàm nhạt nước nông
  karstDark: '#4d6063',     // vải dạ xám xanh núi đá vôi
  karstMid: '#6b7e7c',
  karstLight: '#8e9f98',
  woodDark: '#4c2f1d',      // vải nâu lim thân chiến thuyền Nam Hán & cọc
  woodMid: '#7d4d2c',       // vải nâu gỗ thuyền Việt
  iron: '#9ca8ae',          // vải xám thép đầu cọc bịt sắt
  hanSail: '#c69958',       // buồm gấm vàng úa Nam Hán
  hanTrim: '#7a3524',       // viền nâu đỏ gấm Nam Hán
  hanFlag: '#3a2b42',       // cờ tím đen quân Nam Hán
  vietRed: '#c63628',       // cờ đỏ son Đại Việt
  vietGold: '#e7b64a',      // chỉ thêu vàng đồng
  fire: '#ef762b',          // lửa thêu cam rực
  ink: '#2d2016',
};

// Dòng sông Bạch Đằng uốn lượn chéo khung hình (từ cửa biển phía trên-trái về thượng lưu phía dưới-phải)
const riverX = (z) => -4 + z * 0.42 + Math.sin(z * 0.11 + 0.5) * 4.2 + Math.sin(z * 0.19 - 0.8) * 2.4;
const riverHalf = (z) => 8.4 + Math.sin(z * 0.14 + 1.1) * 1.15; // cửa sông rộng thoáng

const MOODS = {
  day: {
    key: '#ffdfba', ki: 3.15, dir: [-0.82, 0.88, 0.52],
    fill: '#d9e0e6', fi: 1.0, sky: '#f6ebd6', skyG: '#6e6556', si: 0.48,
    leak: '#6a4a34',
    post: { exposure: 0.94, tint: [1.01, 0.99, 0.97], saturation: 1.0, haze: '#dfd5c0', hazeStart: 42, hazeEnd: 120, hazeAmount: 0.25 },
  },
  golden: {
    key: '#ffc280', ki: 3.35, dir: [-0.88, 0.48, 0.46],
    fill: '#aeb8d4', fi: 0.85, sky: '#ffdfb8', skyG: '#786258', si: 0.45,
    leak: '#7c432c',
    post: { exposure: 0.9, tint: [1.03, 0.98, 0.95], saturation: 1.05, haze: '#e0b786', hazeStart: 36, hazeEnd: 105, hazeAmount: 0.36 },
  },
  night: {
    key: '#b8ceff', ki: 1.75, dir: [-0.75, 0.78, 0.52],
    fill: '#667fb8', fi: 0.8, sky: '#2e468a', skyG: '#1b2036', si: 0.85,
    leak: '#1f3070', wrap: 0.42, glow: 1.45, lamp: 5,
    post: { exposure: 0.96, tint: [0.96, 0.98, 1.04], saturation: 1.12, haze: '#111d42', hazeStart: 20, hazeEnd: 78, hazeAmount: 0.78, vignette: 0.14, vignetteColor: '#090c1e', shadowTint: '#141e44', shadowLift: 0.04 },
  },
};

const H = createHarness({
  ground: C.linen,
  stock: '#f4ece0',
  view: { pitch: 46, dist: 66, target: [-1.5, 1.4, -3], fov: 27 },
  bounds: { x0: -68, x1: 68, z0: -64, z1: 42 },
  play: false,
  moods: MOODS,
  mood: 'day',
  subject: [-2, -2],
  lens: { blur: 13, band: 0.42 },
  makeTextures: (renderer, stock) => fabricTextures(renderer, { color: stock, seed: 29, unitsPerTile: 4.0, normalStrength: 4.8, pitch: 6, weaveDepth: 0.11 }),
});

let rnd = P2.rng(938);
const between = (a, b) => a + rnd() * (b - a);
const popup = (pts, paint, o = {}) => H.popup(pts, paint, { thickness: 0.11, edgeWidth: 0.055, ...o });

// ---- 2. Mặt nền Tranh Vải Chần Bông (Quilted Tapestry Ground) -----------------------------------------------------
H.printGround(({ g, W, H: HH, ppu, X, Z, rnd: grnd, washes, torn, band, ribbon }) => {
  // Nền vải bố nhuộm nhẹ hai bờ
  washes([C.linen, '#d5c7ad', '#bfb091', '#9ba77a']);

  // Hai mảng vải dạ xanh rêu khâu đắp hai bên bờ sông
  const leftBank = [], rightBank = [];
  for (let z = H.bounds.z0; z <= H.bounds.z1; z += 2) {
    leftBank.push([riverX(z) - riverHalf(z) - 1.2, z]);
    rightBank.push([riverX(z) + riverHalf(z) + 1.2, z]);
  }
  const polyL = [[H.bounds.x0, H.bounds.z0], ...leftBank, [H.bounds.x0, H.bounds.z1]];
  const polyR = [[H.bounds.x1, H.bounds.z0], ...rightBank, [H.bounds.x1, H.bounds.z1]];
  torn(polyL, P2.rgba(C.moss, 0.78), 'rgba(244,232,206,0.45)');
  torn(polyR, P2.rgba(C.moss, 0.82), 'rgba(244,232,206,0.45)');

  // Đường chỉ chần bông hình thoi nhẹ trên bãi cỏ bờ sông
  g.save();
  g.strokeStyle = 'rgba(245, 236, 214, 0.24)';
  g.lineWidth = 1.4;
  g.setLineDash([8, 7]);
  const step = 3.6 * ppu;
  for (let x = -HH; x < W + HH; x += step) {
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x + HH, HH); g.stroke();
    g.beginPath(); g.moveTo(x + HH, 0); g.lineTo(x, HH); g.stroke();
  }
  g.restore();

  // Viền bãi bùn vải lanh kem & 3 lớp vải chàm của sông Bạch Đằng
  torn(band(riverX, (z) => riverHalf(z) + 1.25), '#dfd1b4');
  torn(band(riverX, (z) => riverHalf(z)), C.indigoLight, 'rgba(246,236,214,0.4)');
  torn(band(riverX, (z) => riverHalf(z) * 0.76), C.indigo, 'rgba(235,224,200,0.22)');
  ribbon(riverX, 7.6, P2.rgba(C.indigoDeep, 0.65), undefined, undefined, 0.6);

  // Đường chỉ khâu tay (running stitch) chạy dọc hai bờ sông Bạch Đằng
  g.save();
  g.strokeStyle = 'rgba(244, 232, 204, 0.78)';
  g.lineWidth = 2.2;
  g.lineCap = 'round';
  g.setLineDash([10, 7]);
  for (const side of [-1, 1]) {
    g.beginPath();
    for (let z = H.bounds.z0; z <= H.bounds.z1; z += 1.2) {
      const px = X(riverX(z) + side * (riverHalf(z) + 0.55)), py = Z(z);
      if (z === H.bounds.z0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.stroke();
  }
  g.restore();

  // Họa tiết sóng thêu Sashiko trên mặt vải chàm lòng sông
  for (let z = H.bounds.z0 + 3; z < H.bounds.z1 - 3; z += 2.6) {
    const cx = riverX(z), hw = riverHalf(z) * 0.78;
    for (let k = -2; k <= 2; k++) {
      const x = cx + k * (hw * 0.42) + (grnd() - 0.5) * 1.4;
      const zz = z + (grnd() - 0.5) * 1.1;
      drawSashikoWave(g, X(x), Z(zz), (0.85 + grnd() * 0.45) * ppu, {
        color: grnd() < 0.7 ? C.linenLight : '#8ec0cc',
        width: 1.8,
        alpha: 0.42 + grnd() * 0.25,
        rings: grnd() < 0.5 ? 2 : 1,
      });
    }
  }

  // Đường mòn vải bố dẫn lên đồi chỉ huy bên bờ Đông (phải)
  const pathPts = [];
  for (let t = 0; t <= 16; t++) {
    const z = -12 + t * 1.2;
    const x = riverX(z) + riverHalf(z) + 4.2 + Math.sin(t * 0.55) * 1.8;
    pathPts.push([x, z]);
  }
  g.save();
  g.strokeStyle = 'rgba(235, 222, 194, 0.68)';
  g.lineWidth = 1.6 * ppu;
  g.lineCap = 'round';
  g.beginPath();
  pathPts.forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z))));
  g.stroke();
  g.strokeStyle = 'rgba(130, 92, 54, 0.48)';
  g.lineWidth = 2;
  g.setLineDash([7, 7]);
  g.stroke();
  g.restore();
}, { ppu: 22, seed: 938 });

// ---- 3. Tấm Vải Lụa Thủy Triều Động (Dynamic Tide Cloth Layer) ----------------------------------------------------
const tideCanvas = fabricSheet({ size: 512, color: '#2b5d6e', seed: 77, pitch: 5, weaveDepth: 0.12, mottle: 0.08 });
const tg = tideCanvas.getContext('2d');
for (let y = 24; y < 512; y += 44) {
  for (let x = 24; x < 512; x += 56) {
    drawSashikoWave(tg, x + (y % 88 ? 28 : 0), y, 22, { color: '#eef0e0', width: 2.2, alpha: 0.58, rings: 2 });
  }
}
const tideTex = new THREE.CanvasTexture(tideCanvas);
tideTex.wrapS = tideTex.wrapT = THREE.RepeatWrapping;
tideTex.repeat.set(9, 14);
tideTex.colorSpace = THREE.SRGBColorSpace;
const tideNormal = new THREE.CanvasTexture(P2.normalMap(tideCanvas, 4.0));
tideNormal.wrapS = tideNormal.wrapT = THREE.RepeatWrapping;
tideNormal.repeat.set(9, 14);

// Tạo hình dải vải bám đúng đường cong lòng sông Bạch Đằng
function buildRiverTideMesh() {
  const segsZ = 48, z0 = -52, z1 = 34;
  const pos = [], uvs = [], idx = [];
  for (let i = 0; i <= segsZ; i++) {
    const t = i / segsZ, z = z0 + (z1 - z0) * t;
    const cx = riverX(z), hw = riverHalf(z) + 0.35;
    pos.push(cx - hw, 0, z, cx + hw, 0, z);
    uvs.push(0, t * 4.5, 1, t * 4.5);
    if (i < segsZ) {
      const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
      idx.push(a, c, b, b, c, d);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const mat = new THREE.MeshLambertMaterial({
    map: tideTex,
    normalMap: tideNormal,
    normalScale: new THREE.Vector2(0.45, 0.45),
    transparent: true,
    opacity: 0.88,
    depthWrite: true,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  mesh.position.y = 0.08;
  H.scene.add(mesh);
  return mesh;
}
const tideMesh = buildRiverTideMesh();

// ---- 4. Thiết kế các mảnh Vải Khâu Đắp (Hand-Stitched Fabric Pieces) ----------------------------------------------
const peakPts = (w, h, lean = 0.12) => {
  const p = [[w / 2, 0]];
  for (let i = 1; i < 24; i++) {
    const t = i / 24, x = w / 2 - t * w;
    const k = Math.min(1, Math.abs(x / (w / 2) - lean));
    p.push([x, h * (1 - Math.pow(k, 1.55)) * (0.94 + 0.06 * Math.sin(t * 9))]);
  }
  p.push([-w / 2, 0]);
  return p;
};

// 4a. Núi đá vôi cửa biển (Quilted Felt Limestone Karsts)
function paintKarst(col, pts) {
  return (P) => {
    const { g, box } = P;
    P.gradient(P2.shade(col, 0.14), P2.shade(col, -0.18), 0.45);
    weaveOverlay(P, { step: 0.14, alpha: 0.13 });
    // Mảng vải đắp sườn tối tạo khối núi
    applique(P, (gg) => {
      gg.beginPath();
      gg.moveTo(box.x0 + box.w * 0.48, box.y1);
      gg.lineTo(box.x1 + 0.2, box.y0);
      gg.lineTo(box.x0 + box.w * 0.32, box.y0);
      gg.closePath();
    }, P2.shade(col, -0.22), { stitch: C.linenLight, stitchAlpha: 0.55, stitchWidth: 0.045, dash: 0.18, gap: 0.12 });
    // Đỉnh sương vải kem thêu mây
    applique(P, (gg) => {
      gg.beginPath();
      gg.ellipse(box.x0 + box.w * 0.34, box.y0 + box.h * 0.38, box.w * 0.28, box.h * 0.11, -0.1, 0, Math.PI * 2);
    }, P2.rgba(C.linenLight, 0.55), { stitch: C.linenLight, stitchAlpha: 0.7, stitchWidth: 0.035, dash: 0.14, gap: 0.1, shadow: 0.15 });
    quiltDiamonds(P, { step: 0.85, color: C.linenLight, alpha: 0.22, width: 0.03 });
    P.draw(() => stitchPoly(g, pts, { color: C.linenLight, width: 0.055, dash: 0.2, gap: 0.12, inset: 0.16, alpha: 0.82 }));
  };
}

function placeKarstRange(x, z, { w = 11, h = 9.5, n = 3, yaw = 0 } = {}) {
  const cols = [C.karstDark, C.karstMid, C.karstLight];
  const layers = Array.from({ length: n }, (_, k) => {
    const pts = peakPts(w * (1 - k * 0.14), h * (1 - k * 0.2), (k % 2 ? 0.18 : -0.12));
    return { pts: pts.map(([px, py]) => [px + (k - 1) * w * 0.12, py]), paint: paintKarst(cols[k % cols.length], pts), z: k * 0.65 };
  });
  return popup(null, null, { node: layeredCard(layers, H.cardOpts(x, z, 1, null, 0.9)), height: h, x, z, yaw });
}

// 4b. Cọc gỗ lim bịt sắt (Iron-Tipped Wooden Stake — stitched wood + steel cloth tip)
const stakePts = (h = 2.6, lean = 0.08) => [
  [-0.22, 0], [0.22, 0], [0.19 + lean, h * 0.68], [0.02 + lean * 1.4, h], [-0.17 + lean, h * 0.7],
];
const paintStake = (pts) => (P) => {
  const { g, box } = P;
  P.gradient(P2.shade(C.woodDark, 0.12), P2.shade(C.woodDark, -0.18), 0.3);
  weaveOverlay(P, { step: 0.07, alpha: 0.16 });
  // Đường chỉ khâu vân gỗ dọc
  P.draw(() => {
    stitchLine(g, box.x0 + box.w * 0.38, box.y0 + 0.12, box.x0 + box.w * 0.44, box.y0 + box.h * 0.66, { color: '#9c6a42', width: 0.03, dash: 0.12, gap: 0.08, alpha: 0.75 });
  });
  // Mũi bịt sắt vải xám bạc khâu đắp
  applique(P, (gg) => {
    gg.beginPath();
    gg.moveTo(box.x0 - 0.1, box.y0 + box.h * 0.66);
    gg.lineTo(box.x1 + 0.1, box.y0 + box.h * 0.66);
    gg.lineTo(box.x1 + 0.1, box.y1 + 0.1);
    gg.lineTo(box.x0 - 0.1, box.y1 + 0.1);
    gg.closePath();
  }, C.iron, { stitch: '#f5f0e2', stitchAlpha: 0.95, stitchWidth: 0.04, dash: 0.09, gap: 0.06, lip: 0.85 });
  // Vòng đai buộc sắt
  P.draw(() => {
    g.fillStyle = '#3a2415';
    g.fillRect(box.x0, box.y0 + box.h * 0.63, box.w, box.h * 0.06);
    stitchLine(g, box.x0 + 0.05, box.y0 + box.h * 0.66, box.x1 - 0.05, box.y0 + box.h * 0.66, { color: C.vietGold, width: 0.032, dash: 0.07, gap: 0.05 });
  });
};

// 4c. Đại chiến thuyền Nam Hán (Layered Stitched Warship: Hull + Ribbed Brocade Sail + Pennant)
const hanHullPts = [
  [-2.6, 0.38], [-2.1, 0], [2.1, 0], [2.9, 0.46], [2.6, 1.38], [1.2, 1.12], [-1.3, 1.12], [-2.5, 1.55],
];
const paintHanHull = (P) => {
  const { g, box } = P;
  P.gradient('#5c3823', '#3a2214', 0.35);
  weaveOverlay(P, { step: 0.09, alpha: 0.16 });
  // Dải ván ghép vải nâu đỏ & đinh tán thêu chỉ vàng
  applique(P, (gg) => {
    gg.beginPath();
    gg.rect(box.x0, box.y0 + box.h * 0.42, box.w, box.h * 0.26);
  }, C.hanTrim, { stitch: C.vietGold, stitchAlpha: 0.8, stitchWidth: 0.04, dash: 0.15, gap: 0.1 });
  // Các lỗ khiên tròn thêu dọc mạn thuyền
  P.draw(() => {
    for (let x = -1.6; x <= 1.6; x += 0.64) {
      g.fillStyle = '#2d1c12';
      g.beginPath(); g.arc(x, 0.86, 0.18, 0, Math.PI * 2); g.fill();
      g.strokeStyle = C.vietGold; g.lineWidth = 0.04; g.stroke();
    }
    stitchPoly(g, hanHullPts, { color: C.linenLight, width: 0.045, dash: 0.16, gap: 0.1, inset: 0.1, alpha: 0.78 });
  });
};

const hanSailPts = [
  [-1.55, 1.05], [1.45, 1.05], [1.75, 2.55], [1.2, 4.15], [-1.25, 4.05], [-1.7, 2.45],
];
const paintHanSail = (P) => {
  const { g, box } = P;
  P.gradient('#d4ab68', '#a87b3e', 0.4);
  weaveOverlay(P, { step: 0.08, alpha: 0.18, diagonal: true });
  // Sọc nan tre khâu ngang trên cánh buồm gấm
  P.draw(() => {
    for (let y = 1.55; y <= 3.7; y += 0.55) {
      g.strokeStyle = P2.rgba('#4f2e18', 0.85);
      g.lineWidth = 0.08;
      g.beginPath(); g.moveTo(box.x0, y); g.lineTo(box.x1, y + 0.06); g.stroke();
      stitchLine(g, box.x0 + 0.12, y + 0.1, box.x1 - 0.12, y + 0.14, { color: C.linenLight, width: 0.032, dash: 0.14, gap: 0.09, alpha: 0.75 });
    }
    // Huy hiệu vải tối giữa buồm
    g.fillStyle = C.hanFlag;
    g.beginPath(); g.arc(0, 2.6, 0.55, 0, Math.PI * 2); g.fill();
    g.strokeStyle = C.vietGold; g.lineWidth = 0.05; g.setLineDash([0.1, 0.07]); g.stroke();
    g.setLineDash([]);
    stitchPoly(g, hanSailPts, { color: '#5c3318', width: 0.045, dash: 0.14, gap: 0.09, inset: 0.1, alpha: 0.85, skipBottom: false });
  });
};

const hanFlagPts = [[-0.08, 3.9], [0.08, 3.9], [0.08, 5.1], [1.25, 4.72], [0.08, 4.32], [-0.08, 4.32]];
const paintHanFlag = (P) => {
  const { g } = P;
  P.fill(C.hanFlag);
  weaveOverlay(P, { step: 0.07, alpha: 0.14 });
  P.draw(() => stitchPoly(g, hanFlagPts, { color: C.vietGold, width: 0.04, dash: 0.11, gap: 0.07, inset: 0.08, skipBottom: false }));
};

// 4d. Thuyền nhẹ quân Đại Việt (Ngô Quyền's agile stitched boat + lacquer red flag)
const vietHullPts = [[-1.85, 0.34], [-1.35, 0], [1.35, 0], [2.05, 0.42], [1.65, 0.82], [-1.55, 0.82]];
const paintVietHull = (P) => {
  const { g, box } = P;
  P.gradient('#9e673b', '#6c4222', 0.4);
  weaveOverlay(P, { step: 0.08, alpha: 0.15 });
  applique(P, (gg) => {
    gg.beginPath();
    gg.rect(box.x0, box.y0 + box.h * 0.48, box.w, box.h * 0.24);
  }, C.vietRed, { stitch: C.vietGold, stitchAlpha: 0.9, stitchWidth: 0.036, dash: 0.12, gap: 0.08 });
  P.draw(() => stitchPoly(g, vietHullPts, { color: C.linenLight, width: 0.04, dash: 0.14, gap: 0.09, inset: 0.08, alpha: 0.8 }));
};

const vietSailPts = [[-0.95, 0.72], [0.95, 0.72], [1.05, 2.35], [-0.25, 2.85], [-1.05, 1.85]];
const paintVietSail = (P) => {
  const { g, box } = P;
  P.gradient('#f6ecd6', '#dfcfb0', 0.4);
  weaveOverlay(P, { step: 0.07, alpha: 0.14 });
  // Cờ đuôi nheo đỏ thêu chỉ vàng khâu nổi trên buồm
  applique(P, (gg) => {
    gg.beginPath();
    gg.moveTo(-0.55, 2.25); gg.lineTo(0.75, 1.9); gg.lineTo(-0.55, 1.45); gg.closePath();
  }, C.vietRed, { stitch: C.vietGold, stitchAlpha: 0.95, stitchWidth: 0.038, dash: 0.1, gap: 0.07 });
  P.draw(() => stitchPoly(g, vietSailPts, { color: '#7a5838', width: 0.04, dash: 0.13, gap: 0.08, inset: 0.09, alpha: 0.75, skipBottom: false }));
};

// 4e. Cờ Đại Tướng Ngô Quyền (Embroidered Red Command Banner)
const bannerPts = [[-0.1, 0], [0.1, 0], [0.1, 5.4], [2.4, 4.95], [1.9, 4.15], [2.35, 3.35], [0.1, 3.05], [-0.1, 3.05]];
const paintBanner = (P) => {
  const { g } = P;
  P.fill(C.vietRed);
  weaveOverlay(P, { step: 0.08, alpha: 0.15, diagonal: true });
  // Cán cờ gỗ vải nâu
  P.draw(() => {
    g.fillStyle = C.woodDark;
    g.fillRect(-0.14, 0, 0.28, 5.45);
    // Mặt trời trống đồng thêu chỉ vàng giữa lá cờ
    g.strokeStyle = C.vietGold; g.fillStyle = C.vietGold; g.lineWidth = 0.06;
    g.beginPath(); g.arc(1.05, 4.15, 0.42, 0, Math.PI * 2); g.fill();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      g.beginPath();
      g.moveTo(1.05 + Math.cos(a) * 0.46, 4.15 + Math.sin(a) * 0.46);
      g.lineTo(1.05 + Math.cos(a) * 0.72, 4.15 + Math.sin(a) * 0.72);
      g.stroke();
    }
    stitchPoly(g, bannerPts, { color: C.vietGold, width: 0.055, dash: 0.14, gap: 0.08, inset: 0.1, alpha: 0.95, skipBottom: false });
  });
};

// 4f. Tướng quân Ngô Quyền (Stitched Brocade Figure — 3D layered card model)
function buildNgoQuyen(x, z) {
  const robePts = [[-0.95, 0], [0.95, 0], [0.75, 2.25], [0.38, 2.6], [0.42, 3.25], [0, 3.55], [-0.42, 3.25], [-0.38, 2.6], [-0.75, 2.25]];
  const paintHero = (P) => {
    const { g } = P;
    P.gradient('#c63628', '#962318', 0.35);
    weaveOverlay(P, { step: 0.06, alpha: 0.14, diagonal: true });
    // Giáp ngực vải vàng đồng thêu hoa văn
    applique(P, (gg) => {
      gg.beginPath();
      gg.moveTo(-0.52, 1.35); gg.lineTo(0.52, 1.35); gg.lineTo(0.45, 2.4); gg.lineTo(-0.45, 2.4); gg.closePath();
    }, C.vietGold, { stitch: '#5c2810', stitchAlpha: 0.85, stitchWidth: 0.032, dash: 0.09, gap: 0.06 });
    // Mặt vải lanh sáng & mũ trụ chiến tướng
    P.draw(() => {
      g.fillStyle = '#f2d9b8';
      g.beginPath(); g.arc(0, 2.9, 0.32, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#2d2016';
      g.beginPath(); g.arc(-0.1, 2.94, 0.04, 0, Math.PI * 2); g.arc(0.1, 2.94, 0.04, 0, Math.PI * 2); g.fill();
      // Mũ trụ đỏ-vàng
      g.fillStyle = C.indigoDeep;
      g.beginPath(); g.arc(0, 3.04, 0.35, Math.PI, 0); g.fill();
      g.fillStyle = C.vietRed;
      g.beginPath(); g.moveTo(-0.08, 3.36); g.lineTo(0.08, 3.36); g.lineTo(0, 3.65); g.closePath(); g.fill();
      stitchPoly(g, robePts, { color: C.vietGold, width: 0.042, dash: 0.11, gap: 0.07, inset: 0.08, alpha: 0.9 });
    });
  };
  const swordPts = [[0.45, 1.7], [1.65, 2.75], [1.52, 2.9], [0.35, 1.85]];
  const paintSword = (P) => {
    P.fill('#c8d2d6');
    P.draw(() => stitchLine(P.g, 0.5, 1.8, 1.5, 2.75, { color: '#ffffff', width: 0.035, dash: 0.1, gap: 0.06 }));
  };
  const node = layeredCard([
    { pts: robePts, paint: paintHero },
    { pts: swordPts, paint: paintSword, z: 0.22 },
  ], H.cardOpts(x, z, 1.05, null, 1.2));
  return popup(null, null, { node, height: 3.6, x, z, yaw: -0.45, sway: 0.15 });
}

// 4g. Cây đước / rừng tre phục kích (Slotted Cross Stitched Felt Trees)
function mangroveTree(x, z, { h = 5.4, col = C.mossDark } = {}) {
  const w = h * 0.78;
  const pts = P2.roughen(P2.shape.mound(rnd, { w, h: h * 0.72, lobes: 7, depth: 0.16 }).map(([px, py]) => [px, py + h * 0.28]), rnd);
  // Ghép thân cây vào đáy tán
  const fullPts = [[-w * 0.12, 0], [w * 0.12, 0], [w * 0.14, h * 0.34], ...pts.slice(1, -1), [-w * 0.14, h * 0.34]];
  const paint = (P) => {
    const { g, box } = P;
    P.gradient(P2.shade(col, 0.14), P2.shade(col, -0.18), 0.45);
    weaveOverlay(P, { step: 0.1, alpha: 0.14 });
    // Thân cây vải nâu khâu dọc
    P.draw(() => {
      g.fillStyle = C.woodDark;
      g.fillRect(-w * 0.16, 0, w * 0.32, h * 0.38);
      stitchLine(g, 0, 0.1, 0, h * 0.36, { color: '#a87a52', width: 0.035, dash: 0.12, gap: 0.08 });
    });
    // Lớp lá vải sáng hơn khâu đắp lên tán
    applique(P, (gg) => {
      gg.beginPath();
      gg.ellipse(-w * 0.12, h * 0.64, w * 0.28, h * 0.19, -0.15, 0, Math.PI * 2);
      gg.ellipse(w * 0.16, h * 0.56, w * 0.24, h * 0.16, 0.2, 0, Math.PI * 2);
    }, P2.mix(col, '#d4c982', 0.38), { stitch: C.linenLight, stitchAlpha: 0.72, stitchWidth: 0.04, dash: 0.13, gap: 0.09, shadow: 0.22 });
    P.draw(() => stitchPoly(g, fullPts, { color: C.linenLight, width: 0.048, dash: 0.16, gap: 0.1, inset: 0.12, alpha: 0.72 }));
  };
  return popup(fullPts, paint, { x, z, cross: true, sway: 0.55 });
}

// 4h. Bụi lau sậy & sóng vải nổi (Stitched Reeds & Wave Crests)
function reedClump(x, z, { w = 3.2, h = 2.4, col = C.bamboo } = {}) {
  const pts = P2.shape.mound(rnd, { w, h, lobes: 7, depth: 0.36 });
  const paint = (P) => {
    const { g } = P;
    P.gradient(P2.shade(col, 0.18), P2.shade(col, -0.18), 0.5);
    weaveOverlay(P, { step: 0.08, alpha: 0.13 });
    P.draw(() => stitchPoly(g, pts, { color: C.linenLight, width: 0.04, dash: 0.12, gap: 0.08, inset: 0.08, alpha: 0.75 }));
  };
  return popup(pts, paint, { x, z, sway: 0.8 });
}

function waveCrest(x, z, { w = 3.6, h = 1.05 } = {}) {
  const pts = P2.shape.mound(rnd, { w, h, lobes: 5, depth: 0.28 });
  const paint = (P) => {
    const { g } = P;
    P.gradient('#5b8e9c', '#295566', 0.45);
    weaveOverlay(P, { step: 0.07, alpha: 0.14 });
    P.draw(() => stitchPoly(g, pts, { color: C.linenLight, width: 0.055, dash: 0.13, gap: 0.07, inset: 0.08, alpha: 0.92 }));
  };
  return popup(pts, paint, { x, z, sway: 0.35 });
}

// 4i. Chiến binh phục kích (Stitched Ambush Soldiers)
function ambushSoldier(x, z, yaw = 0) {
  const pts = [[-0.52, 0], [0.52, 0], [0.44, 1.35], [0.22, 1.55], [0.24, 1.95], [0, 2.15], [-0.24, 1.95], [-0.22, 1.55], [-0.44, 1.35]];
  const paint = (P) => {
    const { g } = P;
    P.fill('#5b4632');
    weaveOverlay(P, { step: 0.06, alpha: 0.15 });
    P.draw(() => {
      g.fillStyle = C.vietRed; g.fillRect(-0.42, 0.75, 0.84, 0.24);
      g.fillStyle = '#efd5b4'; g.beginPath(); g.arc(0, 1.74, 0.2, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#c9a66b'; g.beginPath(); g.moveTo(-0.46, 1.88); g.lineTo(0, 2.2); g.lineTo(0.46, 1.88); g.closePath(); g.fill();
      stitchPoly(g, pts, { color: C.linenLight, width: 0.036, dash: 0.1, gap: 0.07, inset: 0.07, alpha: 0.8 });
    });
  };
  return popup(pts, paint, { x, z, yaw, sway: 0.2 });
}

// 4j. Ngọn lửa thêu (Embroidered Flame card — chỉ bật lên ở Hồi III khi chiến thuyền địch trúng cọc & hỏa công)
const flamePts = [[-0.75, 0], [0.75, 0], [0.95, 0.95], [0.35, 1.85], [0.05, 2.45], [-0.45, 1.65], [-0.9, 0.85]];
const paintFlame = (P) => {
  const { g } = P;
  P.gradient('#f2a535', '#cf3b20', 0.35);
  applique(P, (gg) => {
    gg.beginPath();
    gg.moveTo(-0.42, 0.12); gg.lineTo(0.42, 0.12); gg.lineTo(0.18, 1.35); gg.lineTo(-0.18, 1.15); gg.closePath();
  }, '#ffe082', { stitch: '#fff6d6', stitchAlpha: 0.9, stitchWidth: 0.038, dash: 0.09, gap: 0.06, shadow: 0.1 });
  P.draw(() => stitchPoly(g, flamePts, { color: '#ffdf88', width: 0.045, dash: 0.11, gap: 0.07, inset: 0.08, alpha: 0.9 }));
};

// ---- 5. Dựng Trận Địa Bạch Đằng 938 -------------------------------------------------------------------------------

// 5a. Bãi cọc gỗ bịt sắt (58 cọc cắm theo hàng chéo chặn ngang lòng sông)
const stakeCache = Array.from({ length: 4 }, (_, i) => {
  const pts = stakePts(2.05 + i * 0.18, (i - 1.5) * 0.06);
  return { pts, mats: H.printed(pts, paintStake(pts), { res: 1.0 }) };
});
for (let row = 0; row < 8; row++) {
  const z = -15.5 + row * 3.1;
  const cx = riverX(z), hw = riverHalf(z) * 0.72;
  const count = 6 + (row % 2);
  for (let j = 0; j < count; j++) {
    const u = (j / (count - 1) - 0.5) * 2;
    const x = cx + u * hw + (rnd() - 0.5) * 1.1;
    const zz = z + (rnd() - 0.5) * 1.0;
    const v = stakeCache[(row * 3 + j) % stakeCache.length];
    popup(v.pts, null, { materials: v.mats, x, z: zz, yaw: (rnd() - 0.5) * 0.5, scale: between(0.88, 1.08), sway: 0 });
  }
}

// 5b. Chiến thuyền Nam Hán (5 đại chiến thuyền có trạng thái động theo 3 Hồi!)
const hanShips = [];
const hanConfigs = [
  // [Hồi I: ngoài cửa biển, Hồi II: tiến sâu vào giữa bãi cọc, Hồi III: mắc cọc nghiêng ngả cháy ngay vùng nét trung tâm]
  { act: [[-10, -24, 0.3], [-2.8, -1.5, 0.38], [-2.5, -1.0, 0.42]], tilt3: 0.34, scale: 1.18 },
  { act: [[-14, -20, 0.25], [-5.8, -7.2, 0.32], [-5.4, -6.5, 0.36]], tilt3: -0.32, scale: 1.08 },
  { act: [[-6, -26, 0.35], [0.2, 3.2, 0.44], [0.5, 3.8, 0.48]], tilt3: 0.38, scale: 1.2 },
  { act: [[-16, -25, 0.28], [-7.5, -12.5, 0.3], [-7.2, -11.8, 0.35]], tilt3: -0.26, scale: 1.02 },
  { act: [[-4, -22, 0.32], [2.4, 7.6, 0.42], [2.8, 8.2, 0.5]], tilt3: -0.36, scale: 1.06 },
];
for (let i = 0; i < hanConfigs.length; i++) {
  const cfg = hanConfigs[i];
  const [x0, z0, yaw0] = cfg.act[0];
  const shipNode = layeredCard([
    { pts: hanSailPts, paint: paintHanSail, z: -0.22 },
    { pts: hanFlagPts, paint: paintHanFlag, z: -0.18 },
    { pts: hanHullPts, paint: paintHanHull, z: 0.16 },
  ], H.cardOpts(x0, z0, cfg.scale, null, 1.05));
  const handle = popup(null, null, { node: shipNode, height: 5.2 * cfg.scale, x: x0, z: z0, yaw: yaw0, scale: cfg.scale, sway: 0.35 });

  // Thêm ngọn lửa vải thêu gắn trên tàu (ẩn ở Hồi I & II, bùng lên ở Hồi III)
  const flameCard = makeCard(flamePts, { paint: paintFlame, ...H.cardOpts(x0, z0, 0.85, null, 0.9) });
  flameCard.position.set(0.2, 1.1, 0.35);
  flameCard.scale.setScalar(0.001);
  shipNode.add(flameCard);
  hanShips.push({ handle, shipNode, flameCard, cfg, phase: i * 1.3 });
}

// 5c. Thuyền nhẹ quân Đại Việt (7 thuyền linh hoạt: ẩn nấp -> nhử địch -> tổng phản công)
const vietBoats = [];
const vietConfigs = [
  // 2 thuyền tiên phong nhử địch ở Hồi II
  { act: [[7.5, 2.5, -0.8], [3.2, 7.8, -0.6], [2.4, 1.8, -0.9]], scale: 0.95 },
  { act: [[-11.5, 5.5, 0.7], [-2.5, 9.2, 0.5], [-5.2, 0.5, 0.85]], scale: 0.92 },
  // 5 thuyền phục kích từ hai bờ xông ra ở Hồi III
  { act: [[10.2, -9.5, -1.1], [9.8, -9.2, -1.1], [2.6, -7.2, -1.25]], scale: 0.95 },
  { act: [[11.5, -3.2, -1.0], [11.0, -3.0, -1.0], [4.4, -2.6, -1.15]], scale: 1.0 },
  { act: [[-14.5, -7.5, 1.1], [-14.0, -7.2, 1.1], [-9.2, -6.4, 1.05]], scale: 0.95 },
  { act: [[-16.2, -14.0, 0.9], [-15.8, -13.8, 0.9], [-12.2, -12.8, 0.95]], scale: 0.9 },
  { act: [[7.8, -15.5, -1.2], [7.5, -15.2, -1.2], [0.5, -13.5, -1.2]], scale: 0.92 },
];
const vietHullMat = H.printed(vietHullPts, paintVietHull, { res: 1.0 });
const vietSailMat = H.printed(vietSailPts, paintVietSail, { res: 1.0 });
for (let i = 0; i < vietConfigs.length; i++) {
  const cfg = vietConfigs[i];
  const [x0, z0, yaw0] = cfg.act[0];
  const node = new THREE.Group();
  const sail = makeCard(vietSailPts, { materials: vietSailMat, ...H.cardOpts(x0, z0, cfg.scale, null, 1.0) });
  sail.position.z = -0.14;
  const hull = makeCard(vietHullPts, { materials: vietHullMat, ...H.cardOpts(x0, z0, cfg.scale, null, 1.0) });
  hull.position.z = 0.14;
  node.add(sail, hull);
  const handle = popup(null, null, { node, height: 2.9 * cfg.scale, x: x0, z: z0, yaw: yaw0, scale: cfg.scale, sway: 0.5 });
  vietBoats.push({ handle, cfg, phase: i * 1.1 });
}

// 5d. Đồi Chỉ Huy của Ngô Quyền (bờ Đông — bên phải khung hình)
const CMD = { x: 13.5, z: -2.2 };
const ngoQuyen = buildNgoQuyen(CMD.x, CMD.z);
H.setHero(ngoQuyen);
const cmdBanner = popup(bannerPts, paintBanner, { x: CMD.x + 1.8, z: CMD.z - 1.1, yaw: -0.25, sway: 0.65 });
// Thêm cờ hiệu đỏ dọc hai bên bờ phục kích
const miniBannerPts = bannerPts.map(([px, py]) => [px * 0.65, py * 0.65]);
const miniBannerMat = H.printed(miniBannerPts, paintBanner, { res: 0.9 });
for (const [bx, bz, byaw] of [
  [12.2, -10.5, -0.35], [15.5, 4.5, -0.4], [-15.8, -4.5, 0.35], [-17.5, -12.5, 0.4], [-11.5, 7.5, 0.3],
]) {
  popup(miniBannerPts, null, { materials: miniBannerMat, x: bx, z: bz, yaw: byaw, sway: 0.75 });
}
// Quân phục kích hai bên bờ
for (const [sx, sz, syaw] of [
  [11.4, -0.8, -0.5], [12.8, 0.9, -0.4], [14.8, -0.4, -0.5], [10.6, -7.8, -0.6], [12.0, -9.2, -0.5],
  [-14.2, -3.8, 0.5], [-15.4, -5.8, 0.45], [-16.6, -10.8, 0.5], [-10.2, 6.2, 0.4],
]) {
  ambushSoldier(sx, sz, syaw);
}

// 5e. Dãy núi đá vôi cửa biển (phía xa & hai bên khung hình tạo chiều sâu diorama)
placeKarstRange(-26, -28, { w: 15, h: 12.5, n: 3, yaw: 0.12 });
placeKarstRange(-6, -34, { w: 16, h: 13.5, n: 3, yaw: -0.05 });
placeKarstRange(15, -31, { w: 15, h: 12.0, n: 3, yaw: -0.15 });
placeKarstRange(27, -18, { w: 13, h: 10.5, n: 3, yaw: -0.22 });
placeKarstRange(-29, -12, { w: 12, h: 9.8, n: 3, yaw: 0.22 });
placeKarstRange(26, 2, { w: 11, h: 8.5, n: 2, yaw: -0.18 });
placeKarstRange(-25, 6, { w: 11, h: 8.2, n: 2, yaw: 0.2 });

// 5f. Rừng đước, tre làng & lau sậy ven bờ + lớp tiền cảnh lớn làm mờ tạo hiệu ứng mô hình thu nhỏ
const shoreDist = (x, z) => Math.abs(x - riverX(z)) - riverHalf(z);
for (let i = 0; i < 62; i++) {
  const x = between(-34, 34), z = between(-26, 18);
  const d = shoreDist(x, z);
  if (d < 1.4 || Math.hypot(x - CMD.x, z - CMD.z) < 4.5) continue;
  if (!H.inFrame(x, z, 0.18)) continue;
  if (d < 3.6 && rnd() < 0.65) {
    reedClump(x, z, { w: between(2.6, 4.2), h: between(1.8, 2.8), col: rnd() < 0.5 ? C.bamboo : C.moss });
  } else {
    mangroveTree(x, z, { h: between(4.2, 6.8), col: rnd() < 0.55 ? C.mossDark : C.moss });
  }
}

// Sóng vải nổi nhẹ rải rác trên lòng sông
const waveCards = [];
for (let i = 0; i < 14; i++) {
  const z = between(-18, 12);
  const x = riverX(z) + between(-riverHalf(z) * 0.7, riverHalf(z) * 0.7);
  const h = waveCrest(x, z, { w: between(2.4, 3.8), h: between(0.7, 1.05) });
  waveCards.push({ handle: h, phase: i * 0.9, baseX: x });
}

// Tiền cảnh lớn sát mép dưới khung hình (tạo hiệu ứng ống kính macro tilt-shift)
for (const [fx, fz, fw, fh] of [[-18, 18.5, 7.5, 4.8], [-7, 20.5, 6.2, 3.8], [9, 19.5, 7.0, 4.4], [20, 17.5, 8.0, 5.2]]) {
  reedClump(fx, fz, { w: fw, h: fh, col: C.mossDark });
}

// 5g. Cung tên lửa vải thêu (Fire Arrows — bay vồng từ hai bờ vào đội thuyền Nam Hán ở Hồi III!)
const fireArrows = [];
const arrowGeo = new THREE.PlaneGeometry(1.15, 0.22);
const arrowMat = paperMaterial({ color: '#ff9436', emissive: '#ff5e1a', emissiveIntensity: 1.8, side: THREE.DoubleSide });
for (let i = 0; i < 18; i++) {
  const m = new THREE.Mesh(arrowGeo, arrowMat);
  m.visible = false;
  H.scene.add(m);
  const fromRight = i % 2 === 0;
  const start = new THREE.Vector3(fromRight ? between(11, 17) : between(-17, -11), between(1.5, 3.5), between(-14, 4));
  const targetShip = hanShips[i % hanShips.length];
  fireArrows.push({ mesh: m, start, targetShip, phase: (i / 18) * 2.4, speed: between(0.55, 0.85) });
}

// ---- 6. Thế giới sống động (Chim cò vải bay trên sông & mây trôi) --------------------------------------------------
const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 938, wind: [0.85, 0.35], box: { w: 46, d: 38, h: 10 } });
life.fallers({ count: 22, colors: [C.linenLight, C.vietGold, '#8fa368'] });
life.flock({ count: 6, colors: ['#f7f0e2', '#e8dec8'] });
H.onStep((t, dt) => life.update(dt, H.target));
H.onRestart(() => life.reset(H.target));

// ---- 7. Hệ thống 3 Hồi Lịch Sử & Tương Tác Camera -----------------------------------------------------------------
const CHAPTERS = [
  {
    act: 'Hồi I / III',
    tideLabel: 'Triều rút • Lộ bãi cọc',
    title: 'Mưu kế bãi cọc gỗ bịt sắt',
    desc: 'Cuối năm 938, hay tin thái tử Lưu Hoằng Tháo dẫn thủy quân Nam Hán tiến vào cửa sông Bạch Đằng, Ngô Quyền lợi dụng quy luật thủy triều lên xuống mạnh để bày trận địa mai phục.',
    note: 'Hàng trăm cọc gỗ lim đẽo nhọn, đầu bịt sắt được đóng dày đặc giữa lòng sông khi triều rút; quân ta giấu thuyền nhẹ sau rừng đước và dãy núi đá vôi hai bên bờ.',
    tideY: 0.08,
    tideOpacity: 0.74,
    cam: { x: -2.0, z: -4.0, dist: 64 },
  },
  {
    act: 'Hồi II / III',
    tideLabel: 'Triều cường • Che kín bãi cọc',
    title: 'Triều dâng, thuyền nhẹ nhử địch',
    desc: 'Khi nước triều dâng cao ngập quá đầu cọc, mặt sông Bạch Đằng phẳng lặng che giấu hoàn toàn trận địa ngầm. Ngô Quyền cho đội thuyền nhẹ ra khiêu chiến rồi giả thua rút chạy.',
    note: 'Lưu Hoằng Tháo chủ quan đốc thúc đại chiến thuyền cồng kềnh vượt qua bãi cọc ngầm, tiến sâu vào đúng khúc sông quân Việt đã chọn.',
    tideY: 2.85,
    tideOpacity: 0.96,
    cam: { x: -1.5, z: -2.0, dist: 62 },
  },
  {
    act: 'Hồi III / III',
    tideLabel: 'Triều rút mạnh • Tổng phản công',
    title: 'Triều rút, cọc sắt đại phá quân Nam Hán',
    desc: 'Thủy triều rút nhanh, hàng cọc bịt sắt nhô lên đâm thủng đáy những chiến thuyền khổng lồ của địch. Ngô Quyền phất cờ lệnh đỏ từ bờ Đông, quân Việt từ mọi ngả đồng loạt phản công!',
    note: 'Tên lửa bay rợp cửa sông, chiến thuyền Nam Hán mắc cạn, bốc cháy và vỡ trận hoàn toàn. Chiến thắng Bạch Đằng 938 mở ra kỷ nguyên độc lập tự chủ lâu dài cho dân tộc Việt Nam.',
    tideY: 0.28,
    tideOpacity: 0.80,
    cam: { x: -0.5, z: -3.5, dist: 58 },
  },
];

const SPOTS = {
  overview: { x: -1.5, z: -3.0, dist: 66 },
  stakes:   { x: -3.5, z: -6.5, dist: 38 },
  han:      { x: -4.2, z: -6.0, dist: 36 },
  viet:     { x:  3.0, z:  1.5, dist: 38 },
  command:  { x: 12.8, z: -2.0, dist: 36 },
};
Object.entries(SPOTS).forEach(([k, v]) => { H.spots[k] = [v.x, v.z]; });

let currentAct = 0;
let curTideY = CHAPTERS[0].tideY;
let curTideOp = CHAPTERS[0].tideOpacity;
const camGoal = { x: -1.5, z: -3.0, dist: 66, active: false };

function setAct(idx) {
  currentAct = idx;
  const ch = CHAPTERS[idx];
  document.getElementById('storyAct').textContent = ch.act;
  document.getElementById('tidePill').textContent = ch.tideLabel;
  document.getElementById('storyTitle').textContent = ch.title;
  document.getElementById('storyDesc').textContent = ch.desc;
  document.getElementById('storyNote').textContent = ch.note;
  document.querySelectorAll('.act-btn').forEach((b) => b.classList.toggle('active', Number(b.dataset.act) === idx));
  camGoal.x = ch.cam.x; camGoal.z = ch.cam.z; camGoal.dist = ch.cam.dist; camGoal.active = true;
}

// Cập nhật hoạt ảnh thủy triều, chiến thuyền, sóng, lửa và tên lửa mỗi bước đồng hồ cố định
H.onStep((t, dt) => {
  const ch = CHAPTERS[currentAct];
  const lerpK = Math.min(1, dt * 2.4);

  // 1. Mực nước vải triều dâng / triều rút + sóng vải trôi
  curTideY += (ch.tideY - curTideY) * lerpK;
  curTideOp += (ch.tideOpacity - curTideOp) * lerpK;
  tideMesh.position.y = curTideY + Math.sin(t * 1.4) * 0.04;
  tideMesh.material.opacity = curTideOp;
  tideTex.offset.y = (tideTex.offset.y + dt * 0.045) % 1;
  tideNormal.offset.y = tideTex.offset.y;

  for (const w of waveCards) {
    w.handle.group.position.y = Math.max(0, curTideY - 0.15) + Math.sin(t * 2.1 + w.phase) * 0.06;
    w.handle.group.position.x = w.baseX + Math.sin(t * 0.9 + w.phase) * 0.25;
  }

  // 2. Di chuyển & độ nghiêng chiến thuyền Nam Hán
  for (const s of hanShips) {
    const [tx, tz, tyaw] = s.cfg.act[currentAct];
    const p = s.handle.group.position;
    p.x += (tx - p.x) * lerpK;
    p.z += (tz - p.z) * lerpK;
    p.y = Math.max(0, curTideY - (currentAct === 2 ? 0.22 : 0.12)) + Math.sin(t * 1.8 + s.phase) * 0.07;
    s.handle.group.rotation.y += (tyaw - s.handle.group.rotation.y) * lerpK;
    const goalTilt = currentAct === 2 ? s.cfg.tilt3 + Math.sin(t * 2.6 + s.phase) * 0.03 : Math.sin(t * 1.4 + s.phase) * 0.035;
    s.shipNode.rotation.z += (goalTilt - s.shipNode.rotation.z) * lerpK;

    // Lửa thêu chỉ bùng lên ở Hồi III
    const flameGoal = currentAct === 2 ? 0.95 + Math.sin(t * 9 + s.phase) * 0.14 : 0.001;
    const fs = s.flameCard.scale.x + (flameGoal - s.flameCard.scale.x) * Math.min(1, dt * 5);
    s.flameCard.scale.setScalar(fs);
    s.flameCard.visible = fs > 0.02;
  }

  // 3. Thuyền nhẹ quân Đại Việt di chuyển nhịp nhàng theo từng hồi
  for (const b of vietBoats) {
    const [tx, tz, tyaw] = b.cfg.act[currentAct];
    const p = b.handle.group.position;
    p.x += (tx - p.x) * lerpK;
    p.z += (tz - p.z) * lerpK;
    p.y = Math.max(0, curTideY - 0.08) + Math.sin(t * 2.4 + b.phase) * 0.05;
    b.handle.group.rotation.y += (tyaw - b.handle.group.rotation.y) * lerpK;
  }

  // 4. Tên lửa vải thêu bay vồng từ hai bờ ở Hồi III
  for (const a of fireArrows) {
    if (currentAct !== 2) {
      a.mesh.visible = false;
      continue;
    }
    a.mesh.visible = true;
    const u = ((t * a.speed + a.phase) % 1);
    const dst = a.targetShip.handle.group.position;
    const x = a.start.x + (dst.x - a.start.x) * u;
    const z = a.start.z + (dst.z - a.start.z) * u;
    const y = a.start.y + (dst.y + 1.4 - a.start.y) * u + Math.sin(u * Math.PI) * 6.5;
    a.mesh.position.set(x, y, z);
    a.mesh.lookAt(H.camera.position);
    a.mesh.rotation.z = Math.atan2((dst.y + 1.4 - a.start.y) + Math.cos(u * Math.PI) * 6.5 * Math.PI, dst.x - a.start.x);
  }

  // 5. Chuyển góc camera mượt khi chọn Hồi hoặc Điểm nhấn
  if (camGoal.active) {
    H.target.x += (camGoal.x - H.target.x) * Math.min(1, dt * 3.5);
    H.target.z += (camGoal.z - H.target.z) * Math.min(1, dt * 3.5);
    H.view.dist += (camGoal.dist - H.view.dist) * Math.min(1, dt * 3.5);
    if (Math.hypot(camGoal.x - H.target.x, camGoal.z - H.target.z) < 0.08 && Math.abs(camGoal.dist - H.view.dist) < 0.15) {
      camGoal.active = false;
    }
  }
});

// ---- 8. Gắn sự kiện UI & Bắt đầu ----------------------------------------------------------------------------------
H.start();
setAct(0);

document.querySelectorAll('.act-btn').forEach((btn) => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    setAct(Number(btn.dataset.act));
  });
});

document.querySelectorAll('.spot-btn').forEach((btn) => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const sp = SPOTS[btn.dataset.spot];
    if (!sp) return;
    camGoal.x = sp.x; camGoal.z = sp.z; camGoal.dist = sp.dist; camGoal.active = true;
    document.querySelectorAll('.spot-btn').forEach((b) => b.classList.toggle('active', b === btn));
  });
});

document.getElementById('btnFold').addEventListener('click', (e) => {
  e.stopPropagation();
  window.__papercraft?.toggle();
});

document.getElementById('btnStory').addEventListener('click', (e) => {
  e.stopPropagation();
  document.getElementById('storyCard').classList.toggle('collapsed');
});

const moodOrder = [
  { key: 'day', label: 'Nắng chiều' },
  { key: 'golden', label: 'Hoàng hôn' },
  { key: 'night', label: 'Đêm phục kích' },
];
let moodIdx = 0;
document.getElementById('btnMood').addEventListener('click', (e) => {
  e.stopPropagation();
  moodIdx = (moodIdx + 1) % moodOrder.length;
  const u = new URL(location.href);
  u.searchParams.set('mood', moodOrder[moodIdx].key);
  location.href = u.toString();
});
const curMoodParam = new URLSearchParams(location.search).get('mood') || 'day';
const foundMood = moodOrder.findIndex((m) => m.key === curMoodParam);
if (foundMood >= 0) {
  moodIdx = foundMood;
  document.getElementById('btnMood').textContent = moodOrder[moodIdx].label;
}

window.addEventListener('keydown', (e) => {
  if (e.key === '1') setAct(0);
  if (e.key === '2') setAct(1);
  if (e.key === '3') setAct(2);
});
