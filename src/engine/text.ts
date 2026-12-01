import { WORDS } from '../data/words';
import { SHORT, MEDIUM, LONG, type Passage } from '../data/sentences';
import { CODE, type CodeLang } from '../data/code';

export type Rng = () => number;

/** Small deterministic PRNG (mulberry32) so tests and "repeat test" are reproducible. */
export function mulberry32(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pick = <T>(list: readonly T[], rng: Rng): T => list[Math.floor(rng() * list.length)];

export interface WordOptions {
  punctuation?: boolean;
  numbers?: boolean;
}

export function generateWords(count: number, rng: Rng, opts: WordOptions = {}): string {
  const out: string[] = [];
  let sentenceStart = true;
  for (let i = 0; i < count; i++) {
    let word: string;
    if (opts.numbers && rng() < 0.1) {
      word = String(Math.floor(rng() * 1000));
    } else {
      word = pick(WORDS, rng);
      // Avoid the same word twice in a row; it feels like a glitch.
      if (out.length > 0 && word === out[out.length - 1]) word = pick(WORDS, rng);
    }
    if (opts.punctuation) {
      if (sentenceStart) word = word[0].toUpperCase() + word.slice(1);
      sentenceStart = false;
      const last = i === count - 1;
      const r = rng();
      if (last || r < 0.08) {
        word += pick(['.', '.', '.', '?', '!'], rng);
        sentenceStart = true;
      } else if (r < 0.18) {
        word += pick([',', ',', ';', ':'], rng);
      }
    }
    out.push(word);
  }
  return out.join(' ');
}

export type PassageLength = 'short' | 'medium' | 'long';

const PASSAGES: Record<PassageLength, readonly Passage[]> = { short: SHORT, medium: MEDIUM, long: LONG };

export function pickPassage(length: PassageLength, rng: Rng): Passage {
  return pick(PASSAGES[length], rng);
}

export function pickCode(lang: CodeLang, rng: Rng): string {
  return pick(CODE[lang], rng);
}
