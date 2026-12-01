import { beforeEach, describe, expect, it } from 'vitest';
import { addHistory, aggregateKeys, clearHistory, loadHistory, MAX_HISTORY, personalBests, type HistoryEntry } from './storage';

const entry = (wpm: number, extra: Partial<HistoryEntry> = {}): HistoryEntry => ({
  id: String(Math.random()),
  date: '2026-12-01T10:00:00Z',
  mode: 'time',
  option: '30',
  wpm,
  raw: wpm + 5,
  accuracy: 97,
  consistency: 80,
  chars: 150,
  durationMs: 30000,
  keyHits: { a: 10, space: 5 },
  keyErrors: { a: 1 },
  ...extra,
});

describe('storage', () => {
  beforeEach(() => localStorage.clear());

  it('adds, loads and clears history', () => {
    addHistory(entry(50));
    addHistory(entry(60));
    expect(loadHistory().map((e) => e.wpm)).toEqual([50, 60]);
    clearHistory();
    expect(loadHistory()).toEqual([]);
  });

  it('keeps at most MAX_HISTORY tests', () => {
    const many = Array.from({ length: MAX_HISTORY }, (_, i) => entry(i));
    localStorage.setItem('typing-tempo:history', JSON.stringify(many));
    expect(addHistory(entry(999))).toHaveLength(MAX_HISTORY);
    expect(loadHistory()[0].wpm).toBe(1);
  });

  it('survives corrupt storage', () => {
    localStorage.setItem('typing-tempo:history', '{not json');
    expect(loadHistory()).toEqual([]);
  });

  it('aggregates keys and finds personal bests', () => {
    const list = [entry(40), entry(70), entry(55, { mode: 'words', option: '25' })];
    expect(aggregateKeys(list)).toEqual({ hits: { a: 30, space: 15 }, errors: { a: 3 } });
    const pb = personalBests(list);
    expect(pb.get('time 30')?.wpm).toBe(70);
    expect(pb.get('words 25')?.wpm).toBe(55);
  });
});
