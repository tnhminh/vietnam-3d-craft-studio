// materials.js — Multi-material procedural craft textures & drawing helpers for all 7 Studio Prototypes
// Supports: Burlap/Kraft (Coffee), Architectural Ivory/Balsa (Real Estate & ESG), Craft Felt (STEM & Pomodoro),
// Silk/Brocade (Craft & Cards), plus shared stitch/applique/nav helpers.
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';

function wrapTextures(renderer, sheet, { unitsPerTile = 4.5, normalStrength = 3.6 } = {}) {
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const mk = (cv, srgb) => {
    const t = new THREE.CanvasTexture(cv);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = aniso;
    t.repeat.set(1 / unitsPerTile, 1 / unitsPerTile);
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.needsUpdate = true;
    return t;
  };
  return {
    sheet,
    map: mk(sheet, true),
    normalMap: mk(P2.normalMap(sheet, normalStrength), false),
    unitsPerTile,
  };
}

/** 1. Coarse Burlap / Recycled Kraft texture (F&B Coffee & Specialty Agriculture) */
export function burlapKraftTextures(renderer, color = '#e9dbc3', { seed = 11 } = {}) {
  const size = 512, c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d'), r = P2.rng(seed), [br, bg, bb] = P2.toRGB(color);
  const img = g.createImageData(size, size), d = img.data;
  const low = P2.tileNoise(size, 7, r), pitch = 8, nT = Math.ceil(size / pitch);
  const wT = Float32Array.from({ length: nT }, () => (r() - 0.5) * 0.14);
  const hT = Float32Array.from({ length: nT }, () => (r() - 0.5) * 0.14);
  for (let y = 0; y < size; y++) {
    const ty = Math.floor(y / pitch) % nT, fy = Math.sin(((y % pitch) / pitch) * Math.PI);
    for (let x = 0; x < size; x++) {
      const tx = Math.floor(x / pitch) % nT, fx = Math.sin(((x % pitch) / pitch) * Math.PI);
      const top = ((tx + ty) & 1) === 0;
      const wv = ((top ? fx : fy) * 0.72 + (top ? fy : fx) * 0.28 - 0.5) * 0.28;
      const idx = y * size + x;
      const k = 1 + wv + (top ? wT[tx] : hT[ty]) + (low[idx] - 0.5) * 0.08 + (r() - 0.5) * 0.04;
      const p = idx * 4;
      d[p] = Math.max(0, Math.min(255, br * k)); d[p + 1] = Math.max(0, Math.min(255, bg * k)); d[p + 2] = Math.max(0, Math.min(255, bb * k)); d[p + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  // Recycled kraft specks + warm organic fibre strands
  for (let i = 0; i < 460; i++) {
    g.fillStyle = r() < 0.65 ? 'rgba(84,54,28,0.25)' : 'rgba(255,244,225,0.22)';
    g.fillRect(r() * size, r() * size, 1 + r() * 2.6, 1 + r() * 1.6);
  }
  return wrapTextures(renderer, c, { unitsPerTile: 4.5, normalStrength: 5.5 });
}

/** 2. Crisp Architectural Ivory / Museum Cardstock (Real Estate & ESG) */
export function architecturalPaperTextures(renderer, color = '#f5f2eb', { seed = 23 } = {}) {
  const sheet = P2.paperSheet({ size: 512, color, seed, fibres: 0.65, mottle: 0.03, grain: 0.035, tooth: 0.055, inclusions: 0.35 });
  return wrapTextures(renderer, sheet, { unitsPerTile: 5.5, normalStrength: 2.2 });
}

/** 3. Soft Fuzzy Craft Felt (STEM Lab & Cozy Pomodoro Town) */
export function feltTextures(renderer, color = '#f4efe6', { seed = 37 } = {}) {
  const size = 512, c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d'), r = P2.rng(seed), [br, bg, bb] = P2.toRGB(color);
  const img = g.createImageData(size, size), d = img.data;
  const n1 = P2.tileNoise(size, 10, r), n2 = P2.tileNoise(size, 32, r);
  for (let i = 0; i < size * size; i++) {
    const k = 1 + (n1[i] - 0.5) * 0.09 + (n2[i] - 0.5) * 0.08 + (r() - 0.5) * 0.07;
    const p = i * 4;
    d[p] = Math.max(0, Math.min(255, br * k)); d[p + 1] = Math.max(0, Math.min(255, bg * k)); d[p + 2] = Math.max(0, Math.min(255, bb * k)); d[p + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  // Soft wool/felt curly fibres
  g.lineWidth = 0.9;
  for (let i = 0; i < 600; i++) {
    const x = r() * size, y = r() * size, a = r() * Math.PI * 2, l = 4 + r() * 10;
    g.strokeStyle = r() < 0.5 ? 'rgba(255,252,245,0.18)' : 'rgba(65,55,45,0.12)';
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + 0.5) * l * 0.6, y + Math.sin(a + 0.5) * l * 0.6, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  return wrapTextures(renderer, c, { unitsPerTile: 4.0, normalStrength: 4.2 });
}

/** 4. Fine Woven Silk / Brocade Textile (Fashion Craft & Festive Pop-Up Cards) */
export function silkBrocadeTextures(renderer, color = '#f6efe2', { seed = 43 } = {}) {
  const size = 512, c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d'), r = P2.rng(seed), [br, bg, bb] = P2.toRGB(color);
  const img = g.createImageData(size, size), d = img.data;
  const low = P2.tileNoise(size, 8, r), pitch = 4, nT = Math.ceil(size / pitch);
  for (let y = 0; y < size; y++) {
    const ty = Math.floor(y / pitch) % nT, fy = Math.sin(((y % pitch) / pitch) * Math.PI);
    for (let x = 0; x < size; x++) {
      const tx = Math.floor(x / pitch) % nT, fx = Math.sin(((x % pitch) / pitch) * Math.PI);
      const twill = ((tx + ty) % 3) === 0;
      const wv = ((twill ? fx : fy) - 0.5) * 0.14;
      const idx = y * size + x, k = 1 + wv + (low[idx] - 0.5) * 0.045 + (r() - 0.5) * 0.02;
      const p = idx * 4;
      d[p] = Math.max(0, Math.min(255, br * k)); d[p + 1] = Math.max(0, Math.min(255, bg * k)); d[p + 2] = Math.max(0, Math.min(255, bb * k)); d[p + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  // Subtle shimmering gold-foil micro-flecks woven into brocade silk
  for (let i = 0; i < 240; i++) {
    g.fillStyle = r() < 0.6 ? 'rgba(246, 212, 118, 0.24)' : 'rgba(255, 250, 236, 0.16)';
    g.fillRect(r() * size, r() * size, 1.5 + r() * 1.8, 1.5);
  }
  return wrapTextures(renderer, c, { unitsPerTile: 3.6, normalStrength: 4.2 });
}

/** Shared drawing helpers inside printCard(P) */
export function stitchPoly(g, pts, { color = '#f5ebd4', width = 0.045, dash = 0.14, gap = 0.09, inset = 0.09, alpha = 0.85, skipBottom = true } = {}) {
  if (!pts || pts.length < 3) return;
  let cx = 0, cy = 0, minY = Infinity;
  for (const [x, y] of pts) { cx += x; cy += y; if (y < minY) minY = y; }
  cx /= pts.length; cy /= pts.length;
  const shrunk = pts.map(([x, y]) => {
    const dx = x - cx, dy = y - cy, len = Math.hypot(dx, dy) || 1;
    const k = Math.max(0.2, 1 - inset / len);
    return [cx + dx * k, cy + dy * k];
  });
  g.save();
  g.strokeStyle = P2.rgba(color, alpha); g.lineWidth = width; g.lineCap = 'round'; g.setLineDash([dash, gap]);
  g.beginPath();
  let pen = false;
  for (let i = 0; i < shrunk.length; i++) {
    const a = shrunk[i], b = shrunk[(i + 1) % shrunk.length];
    if (skipBottom && pts[i][1] <= minY + 0.05 && pts[(i + 1) % pts.length][1] <= minY + 0.05) { pen = false; continue; }
    if (!pen) { g.moveTo(a[0], a[1]); pen = true; }
    g.lineTo(b[0], b[1]);
  }
  g.stroke(); g.restore();
}

export function applique(P, drawPath, color, { stitch = '#f6ecd4', stitchWidth = 0.038, dash = 0.12, gap = 0.08, lip = 0.55, shadow = 0.3 } = {}) {
  P.layer((g) => { g.fillStyle = color; drawPath(g); g.fill(); }, color, { lip, shadow });
  if (stitch) {
    P.draw(() => {
      const { g } = P;
      g.save(); g.strokeStyle = P2.rgba(stitch, 0.85); g.lineWidth = stitchWidth; g.lineCap = 'round'; g.setLineDash([dash, gap]);
      drawPath(g); g.stroke(); g.restore();
    });
  }
}

/** Inject consistent compact top studio bar into every demo page */
export function mountStudioNav(activeId) {
  const items = [
    { id: 'hub', href: '../index.html', label: '← Trang Chủ Studio' },
    { id: 'bd', href: '../bach-dang/index.html', label: 'Bạch Đằng 938' },
    { id: '1', href: './1-coffee.html', label: '1. Cà Phê' },
    { id: '2', href: './2-realestate.html', label: '2. Sa Bàn BĐS' },
    { id: '3', href: './3-stem.html', label: '3. STEM Khí Hậu' },
    { id: '4', href: './4-card.html', label: '4. Thiệp 3D' },
    { id: '5', href: './5-craft.html', label: '5. Thổ Cẩm' },
    { id: '6', href: './6-esg.html', label: '6. Báo Cáo ESG' },
    { id: '7', href: './7-pomodoro.html', label: '7. Pomodoro' },
    { id: '8', href: './8-wedding.html', label: '8. Thiệp Cưới' },
    { id: '9', href: './9-portfolio.html', label: '9. Portfolio' },
    { id: '10', href: './10-festival.html', label: '10. Lễ Hội' },
    { id: '11', href: './11-manual.html', label: '11. Lắp Ráp' },
    { id: '12', href: './12-language.html', label: '12. Ngoại Ngữ' },
    { id: '13', href: './13-family.html', label: '13. Gia Phả' },
    { id: '14', href: './14-lixi.html', label: '14. Lì Xì' },
    { id: '15', href: './15-ongdo.html', label: '15. Ông Đồ' },
    { id: '16', href: './16-yearreview.html', label: '16. Tổng Kết Năm' },
    { id: '17', href: './17-corp-tet.html', label: '17. Thiệp DN' },
    { id: '18', href: './18-hamper.html', label: '18. Hộp Quà Tết' },
    { id: '19', href: './19-banhchung.html', label: '19. Bánh Chưng' },
  ];
  const nav = document.createElement('nav');
  nav.className = 'studio-nav';
  nav.innerHTML = items.map((it) => `<a href="${it.href}" class="${it.id === activeId ? 'active' : ''}">${it.label}</a>`).join('');
  document.body.appendChild(nav);

  // Smooth silk reveal curtain while WebGL textures compile
  const curtain = document.createElement('div');
  curtain.className = 'studio-curtain';
  document.body.appendChild(curtain);
  setTimeout(() => curtain.classList.add('fade-out'), 360);
  setTimeout(() => curtain.remove(), 980);

  // Global Luxury Studio Toolbar (Cinema Mode / Auto-Orbit / PNG Snapshot)
  const tools = document.createElement('div');
  tools.className = 'studio-tools';
  tools.innerHTML = `
    <button class="tool-btn" id="toolCinema" title="Ẩn giao diện để thưởng thức 3D toàn màn hình">🎬 Điện ảnh</button>
    <button class="tool-btn" id="toolOrbit" title="Tự động xoay nhẹ góc máy bảo tàng">🔄 Tự xoay</button>
    <button class="tool-btn gold" id="toolSnap" title="Chụp ảnh chất lượng cao PNG">📸 Chụp ảnh</button>
  `;
  document.body.appendChild(tools);
  tools.addEventListener('pointerdown', (e) => e.stopPropagation());

  const showToolToast = (msg) => {
    let t = document.getElementById('toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 2200);
  };

  const btnCinema = tools.querySelector('#toolCinema');
  btnCinema.addEventListener('click', (e) => {
    e.stopPropagation();
    const on = document.body.classList.toggle('cinema-mode');
    btnCinema.classList.toggle('active', on);
    btnCinema.textContent = on ? '👁 Hiện UI' : '🎬 Điện ảnh';
  });

  const btnOrbit = tools.querySelector('#toolOrbit');
  btnOrbit.addEventListener('click', (e) => {
    e.stopPropagation();
    const h = window.__studioHarness;
    if (!h) return;
    h.autoOrbit = !h.autoOrbit;
    btnOrbit.classList.toggle('active', h.autoOrbit);
    showToolToast(h.autoOrbit ? 'Đã bật xoay tự động 3D!' : 'Đã tắt xoay tự động.');
  });

  tools.querySelector('#toolSnap').addEventListener('click', (e) => {
    e.stopPropagation();
    const canvas = document.querySelector('canvas');
    if (!canvas) return;
    const a = document.createElement('a');
    a.download = `vietnam-3d-craft-${activeId || 'scene'}.png`;
    a.href = canvas.toDataURL('image/png');
    a.click();
    showToolToast('Đã xuất ảnh nghệ thuật 3D (PNG)!');
  });
}
