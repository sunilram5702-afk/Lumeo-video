import { useCallback, useEffect, useState } from 'react';
import { Play, Copy, Check, Download, Trash2, Film } from 'lucide-react';
import { getAllVideos, deleteVideo } from '@/lib/videoStore';
import type { VideoMeta } from '@/lib/types';
import type { GalleryItem } from '@/lib/gallery';

interface GalleryProps {
  items: GalleryItem[];
  onReusePrompt: (prompt: string) => void;
  onDeleted: (id: string) => void;
  onGoStudio: () => void;
}

function timeAgo(ts: number): string {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

export function downloadVideo(meta: VideoMeta, blobOrUrl: Blob | string) {
  const url = typeof blobOrUrl === 'string' ? blobOrUrl : URL.createObjectURL(blobOrUrl);
  const a = document.createElement('a');
  a.href = url;
  a.download = `lumeo-scene-${meta.id.slice(-6)}.mp4`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  if (typeof blobOrUrl !== 'string') setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export function Gallery({ items, onReusePrompt, onDeleted, onGoStudio }: GalleryProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyPrompt = useCallback((item: GalleryItem) => {
    void navigator.clipboard.writeText(item.meta.prompt).then(() => {
      setCopiedId(item.meta.id);
      setTimeout(() => setCopiedId(null), 1600);
    });
  }, []);

  const handleDelete = useCallback(
    (item: GalleryItem) => {
      URL.revokeObjectURL(item.url);
      void deleteVideo(item.meta.id);
      onDeleted(item.meta.id);
    },
    [onDeleted]
  );

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto text-center py-16 px-4 animate-fade-in">
        <span className="inline-flex p-4 rounded-2xl bg-glow-500/15 text-glow-300 mb-4 animate-float">
          <Film size={28} />
        </span>
        <h2 className="font-display font-semibold text-xl">No creations yet</h2>
        <p className="text-sm text-ink-dim mt-2 leading-relaxed">
          Videos you generate in the Studio appear here for instant replay and re-download on this device.
        </p>
        <button onClick={onGoStudio} className="btn-primary mt-6 px-6 py-2.5 text-sm">
          Open Studio
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {items.map((item, idx) => (
        <div
          key={item.meta.id}
          className="glass rounded-2xl overflow-hidden group animate-fade-up"
          style={{ animationDelay: `${idx * 60}ms` }}
        >
          <div className={`relative bg-black ${item.meta.aspect === '9:16' ? 'aspect-[9/16]' : 'aspect-video'}`}>
            <video
              controls
              loop
              playsInline
              preload="metadata"
              ref={(el) => {
                item.videoEl = el;
              }}
              className="w-full h-full object-cover"
              src={item.url}
            />
            <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/60 backdrop-blur text-[10px] font-bold text-ink-dim">
              {item.meta.aspect} · {item.meta.duration}s
            </span>
          </div>
          <div className="p-3.5 space-y-2.5">
            <p className="text-xs text-ink-dim leading-relaxed line-clamp-2 min-h-[2rem]">{item.meta.prompt}</p>
            <div className="flex items-center justify-between text-[10px] text-ink-faint">
              <span>{timeAgo(item.meta.createdAt)}</span>
              <span>{(item.meta.sizeBytes / 1024 / 1024).toFixed(1)} MB</span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              <button
                onClick={() => {
                  const vid = item.videoEl;
                  if (vid) {
                    vid.currentTime = 0;
                    void vid.play();
                  }
                }}
                className="btn-ghost py-1.5 justify-center"
                title="Replay"
                aria-label="Replay"
              >
                <Play size={13} />
              </button>
              <button onClick={() => copyPrompt(item)} className="btn-ghost py-1.5 justify-center" title="Copy prompt">
                {copiedId === item.meta.id ? <Check size={13} className="text-success" /> : <Copy size={13} />}
              </button>
              <button
                onClick={() => downloadVideo(item.meta, item.blob ?? item.url)}
                className="btn-ghost py-1.5 justify-center"
                title="Download MP4"
              >
                <Download size={13} />
              </button>
              <button
                onClick={() => handleDelete(item)}
                className="btn-ghost py-1.5 justify-center hover:text-danger hover:border-danger/40"
                title="Delete"
              >
                <Trash2 size={13} />
              </button>
            </div>
            <button onClick={() => onReusePrompt(item.meta.prompt)} className="btn-ghost w-full py-1.5 text-xs">
              Reuse this prompt
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
