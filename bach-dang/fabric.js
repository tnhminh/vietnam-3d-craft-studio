// fabric.js — Procedural woven textile textures, normal maps, appliqué patches & hand-stitched embroidery helpers
// Built on top of papercraft's paperkit-2d / paperkit-3d architecture for the Battle of Bạch Đằng (938) fabric diorama.
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';

/** Generate a seamless woven linen/canvas sheet canvas (warp & weft threads, natural slubs, soft dye mottle). */
export function fabricSheet({
  size = 512,
  color = '#f4ece0',
  seed = 19,
  pitch = 6,          // thread spacing in px
  weaveDepth = 0.095, // warp/weft contrast
  slub = 0.055,       // irregular thicker linen threads
  mottle = 0.05,      // hand-dyed tonal variation
} = {}) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  const r = P2.rng(seed);
  const [br, bg, bb] = P2.toRGB(color);
  const img = g.createImageData(size, size);
  const d = img.data;

  // Low-frequency hand-dyed cloth mottle
  const low = P2.tileNoise(size, 6, r);
  const mid = P2.tileNoise(size, 18, r);

  // Per-thread tonal & slub variation (warp = vertical columns, weft = horizontal rows)
  const nThreads = Math.ceil(size / pitch);
  const warpTone = new Float32Array(nThreads);
  const weftTone = new Float32Array(nThreads);
  for (let i = 0; i < nThreads; i++) {
    warpTone[i] = (r() - 0.5) * 2 * slub + (r() < 0.09 ? (r() - 0.3) * slub * 2.2 : 0);
    weftTone[i] = (r() - 0.5) * 2 * slub + (r() < 0.09 ? (r() - 0.3) * slub * 2.2 : 0);
  }

  for (let y = 0; y < size; y++) {
    const ty = Math.floor(y / pitch) % nThreads;
    const fy = (y % pitch) / pitch; // 0..1 across weft thread
    const weftProfile = Math.sin(fy * Math.PI); // rounded thread cross-section
    for (let x = 0; x < size; x++) {
      const tx = Math.floor(x / pitch) % nThreads;
      const fx = (x % pitch) / pitch; // 0..1 across warp thread
      const warpProfile = Math.sin(fx * Math.PI);

      // Plain weave alternation: (tx + ty) % 2 decides whether warp or weft is on top
      const warpOnTop = ((tx + ty) & 1) === 0;
      const topProfile = warpOnTop ? warpProfile : weftProfile;
      const crossShade = warpOnTop ? Math.sin(fy * Math.PI) : Math.sin(fx * Math.PI);
      const threadVal = (topProfile * 0.72 + crossShade * 0.28 - 0.52) * weaveDepth * 2.2;
      const threadTint = warpOnTop ? warpTone[tx] : weftTone[ty];

      const idx = y * size + x;
      const dye = (low[idx] - 0.5) * mottle + (mid[idx] - 0.5) * mottle * 0.45;
      const grain = (r() - 0.5) * 0.025;
      const k = 1 + threadVal + threadTint + dye + grain;

      const p = idx * 4;
      d[p] = Math.max(0, Math.min(255, Math.round(br * k)));
      d[p + 1] = Math.max(0, Math.min(255, Math.round(bg * k)));
      d[p + 2] = Math.max(0, Math.min(255, Math.round(bb * k)));
      d[p + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);

  // Subtle loose linen micro-fibres
  g.save();
  g.lineWidth = 0.75;
  for (let i = 0; i < 240; i++) {
    const x = r() * size, y = r() * size, len = 6 + r() * 14, a = (r() < 0.5 ? 0 : Math.PI / 2) + (r() - 0.5) * 0.25;
    g.strokeStyle = r() < 0.5 ? 'rgba(255,250,240,0.14)' : 'rgba(72,52,32,0.09)';
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
    g.stroke();
  }
  g.restore();
  return c;
}

/** Drop-in replacement for paperTextures() using woven cloth diffuse + high-relief weave normal map. */
export function fabricTextures(renderer, {
  color = '#f4ece0',
  seed = 19,
  size = 512,
  unitsPerTile = 4.2,
  normalStrength = 4.8,
  pitch = 6,
  weaveDepth = 0.105,
} = {}) {
  const sheet = fabricSheet({ size, color, seed, pitch, weaveDepth });
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const wrap = (cv, srgb) => {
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
    map: wrap(sheet, true),
    normalMap: wrap(P2.normalMap(sheet, normalStrength), false),
    unitsPerTile,
  };
}

/** Draw woven cloth texture overlay inside a card print (gives distinct textile feel per piece). */
export function weaveOverlay(P, { step = 0.08, alpha = 0.14, color = '#2a1c10', highlight = '#fff7e8', diagonal = false } = {}) {
  const { g, box } = P;
  P.draw(() => {
    g.save();
    g.lineWidth = Math.max(0.014, step * 0.22);
    if (diagonal) {
      // Twill / brocade diagonal weave
      g.strokeStyle = P2.rgba(color, alpha * 0.85);
      for (let t = box.x0 - box.h; t < box.x1 + box.h; t += step * 1.4) {
        g.beginPath();
        g.moveTo(t, box.y0);
        g.lineTo(t + box.h, box.y1);
        g.stroke();
      }
      g.strokeStyle = P2.rgba(highlight, alpha * 0.55);
      for (let t = box.x0 - box.h; t < box.x1 + box.h; t += step * 2.8) {
        g.beginPath();
        g.moveTo(t + box.h, box.y0);
        g.lineTo(t, box.y1);
        g.stroke();
      }
    } else {
      // Plain linen cross-hatch
      g.strokeStyle = P2.rgba(color, alpha * 0.7);
      for (let x = box.x0; x <= box.x1; x += step) {
        g.beginPath(); g.moveTo(x, box.y0); g.lineTo(x, box.y1); g.stroke();
      }
      g.strokeStyle = P2.rgba(highlight, alpha * 0.55);
      for (let y = box.y0; y <= box.y1; y += step) {
        g.beginPath(); g.moveTo(box.x0, y); g.lineTo(box.x1, y); g.stroke();
      }
    }
    g.restore();
  });
}

/** Hand-stitched running stitch along a straight line (world units inside P.draw). */
export function stitchLine(g, x0, y0, x1, y1, { color = '#f4e6c8', width = 0.045, dash = 0.14, gap = 0.09, alpha = 0.9 } = {}) {
  g.save();
  g.strokeStyle = P2.rgba(color, alpha);
  g.lineWidth = width;
  g.lineCap = 'round';
  g.setLineDash([dash, gap]);
  g.beginPath();
  g.moveTo(x0, y0);
  g.lineTo(x1, y1);
  g.stroke();
  g.restore();
}

/** Hand-stitched running stitch along an arbitrary polygon (inset slightly toward centroid). */
export function stitchPoly(g, pts, { color = '#f4e6c8', width = 0.042, dash = 0.14, gap = 0.09, inset = 0.08, alpha = 0.88, skipBottom = true } = {}) {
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
  g.strokeStyle = P2.rgba(color, alpha);
  g.lineWidth = width;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.setLineDash([dash, gap]);
  g.beginPath();
  let pen = false;
  for (let i = 0; i < shrunk.length; i++) {
    const a = shrunk[i], b = shrunk[(i + 1) % shrunk.length];
    if (skipBottom && pts[i][1] <= minY + 0.05 && pts[(i + 1) % pts.length][1] <= minY + 0.05) {
      pen = false;
      continue;
    }
    if (!pen) { g.moveTo(a[0], a[1]); pen = true; }
    g.lineTo(b[0], b[1]);
  }
  g.stroke();
  g.restore();
}

/** Quilted diamond stitching inside a card's bounding box. */
export function quiltDiamonds(P, { step = 0.48, color = '#f5e8cc', alpha = 0.32, width = 0.028 } = {}) {
  const { g, box } = P;
  P.draw(() => {
    g.save();
    g.strokeStyle = P2.rgba(color, alpha);
    g.lineWidth = width;
    g.lineCap = 'round';
    g.setLineDash([step * 0.28, step * 0.18]);
    for (let x = box.x0 - box.h; x < box.x1 + box.h; x += step) {
      g.beginPath(); g.moveTo(x, box.y0); g.lineTo(x + box.h, box.y1); g.stroke();
      g.beginPath(); g.moveTo(x + box.h, box.y0); g.lineTo(x, box.y1); g.stroke();
    }
    g.restore();
  });
}

/** Draw a layered fabric appliqué patch with soft drop shadow + woven body + stitched border. */
export function applique(P, drawPath, color, {
  stitch = '#f6e8c8',
  stitchAlpha = 0.85,
  stitchWidth = 0.04,
  dash = 0.13,
  gap = 0.08,
  lip = 0.55,
  shadow = 0.35,
} = {}) {
  P.layer((g) => {
    g.fillStyle = color;
    drawPath(g);
    g.fill();
  }, color, { lip, shadow });
  if (stitch) {
    P.draw(() => {
      const { g } = P;
      g.save();
      g.strokeStyle = P2.rgba(stitch, stitchAlpha);
      g.lineWidth = stitchWidth;
      g.lineCap = 'round';
      g.setLineDash([dash, gap]);
      drawPath(g);
      g.stroke();
      g.restore();
    });
  }
}

/** Draw Vietnamese embroidered Sashiko / traditional wave arcs on a canvas 2D context (for ground river or wave cards). */
export function drawSashikoWave(g, cx, cy, r, { color = '#f0e4c8', width = 2, alpha = 0.72, rings = 2 } = {}) {
  g.save();
  g.strokeStyle = P2.rgba(color, alpha);
  g.lineWidth = width;
  g.lineCap = 'round';
  g.setLineDash([r * 0.42, r * 0.25]);
  for (let i = 0; i < rings; i++) {
    const rr = r * (1 - i * 0.34);
    g.beginPath();
    g.arc(cx, cy, rr, Math.PI * 1.12, Math.PI * 1.88);
    g.stroke();
  }
  g.restore();
}
