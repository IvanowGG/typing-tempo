import { describe, expect, it } from 'vitest';
import { generateWords, mulberry32, pickCode, pickPassage } from './text';
import { WORDS } from '../data/words';
import { SHORT, MEDIUM, LONG } from '../data/sentences';
import { CODE, CODE_LANGS } from '../data/code';

describe('text generation', () => {
  it('is deterministic for a seed', () => {
    expect(generateWords(20, mulberry32(7))).toBe(generateWords(20, mulberry32(7)));
    expect(generateWords(20, mulberry32(7))).not.toBe(generateWords(20, mulberry32(8)));
  });

  it('produces the requested number of known words', () => {
    const words = generateWords(50, mulberry32(1)).split(' ');
    expect(words).toHaveLength(50);
    for (const w of words) expect(WORDS).toContain(w);
  });

  it('adds capitals and ends with punctuation in punctuation mode', () => {
    const text = generateWords(30, mulberry32(3), { punctuation: true });
    expect(text[0]).toMatch(/[A-Z]/);
    expect(text).toMatch(/[.?!]$/);
  });

  it('can include numbers', () => {
    expect(generateWords(200, mulberry32(5), { numbers: true })).toMatch(/\d/);
  });

  it('picks passages and code', () => {
    expect(SHORT).toContain(pickPassage('short', mulberry32(1)));
    expect(CODE.go).toContain(pickCode('go', mulberry32(2)));
  });
});

describe('text data', () => {
  it('sorts passages into the right length buckets', () => {
    for (const p of SHORT) expect(p.text.length).toBeLessThan(100);
    for (const p of MEDIUM) expect(p.text.length).toBeLessThan(250);
    for (const p of LONG) expect(p.text.length).toBeGreaterThanOrEqual(250);
  });

  it('uses only plain typeable ASCII and space indentation', () => {
    const all = [...SHORT, ...MEDIUM, ...LONG].map((p) => p.text).concat(CODE_LANGS.flatMap((l) => CODE[l]));
    for (const t of all) {
      expect(t).toMatch(/^[\x20-\x7e\n]+$/);
      expect(t).not.toMatch(/ \n|\n$/);
    }
  });
});
