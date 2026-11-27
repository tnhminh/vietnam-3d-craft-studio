// 14-lixi.js — 3D Pop-Up Lì Xì & Golden Apricot Blossom Fortune Picking (Red Brocade Silk & Gold Foil)
import * as THREE from 'three';
import { paperMaterial } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from './harness.js';
import { silkBrocadeTextures, stitchPoly, applique, mountStudioNav } from './materials.js';

mountStudioNav('14');

const Q = new URLSearchParams(location.search);
if (Q.get('from')) {
  document.getElementById('inSender').value = Q.get('from');
  document.getElementById('lixiIntro').textContent = `${Q.get('from')} gửi bạn 1 bao lì xì 3D! Bấm Hái Lộc trên cây mai vàng để mở quẻ đầu xuân.`;
}

const C = { red: '#c43225', gold: '#f0be42', cream: '#faf1de', wood: '#5e351c' };

const H = createHarness({
  ground: '#a82c22',
  stock: '#f9f1e2',
  view: { pitch: 40, dist: 48, target: [0, 3.2, -1], fov: 26 },
  bounds: { x0: -52, x1: 52, z0: -46, z1: 36 },
  lens: { blur: 9, band: 0.52 },
  light: { key: '#ffe4b2', keyIntensity: 3.2, leak: '#752018' },
  makeTextures: (r, stock) => silkBrocadeTextures(r, stock, { seed: 141 }),
});

const popup = (pts, paint, o = {}) => H.popup(pts, paint, { thickness: 0.12, edgeWidth: 0.05, ...o });

H.printGround(({ g, ppu, X, Z, torn }) => {
  torn([[-24, -15], [24, -15], [24, 15], [-24, 15]], '#f6ead2', 'rgba(240,190,66,0.85)');
  const mat = Array.from({ length: 32 }, (_, i) => { const a = (i / 32) * Math.PI * 2; return [Math.cos(a) * 11, -1 + Math.sin(a) * 9]; });
  torn(mat, '#c9382a', 'rgba(240,190,66,0.9)');
  g.save();
  g.strokeStyle = C.gold; g.lineWidth = 3; g.setLineDash([12, 8]);
  g.strokeRect(X(-22), Z(-13), 44 * ppu, 26 * ppu);
  g.restore();
}, { ppu: 22, seed: 141 });

// 1. Centerpiece Giant Golden Apricot Tree (Cây Mai Vàng)
const maiPts = [[-0.65, 0], [0.65, 0], [0.85, 2.8], [4.8, 4.2], [5.4, 7.2], [3.0, 9.6], [0, 10.4], [-3.2, 9.4], [-5.4, 7.0], [-4.6, 4.0], [-0.85, 2.8]];
popup(maiPts, (P) => {
  const { g } = P;
  P.gradient('#f8d85c', '#d69620', 0.45);
  P.draw(() => {
    g.fillStyle = C.wood; g.fillRect(-0.7, 0, 1.4, 3.6);
    g.strokeStyle = C.wood; g.lineWidth = 0.28;
    g.beginPath(); g.moveTo(0, 3.0); g.lineTo(-3.2, 6.6); g.moveTo(0, 3.4); g.lineTo(3.4, 6.8); g.moveTo(0, 3.6); g.lineTo(0, 8.6); g.stroke();
    for (let i = 0; i < 32; i++) {
      const a = i * 1.7, r = 1.0 + (i % 6) * 0.72, fx = Math.cos(a) * r, fy = 6.5 + Math.sin(a) * r * 0.68;
      g.fillStyle = i % 3 === 0 ? '#fff5b8' : '#ffd238';
      g.beginPath(); g.arc(fx, fy, 0.36, 0, Math.PI * 2); g.fill();
      g.fillStyle = C.red; g.beginPath(); g.arc(fx, fy, 0.09, 0, Math.PI * 2); g.fill();
    }
    stitchPoly(g, maiPts, { color: '#fff6d8', width: 0.055, inset: 0.14 });
  });
}, { x: 0, z: -3.2, cross: true, sway: 0.28 });

// 2. Six Interactive Red Brocade Lì Xì Envelopes surrounding the tree
const envPts = [[-1.0, 0], [1.0, 0], [1.0, 2.9], [0, 3.4], [-1.0, 2.9]];
const envMat = H.printed(envPts, (P) => {
  const { g } = P;
  P.gradient('#df3929', '#a62015', 0.4);
  applique(P, (gg) => { gg.beginPath(); gg.arc(0, 1.55, 0.56, 0, Math.PI * 2); }, C.gold, { stitch: '#fff6d4', stitchWidth: 0.035 });
  P.draw(() => {
    g.strokeStyle = C.gold; g.lineWidth = 0.06;
    g.beginPath(); g.moveTo(-0.95, 2.8); g.lineTo(0, 2.25); g.lineTo(0.95, 2.8); g.stroke();
    stitchPoly(g, envPts, { color: C.gold, width: 0.048, inset: 0.09 });
  });
}, { res: 1.0 });

const envCoords = [[-7.2, -1.5, 0.3], [-4.5, 3.2, 0.18], [-1.5, 4.8, 0.06], [1.8, 4.8, -0.06], [4.8, 3.2, -0.18], [7.2, -1.5, -0.3]];
const envelopes = envCoords.map(([x, z, yaw]) => ({
  handle: popup(envPts, null, { materials: envMat, x, z, yaw, sway: 0.5 }),
  popT: 0,
}));

// Fireworks burst
const sparks = [];
const sparkGeo = new THREE.PlaneGeometry(0.45, 0.45);
const sparkCols = ['#ffd648', '#eb4b3b', '#fff5cc', '#ff8e42'];
function burst(cx = 0, cy = 6.5, cz = 0) {
  for (let i = 0; i < 34; i++) {
    const m = new THREE.Mesh(sparkGeo, paperMaterial({ color: sparkCols[i % sparkCols.length], emissive: sparkCols[i % sparkCols.length], emissiveIntensity: 0.85, side: THREE.DoubleSide }));
    m.position.set(cx, cy, cz); H.scene.add(m);
    const a = Math.random() * Math.PI * 2, el = (Math.random() - 0.25) * Math.PI, sp = 4 + Math.random() * 5.5;
    sparks.push({ m, vx: Math.cos(a) * Math.cos(el) * sp, vy: Math.sin(el) * sp + 3.5, vz: Math.sin(a) * Math.cos(el) * sp, life: 1.7 });
  }
}

const FORTUNES = [
  { money: '🧧 Lộc 88.888đ • Quẻ Đại Cát', poem: '"Phát tài phát lộc quanh năm — Vạn sự hanh thông, mọi điều như ý!"' },
  { money: '🧧 Lộc 168.000đ • Quẻ Nhất Lộc Phát', poem: '"Công danh thăng tiến rực rỡ — Quý nhân phù trợ, nhà nhà bình an!"' },
  { money: '🧧 Lộc 268.000đ • Quẻ Song Hỷ Lâm Môn', poem: '"Tình duyên viên mãn sum vầy — Xuân sang rạng rỡ nụ cười an khang!"' },
  { money: '🧧 Lộc 500.000đ • Quẻ Phú Quý Trường Xuân', poem: '"Tiền vô như nước sông Đà — Tiền ra nhỏ giọt như cà phê phin!"' },
  { money: '🧧 Lộc 99.999đ • Quẻ Trường Thọ Bình An', poem: '"Sức khỏe dồi dào tựa núi cao — Gia đạo êm ấm, hạnh phúc tràn đầy!"' },
  { money: '🧧 Lộc 202.700đ • Quẻ Mã Đáo Thành Công', poem: '"Khởi đầu năm mới bứt phá — Ý tưởng nở hoa, sự nghiệp bay cao!"' },
];

function pickEnvelope(idx) {
  const f = FORTUNES[idx % FORTUNES.length];
  document.getElementById('luckMoney').textContent = f.money;
  document.getElementById('luckPoem').textContent = f.poem;
  document.querySelectorAll('[data-env]').forEach((b) => b.classList.toggle('active', Number(b.dataset.env) === idx));
  const env = envelopes[idx];
  env.popT = 1.0;
  const p = env.handle.group.position;
  burst(p.x, 4.5, p.z);
}

const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 141, wind: [0.35, 0.15], box: { w: 36, d: 28, h: 12 } });
life.fallers({ count: 22, colors: ['#ffd548', '#fff4c4', '#e34836'] });
life.motes({ count: 20, color: '#ffe078' });

H.onStep((t, dt) => {
  life.update(dt, H.target);
  for (const e of envelopes) {
    if (e.popT > 0) {
      e.popT = Math.max(0, e.popT - dt * 2.2);
      e.handle.group.position.y = Math.sin(e.popT * Math.PI) * 1.8;
    }
  }
  for (let i = sparks.length - 1; i >= 0; i--) {
    const s = sparks[i]; s.vy -= 9.5 * dt;
    s.m.position.x += s.vx * dt; s.m.position.y += s.vy * dt; s.m.position.z += s.vz * dt;
    s.m.rotation.x += 5 * dt; s.m.rotation.z += 4 * dt; s.life -= dt;
    s.m.scale.setScalar(Math.max(0.01, s.life / 1.7));
    if (s.life <= 0) { H.scene.remove(s.m); sparks.splice(i, 1); }
  }
});

H.start();

document.querySelector('.hud-card').addEventListener('pointerdown', (e) => e.stopPropagation());
document.querySelector('.dock').addEventListener('pointerdown', (e) => e.stopPropagation());
document.getElementById('btnPickLuck').addEventListener('click', (e) => {
  e.stopPropagation();
  pickEnvelope(Math.floor(Math.random() * envelopes.length));
});
document.querySelectorAll('[data-env]').forEach((b) => b.addEventListener('click', (e) => {
  e.stopPropagation();
  pickEnvelope(Number(b.dataset.env));
}));
document.getElementById('btnShareLixi').addEventListener('click', (e) => {
  e.stopPropagation();
  const u = new URL(location.href);
  u.searchParams.set('from', document.getElementById('inSender').value.trim() || 'Bạn thân');
  history.replaceState(null, '', u.toString());
  navigator.clipboard?.writeText(u.toString()).catch(() => {});
  const t = document.getElementById('toast');
  t.textContent = 'Đã tạo & sao chép link lì xì 3D gửi Zalo!'; t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2300);
});
