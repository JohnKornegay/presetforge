'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import type { ColorSwatch } from '@/types';

interface Props {
  palette: ColorSwatch[];
}

function Swatch({ swatch }: { swatch: ColorSwatch }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    await navigator.clipboard.writeText(swatch.hex);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <button
      onClick={copy}
      title={`Copy ${swatch.hex}`}
      className="flex flex-col items-center gap-2 group focus:outline-none"
    >
      <div
        className="w-full h-14 rounded-xl shadow-lg transition-transform duration-150 group-hover:scale-105 relative overflow-hidden"
        style={{ backgroundColor: swatch.hex }}
      >
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-150 bg-black/20">
          {copied ? (
            <Check className="w-4 h-4 text-white drop-shadow" />
          ) : (
            <Copy className="w-4 h-4 text-white drop-shadow" />
          )}
        </div>
      </div>
      <div className="text-center">
        <p className="text-[11px] font-mono text-zinc-300">{swatch.hex.toUpperCase()}</p>
        <p className="text-[10px] text-zinc-600">{swatch.percentage}%</p>
      </div>
    </button>
  );
}

export function ColorPalette({ palette }: Props) {
  return (
    <div className="space-y-3">
      <h3 className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
        Color Palette
      </h3>
      <div className="grid grid-cols-6 gap-2">
        {palette.map((swatch, i) => (
          <Swatch key={i} swatch={swatch} />
        ))}
      </div>
      <p className="text-[10px] text-zinc-600">Click a swatch to copy hex</p>
    </div>
  );
}
