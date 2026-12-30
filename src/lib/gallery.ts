import type { VideoMeta } from './types';

export interface GalleryItem {
  meta: VideoMeta;
  url: string;
  blob?: Blob;
  videoEl?: HTMLVideoElement | null;
}
