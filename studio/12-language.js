// 12-language.js — Interactive 3D Felt Room Language Learning (EN / JA / KO + Web Speech Pronunciation)
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { boxFold } from 'papercraft/lib/paperkit-3d.js';
import { createHarness } from './harness.js';
import { feltTextures, stitchPoly, applique, mountStudioNav } from './materials.js';

mountStudioNav('12');

const C = {
  floor: '#e7d8c0', rug: '#d67c63', wood: '#b88454', sage: '#6b9662', cream: '#faf4e8', blue: '#699fb5', cat: '#e09a4a',
};

const H = createHarness({
  ground: C.floor,
  stock: '#f7f1e6',
  view: { pitch: 44, dist: 48, target: [0, 2.0, -1], fov: 26 },
  bounds: { x0: -50, x1: 50, z0: -44, z1: 36 },
  lens: { blur: 9, band: 0.52 },
  light: { key: '#ffe8c8', keyIntensity: 3.1, leak: '#7c5f48' },
  makeTextures: (r, stock) => feltTextures(r, stock, { seed: 121 }),
});

const popup = (pts, paint, o = {}) => H.popup(pts, paint, { thickness: 0.12, edgeWidth: 0.05, ...o });

// Cozy stitched felt living room floor & round braided rug
H.printGround(({ g, ppu, X, Z, torn }) => {
  const rug = Array.from({ length: 30 }, (_, i) => { const a = (i / 30) * Math.PI * 2; return [Math.cos(a) * 11.5, 0.5 + Math.sin(a) * 8.5]; });
  torn(rug, P2.rgba(C.rug, 0.78), 'rgba(250,244,232,0.8)');
  g.save();
  g.strokeStyle = 'rgba(250,244,232,0.72)'; g.lineWidth = 2.5; g.setLineDash([10, 7]);
  g.beginPath(); g.ellipse(X(0), Z(0.5), 9.6 * ppu, 7.0 * ppu, 0, 0, Math.PI * 2); g.stroke();
  g.restore();
}, { ppu: 22, seed: 121 });

const objs = {};

// 1. Bookshelf (Back-Left)
const shelf = boxFold({
  w: 5.0, d: 2.2, wallH: 6.2, roofH: 0.25, overhang: 0.1, paper: H.paper, seed: 12,
  paints: {
    front: (P) => {
      const { g } = P; P.fill(C.wood);
      const cols = ['#d45242', '#3a7c8c', '#e6b244', '#638c5a', '#7c568c'];
      for (let r = 0; r < 3; r++) {
        g.fillStyle = '#754d2b'; g.fillRect(-2.2, 0.8 + r * 1.75, 4.4, 0.2);
        for (let b = 0; b < 6; b++) {
          g.fillStyle = cols[(r * 3 + b) % cols.length];
          g.fillRect(-2.0 + b * 0.68, 1.0 + r * 1.75, 0.55, 1.15 + (b % 2) * 0.2);
        }
      }
    },
    side: (P) => P.fill('#9c6e42'),
    roof: (P) => P.fill('#cfa072'),
  },
});
objs.bookshelf = popup(null, null, { node: shelf, height: 6.4, x: -7.5, z: -6.5, yaw: 0.22, sway: 0 });

// 2. Cozy Reading Lamp (Right)
const lampPts = [[-1.1, 0], [1.1, 0], [0.22, 0.45], [0.22, 3.6], [1.85, 3.6], [1.2, 5.6], [-1.2, 5.6], [-1.85, 3.6], [-0.22, 3.6], [-0.22, 0.45]];
objs.lamp = popup(lampPts, (P) => {
  const { g } = P; P.fill('#45362a');
  applique(P, (gg) => { gg.beginPath(); gg.moveTo(-1.85, 3.6); gg.lineTo(1.85, 3.6); gg.lineTo(1.2, 5.6); gg.lineTo(-1.2, 5.6); gg.closePath(); }, '#f2c356', { stitch: '#fff6dc' });
  P.glow((gg) => { gg.fillStyle = '#ffe588'; gg.fillRect(-1.1, 3.8, 2.2, 1.5); });
}, { x: 7.8, z: -4.2, cross: true, sway: 0.15 });
H.glowing(objs.lamp.group);

// 3. Felt Orange Cat sitting on the rug (Center)
const catPts = [[-1.3, 0], [1.3, 0], [1.45, 1.5], [1.05, 2.4], [1.15, 3.25], [0.5, 2.75], [-0.5, 2.75], [-1.15, 3.25], [-1.05, 2.4], [-1.45, 1.5]];
objs.cat = popup(catPts, (P) => {
  const { g } = P; P.gradient('#eda958', C.cat, 0.4);
  P.draw(() => {
    g.fillStyle = '#2d2016'; g.beginPath(); g.arc(-0.42, 2.1, 0.12, 0, Math.PI * 2); g.arc(0.42, 2.1, 0.12, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#d46262'; g.beginPath(); g.arc(0, 1.82, 0.1, 0, Math.PI * 2); g.fill();
    stitchPoly(g, catPts, { color: '#fff5e0', width: 0.05, inset: 0.1 });
  });
}, { x: 0.2, z: 2.2, sway: 0.35 });

// 4. Potted Felt Monstera Plant (Left-Front)
const plantPts = [[-1.1, 0], [1.1, 0], [1.25, 1.5], [2.4, 3.2], [1.2, 4.6], [0, 5.2], [-1.2, 4.6], [-2.4, 3.2], [-1.25, 1.5]];
objs.plant = popup(plantPts, (P) => {
  P.gradient('#78ab6d', C.sage, 0.45);
  P.draw(() => { P.g.fillStyle = '#c85e3e'; P.g.fillRect(-1.3, 0, 2.6, 1.55); stitchPoly(P.g, plantPts, { color: '#f6f0e0', width: 0.05, inset: 0.1 }); });
}, { x: -8.5, z: 3.2, cross: true, sway: 0.45 });

// 5. Sunny Felt Window Frame (Back-Center)
const winPts = [[-3.4, 0], [3.4, 0], [3.4, 6.2], [-3.4, 6.2]];
objs.window = popup(winPts, (P) => {
  const { g } = P; P.fill(C.cream);
  applique(P, (gg) => { gg.beginPath(); gg.rect(-2.8, 1.2, 5.6, 4.4); }, '#8dc6de', { stitch: '#ffffff' });
  P.draw(() => {
    g.fillStyle = '#ffe066'; g.beginPath(); g.arc(1.2, 4.2, 0.72, 0, Math.PI * 2); g.fill();
    g.fillStyle = C.cream; g.fillRect(-0.18, 1.1, 0.36, 4.6); g.fillRect(-2.9, 3.25, 5.8, 0.36);
    stitchPoly(g, winPts, { color: '#b89f82', width: 0.05, inset: 0.1 });
  });
}, { x: 0.5, z: -9.0, sway: 0 });

const VOCAB = {
  bookshelf: {
    cam: { x: -7.5, z: -6.5, dist: 30 },
    en: { w: 'Bookshelf', ipa: '/ˈbʊk.ʃelf/ • Giá sách', s: '"There are many storybooks on the bookshelf."', lang: 'en-US' },
    ja: { w: '本棚 (Hondana)', ipa: 'ほんだな • Giá sách', s: '「本棚にたくさん本があります。」', lang: 'ja-JP' },
    ko: { w: '책장 (Chaekjang)', ipa: '책장 • Giá sách', s: '"책장에 재미있는 책이 많아요."', lang: 'ko-KR' },
  },
  lamp: {
    cam: { x: 7.8, z: -4.2, dist: 28 },
    en: { w: 'Lamp', ipa: '/læmp/ • Đèn bàn', s: '"Please turn on the warm reading lamp."', lang: 'en-US' },
    ja: { w: 'ランプ (Ranpu)', ipa: 'らんぷ • Đèn bàn', s: '「暖かいランプをつけてください。」', lang: 'ja-JP' },
    ko: { w: '램프 (Raempeu)', ipa: '램프 • Đèn bàn', s: '"따뜻한 램프를 켜 주세요."', lang: 'ko-KR' },
  },
  cat: {
    cam: { x: 0.2, z: 2.2, dist: 26 },
    en: { w: 'Cat', ipa: '/kæt/ • Con mèo', s: '"The orange cat is sleeping on the rug."', lang: 'en-US' },
    ja: { w: '猫 (Neko)', ipa: 'ねこ • Con mèo', s: '「オレンジの猫がラグで寝ています。」', lang: 'ja-JP' },
    ko: { w: '고양이 (Goyangi)', ipa: '고양이 • Con mèo', s: '"주황색 고양이가 러그 위에서 자고 있어요."', lang: 'ko-KR' },
  },
  plant: {
    cam: { x: -8.5, z: 3.2, dist: 28 },
    en: { w: 'Plant', ipa: '/plɑːnt/ • Chậu cây', s: '"I water the green plant every morning."', lang: 'en-US' },
    ja: { w: '観葉植物 (Shokubutsu)', ipa: 'しょくぶつ • Chậu cây', s: '「毎朝、緑の植物に水をあげます。」', lang: 'ja-JP' },
    ko: { w: '화분 (Hwabun)', ipa: '화분 • Chậu cây', s: '"매일 아침 화분에 물을 줘요."', lang: 'ko-KR' },
  },
  window: {
    cam: { x: 0.5, z: -9.0, dist: 32 },
    en: { w: 'Window', ipa: '/ˈwɪn.dəʊ/ • Cửa sổ', s: '"Open the window to let the sunshine in!"', lang: 'en-US' },
    ja: { w: '窓 (Mado)', ipa: 'まど • Cửa sổ', s: '「窓を開けて太陽の光を入れましょう！」', lang: 'ja-JP' },
    ko: { w: '창문 (Changmun)', ipa: '창문 • Cửa sổ', s: '"창문을 열어 햇빛을 들여요!"', lang: 'ko-KR' },
  },
};

let curLang = 'en', curObj = 'bookshelf', camGoal = null, bounceObj = null, bounceT = 0;

function speakCurrent() {
  try {
    const v = VOCAB[curObj][curLang];
    window.speechSynthesis?.cancel();
    const u = new SpeechSynthesisUtterance(v.w.split(' (')[0]);
    u.lang = v.lang; u.rate = 0.92;
    window.speechSynthesis?.speak(u);
  } catch {}
}

function selectObj(key, speak = true) {
  curObj = key;
  const v = VOCAB[key][curLang];
  document.getElementById('vWord').textContent = v.w;
  document.getElementById('vIpa').textContent = v.ipa;
  document.getElementById('vSent').textContent = v.s;
  document.querySelectorAll('[data-obj]').forEach((b) => b.classList.toggle('active', b.dataset.obj === key));
  camGoal = { ...VOCAB[key].cam };
  bounceObj = objs[key]; bounceT = 1.0;
  if (speak) speakCurrent();
}

H.onStep((t, dt) => {
  if (camGoal) {
    const k = Math.min(1, dt * 4.2);
    H.target.x += (camGoal.x - H.target.x) * k;
    H.target.z += (camGoal.z - H.target.z) * k;
    H.view.dist += (camGoal.dist - H.view.dist) * k;
    if (Math.hypot(camGoal.x - H.target.x, camGoal.z - H.target.z) < 0.08 && Math.abs(camGoal.dist - H.view.dist) < 0.2) camGoal = null;
  }
  if (bounceObj && bounceT > 0) {
    bounceT = Math.max(0, bounceT - dt * 2.5);
    bounceObj.group.position.y = Math.sin(bounceT * Math.PI) * 1.1;
  }
});

H.start();
selectObj('bookshelf', false);

document.querySelectorAll('[data-lang]').forEach((b) => b.addEventListener('click', (e) => {
  e.stopPropagation();
  curLang = b.dataset.lang;
  document.querySelectorAll('[data-lang]').forEach((x) => x.classList.toggle('active', x === b));
  selectObj(curObj, true);
}));
document.querySelectorAll('[data-obj]').forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); selectObj(b.dataset.obj, true); }));
document.getElementById('btnSpeak').addEventListener('click', (e) => { e.stopPropagation(); speakCurrent(); });
