'use client';

import { useState, useCallback } from 'react';
import type { AnalysisPhase, AnalysisResult } from '@/types';
import { extractPixels, buildPixelArray, extractPalette, computeImageStats } from '@/lib/colorAnalysis';
import { mapToLightroomParams } from '@/lib/lightroomMapping';
import { generateXmp } from '@/lib/xmpGenerator';

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = url;
  });
}

export function useImageAnalysis() {
  const [phase, setPhase] = useState<AnalysisPhase>('idle');
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const analyzeImage = useCallback(async (file: File) => {
    setPhase('loading');
    setError(null);
    setResult(null);

    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setError('Please upload a JPEG, PNG, or WebP image.');
      setPhase('error');
      return;
    }

    const imageUrl = URL.createObjectURL(file);

    try {
      const imgEl = await loadImage(imageUrl);
      setPhase('analyzing');

      // Small yield so React can re-render the "analyzing" state
      await new Promise((r) => setTimeout(r, 10));

      const { data, width, height } = extractPixels(imgEl);
      const pixels = buildPixelArray(data);

      const palette = extractPalette(pixels, 6);
      const stats = computeImageStats(pixels);
      const params = mapToLightroomParams(stats);
      const xmpContent = generateXmp(params);

      setResult({ imageUrl, palette, stats, params, xmpContent });
      setPhase('complete');
    } catch (err) {
      URL.revokeObjectURL(imageUrl);
      setError(err instanceof Error ? err.message : 'Analysis failed. Please try another image.');
      setPhase('error');
    }
  }, []);

  const reset = useCallback(() => {
    if (result?.imageUrl) URL.revokeObjectURL(result.imageUrl);
    setResult(null);
    setPhase('idle');
    setError(null);
  }, [result]);

  return { phase, result, error, analyzeImage, reset };
}
