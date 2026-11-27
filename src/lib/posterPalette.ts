import { useEffect, useState } from 'react';

export interface PaletteCluster {
  hex: string;
  rgb: [number, number, number];
  ratio: number;
  luminance: number;
  saturation: number;
  hue: number;
}

export interface PosterPalette {
  clusters: PaletteCluster[];
  dominant: PaletteCluster;
  secondary: PaletteCluster;
  accent: PaletteCluster;
  deep: PaletteCluster;
  avgLuminance: number;
  isLight: boolean;
  conicGradient: string;
  radialMesh: string;
  glowRgba: string;
}

const cache = new Map<string, PosterPalette>();
const inflight = new Map<string, Promise<PosterPalette>>();

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

function toHex(n: number): string {
  return clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0');
}

function rgbToHex(r: number, g: number, b: number): string {
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function hexToRgb(hex?: string): [number, number, number] | null {
  if (!hex) return null;
  const clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return Number.isNaN(r) ? null : [r, g, b];
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return Number.isNaN(r) ? null : [r, g, b];
  }
  return null;
}

function perceptualLuminance(r: number, g: number, b: number): number {
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

function rgbToHsl01(r: number, g: number, b: number): [number, number, number] {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  const d = max - min;
  if (d !== 0) {
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      default:
        h = (r - g) / d + 4;
    }
    h /= 6;
  }
  return [Math.round(h * 360), s, l];
}

function makeCluster(
  r: number,
  g: number,
  b: number,
  ratio: number,
): PaletteCluster {
  const cr = clamp(Math.round(r), 0, 255);
  const cg = clamp(Math.round(g), 0, 255);
  const cb = clamp(Math.round(b), 0, 255);
  const [hue, saturation] = rgbToHsl01(cr, cg, cb);
  return {
    hex: rgbToHex(cr, cg, cb),
    rgb: [cr, cg, cb],
    ratio,
    luminance: perceptualLuminance(cr, cg, cb),
    saturation,
    hue,
  };
}

function rgbDistSq(
  a: [number, number, number],
  b: [number, number, number],
): number {
  const dr = a[0] - b[0];
  const dg = a[1] - b[1];
  const db = a[2] - b[2];
  return dr * dr + dg * dg + db * db;
}

function composePalette(
  rawClusters: PaletteCluster[],
  avgLuminance: number,
): PosterPalette {
  const clusters = rawClusters
    .slice()
    .sort((a, b) => b.ratio - a.ratio)
    .slice(0, 4);

  const dominant = clusters[0];
  const secondary = clusters[1] ?? dominant;
  const deep = clusters
    .slice()
    .sort((a, b) => a.luminance - b.luminance)[0];

  const accent =
    clusters
      .slice()
      .sort((a, b) => {
        const scoreA =
          a.saturation *
          (0.35 + Math.min(a.ratio * 4, 0.65)) *
          (1 - Math.abs(a.luminance - 0.52) * 0.7);
        const scoreB =
          b.saturation *
          (0.35 + Math.min(b.ratio * 4, 0.65)) *
          (1 - Math.abs(b.luminance - 0.52) * 0.7);
        return scoreB - scoreA;
      })[0] ?? secondary;

  // Build ratio-proportional conic spectrum gradient (never equal thirds!)
  const ratioSum = clusters.reduce((sum, c) => sum + c.ratio, 0) || 1;
  const norm = clusters.map((c) => ({
    ...c,
    pct: (c.ratio / ratioSum) * 100,
  }));

  const conicStops: string[] = [`${dominant.hex} 0%`];
  let cursor = 0;
  for (let i = 0; i < norm.length; i++) {
    const item = norm[i];
    if (i === 0) {
      const holdPct = clamp(item.pct * 0.62, 12, 72);
      conicStops.push(`${item.hex} ${holdPct.toFixed(1)}%`);
    } else {
      const mid = clamp(cursor + item.pct * 0.5, 5, 95);
      conicStops.push(`${item.hex} ${mid.toFixed(1)}%`);
    }
    cursor += item.pct;
  }
  conicStops.push(`${dominant.hex} 100%`);
  const conicGradient = `conic-gradient(from 18deg, ${conicStops.join(', ')})`;

  const accScale = Math.round(42 + clamp(accent.ratio, 0.06, 0.5) * 65);
  const secScale = Math.round(48 + clamp(secondary.ratio, 0.1, 0.55) * 60);
  const deepScale = Math.round(44 + clamp(deep.ratio, 0.08, 0.5) * 58);

  const radialMesh = [
    `radial-gradient(circle at 28% 30%, ${accent.hex} 0%, transparent ${accScale}%)`,
    `radial-gradient(circle at 76% 64%, ${secondary.hex} 0%, transparent ${secScale}%)`,
    `radial-gradient(circle at 46% 86%, ${deep.hex} 0%, transparent ${deepScale}%)`,
  ].join(', ');

  const glowCluster = accent.saturation > 0.22 ? accent : dominant;
  const glowRgba = `rgba(${glowCluster.rgb[0]}, ${glowCluster.rgb[1]}, ${glowCluster.rgb[2]}, 0.52)`;

  return {
    clusters,
    dominant,
    secondary,
    accent,
    deep,
    avgLuminance,
    isLight: avgLuminance > 0.56,
    conicGradient,
    radialMesh,
    glowRgba,
  };
}

function buildFallbackPalette(fallbackAccent?: string): PosterPalette {
  const rgb = hexToRgb(fallbackAccent) ?? [208, 134, 72];
  const primary = makeCluster(rgb[0], rgb[1], rgb[2], 0.56);
  const darker = makeCluster(rgb[0] * 0.52, rgb[1] * 0.52, rgb[2] * 0.52, 0.26);
  const lighter = makeCluster(
    rgb[0] + (255 - rgb[0]) * 0.28,
    rgb[1] + (255 - rgb[1]) * 0.28,
    rgb[2] + (255 - rgb[2]) * 0.28,
    0.18,
  );
  const avgLum =
    primary.luminance * 0.56 +
    darker.luminance * 0.26 +
    lighter.luminance * 0.18;
  return composePalette([primary, darker, lighter], avgLum);
}

function extractPaletteFromPixels(
  data: Uint8ClampedArray,
  fallbackAccent?: string,
): PosterPalette {
  const pixels: Array<[number, number, number]> = [];
  let rSum = 0;
  let gSum = 0;
  let bSum = 0;
  let lumSum = 0;

  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    pixels.push([r, g, b]);
    rSum += r;
    gSum += g;
    bSum += b;
    lumSum += perceptualLuminance(r, g, b);
  }

  const total = pixels.length;
  if (total === 0) {
    return buildFallbackPalette(fallbackAccent);
  }

  const avgLuminance = lumSum / total;
  const K = 5;

  // Deterministic farthest-first centroid initialization so both large areas and distinct highlights are found
  const centroids: Array<[number, number, number]> = [
    [rSum / total, gSum / total, bSum / total],
  ];
  for (let k = 1; k < K; k++) {
    let bestPixel = pixels[0];
    let bestDist = -1;
    for (let i = 0; i < total; i++) {
      const px = pixels[i];
      let minD = Infinity;
      for (let c = 0; c < centroids.length; c++) {
        const d = rgbDistSq(px, centroids[c]);
        if (d < minD) minD = d;
      }
      if (minD > bestDist) {
        bestDist = minD;
        bestPixel = px;
      }
    }
    centroids.push([bestPixel[0], bestPixel[1], bestPixel[2]]);
  }

  const counts = new Int32Array(K);
  const sumR = new Float64Array(K);
  const sumG = new Float64Array(K);
  const sumB = new Float64Array(K);

  for (let iter = 0; iter < 8; iter++) {
    counts.fill(0);
    sumR.fill(0);
    sumG.fill(0);
    sumB.fill(0);

    for (let i = 0; i < total; i++) {
      const px = pixels[i];
      let bestK = 0;
      let bestD = Infinity;
      for (let k = 0; k < K; k++) {
        const d = rgbDistSq(px, centroids[k]);
        if (d < bestD) {
          bestD = d;
          bestK = k;
        }
      }
      counts[bestK]++;
      sumR[bestK] += px[0];
      sumG[bestK] += px[1];
      sumB[bestK] += px[2];
    }

    for (let k = 0; k < K; k++) {
      if (counts[k] > 0) {
        centroids[k] = [
          sumR[k] / counts[k],
          sumG[k] / counts[k],
          sumB[k] / counts[k],
        ];
      }
    }
  }

  // Merge clusters within RGB distance < 24 and sum ratios
  const merged: Array<{ rgb: [number, number, number]; count: number }> = [];
  const MERGE_SQ = 24 * 24;
  for (let k = 0; k < K; k++) {
    if (counts[k] === 0) continue;
    const rgb = centroids[k];
    const target = merged.find((m) => rgbDistSq(m.rgb, rgb) < MERGE_SQ);
    if (target) {
      const nextCount = target.count + counts[k];
      target.rgb = [
        (target.rgb[0] * target.count + rgb[0] * counts[k]) / nextCount,
        (target.rgb[1] * target.count + rgb[1] * counts[k]) / nextCount,
        (target.rgb[2] * target.count + rgb[2] * counts[k]) / nextCount,
      ];
      target.count = nextCount;
    } else {
      merged.push({ rgb: [rgb[0], rgb[1], rgb[2]], count: counts[k] });
    }
  }

  const clusters = merged
    .sort((a, b) => b.count - a.count)
    .map((m) =>
      makeCluster(m.rgb[0], m.rgb[1], m.rgb[2], m.count / total),
    );

  return composePalette(clusters, avgLuminance);
}

function samplePalette(
  url: string,
  fallbackAccent?: string,
): Promise<PosterPalette> {
  const key = url;
  const cached = cache.get(key);
  if (cached) return Promise.resolve(cached);
  const existing = inflight.get(key);
  if (existing) return existing;

  const p = new Promise<PosterPalette>((resolve) => {
    const fallback = buildFallbackPalette(fallbackAccent);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const w = 32;
        const h = 44;
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          cache.set(key, fallback);
          return resolve(fallback);
        }
        ctx.drawImage(img, 0, 0, w, h);
        const pixels = ctx.getImageData(0, 0, w, h).data;
        const palette = extractPaletteFromPixels(pixels, fallbackAccent);
        cache.set(key, palette);
        resolve(palette);
      } catch {
        cache.set(key, fallback);
        resolve(fallback);
      }
    };
    img.onerror = () => resolve(fallback);
    img.src = url;
  });

  inflight.set(key, p);
  return p;
}

export function usePosterPalette(
  imageUrl?: string,
  fallbackAccent?: string,
): PosterPalette {
  const [palette, setPalette] = useState<PosterPalette>(() => {
    if (imageUrl && cache.has(imageUrl)) {
      return cache.get(imageUrl)!;
    }
    return buildFallbackPalette(fallbackAccent);
  });

  useEffect(() => {
    let active = true;
    if (!imageUrl) {
      setPalette(buildFallbackPalette(fallbackAccent));
      return;
    }
    const cached = cache.get(imageUrl);
    if (cached) {
      setPalette(cached);
      return;
    }
    setPalette(buildFallbackPalette(fallbackAccent));
    samplePalette(imageUrl, fallbackAccent).then((res) => {
      if (active) setPalette(res);
    });
    return () => {
      active = false;
    };
  }, [imageUrl, fallbackAccent]);

  return palette;
}
