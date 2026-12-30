import type { VideoMeta } from './types';

const DB_NAME = 'lumeo-videos';
const STORE = 'videos';

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) {
        const store = db.createObjectStore(STORE, { keyPath: 'meta.id' });
        store.createIndex('by-created', 'meta.createdAt');
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function putVideo(meta: VideoMeta, blob: Blob): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put({ meta, blob });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Quota or availability issues — item still lives in the in-memory session gallery.
  }
}

export async function deleteVideo(id: string): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    /* noop */
  }
}

export async function getAllVideos(): Promise<{ meta: VideoMeta; blob: Blob }[]> {
  try {
    const db = await openDB();
    const rows = await new Promise<{ meta: VideoMeta; blob: Blob }[]>((resolve, reject) => {
      const tx = db.transaction(STORE, 'readonly');
      const req = tx.objectStore(STORE).getAll();
      req.onsuccess = () => resolve(req.result as { meta: VideoMeta; blob: Blob }[]);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return rows.sort((a, b) => b.meta.createdAt - a.meta.createdAt);
  } catch {
    return [];
  }
}
