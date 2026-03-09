import type { ImageStats, LightroomParams, RGBColor } from '@/types';
import { clamp, mapRange, rgbToHsl } from './colorUtils';

const HUE_NAMES = ['Red', 'Orange', 'Yellow', 'Green', 'Aqua', 'Blue', 'Purple', 'Magenta'] as const;

function castToGrading(cast: RGBColor): { hue: number; sat: number } {
  const hsl = rgbToHsl(cast.r, cast.g, cast.b);
  if (hsl.s < 8) return { hue: 0, sat: 0 };
  return {
    hue: Math.round(hsl.h),
    sat: clamp(Math.round(hsl.s * 0.4), 0, 50),
  };
}

export function mapToLightroomParams(stats: ImageStats): LightroomParams {
  const {
    averageLuminance: avgLum,
    luminanceStdDev: lumStd,
    p2Luminance: p2,
    p98Luminance: p98,
    p25Luminance: p25,
    rbRatio,
    gImbalance,
    averageSaturation: avgSat,
    hueStats,
    shadowCast,
    midtoneCast,
    highlightCast,
    totalPixels,
  } = stats;

  // ── Basic Panel ──────────────────────────────────────────────────────────
  const exposure = clamp(
    Math.round(((0.45 - avgLum) * 4.0) * 100) / 100,
    -2.5,
    2.5
  );

  const contrast = clamp(
    Math.round(-(0.175 - lumStd) * 400),
    -60,
    60
  );

  const highlights = clamp(
    Math.round(mapRange(p98, 0.7, 1.0, 0, -70)),
    -100,
    0
  );

  const shadows = clamp(
    Math.round(mapRange(p25, 0, 0.3, 60, 0)),
    0,
    100
  );

  const whites = clamp(
    Math.round(mapRange(p98, 0.7, 0.98, 30, 0)),
    -40,
    40
  );

  const blacks = clamp(
    Math.round(mapRange(p2, 0, 0.1, -30, 0)),
    -50,
    0
  );

  const temperature = clamp(
    Math.round(6500 + (1.0 - rbRatio) * 3000),
    2000,
    50000
  );

  const tint = clamp(
    Math.round(-gImbalance * 2.5),
    -100,
    100
  );

  const satTarget = 0.35;
  const satDelta = satTarget - avgSat;
  const vibrance = clamp(Math.round(satDelta * 150), -50, 70);
  const saturation = clamp(Math.round(satDelta * 50), -30, 30);

  // ── HSL Panel ────────────────────────────────────────────────────────────
  const hslHue: Record<string, number> = {};
  const hslSaturation: Record<string, number> = {};
  const hslLuminance: Record<string, number> = {};

  for (const name of HUE_NAMES) {
    const hs = hueStats.find((h) => h.hueName === name);
    if (!hs || hs.pixelCount === 0) {
      hslHue[name] = 0;
      hslSaturation[name] = 0;
      hslLuminance[name] = 0;
      continue;
    }

    hslHue[name] = clamp(
      Math.round((hs.averageSaturation - 0.4) * 20),
      -15,
      15
    );

    hslSaturation[name] = clamp(
      Math.round((0.45 - hs.averageSaturation) * 80),
      -40,
      40
    );

    // Only adjust luminance if hue appears frequently
    const minPresence = totalPixels * 0.02;
    hslLuminance[name] =
      hs.pixelCount < minPresence
        ? 0
        : clamp(Math.round((0.5 - hs.averageLuminance) * 40), -25, 25);
  }

  // ── Color Grading ────────────────────────────────────────────────────────
  const shadowGrade = castToGrading(shadowCast);
  const midtoneGrade = castToGrading(midtoneCast);
  const highlightGrade = castToGrading(highlightCast);

  // ── Tone Curve ───────────────────────────────────────────────────────────
  // Subtle S-curve based on shadows/highlights settings
  const shadowLift = Math.abs(blacks) / 4;
  const highlightPull = highlights / 4;

  const toneCurve = [
    { input: 0,   output: 0 },
    { input: 25,  output: clamp(Math.round(25 + shadowLift), 0, 60) },
    { input: 128, output: 128 },
    { input: 220, output: clamp(Math.round(220 + highlightPull), 180, 240) },
    { input: 255, output: 255 },
  ];

  return {
    temperature,
    tint,
    exposure,
    contrast,
    highlights,
    shadows,
    whites,
    blacks,
    vibrance,
    saturation,
    hslHue,
    hslSaturation,
    hslLuminance,
    shadowHue:    shadowGrade.hue,
    shadowSat:    shadowGrade.sat,
    midtoneHue:   midtoneGrade.hue,
    midtoneSat:   midtoneGrade.sat,
    highlightHue: highlightGrade.hue,
    highlightSat: highlightGrade.sat,
    colorGradingBlending: 50,
    colorGradingBalance:  0,
    toneCurve,
  };
}
