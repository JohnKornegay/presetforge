'use client';

import Image from 'next/image';
import { Loader2, RefreshCw } from 'lucide-react';
import { AppHeader } from '@/components/AppHeader';
import { ImageUploader } from '@/components/ImageUploader';
import { ColorPalette } from '@/components/ColorPalette';
import { PresetValues } from '@/components/PresetValues';
import { DownloadButton } from '@/components/DownloadButton';
import { useImageAnalysis } from '@/hooks/useImageAnalysis';

export default function Home() {
  const { phase, result, error, analyzeImage, reset } = useImageAnalysis();

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--background)' }}>
      <div className="max-w-4xl mx-auto px-4 pb-16">
        <AppHeader />

        {/* ── Idle ── */}
        {phase === 'idle' && (
          <ImageUploader onFile={analyzeImage} />
        )}

        {/* ── Loading / Analyzing ── */}
        {(phase === 'loading' || phase === 'analyzing') && (
          <div className="flex flex-col items-center justify-center gap-4 py-24">
            <Loader2 className="w-8 h-8 text-purple-400 animate-spin" />
            <p className="text-sm text-zinc-400">
              {phase === 'loading' ? 'Loading image…' : 'Analyzing colors & tones…'}
            </p>
          </div>
        )}

        {/* ── Error ── */}
        {phase === 'error' && (
          <div className="flex flex-col items-center gap-4 py-20 text-center">
            <p className="text-sm text-red-400">{error}</p>
            <button
              onClick={reset}
              className="text-xs text-zinc-400 hover:text-zinc-200 flex items-center gap-1.5 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Try again
            </button>
          </div>
        )}

        {/* ── Complete ── */}
        {phase === 'complete' && result && (
          <div className="space-y-6">
            {/* Top grid: image + right panel */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Image preview */}
              <div className="rounded-2xl overflow-hidden bg-zinc-900 aspect-[4/3] relative border border-zinc-800">
                <Image
                  src={result.imageUrl}
                  alt="Reference image"
                  fill
                  className="object-contain"
                  unoptimized
                />
              </div>

              {/* Right: palette + preset values */}
              <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-5 space-y-5 overflow-y-auto max-h-[420px]">
                <ColorPalette palette={result.palette} />
                <div className="border-t border-zinc-800 pt-4">
                  <PresetValues params={result.params} stats={result.stats} />
                </div>
              </div>
            </div>

            {/* Download + reset row */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1">
                <DownloadButton xmpContent={result.xmpContent} />
              </div>
              <button
                onClick={reset}
                className="flex items-center justify-center gap-1.5 px-5 py-3.5 rounded-xl border border-zinc-700 text-sm text-zinc-400 hover:text-zinc-200 hover:border-zinc-500 transition-colors"
              >
                <RefreshCw className="w-4 h-4" /> New Image
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
