import type { InstrumentIndex } from "./studio-stage";

export interface RecordedNoteEvent {
  type: "on" | "off";
  tMs: number;
  instrument: InstrumentIndex;
  noteId: string;
  n: number;
}

export interface StudioTake {
  version: 1;
  createdAt: number;
  durationMs: number;
  events: RecordedNoteEvent[];
}

export const MAX_TAKE_DURATION_MS = 5 * 60 * 1000;
export const MAX_TAKE_EVENTS = 2000;

export function validateStudioTake(data: unknown): data is StudioTake {
  if (!data || typeof data !== "object") return false;
  const t = data as Record<string, unknown>;
  if (t.version !== 1) return false;
  if (typeof t.durationMs !== "number" || t.durationMs < 0 || t.durationMs > MAX_TAKE_DURATION_MS) {
    return false;
  }
  if (!Array.isArray(t.events) || t.events.length > MAX_TAKE_EVENTS) return false;
  return t.events.every((ev) => {
    if (!ev || typeof ev !== "object") return false;
    const e = ev as Record<string, unknown>;
    return (
      (e.type === "on" || e.type === "off") &&
      typeof e.tMs === "number" &&
      e.tMs >= 0 &&
      e.tMs <= MAX_TAKE_DURATION_MS &&
      typeof e.instrument === "number" &&
      e.instrument >= 0 &&
      e.instrument <= 4 &&
      typeof e.noteId === "string" &&
      typeof e.n === "number"
    );
  });
}
