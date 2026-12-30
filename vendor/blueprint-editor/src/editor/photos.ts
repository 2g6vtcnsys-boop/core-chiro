// Photos he picks on the editor page: shrunk in his browser, kept on his own
// device until he publishes. Only the editor page uses this; visitors to the
// public site never load it.

const MAX = 1600; // longest side, in pixels
const QUALITY = 0.82;

export type Shrunk = { blob: Blob; w: number; h: number; ext: "webp" | "jpg" };

/**
 * Resize to at most 1600px on the longest side and re-encode. Re-encoding
 * through a canvas drops the file's metadata, phone GPS included. Safari can't
 * encode WebP from a canvas, so it gets JPEG.
 */
export async function shrink(file: File): Promise<Shrunk> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    await img.decode();
    const scale = Math.min(1, MAX / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.round(img.naturalWidth * scale);
    const h = Math.round(img.naturalHeight * scale);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    canvas.getContext("2d")!.drawImage(img, 0, 0, w, h);
    const encode = (type: string) => new Promise<Blob | null>((r) => canvas.toBlob(r, type, QUALITY));
    const webp = await encode("image/webp");
    if (webp && webp.type === "image/webp") return { blob: webp, w, h, ext: "webp" };
    const jpg = await encode("image/jpeg");
    if (!jpg) throw new Error("This photo couldn't be read. Try another one.");
    return { blob: jpg, w, h, ext: "jpg" };
  } finally {
    URL.revokeObjectURL(url);
  }
}

// ---- drafts of photos, in IndexedDB (text drafts are small and go in localStorage)

const DB = "blueprint-editor";
const STORE = "photos";

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function tx<T>(mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const req = run(db.transaction(STORE, mode).objectStore(STORE));
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

// Stored as raw bytes, not as a Blob: iPhone Safari can refuse Blobs here
// ("Error preparing Blob/File data to be stored in object store").
type Stored = { bytes: ArrayBuffer; type: string };
export const putPhoto = async (id: string, blob: Blob) => {
  const rec: Stored = { bytes: await blob.arrayBuffer(), type: blob.type };
  return tx("readwrite", (s) => s.put(rec, id));
};
export const dropPhoto = (id: string) => tx("readwrite", (s) => s.delete(id));

export async function allPhotos(): Promise<Map<string, Blob>> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const out = new Map<string, Blob>();
    const req = db.transaction(STORE).objectStore(STORE).openCursor();
    req.onsuccess = () => {
      const c = req.result;
      if (!c) return resolve(out);
      const v = c.value as Stored | Blob;
      out.set(String(c.key), v instanceof Blob ? v : new Blob([v.bytes], { type: v.type }));
      c.continue();
    };
    req.onerror = () => reject(req.error);
  });
}
