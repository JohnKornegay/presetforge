import type { RGBColor, ColorSwatch, ImageStats, HueStats } from '@/types';
import {
  rgbToHsl,
  rgbToLuminance,
  rgbToLab,
  rgbToHex,
  deltaE,
  clamp,
} from './colorUtils';

const MAX_CANVAS_DIM = 800;
const SUBSAMPLE_TARGET = 40000;

// ─── Pixel Extraction ────────────────────────────────────────────────────────

export function extractPixels(img: HTMLImageElement): {
  data: Uint8ClampedArray;
  width: number;
  height: number;
} {
  let { naturalWidth: w, naturalHeight: h } = img;

  const scale = Math.min(1, MAX_CANVAS_DIM / Math.max(w, h));
  w = Math.round(w * scale);
  h = Math.round(h * scale);

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(img, 0, 0, w, h);

  return { data: ctx.getImageData(0, 0, w, h).data, width: w, height: h };
}

export function buildPixelArray(data: Uint8ClampedArray): RGBColor[] {
  const totalPixels = data.length / 4;
  const step = Math.max(1, Math.floor(totalPixels / SUBSAMPLE_TARGET));
  const pixels: RGBColor[] = [];

  for (let i = 0; i < data.length; i += 4 * step) {
    const a = data[i + 3];
    if (a < 128) continue;
    pixels.push({ r: data[i], g: data[i + 1], b: data[i + 2] });
  }
  return pixels;
}

// ─── Median Cut ──────────────────────────────────────────────────────────────

function averageColor(pixels: RGBColor[]): RGBColor {
  if (pixels.length === 0) return { r: 128, g: 128, b: 128 };
  let sr = 0, sg = 0, sb = 0;
  for (const p of pixels) { sr += p.r; sg += p.g; sb += p.b; }
  const n = pixels.length;
  return { r: Math.round(sr / n), g: Math.round(sg / n), b: Math.round(sb / n) };
}

function medianCutRecursive(pixels: RGBColor[], depth: number): RGBColor[] {
  if (depth === 0 || pixels.length === 0) return [averageColor(pixels)];

  let minR = 255, maxR = 0, minG = 255, maxG = 0, minB = 255, maxB = 0;
  for (const p of pixels) {
    if (p.r < minR) minR = p.r; if (p.r > maxR) maxR = p.r;
    if (p.g < minG) minG = p.g; if (p.g > maxG) maxG = p.g;
    if (p.b < minB) minB = p.b; if (p.b > maxB) maxB = p.b;
  }

  const rangeR = maxR - minR;
  const rangeG = maxG - minG;
  const rangeB = maxB - minB;

  let channel: 'r' | 'g' | 'b' = 'r';
  if (rangeG >= rangeR && rangeG >= rangeB) channel = 'g';
  else if (rangeB >= rangeR) channel = 'b';

  pixels.sort((a, b) => a[channel] - b[channel]);
  const mid = Math.floor(pixels.length / 2);

  return [
    ...medianCutRecursive(pixels.slice(0, mid), depth - 1),
    ...medianCutRecursive(pixels.slice(mid), depth - 1),
  ];
}

export function extractPalette(pixels: RGBColor[], count = 6): ColorSwatch[] {
  const candidates = medianCutRecursive([...pixels], 3); // 8 candidates

  // Remove most perceptually similar pair until we have `count` colors
  let colors = candidates.map((rgb) => ({ rgb, lab: rgbToLab(rgb.r, rgb.g, rgb.b) }));

  while (colors.length > count) {
    let minDist = Infinity;
    let removeIdx = -1;

    for (let i = 0; i < colors.length; i++) {
      for (let j = i + 1; j < colors.length; j++) {
        const d = deltaE(colors[i].lab, colors[j].lab);
        if (d < minDist) {
          minDist = d;
          removeIdx = j; // remove the second of the pair
        }
      }
    }

    if (removeIdx === -1) break;
    colors.splice(removeIdx, 1);
  }

  // Compute percentages
  const rgbs = colors.map((c) => c.rgb);
  const counts = new Array(rgbs.length).fill(0);

  for (const px of pixels) {
    let best = 0;
    let bestDist = Infinity;
    for (let i = 0; i < rgbs.length; i++) {
      const d =
        Math.pow(px.r - rgbs[i].r, 2) +
        Math.pow(px.g - rgbs[i].g, 2) +
        Math.pow(px.b - rgbs[i].b, 2);
      if (d < bestDist) { bestDist = d; best = i; }
    }
    counts[best]++;
  }

  const total = pixels.length || 1;

  // Sort swatches by percentage descending
  return colors
    .map((c, i) => ({
      rgb: c.rgb,
      hex: rgbToHex(c.rgb.r, c.rgb.g, c.rgb.b),
      hsl: rgbToHsl(c.rgb.r, c.rgb.g, c.rgb.b),
      percentage: Math.round((counts[i] / total) * 100),
    }))
    .sort((a, b) => b.percentage - a.percentage);
}

// ─── Image Statistics ────────────────────────────────────────────────────────

const HUE_BUCKETS: { name: HueStats['hueName']; range: [number, number] }[] = [
  { name: 'Red',     range: [345, 15]  },
  { name: 'Orange',  range: [15,  45]  },
  { name: 'Yellow',  range: [45,  75]  },
  { name: 'Green',   range: [75,  165] },
  { name: 'Aqua',    range: [165, 195] },
  { name: 'Blue',    range: [195, 255] },
  { name: 'Purple',  range: [255, 315] },
  { name: 'Magenta', range: [315, 345] },
];

function hueInRange(h: number, range: [number, number]): boolean {
  const [lo, hi] = range;
  if (lo > hi) return h >= lo || h < hi; // wraps around 360
  return h >= lo && h < hi;
}

export function computeImageStats(pixels: RGBColor[]): ImageStats {
  const n = pixels.length;
  if (n === 0) {
    return {
      averageLuminance: 0.5, luminanceStdDev: 0.15,
      p2Luminance: 0.02, p98Luminance: 0.98,
      p25Luminance: 0.25, p75Luminance: 0.75,
      averageR: 128, averageG: 128, averageB: 128,
      rbRatio: 1, gImbalance: 0, averageSaturation: 0.3,
      hueStats: [], shadowCast: {r:0,g:0,b:0}, midtoneCast: {r:128,g:128,b:128},
      highlightCast: {r:255,g:255,b:255}, totalPixels: 0,
    };
  }

  // Accumulators
  const histogram = new Float32Array(256);
  let sumR = 0, sumG = 0, sumB = 0;
  let sumSat = 0;

  // Per tonal range accumulators
  let shR = 0, shG = 0, shB = 0, shN = 0;
  let mtR = 0, mtG = 0, mtB = 0, mtN = 0;
  let hlR = 0, hlG = 0, hlB = 0, hlN = 0;

  // Per hue accumulators
  const hueSatSum = new Float32Array(8);
  const hueLumSum = new Float32Array(8);
  const hueCounts = new Int32Array(8);

  const lumValues: number[] = [];

  for (const px of pixels) {
    const lum = rgbToLuminance(px.r, px.g, px.b);
    lumValues.push(lum);

    const bucket = clamp(Math.floor(lum * 255), 0, 255);
    histogram[bucket]++;

    sumR += px.r; sumG += px.g; sumB += px.b;

    const hsl = rgbToHsl(px.r, px.g, px.b);
    sumSat += hsl.s / 100;

    // Tonal range
    if (lum < 0.33) { shR += px.r; shG += px.g; shB += px.b; shN++; }
    else if (lum < 0.67) { mtR += px.r; mtG += px.g; mtB += px.b; mtN++; }
    else { hlR += px.r; hlG += px.g; hlB += px.b; hlN++; }

    // Hue buckets (only for saturated pixels)
    if (hsl.s > 15) {
      for (let i = 0; i < HUE_BUCKETS.length; i++) {
        if (hueInRange(hsl.h, HUE_BUCKETS[i].range)) {
          hueSatSum[i] += hsl.s / 100;
          hueLumSum[i] += hsl.l / 100;
          hueCounts[i]++;
          break;
        }
      }
    }
  }

  // Average luminance
  const avgLum = lumValues.reduce((a, b) => a + b, 0) / n;

  // Std dev
  const lumStdDev = Math.sqrt(
    lumValues.reduce((acc, v) => acc + Math.pow(v - avgLum, 2), 0) / n
  );

  // Normalize histogram
  for (let i = 0; i < 256; i++) histogram[i] /= n;

  // Percentile function
  const percentile = (p: number) => {
    const target = p / 100;
    let acc = 0;
    for (let i = 0; i < 256; i++) {
      acc += histogram[i];
      if (acc >= target) return i / 255;
    }
    return 1;
  };

  const hueStats: HueStats[] = HUE_BUCKETS.map((b, i) => ({
    hueName: b.name,
    hueRange: b.range,
    pixelCount: hueCounts[i],
    averageSaturation: hueCounts[i] > 0 ? hueSatSum[i] / hueCounts[i] : 0,
    averageLuminance: hueCounts[i] > 0 ? hueLumSum[i] / hueCounts[i] : 0.5,
  }));

  const avgR = sumR / n;
  const avgG = sumG / n;
  const avgB = sumB / n;

  return {
    averageLuminance: avgLum,
    luminanceStdDev: lumStdDev,
    p2Luminance: percentile(2),
    p98Luminance: percentile(98),
    p25Luminance: percentile(25),
    p75Luminance: percentile(75),
    averageR: avgR,
    averageG: avgG,
    averageB: avgB,
    rbRatio: avgB > 0 ? avgR / avgB : 1,
    gImbalance: avgG - (avgR + avgB) / 2,
    averageSaturation: sumSat / n,
    hueStats,
    shadowCast:   shN > 0 ? { r: shR/shN, g: shG/shN, b: shB/shN } : { r:30, g:30, b:30 },
    midtoneCast:  mtN > 0 ? { r: mtR/mtN, g: mtG/mtN, b: mtB/mtN } : { r:128, g:128, b:128 },
    highlightCast: hlN > 0 ? { r: hlR/hlN, g: hlG/hlN, b: hlB/hlN } : { r:220, g:220, b:220 },
    totalPixels: n,
  };
}
