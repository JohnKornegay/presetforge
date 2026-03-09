'use client';

import { useRef, useState, DragEvent, ChangeEvent } from 'react';
import { Upload, ImageIcon } from 'lucide-react';

interface Props {
  onFile: (file: File) => void;
}

export function ImageUploader({ onFile }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const handleFile = (file: File | null | undefined) => {
    if (file) onFile(file);
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const onChange = (e: ChangeEvent<HTMLInputElement>) => {
    handleFile(e.target.files?.[0]);
    e.target.value = '';
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
      onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={onDrop}
      className={`
        w-full max-w-xl mx-auto rounded-2xl border-2 border-dashed cursor-pointer
        flex flex-col items-center justify-center gap-4 py-16 px-8 transition-all duration-200
        ${isDragOver
          ? 'border-purple-400 bg-purple-950/30 shadow-[0_0_30px_rgba(168,85,247,0.2)]'
          : 'border-zinc-700 bg-zinc-900/60 hover:border-zinc-500 hover:bg-zinc-900'}
      `}
    >
      <div className={`p-4 rounded-full transition-colors duration-200 ${isDragOver ? 'bg-purple-600/30' : 'bg-zinc-800'}`}>
        {isDragOver ? (
          <ImageIcon className="w-8 h-8 text-purple-400" />
        ) : (
          <Upload className="w-8 h-8 text-zinc-400" />
        )}
      </div>

      <div className="text-center space-y-1">
        <p className="text-sm font-medium text-zinc-200">
          {isDragOver ? 'Drop your image here' : 'Drag & drop or click to upload'}
        </p>
        <p className="text-xs text-zinc-500">JPEG, PNG, WebP — up to any size</p>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={onChange}
      />
    </div>
  );
}
