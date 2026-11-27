// hero-stage.js — Live Golden-Hour 3D Pop-Up Vietnamese Craft Diorama for the Studio Hero Stage
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import {
  makeCard, crossCard, boxFold, hinge, paperMaterial,
  paperLights, enableSoftShadows, PaperPost, PAPER_LIGHT,
} from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { silkBrocadeTextures, stitchPoly, applique } from './studio/materials.js';

export function mountHeroStage(container) {
  if (!container) return;

  const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.BasicShadowMap;
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#273a42');

  const camera = new THREE.PerspectiveCamera(27, 16 / 9, 4, 240);
  const target = new THREE.Vector3(2.2, 2.0, -1.5);
  const paper = silkBrocadeTextures(renderer, '#f7efe0', { seed: 2027 });

  // Printed Hero Ground Sheet (Indigo Stitched River + Cream Island Courtyard)
  const gCv = document.createElement('canvas'); gCv.width = 1600; gCv.height = 1100;
  const gg = gCv.getContext('2d');
  gg.fillStyle = '#d6c5a3'; gg.fillRect(0, 0, 1600, 1100);
  // Subtle moss banks
  gg.fillStyle = '#7e9164';
  gg.beginPath(); gg.ellipse(1050, 520, 620, 440, -0.12, 0, Math.PI * 2); gg.fill();
  // Curved indigo river across left-center
  gg.fillStyle = '#254e5e';
  gg.beginPath();
  gg.moveTo(0, 180); gg.bezierCurveTo(420, 220, 560, 740, 260, 1100);
  gg.lineTo(0, 1100); gg.closePath(); gg.fill();
  // Stitched gold river contour & Sashiko wave arcs
  gg.strokeStyle = 'rgba(244, 228, 190, 0.78)'; gg.lineWidth = 5; gg.setLineDash([18, 12]);
  gg.beginPath(); gg.moveTo(10, 185); gg.bezierCurveTo(425, 225, 565, 745, 265, 1100); gg.stroke();
  gg.setLineDash([]);
  gg.strokeStyle = 'rgba(242, 212, 148, 0.55)'; gg.lineWidth = 3;
  for (let y = 260; y < 1020; y += 95) {
    for (let x = 80; x < 380; x += 120) {
      gg.beginPath(); gg.arc(x + (y % 190 ? 45 : 0), y, 36, Math.PI * 1.15, Math.PI * 1.85); gg.stroke();
    }
  }
  gg.globalCompositeOperation = 'multiply';
  gg.fillStyle = gg.createPattern(paper.sheet, 'repeat');
  gg.fillRect(0, 0, 1600, 1100);

  const gTex = new THREE.CanvasTexture(gCv);
  gTex.colorSpace = THREE.SRGBColorSpace;
  const gMat = paperMaterial({ map: gTex, normalMap: paper.normalMap, normalScale: 0.8 });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 55), gMat);
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
  scene.add(ground);

  const hinges = [];
  const addPopup = (node, { x = 0, z = 0, yaw = 0, delay = 0.2, sway = 0.25 } = {}) => {
    const h = hinge(node, { at: new THREE.Vector3(x, 0, z), yaw, open: 0, delay });
    h.swayAmp = sway; h.x = x; h.z = z;
    h.set(1, delay);
    scene.add(h.group);
    hinges.push(h);
    return h;
  };

  // 1. Centerpiece Vietnamese Heritage Pavilion (Lacquer Red & Ivory Gold)
  const pav = boxFold({
    w: 7.4, d: 5.2, wallH: 4.2, roofH: 2.3, overhang: 0.55, paper, seed: 7,
    paints: {
      front: (P) => {
        P.gradient('#faf2e2', '#e6d8be', 0.35);
        applique(P, (g) => { g.beginPath(); g.rect(-2.4, 0, 4.8, 2.7); }, '#b83227', { stitch: '#f2c452' });
        P.glow((g) => { g.fillStyle = '#ffd56b'; g.fillRect(-2.0, 0.3, 1.6, 2.1); g.fillRect(0.4, 0.3, 1.6, 2.1); });
      },
      gable: (P) => P.fill('#efe4ce'),
      roof: (P) => { P.gradient('#c4392c', '#8a2219', 0.45); P.marks('scallop', { color: '#f2c452', alpha: 0.45, size: 0.14 }); },
    },
  });
  pav.traverse((o) => o.userData.setGlow?.(1.65));
  addPopup(pav, { x: 4.5, z: -2.2, yaw: -0.22, delay: 0.2, sway: 0 });

  // 2. Golden Apricot Blossom Trees flanking the pavilion
  const maiPts = [[-0.5, 0], [0.5, 0], [0.65, 2.3], [3.6, 3.6], [3.8, 6.2], [1.8, 7.8], [0, 8.4], [-1.8, 7.8], [-3.8, 6.2], [-3.6, 3.6], [-0.65, 2.3]];
  const maiMat = makeCard(maiPts, {
    paper, thickness: 0.11, edgeWidth: 0.05, pxPerUnit: 56, seed: 14,
    paint: (P) => {
      const { g } = P; P.gradient('#f8d558', '#d49420', 0.45);
      P.draw(() => {
        g.fillStyle = '#5c351c'; g.fillRect(-0.55, 0, 1.1, 2.9);
        for (let i = 0; i < 20; i++) {
          const a = i * 2.0, r = 0.75 + (i % 5) * 0.6;
          g.fillStyle = i % 2 === 0 ? '#fff4b0' : '#ffcf38';
          g.beginPath(); g.arc(Math.cos(a) * r, 5.4 + Math.sin(a) * r * 0.65, 0.3, 0, Math.PI * 2); g.fill();
        }
        stitchPoly(g, maiPts, { color: '#fff6d8', width: 0.055, inset: 0.12 });
      });
    },
  }).material;
  for (const [mx, mz, dly, sc] of [[-1.5, -5.8, 0.35, 1.05], [12.0, -3.5, 0.45, 0.95], [10.5, 4.2, 0.55, 0.85]]) {
    const cr = crossCard(maiPts, { paper, materials: maiMat, thickness: 0.11, edgeWidth: 0.05 });
    cr.scale.setScalar(sc);
    addPopup(cr, { x: mx, z: mz, yaw: mx * 0.1, delay: dly, sway: 0.35 });
  }

  // 3. Embroidered Vietnamese Sailboat on the Indigo River
  const boatPts = [[-2.4, 0.45], [-1.7, 0], [1.8, 0], [2.5, 0.5], [0.15, 0.5], [0.15, 4.8], [2.1, 1.0], [0.15, 1.0], [-0.12, 0.5]];
  const boatCard = makeCard(boatPts, {
    paper, thickness: 0.11, edgeWidth: 0.05, pxPerUnit: 56, seed: 22,
    paint: (P) => {
      P.fill('#faf2e0');
      applique(P, (g) => { g.beginPath(); g.rect(-2.3, 0, 4.7, 0.55); }, '#8c4e28', { stitch: '#f2c452' });
      P.draw(() => stitchPoly(P.g, boatPts, { color: '#c43628', width: 0.055, inset: 0.1 }));
    },
  });
  const boatH = addPopup(boatCard, { x: -11.5, z: 3.5, yaw: 0.42, delay: 0.5, sway: 0.4 });

  // 4. Glowing Red Lanterns along the courtyard
  const lantPts = [[-0.1, 0], [0.1, 0], [0.1, 2.1], [1.0, 2.5], [1.1, 3.4], [0, 4.1], [-1.1, 3.4], [-1.0, 2.5], [-0.1, 2.1]];
  const lantMat = makeCard(lantPts, {
    paper, thickness: 0.1, edgeWidth: 0.045, pxPerUnit: 56, seed: 33,
    paint: (P) => {
      P.gradient('#df3929', '#a62015', 0.4);
      P.glow((g) => { g.fillStyle = '#ffd55a'; g.beginPath(); g.arc(0, 3.1, 0.55, 0, Math.PI * 2); g.fill(); });
      P.draw(() => stitchPoly(P.g, lantPts, { color: '#f2c854', width: 0.05, inset: 0.1 }));
    },
  }).material;
  for (const [lx, lz, dly] of [[0.5, 2.8, 0.55], [7.8, 2.8, 0.65]]) {
    const lCr = crossCard(lantPts, { paper, materials: lantMat, thickness: 0.1 });
    lCr.traverse((o) => o.userData.setGlow?.(2.0));
    addPopup(lCr, { x: lx, z: lz, delay: dly, sway: 0.45 });
  }

  // Golden-Hour Warm Lighting & Miniature Post-Processing
  const lights = paperLights(scene, {
    key: '#ffd6a0', keyIntensity: 3.2, keyDir: [-0.82, 0.62, 0.55],
    fill: '#b8c4e0', fillIntensity: 0.85, sky: '#ffdfb8', ground: '#5e4c3b', skyIntensity: 0.48,
    target, shadowExtent: 28, mapSize: 2048, distance: 68,
  });
  PAPER_LIGHT.leak.value.set('#6e3d28');
  enableSoftShadows(lights.key, { softness: 0.26, maxPenumbra: 1.2 });

  const post = new PaperPost(renderer, scene, camera, {
    haze: '#c9a67a', hazeStart: 30, hazeEnd: 92, hazeAmount: 0.34,
    focusBand: 0.36, ramp: 0.3, maxBlur: 12,
    exposure: 0.9, contrast: 1.18, saturation: 1.04, sharpen: 0.22, grain: 0.022, vignette: 0.12,
    vignetteColor: '#1a242b',
  });
  post.focus.copy(target);

  const life = createLife({ scene, camera, heroHeight: 3.6, seed: 2027, wind: [0.4, 0.2], box: { w: 36, d: 28, h: 11 } });
  life.fallers({ count: 20, colors: ['#ffd55a', '#f7dce0', '#faf2e0'] });
  life.motes({ count: 24, color: '#ffe578' });

  let mouseX = 0, mouseY = 0;
  container.addEventListener('pointermove', (e) => {
    const r = container.getBoundingClientRect();
    mouseX = ((e.clientX - r.left) / r.width - 0.5) * 2;
    mouseY = ((e.clientY - r.top) / r.height - 0.5) * 2;
  });

  function resize() {
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || 540;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    post.setSize(w, h);
  }
  window.addEventListener('resize', resize);
  resize();

  let inView = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; }, { threshold: 0.05 }).observe(container);
  }

  let time = 0, last = performance.now();
  renderer.setAnimationLoop((now) => {
    if (!inView) { last = now; return; }
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now; time += dt;

    for (const h of hinges) {
      h.update(dt);
      h.sway = h.swayAmp ? Math.sin(time * 1.4 + h.x * 0.4) * 0.03 * h.swayAmp : 0;
    }
    boatH.group.position.y = Math.sin(time * 1.8) * 0.08;
    life.update(dt, target);

    const yaw = Math.sin(time * 0.24) * 0.22 + mouseX * 0.14;
    const pitch = THREE.MathUtils.degToRad(39 + mouseY * 4.5);
    const dist = 42;
    camera.position.set(
      target.x + Math.sin(yaw) * Math.cos(pitch) * dist,
      target.y + Math.sin(pitch) * dist,
      target.z + Math.cos(yaw) * Math.cos(pitch) * dist
    );
    camera.lookAt(target);
    post.render(time);
  });
}
