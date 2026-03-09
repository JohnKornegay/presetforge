'use client';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { LightroomParams, ImageStats } from '@/types';

interface Props {
  params: LightroomParams;
  stats: ImageStats;
}

const HUE_NAMES = ['Red', 'Orange', 'Yellow', 'Green', 'Aqua', 'Blue', 'Purple', 'Magenta'];

function ParamRow({
  label,
  value,
  min,
  max,
  unit = '',
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  unit?: string;
}) {
  const color =
    value > 0 ? 'text-blue-400' : value < 0 ? 'text-orange-400' : 'text-zinc-500';

  const rangeSpan = max - min;
  const pct = rangeSpan > 0 ? ((value - min) / rangeSpan) * 100 : 50;

  return (
    <div className="flex items-center gap-3 py-1.5 border-b border-zinc-800 last:border-0">
      <span className="text-xs text-zinc-400 w-28 shrink-0">{label}</span>
      <div className="flex-1 h-1 bg-zinc-800 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full bg-zinc-600 transition-all"
          style={{ width: `${Math.max(2, pct)}%` }}
        />
      </div>
      <span className={`text-xs font-mono w-16 text-right shrink-0 ${color}`}>
        {value > 0 ? `+${value}` : value}{unit}
      </span>
    </div>
  );
}

function ColorGradeSwatch({ hue, sat, label }: { hue: number; sat: number; label: string }) {
  const bg =
    sat > 0
      ? `hsl(${hue}, ${sat * 2}%, 45%)`
      : 'hsl(0, 0%, 30%)';

  return (
    <div className="flex items-center gap-3 py-1.5 border-b border-zinc-800 last:border-0">
      <div className="w-4 h-4 rounded-sm shrink-0" style={{ backgroundColor: bg }} />
      <span className="text-xs text-zinc-400 w-24 shrink-0">{label}</span>
      <span className="text-xs font-mono text-zinc-400">
        {sat === 0 ? 'Neutral' : `H:${hue}° S:${sat}`}
      </span>
    </div>
  );
}

export function PresetValues({ params, stats }: Props) {
  return (
    <div className="space-y-3">
      <h3 className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
        Preset Parameters
      </h3>

      <Tabs defaultValue="basic">
        <TabsList className="bg-zinc-800 w-full grid grid-cols-4">
          <TabsTrigger value="basic"  className="text-xs">Basic</TabsTrigger>
          <TabsTrigger value="hsl"    className="text-xs">HSL</TabsTrigger>
          <TabsTrigger value="grade"  className="text-xs">Grade</TabsTrigger>
          <TabsTrigger value="stats"  className="text-xs">Stats</TabsTrigger>
        </TabsList>

        {/* ── Basic ── */}
        <TabsContent value="basic" className="mt-3 space-y-0">
          <ParamRow label="Temp (K)"   value={params.temperature}   min={2000}  max={50000} />
          <ParamRow label="Tint"       value={params.tint}           min={-150}  max={150}   />
          <ParamRow label="Exposure"   value={params.exposure * 100} min={-250}  max={250}   unit=" (×0.01)" />
          <ParamRow label="Contrast"   value={params.contrast}       min={-100}  max={100}   />
          <ParamRow label="Highlights" value={params.highlights}     min={-100}  max={100}   />
          <ParamRow label="Shadows"    value={params.shadows}        min={-100}  max={100}   />
          <ParamRow label="Whites"     value={params.whites}         min={-100}  max={100}   />
          <ParamRow label="Blacks"     value={params.blacks}         min={-100}  max={100}   />
          <ParamRow label="Vibrance"   value={params.vibrance}       min={-100}  max={100}   />
          <ParamRow label="Saturation" value={params.saturation}     min={-100}  max={100}   />
        </TabsContent>

        {/* ── HSL ── */}
        <TabsContent value="hsl" className="mt-3">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="text-zinc-500 border-b border-zinc-800">
                  <th className="text-left py-1.5 pr-3 font-medium">Hue</th>
                  <th className="text-right py-1.5 px-2 font-medium text-blue-400">Hue Shift</th>
                  <th className="text-right py-1.5 px-2 font-medium text-purple-400">Sat</th>
                  <th className="text-right py-1.5 pl-2 font-medium text-yellow-400">Lum</th>
                </tr>
              </thead>
              <tbody>
                {HUE_NAMES.map((name) => (
                  <tr key={name} className="border-b border-zinc-800 last:border-0">
                    <td className="py-1.5 pr-3 text-zinc-400">{name}</td>
                    {[params.hslHue, params.hslSaturation, params.hslLuminance].map((map, i) => {
                      const v = map[name] ?? 0;
                      const c = v > 0 ? 'text-blue-400' : v < 0 ? 'text-orange-400' : 'text-zinc-600';
                      return (
                        <td key={i} className={`text-right py-1.5 px-2 font-mono ${c}`}>
                          {v > 0 ? `+${v}` : v}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>

        {/* ── Color Grading ── */}
        <TabsContent value="grade" className="mt-3 space-y-0">
          <ColorGradeSwatch hue={params.shadowHue}    sat={params.shadowSat}    label="Shadows"    />
          <ColorGradeSwatch hue={params.midtoneHue}   sat={params.midtoneSat}   label="Midtones"   />
          <ColorGradeSwatch hue={params.highlightHue} sat={params.highlightSat} label="Highlights" />
          <div className="pt-2">
            <ParamRow label="Blending"   value={params.colorGradingBlending} min={0}    max={100} />
            <ParamRow label="Balance"    value={params.colorGradingBalance}  min={-100} max={100} />
          </div>
        </TabsContent>

        {/* ── Stats ── */}
        <TabsContent value="stats" className="mt-3">
          <div className="space-y-0">
            {[
              { label: 'Avg Luminance',  value: (stats.averageLuminance * 100).toFixed(1) + '%' },
              { label: 'Lum Std Dev',    value: (stats.luminanceStdDev * 100).toFixed(1) + '%' },
              { label: 'p2 (Black Pt)',  value: (stats.p2Luminance * 100).toFixed(1) + '%' },
              { label: 'p25 (Shadow)',   value: (stats.p25Luminance * 100).toFixed(1) + '%' },
              { label: 'p98 (White Pt)', value: (stats.p98Luminance * 100).toFixed(1) + '%' },
              { label: 'Avg Red',        value: Math.round(stats.averageR).toString() },
              { label: 'Avg Green',      value: Math.round(stats.averageG).toString() },
              { label: 'Avg Blue',       value: Math.round(stats.averageB).toString() },
              { label: 'R:B Ratio',      value: stats.rbRatio.toFixed(3) },
              { label: 'G Imbalance',    value: stats.gImbalance.toFixed(1) },
              { label: 'Avg Saturation', value: (stats.averageSaturation * 100).toFixed(1) + '%' },
              { label: 'Pixels Sampled', value: stats.totalPixels.toLocaleString() },
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between py-1.5 border-b border-zinc-800 last:border-0">
                <span className="text-xs text-zinc-500">{label}</span>
                <span className="text-xs font-mono text-zinc-300">{value}</span>
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
