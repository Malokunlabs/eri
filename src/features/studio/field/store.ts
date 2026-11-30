"use client";

import type { Place, Study } from "@/features/studio/types";

// The field app keeps everything on the phone first: the study it needs to run
// offline, interviews waiting to be sent, and their photos and audio. Nothing
// leaves the queue until the server has confirmed it.

export type CachedStudy = {
  study: Study;
  places: Place[];
  agentId: string;
  fieldGuide: string[];
  cachedAt: string;
};

export type QueuedMedia = {
  evidenceId: string;
  questionId: string;
  kind: "photo" | "audio";
  mime: string;
  blob: Blob;
  sha256: string;
  takenAt: string;
  lat: number | null;
  lng: number | null;
};

export type QueuedInterview = {
  id: string;
  row: {
    id: string;
    study_id: string;
    place_id: string;
    agent_id: string;
    version: number;
    answers: Record<string, unknown>;
    respondent_phone: string | null;
    consent: true;
    consent_at: string;
    lat: number | null;
    lng: number | null;
    accuracy_m: number | null;
    started_at: string;
    ended_at: string;
    device: string;
  };
  media: QueuedMedia[];
  sentInterview: boolean;
  sentMedia: string[];
  error: string | null;
  queuedAt: string;
};

const DB = "eri-field";
const VERSION = 1;

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains("studies")) db.createObjectStore("studies");
      if (!db.objectStoreNames.contains("queue")) db.createObjectStore("queue");
      if (!db.objectStoreNames.contains("meta")) db.createObjectStore("meta");
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function tx<T>(store: string, mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise<T>((resolve, reject) => {
    const t = db.transaction(store, mode);
    const req = fn(t.objectStore(store));
    t.oncomplete = () => resolve(req.result);
    t.onerror = () => reject(t.error);
    t.onabort = () => reject(t.error);
  });
}

export const idb = {
  getStudy: (id: string) => tx<CachedStudy | undefined>("studies", "readonly", (s) => s.get(id)),
  putStudy: (c: CachedStudy) => tx("studies", "readwrite", (s) => s.put(c, c.study.id)),
  allStudies: () => tx<CachedStudy[]>("studies", "readonly", (s) => s.getAll()),
  clearStudies: () => tx("studies", "readwrite", (s) => s.clear()),
  queue: () => tx<QueuedInterview[]>("queue", "readonly", (s) => s.getAll()),
  enqueue: (q: QueuedInterview) => tx("queue", "readwrite", (s) => s.put(q, q.id)),
  dequeue: (id: string) => tx("queue", "readwrite", (s) => s.delete(id)),
  getMeta: <T,>(k: string) => tx<T | undefined>("meta", "readonly", (s) => s.get(k)),
  setMeta: (k: string, v: unknown) => tx("meta", "readwrite", (s) => s.put(v, k)),
};

export async function sha256(blob: Blob) {
  const buf = await crypto.subtle.digest("SHA-256", await blob.arrayBuffer());
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

// Shrink camera photos before they are stored, so a day's work fits on a
// low-end phone and sends quickly on a weak connection.
export async function compressPhoto(file: Blob, maxSide = 1600, quality = 0.8): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
    const w = Math.round(bmp.width * scale);
    const h = Math.round(bmp.height * scale);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    canvas.getContext("2d")?.drawImage(bmp, 0, 0, w, h);
    bmp.close();
    const out = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", quality));
    return out ?? file;
  } catch {
    return file;
  }
}

export function position(timeout = 12000): Promise<GeolocationPosition | null> {
  return new Promise((resolve) => {
    if (!("geolocation" in navigator)) return resolve(null);
    navigator.geolocation.getCurrentPosition(resolve, () => resolve(null), { enableHighAccuracy: true, timeout, maximumAge: 60000 });
  });
}
