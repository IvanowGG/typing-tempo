/**
 * Pure, immutable typing-session engine. Every function returns a new
 * session object, which keeps the UI simple and the logic easy to test.
 */

export interface Sample {
  /** 1-based second of the test this sample closes. */
  second: number;
  wpm: number;
  raw: number;
  /** Wrong keystrokes made during this second. */
  errors: number;
  /** Characters typed (cumulative) at the end of this second. */
  chars: number;
}

export interface Session {
  target: string;
  typed: string;
  /** Indices in `typed` that were filled in automatically (code auto-indent). */
  autoIdx: number[];
  startedAt: number | null;
  finishedAt: number | null;
  /** Time limit in ms for time mode; null means "finish at end of text". */
  limitMs: number | null;
  autoIndent: boolean;
  keystrokes: number;
  errors: number;
  keyHits: Record<string, number>;
  keyErrors: Record<string, number>;
  samples: Sample[];
}

export interface Stats {
  wpm: number;
  raw: number;
  accuracy: number;
  correctChars: number;
  incorrectChars: number;
  keystrokes: number;
  errors: number;
  elapsedMs: number;
  consistency: number;
}

export interface SessionOptions {
  limitMs?: number | null;
  autoIndent?: boolean;
}

export function createSession(target: string, opts: SessionOptions = {}): Session {
  return {
    target,
    typed: '',
    autoIdx: [],
    startedAt: null,
    finishedAt: null,
    limitMs: opts.limitMs ?? null,
    autoIndent: opts.autoIndent ?? false,
    keystrokes: 0,
    errors: 0,
    keyHits: {},
    keyErrors: {},
    samples: [],
  };
}

const SHIFTED: Record<string, string> = {
  '~': '`', '!': '1', '@': '2', '#': '3', $: '4', '%': '5', '^': '6', '&': '7', '*': '8',
  '(': '9', ')': '0', _: '-', '+': '=', '{': '[', '}': ']', '|': '\\', ':': ';', '"': "'",
  '<': ',', '>': '.', '?': '/',
};

/** Maps an expected character to the physical (US QWERTY) key that produces it. */
export function keyFor(ch: string): string {
  if (ch === ' ') return 'space';
  if (ch === '\n') return 'enter';
  if (ch === '\t') return 'tab';
  const lower = ch.toLowerCase();
  return SHIFTED[lower] ?? lower;
}

const isIndent = (ch: string | undefined) => ch === ' ' || ch === '\t';

export function isFinished(s: Session): boolean {
  return s.finishedAt !== null;
}

export function typeChar(s: Session, ch: string, now: number): Session {
  if (s.finishedAt !== null || s.typed.length >= s.target.length) return s;
  if (s.limitMs !== null && s.startedAt !== null && now - s.startedAt >= s.limitMs) {
    return finish(s, now);
  }
  const expected = s.target[s.typed.length];
  const correct = ch === expected;
  const key = keyFor(expected);
  let typed = s.typed + ch;
  const autoIdx = s.autoIdx.slice();
  if (s.autoIndent && correct && ch === '\n') {
    while (typed.length < s.target.length && isIndent(s.target[typed.length])) {
      autoIdx.push(typed.length);
      typed += s.target[typed.length];
    }
  }
  const next: Session = {
    ...s,
    typed,
    autoIdx,
    startedAt: s.startedAt ?? now,
    keystrokes: s.keystrokes + 1,
    errors: s.errors + (correct ? 0 : 1),
    keyHits: { ...s.keyHits, [key]: (s.keyHits[key] ?? 0) + 1 },
    keyErrors: correct ? s.keyErrors : { ...s.keyErrors, [key]: (s.keyErrors[key] ?? 0) + 1 },
  };
  return typed.length >= s.target.length ? finish(next, now) : next;
}

const isSpace = (ch: string | undefined) => ch === ' ' || ch === '\n' || ch === '\t';

/** Deletes one character, or the previous word when `word` is true (Ctrl+Backspace). */
export function backspace(s: Session, word = false): Session {
  if (s.finishedAt !== null || s.typed.length === 0) return s;
  const auto = new Set(s.autoIdx);
  let len = s.typed.length;
  while (len > 0 && auto.has(len - 1)) len--;
  if (word) {
    while (len > 0 && isSpace(s.typed[len - 1])) len--;
    while (len > 0 && !isSpace(s.typed[len - 1])) len--;
  } else if (len > 0) {
    len--;
  }
  return { ...s, typed: s.typed.slice(0, len), autoIdx: s.autoIdx.filter((i) => i < len) };
}

export function finish(s: Session, now: number): Session {
  if (s.finishedAt !== null) return s;
  const start = s.startedAt ?? now;
  const end = s.limitMs !== null ? Math.min(now, start + s.limitMs) : now;
  return closeSamples({ ...s, startedAt: start, finishedAt: end }, end);
}

/** Replaces the target text (used by time mode to append more words). */
export function extendTarget(s: Session, more: string): Session {
  return { ...s, target: s.target + more };
}

function countChars(s: Session): { correct: number; incorrect: number } {
  const auto = new Set(s.autoIdx);
  let correct = 0;
  let incorrect = 0;
  for (let i = 0; i < s.typed.length; i++) {
    if (auto.has(i)) continue;
    if (s.typed[i] === s.target[i]) correct++;
    else incorrect++;
  }
  return { correct, incorrect };
}

const perMinute = (chars: number, ms: number) => (ms > 0 ? chars / 5 / (ms / 60000) : 0);

/** Records one sample per elapsed whole second (call it from a timer). */
export function closeSamples(s: Session, now: number): Session {
  if (s.startedAt === null) return s;
  const end = s.finishedAt ?? now;
  const elapsed = end - s.startedAt;
  const wholeSeconds = Math.floor(elapsed / 1000);
  // A finished test also closes the last partial second (if it lasted >= 0.25 s).
  const last = s.finishedAt !== null && elapsed - wholeSeconds * 1000 >= 250 ? wholeSeconds + 1 : wholeSeconds;
  if (last <= s.samples.length) return s;
  const { correct, incorrect } = countChars(s);
  const errorsSoFar = s.samples.reduce((n, x) => n + x.errors, 0);
  const samples = s.samples.slice();
  for (let sec = samples.length + 1; sec <= last; sec++) {
    const ms = Math.min(sec * 1000, elapsed);
    samples.push({
      second: sec,
      wpm: perMinute(correct, ms),
      raw: perMinute(correct + incorrect, ms),
      errors: sec === last ? s.errors - errorsSoFar : 0,
      chars: correct + incorrect,
    });
  }
  return { ...s, samples };
}

export function elapsedMs(s: Session, now: number): number {
  if (s.startedAt === null) return 0;
  const end = s.finishedAt ?? now;
  const ms = end - s.startedAt;
  return s.limitMs !== null ? Math.min(ms, s.limitMs) : ms;
}

export function computeStats(s: Session, now: number): Stats {
  const ms = elapsedMs(s, now);
  const { correct, incorrect } = countChars(s);
  // Instantaneous raw speed per second, for the consistency score.
  const raws = s.samples.map((x, i) => Math.max(0, x.chars - (i > 0 ? s.samples[i - 1].chars : 0)) * 12);
  return {
    wpm: perMinute(correct, ms),
    raw: perMinute(correct + incorrect, ms),
    accuracy: s.keystrokes > 0 ? ((s.keystrokes - s.errors) / s.keystrokes) * 100 : 100,
    correctChars: correct,
    incorrectChars: incorrect,
    keystrokes: s.keystrokes,
    errors: s.errors,
    elapsedMs: ms,
    consistency: consistency(raws),
  };
}

/** 100 = perfectly even pace; based on the coefficient of variation. */
export function consistency(values: number[]): number {
  if (values.length < 2) return 100;
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  if (mean === 0) return 0;
  const variance = values.reduce((a, b) => a + (b - mean) ** 2, 0) / values.length;
  return Math.max(0, Math.min(100, 100 * (1 - Math.sqrt(variance) / mean)));
}
