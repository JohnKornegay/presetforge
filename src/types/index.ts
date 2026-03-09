export interface RGBColor {
  r: number;
  g: number;
  b: number;
}

export interface HSLColor {
  h: number; // 0–360
  s: number; // 0–100
  l: number; // 0–100
}

export interface LabColor {
  L: number;
  a: number;
  b: number;
}

export interface ColorSwatch {
  hex: string;
  rgb: RGBColor;
  hsl: HSLColor;
  percentage: number;
}

export interface HueStats {
  hueName: 'Red' | 'Orange' | 'Yellow' | 'Green' | 'Aqua' | 'Blue' | 'Purple' | 'Magenta';
  hueRange: [number, number];
  pixelCount: number;
  averageSaturation: number;
  averageLuminance: number;
}

export interface ImageStats {
  averageLuminance: number;
  luminanceStdDev: number;
  p2Luminance: number;
  p98Luminance: number;
  p25Luminance: number;
  p75Luminance: number;
  averageR: number;
  averageG: number;
  averageB: number;
  rbRatio: number;
  gImbalance: number;
  averageSaturation: number;
  hueStats: HueStats[];
  shadowCast: RGBColor;
  midtoneCast: RGBColor;
  highlightCast: RGBColor;
  totalPixels: number;
}

export interface LightroomParams {
  temperature: number;
  tint: number;
  exposure: number;
  contrast: number;
  highlights: number;
  shadows: number;
  whites: number;
  blacks: number;
  vibrance: number;
  saturation: number;
  hslHue: Record<string, number>;
  hslSaturation: Record<string, number>;
  hslLuminance: Record<string, number>;
  shadowHue: number;
  shadowSat: number;
  midtoneHue: number;
  midtoneSat: number;
  highlightHue: number;
  highlightSat: number;
  colorGradingBlending: number;
  colorGradingBalance: number;
  toneCurve: ToneCurvePoint[];
}

export interface ToneCurvePoint {
  input: number;
  output: number;
}

export interface AnalysisResult {
  imageUrl: string;
  palette: ColorSwatch[];
  stats: ImageStats;
  params: LightroomParams;
  xmpContent: string;
}

export type AnalysisPhase = 'idle' | 'loading' | 'analyzing' | 'complete' | 'error';
