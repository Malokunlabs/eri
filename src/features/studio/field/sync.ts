"use client";

import { idb, type QueuedInterview } from "@/features/studio/field/store";
import { supabaseBrowser } from "@/lib/supabase/client";

const ext = (mime: string) =>
  mime.includes("png") ? "png" : mime.includes("webp") ? "webp" : mime.includes("jpeg") || mime.includes("jpg") ? "jpg" : mime.includes("mp4") ? "m4a" : mime.includes("mpeg") ? "mp3" : mime.includes("ogg") ? "ogg" : mime.startsWith("audio") ? "webm" : "jpg";

const duplicate = (e: { code?: string; message?: string } | null) =>
  Boolean(e && (e.code === "23505" || /duplicate|already exists/i.test(e.message ?? "")));

let running: Promise<{ sent: number; failed: number }> | null = null;

// Sends every queued interview, then its photos and audio. Each step is safe to
// repeat: ids are made on the phone, so a retry after a dropped connection
// never creates a second copy.
export function syncQueue() {
  if (running) return running;
  running = (async () => {
    let sent = 0;
    let failed = 0;
    if (typeof navigator !== "undefined" && !navigator.onLine) return { sent, failed };
    const sb = supabaseBrowser();
    const items = await idb.queue();
    for (const item of items) {
      const next: QueuedInterview = { ...item, sentMedia: [...item.sentMedia], error: null };
      try {
        if (!next.sentInterview) {
          const { error } = await sb.from("interviews").insert(next.row);
          if (error && !duplicate(error)) throw new Error(error.message);
          next.sentInterview = true;
          await idb.enqueue(next);
        }
        for (const m of next.media) {
          if (next.sentMedia.includes(m.evidenceId)) continue;
          const path = `${next.row.study_id}/${next.row.id}/${m.evidenceId}.${ext(m.mime)}`;
          const up = await sb.storage.from("evidence").upload(path, m.blob, { contentType: m.mime, upsert: false });
          if (up.error && !duplicate(up.error)) throw new Error(up.error.message);
          const { error } = await sb.from("evidence").insert({
            id: m.evidenceId,
            interview_id: next.row.id,
            study_id: next.row.study_id,
            question_id: m.questionId,
            kind: m.kind,
            path,
            sha256: m.sha256,
            lat: m.lat,
            lng: m.lng,
            taken_at: m.takenAt,
          });
          if (error && !duplicate(error)) throw new Error(error.message);
          next.sentMedia.push(m.evidenceId);
          await idb.enqueue(next);
        }
        await idb.dequeue(next.id);
        sent += 1;
      } catch (e) {
        failed += 1;
        next.error = e instanceof Error ? e.message : "Could not send";
        await idb.enqueue(next);
      }
    }
    return { sent, failed };
  })().finally(() => {
    running = null;
  });
  return running;
}
