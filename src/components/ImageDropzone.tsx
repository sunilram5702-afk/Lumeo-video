import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { X, ImagePlus, Info } from 'lucide-react';

const MAX_SIZE = 5 * 1024 * 1024; // 5MB

export interface UploadedImage {
  file: File;
  previewUrl: string;
  base64: string;
}

export function useImageUpload() {
  const [image, setImage] = useState<UploadedImage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const processFile = useCallback((file: File) => {
    setError(null);
    if (!file.type.startsWith('image/')) {
      setError('Please choose an image file (JPG or PNG).');
      return;
    }
    if (file.size > MAX_SIZE) {
      setError('Image is larger than 5MB. Please pick a smaller photo.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      setImage({ file, previewUrl: dataUrl, base64: dataUrl });
    };
    reader.onerror = () => setError('Could not read that file. Try another photo.');
    reader.readAsDataURL(file);
  }, []);

  const clear = useCallback(() => {
    setImage((prev) => {
      if (prev) URL.revokeObjectURL(prev.previewUrl);
      return null;
    });
    setError(null);
    if (inputRef.current) inputRef.current.value = '';
  }, []);

  return { image, error, setError, processFile, clear, inputRef };
}

interface DropzoneProps {
  uploaded: UploadedImage | null;
  error: string | null;
  onFile: (f: File) => void;
  onClear: () => void;
  inputRef: RefObject<HTMLInputElement>;
  onDropzoneClick: () => void;
}

export function ImageDropzone({ uploaded, error, onFile, onClear, inputRef, onDropzoneClick }: DropzoneProps) {
  const [dragging, setDragging] = useState(false);

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onFile(f);
        }}
      />
      {uploaded ? (
        <div className="relative rounded-xl overflow-hidden border border-white/10 animate-fade-in">
          <img src={uploaded.previewUrl} alt="Character reference" className="w-full max-h-48 object-cover" />
          <button
            onClick={onClear}
            className="absolute top-2 right-2 p-1.5 rounded-full bg-black/60 backdrop-blur text-ink hover:bg-black/80 transition-colors"
            aria-label="Remove image"
          >
            <X size={14} />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={onDropzoneClick}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            const f = e.dataTransfer.files?.[0];
            if (f) onFile(f);
          }}
          className={`w-full rounded-xl border-2 border-dashed transition-all duration-200 p-6 flex flex-col items-center gap-2 ${
            dragging
              ? 'border-glow-400 bg-glow-500/10'
              : 'border-white/15 hover:border-glow-400/50 hover:bg-white/[0.03]'
          }`}
        >
          <span className="p-2.5 rounded-full bg-glow-500/15 text-glow-300">
            <ImagePlus size={20} />
          </span>
          <span className="text-sm font-medium text-ink">Tap to upload or drag a photo here</span>
          <span className="text-xs text-ink-faint">JPG or PNG, up to 5MB</span>
        </button>
      )}
      {error && <p className="mt-2 text-xs text-danger">{error}</p>}
      <p className="mt-2.5 flex items-start gap-1.5 text-[11px] text-ink-faint leading-relaxed">
        <Info size={12} className="shrink-0 mt-0.5" />
        Upload your master character photo to keep the same face across scenes.
      </p>
    </div>
  );
}
