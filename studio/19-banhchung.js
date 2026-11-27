// 19-banhchung.js — Interactive 3D Felt Bánh Chưng Wrapping Mini-Game + Steaming Pot & Tết Voucher Reward
import * as THREE from 'three';
import { makeCard, boxFold, paperMaterial } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from './harness.js';
import { feltTextures, stitchPoly, mountStudioNav } from './materials.js';

mountStudioNav('19');

const C = {
  yard: '#d6be98', tray: '#e8d5ae', leaf: '#3f7c3b', rice: '#faf6eb', bean: '#e8c452', pork: '#c8584e', bamboo: '#f0dfad',
};

const H = createHarness({
  ground: C.yard,
  stock: '#f7f0e2',
  view: { pitch: 45, dist: 46, target: [0, 1.5, -1], fov: 26 },
  bounds: { x0: -52, x1: 52, z0: -46, z1: 36 },
  lens: { blur: 9, band: 0.54 },
  light: { key: '#ffe2b6', keyIntensity: 3.1, leak: '#78502e' },
  makeTextures: (r, stock) => feltTextures(r, stock, { seed: 191 }),
});

const popup = (pts, paint, o = {}) => H.popup(pts, paint, { thickness: 0.12, edgeWidth: 0.05, ...o });

// Printed Tet courtyard & woven bamboo tray in center
H.printGround(({ g, ppu, X, Z, torn }) => {
  torn([[-26, -15], [26, -15], [26, 15], [-26, 15]], '#ccb188', 'rgba(246,236,216,0.6)');
  const tray = Array.from({ length: 32 }, (_, i) => { const a = (i / 32) * Math.PI * 2; return [Math.cos(a) * 9.5, Math.sin(a) * 7.5]; });
  torn(tray, C.tray, 'rgba(130,90,48,0.6)');
  g.save();
  g.strokeStyle = 'rgba(140, 96, 48, 0.32)'; g.lineWidth = 2; g.setLineDash([8, 6]);
  g.beginPath(); g.arc(X(0), Z(0), 7.8 * ppu, 0, Math.PI * 2); g.stroke();
  g.restore();
}, { ppu: 22, seed: 191 });

// 1. Steaming Pot for Boiling Bánh Chưng (Back-Left: [-9.5, -5.5])
const potNode = boxFold({
  w: 5.0, d: 5.0, wallH: 3.6, roofH: 0.6, overhang: 0.25, paper: H.paper, seed: 19,
  paints: {
    front: (P) => { P.gradient('#8c969e', '#58626b', 0.4); },
    side: (P) => P.fill('#6e7880'),
    roof: (P) => P.fill('#9aa4ac'),
  },
});
popup(null, null, { node: potNode, height: 4.3, x: -9.5, z: -5.5, sway: 0 });
// Cozy campfire embers under the pot
const firePts = [[-1.2, 0], [1.2, 0], [0.8, 1.4], [0, 2.0], [-0.8, 1.4]];
const fireH = popup(firePts, (P) => {
  P.gradient('#f2a535', '#cf3b20', 0.35);
  P.glow((g) => { g.fillStyle = '#ffe078'; g.beginPath(); g.arc(0, 0.85, 0.65, 0, Math.PI * 2); g.fill(); });
}, { x: -9.5, z: -2.6, sway: 0.5 });
H.glowing(fireH.group);

// 2. Red Tet Lanterns on the courtyard corners
const lantPts = [[-0.1, 0], [0.1, 0], [0.1, 2.2], [1.1, 2.6], [1.25, 3.6], [0, 4.4], [-1.25, 3.6], [-1.1, 2.6], [-0.1, 2.2]];
const lantMat = H.printed(lantPts, (P) => {
  P.gradient('#df3929', '#a62015', 0.4);
  P.glow((g) => { g.fillStyle = '#ffd55a'; g.beginPath(); g.arc(0, 3.3, 0.55, 0, Math.PI * 2); g.fill(); });
  P.draw(() => stitchPoly(P.g, lantPts, { color: '#f2c854', width: 0.05, inset: 0.1 }));
}, { res: 0.95 });
popup(lantPts, null, { materials: lantMat, x: 10.5, z: -5.5, cross: true, sway: 0.4 });

// 3. Centerpiece 5-Layer Interactive Bánh Chưng Stack on the Bamboo Tray (x=0, z=0)
function flatLayer(w, d, col, yPos, drawExtra) {
  const pts = [[-w / 2, 0], [w / 2, 0], [w / 2, d], [-w / 2, d]];
  const card = makeCard(pts, {
    ...H.cardOpts(0, 0, 1, null, 1.05),
    paint: (P) => {
      P.fill(col);
      if (drawExtra) P.draw(() => drawExtra(P.g));
      P.draw(() => stitchPoly(P.g, pts, { color: '#fff4da', width: 0.05, inset: 0.1, skipBottom: false }));
    },
  });
  card.rotation.x = -Math.PI / 2;
  card.position.set(0, yPos, d / 2);
  card.visible = false;
  H.scene.add(card);
  return card;
}

const layerLeaf = flatLayer(7.2, 7.2, C.leaf, 0.25, (g) => {
  g.strokeStyle = '#6da65d'; g.lineWidth = 0.08;
  g.beginPath(); g.moveTo(-3.4, 3.6); g.lineTo(3.4, 3.6); g.moveTo(0, 0.2); g.lineTo(0, 7.0); g.stroke();
});
const layerRice = flatLayer(5.4, 5.4, C.rice, 0.48, (g) => {
  g.fillStyle = '#e8dfc4';
  for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(-2 + (i * 0.9) % 4, 0.8 + (i * 1.1) % 3.8, 0.14, 0, Math.PI * 2); g.fill(); }
});
const layerBean = flatLayer(4.0, 4.0, C.bean, 0.72);
const layerPork = flatLayer(2.6, 2.2, C.pork, 0.96, (g) => {
  g.fillStyle = '#fae8dc'; g.fillRect(-1.1, 0.65, 2.2, 0.32); g.fillRect(-1.1, 1.35, 2.2, 0.28);
});

// Layer 5: Finished Folded Square Bánh Chưng tied with bamboo strings
const wrappedBox = boxFold({
  w: 4.8, d: 4.8, wallH: 1.9, roofH: 0.12, overhang: 0.05, paper: H.paper, seed: 55,
  paints: {
    front: (P) => { P.fill(C.leaf); P.draw(() => { P.g.strokeStyle = C.bamboo; P.g.lineWidth = 0.22; P.g.beginPath(); P.g.moveTo(-0.8, 0); P.g.lineTo(-0.8, 1.9); P.g.moveTo(0.8, 0); P.g.lineTo(0.8, 1.9); P.g.stroke(); }); },
    side: (P) => P.fill('#336630'),
    roof: (P) => { P.fill('#4b8c46'); P.draw(() => { P.g.strokeStyle = C.bamboo; P.g.lineWidth = 0.24; P.g.beginPath(); P.g.moveTo(-2.4, -0.8); P.g.lineTo(2.4, -0.8); P.g.moveTo(-2.4, 0.8); P.g.lineTo(2.4, 0.8); P.g.moveTo(-0.8, -2.4); P.g.lineTo(-0.8, 2.4); P.g.moveTo(0.8, -2.4); P.g.lineTo(0.8, 2.4); P.g.stroke(); }); },
  },
});
const wrappedHandle = popup(null, null, { node: wrappedBox, height: 2.0, x: 0, z: 0, sway: 0 });
wrappedHandle.group.visible = false;

const layers = [layerLeaf, layerRice, layerBean, layerPork];

// Confetti burst
const sparks = [];
const sparkGeo = new THREE.PlaneGeometry(0.45, 0.45);
function confetti() {
  for (let i = 0; i < 32; i++) {
    const col = ['#ffd648', '#eb4b3b', '#4d9a54', '#fff5cc'][i % 4];
    const m = new THREE.Mesh(sparkGeo, paperMaterial({ color: col, emissive: col, emissiveIntensity: 0.8, side: THREE.DoubleSide }));
    m.position.set(0, 3.2, 0); H.scene.add(m);
    const a = Math.random() * Math.PI * 2, sp = 3.5 + Math.random() * 5;
    sparks.push({ m, vx: Math.cos(a) * sp, vy: 4 + Math.random() * 4, vz: Math.sin(a) * sp, life: 1.7 });
  }
}

// Rising steam from the boiling pot + floating petals
const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 191, wind: [0.35, 0.15], box: { w: 36, d: 28, h: 11 } });
life.puffs({ at: [[-9.5, 4.2, -5.5]], perEmitter: 5, colors: ['#fff6e4', '#e8dec8'] });
life.fallers({ count: 14, colors: ['#ffd55a', '#f7dce0', C.bamboo] });

const STEP_NAMES = ['1. Lá Dong', '2. Gạo Nếp', '3. Đậu Xanh', '4. Thịt Ba Chỉ', '5. Buộc Lạt', 'Hoàn Thành!'];
let curStep = 0;

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2200);
}

function addIngredient(n) {
  if (curStep >= 5) return;
  if (n !== curStep + 1) {
    showToast(`Hãy chọn đúng thứ tự bước ${curStep + 1}: ${STEP_NAMES[curStep]}!`);
    return;
  }
  curStep = n;
  document.getElementById('bcProg').textContent = `${curStep} / 5`;
  document.getElementById('bcNext').textContent = STEP_NAMES[curStep];
  document.querySelectorAll('[data-ing]').forEach((b) => {
    if (Number(b.dataset.ing) <= curStep) b.classList.add('active');
  });

  if (curStep <= 4) {
    layers[curStep - 1].visible = true;
    showToast(`Đã xếp ${STEP_NAMES[curStep - 1]}!`);
  } else {
    layers.forEach((l) => { l.visible = false; });
    wrappedHandle.group.visible = true;
    wrappedHandle.reset(0);
    wrappedHandle.setOpen(true, 0);
    confetti();
    document.getElementById('bcTitle').textContent = 'Bánh Chưng Vuông Hoàn Hảo!';
    document.getElementById('bcDesc').textContent = 'Chúc mừng bạn đã gói thành công chiếc bánh chưng vuông vắn! Nhận ngay mã lộc giảm giá 25% cho mùa Tết.';
    document.getElementById('voucherWin').classList.add('open');
    showToast('🎉 Gói bánh chưng thành công! Đã mở khóa Voucher TET2027!');
  }
}

function resetGame() {
  curStep = 0;
  layers.forEach((l) => { l.visible = false; });
  wrappedHandle.group.visible = false;
  document.getElementById('bcTitle').textContent = 'Gói Bánh Chưng Chuẩn Vị Tết';
  document.getElementById('bcDesc').textContent = 'Bấm chọn đủ 5 nguyên liệu theo đúng thứ tự từ ngoài vào trong (1 → 5) trên mẹt tre để gói xong chiếc bánh chưng vuông và nhận Voucher Tết!';
  document.getElementById('bcProg').textContent = '0 / 5';
  document.getElementById('bcNext').textContent = STEP_NAMES[0];
  document.getElementById('voucherWin').classList.remove('open');
  document.querySelectorAll('[data-ing]').forEach((b) => b.classList.remove('active'));
}

H.onStep((t, dt) => {
  life.update(dt, H.target);
  for (let i = sparks.length - 1; i >= 0; i--) {
    const s = sparks[i]; s.vy -= 9.5 * dt;
    s.m.position.x += s.vx * dt; s.m.position.y += s.vy * dt; s.m.position.z += s.vz * dt;
    s.m.rotation.x += 5 * dt; s.m.rotation.z += 4 * dt; s.life -= dt;
    if (s.life <= 0) { H.scene.remove(s.m); sparks.splice(i, 1); }
  }
});

H.start();

document.querySelector('.hud-card').addEventListener('pointerdown', (e) => e.stopPropagation());
document.querySelector('.dock').addEventListener('pointerdown', (e) => e.stopPropagation());
document.querySelectorAll('[data-ing]').forEach((b) => b.addEventListener('click', (e) => {
  e.stopPropagation();
  addIngredient(Number(b.dataset.ing));
}));
document.getElementById('btnResetBc').addEventListener('click', (e) => { e.stopPropagation(); resetGame(); });
document.getElementById('btnCopyTet').addEventListener('click', (e) => {
  e.stopPropagation();
  navigator.clipboard?.writeText('TET2027').catch(() => {});
  showToast('Đã lưu mã ưu đãi TET2027 (-25%)!');
});
