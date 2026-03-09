'use client';

import { useState } from 'react';
import { Download, Check } from 'lucide-react';
import { downloadXmp } from '@/lib/xmpGenerator';

interface Props {
  xmpContent: string;
  disabled?: boolean;
}

export function DownloadButton({ xmpContent, disabled }: Props) {
  const [done, setDone] = useState(false);

  const handleClick = () => {
    downloadXmp(xmpContent, 'presetforge.xmp');
    setDone(true);
    setTimeout(() => setDone(false), 2000);
  };

  return (
    <button
      onClick={handleClick}
      disabled={disabled}
      className={`
        w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl
        font-semibold text-sm text-white transition-all duration-200
        ${done
          ? 'bg-green-600 hover:bg-green-600'
          : 'bg-gradient-to-r from-purple-600 to-blue-600 hover:brightness-110 active:scale-[0.98]'}
        disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:brightness-100
      `}
    >
      {done ? (
        <>
          <Check className="w-4 h-4" />
          Preset Downloaded
        </>
      ) : (
        <>
          <Download className="w-4 h-4" />
          Download .xmp Preset
        </>
      )}
    </button>
  );
}
