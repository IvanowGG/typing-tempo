/** Test history and settings persisted in localStorage (with safe fallbacks). */

export type Mode = 'time' | 'words' | 'passage' | 'code';

export interface HistoryEntry {
  id: string;
  date: string;
  mode: Mode;
  option: string;
  wpm: number;
  raw: number;
  accuracy: number;
  consistency: number;
  chars: number;
  durationMs: number;
  keyHits: Record<string, number>;
  keyErrors: Record<string, number>;
}

const HISTORY_KEY = 'typing-tempo:history';
export const MAX_HISTORY = 500;

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or blocked: the app still works without persistence */
  }
}

export function loadHistory(): HistoryEntry[] {
  const list = read<unknown>(HISTORY_KEY, []);
  return Array.isArray(list) ? (list as HistoryEntry[]).filter((e) => typeof e?.wpm === 'number') : [];
}

export function addHistory(entry: HistoryEntry): HistoryEntry[] {
  const list = [...loadHistory(), entry].slice(-MAX_HISTORY);
  write(HISTORY_KEY, list);
  return list;
}

export function clearHistory(): void {
  write(HISTORY_KEY, []);
}

/** Sums per-key hits and errors across tests for the all-time heatmap. */
export function aggregateKeys(list: HistoryEntry[]): { hits: Record<string, number>; errors: Record<string, number> } {
  const hits: Record<string, number> = {};
  const errors: Record<string, number> = {};
  for (const e of list) {
    for (const [k, v] of Object.entries(e.keyHits)) hits[k] = (hits[k] ?? 0) + v;
    for (const [k, v] of Object.entries(e.keyErrors)) errors[k] = (errors[k] ?? 0) + v;
  }
  return { hits, errors };
}

/** Best WPM per "mode option" label, e.g. "time 30". */
export function personalBests(list: HistoryEntry[]): Map<string, HistoryEntry> {
  const best = new Map<string, HistoryEntry>();
  for (const e of list) {
    const key = `${e.mode} ${e.option}`;
    const cur = best.get(key);
    if (!cur || e.wpm > cur.wpm) best.set(key, e);
  }
  return best;
}

export function loadSetting<T>(name: string, fallback: T): T {
  return read(`typing-tempo:${name}`, fallback);
}

export function saveSetting(name: string, value: unknown): void {
  write(`typing-tempo:${name}`, value);
}
