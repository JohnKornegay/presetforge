import { Aperture } from 'lucide-react';

export function AppHeader() {
  return (
    <header className="flex flex-col items-center py-10 px-4 text-center">
      <div className="flex items-center gap-3 mb-3">
        <div className="p-2 rounded-xl bg-gradient-to-br from-purple-600 to-blue-600">
          <Aperture className="w-6 h-6 text-white" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-white">
          Preset<span className="text-purple-400">Forge</span>
        </h1>
      </div>
      <p className="text-sm text-zinc-400 max-w-md">
        Upload a reference image to generate a Lightroom Classic preset and color palette,
        calibrated to match its tones and colors.
      </p>
    </header>
  );
}
