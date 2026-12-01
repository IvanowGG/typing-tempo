import { describe, expect, it } from 'vitest';
import {
  backspace,
  closeSamples,
  computeStats,
  consistency,
  createSession,
  extendTarget,
  finish,
  keyFor,
  typeChar,
  type Session,
} from './session';

function typeAll(s: Session, text: string, start = 0, stepMs = 100): Session {
  let t = start;
  for (const ch of text) {
    s = typeChar(s, ch, t);
    t += stepMs;
  }
  return s;
}

describe('typeChar', () => {
  it('starts the clock on the first key and counts hits per key', () => {
    let s = createSession('ab');
    s = typeChar(s, 'a', 1000);
    expect(s.startedAt).toBe(1000);
    expect(s.keyHits).toEqual({ a: 1 });
    expect(s.finishedAt).toBeNull();
  });

  it('records errors against the expected key', () => {
    let s = createSession('Hi!');
    s = typeChar(s, 'h', 0);
    s = typeChar(s, 'i', 10);
    s = typeChar(s, '1', 20);
    expect(s.errors).toBe(2);
    expect(s.keyErrors).toEqual({ h: 1, '1': 1 });
  });

  it('finishes when the last character is typed', () => {
    const s = typeAll(createSession('abc'), 'abc', 0, 100);
    expect(s.finishedAt).toBe(200);
    expect(typeChar(s, 'x', 300)).toBe(s);
  });

  it('auto-indents after a correct newline and skips those chars in stats', () => {
    let s = createSession('a\n    b', { autoIndent: true });
    s = typeAll(s, 'a\n');
    expect(s.typed).toBe('a\n    ');
    expect(s.autoIdx).toEqual([2, 3, 4, 5]);
    s = typeChar(s, 'b', 1000);
    expect(s.finishedAt).toBe(1000);
    expect(computeStats(s, 1000).correctChars).toBe(3);
  });

  it('does not auto-indent after a wrong newline', () => {
    const s = typeAll(createSession('ab\n  c', { autoIndent: true }), 'a\n');
    expect(s.typed).toBe('a\n');
    expect(s.autoIdx).toEqual([]);
  });

  it('ends a time-limited test once the limit has passed', () => {
    let s = createSession('aaaaaaaa', { limitMs: 1000 });
    s = typeChar(s, 'a', 0);
    s = typeChar(s, 'a', 1500);
    expect(s.finishedAt).toBe(1000);
    expect(s.typed).toBe('a');
  });
});

describe('backspace', () => {
  it('removes one character', () => {
    const s = backspace(typeAll(createSession('hello'), 'hex'));
    expect(s.typed).toBe('he');
  });

  it('removes the previous word with ctrl', () => {
    const s = backspace(typeAll(createSession('one two three'), 'one tw'), true);
    expect(s.typed).toBe('one ');
    expect(backspace(s, true).typed).toBe('');
  });

  it('removes auto-indent together with the newline', () => {
    const s = backspace(typeAll(createSession('a\n  b', { autoIndent: true }), 'a\n'));
    expect(s.typed).toBe('a');
    expect(s.autoIdx).toEqual([]);
  });

  it('is a no-op on an empty or finished session', () => {
    const empty = createSession('x');
    expect(backspace(empty)).toBe(empty);
    const done = typeAll(createSession('x'), 'x');
    expect(backspace(done)).toBe(done);
  });
});

describe('stats', () => {
  it('computes WPM from correct characters over elapsed time', () => {
    // 10 correct chars in 6 seconds = 2 words / 0.1 min = 20 WPM
    let s = typeAll(createSession('aaaaaaaaaa'), 'aaaaaaaaa', 0, 10);
    s = typeChar(s, 'a', 6000);
    const st = computeStats(s, 6000);
    expect(st.wpm).toBeCloseTo(20);
    expect(st.raw).toBeCloseTo(20);
    expect(st.accuracy).toBe(100);
  });

  it('counts accuracy from keystrokes, including corrected mistakes', () => {
    let s = createSession('ab');
    s = typeChar(s, 'x', 0);
    s = backspace(s);
    s = typeChar(s, 'a', 100);
    s = typeChar(s, 'b', 200);
    const st = computeStats(s, 200);
    expect(st.accuracy).toBeCloseTo((2 / 3) * 100);
    expect(st.incorrectChars).toBe(0);
  });

  it('caps elapsed time at the limit in time mode', () => {
    let s = createSession('abcdef', { limitMs: 2000 });
    s = typeChar(s, 'a', 0);
    s = finish(s, 5000);
    expect(computeStats(s, 9999).elapsedMs).toBe(2000);
  });

  it('closes one sample per whole second', () => {
    let s = typeAll(createSession('a'.repeat(50)), 'a'.repeat(30), 0, 100);
    s = closeSamples(s, 2900);
    expect(s.samples.map((x) => x.second)).toEqual([1, 2]);
    s = finish(s, 3500);
    expect(s.samples).toHaveLength(4);
  });

  it('scores an even pace as fully consistent', () => {
    expect(consistency([60, 60, 60])).toBe(100);
    expect(consistency([10, 90])).toBeLessThan(30);
    expect(consistency([5])).toBe(100);
  });
});

describe('helpers', () => {
  it('maps characters to physical keys', () => {
    expect(keyFor('A')).toBe('a');
    expect(keyFor(' ')).toBe('space');
    expect(keyFor('\n')).toBe('enter');
    expect(keyFor('{')).toBe('[');
    expect(keyFor('?')).toBe('/');
  });

  it('extends the target text', () => {
    expect(extendTarget(createSession('a'), ' b').target).toBe('a b');
  });
});
