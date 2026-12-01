import type { CodeLang } from '../data/code';
import { generateWords, mulberry32, pickCode, pickPassage, type PassageLength } from '../engine/text';
import type { Mode } from './storage';

export interface Settings {
  mode: Mode;
  time: number;
  words: number;
  passage: PassageLength;
  code: CodeLang;
  punctuation: boolean;
  numbers: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  mode: 'time',
  time: 30,
  words: 25,
  passage: 'medium',
  code: 'javascript',
  punctuation: false,
  numbers: false,
};

export const TIME_OPTIONS = [15, 30, 60, 120] as const;
export const WORD_OPTIONS = [10, 25, 50, 100] as const;
export const PASSAGE_OPTIONS: readonly PassageLength[] = ['short', 'medium', 'long'];

export interface TestSpec {
  text: string;
  /** Short label used for history and personal bests, e.g. "30" or "python". */
  option: string;
  limitMs: number | null;
  autoIndent: boolean;
  caption?: string;
}

/** Words generated up front in time mode; more are appended while typing. */
export const TIME_CHUNK = 60;

export function buildTest(s: Settings, seed: number): TestSpec {
  const rng = mulberry32(seed);
  const wordOpts = { punctuation: s.punctuation, numbers: s.numbers };
  switch (s.mode) {
    case 'time':
      return { text: generateWords(TIME_CHUNK * 2, rng, wordOpts), option: String(s.time), limitMs: s.time * 1000, autoIndent: false };
    case 'words':
      return { text: generateWords(s.words, rng, wordOpts), option: String(s.words), limitMs: null, autoIndent: false };
    case 'passage': {
      const p = pickPassage(s.passage, rng);
      return { text: p.text, option: s.passage, limitMs: null, autoIndent: false, caption: `Original passage · ${p.topic}` };
    }
    case 'code':
      return { text: pickCode(s.code, rng), option: s.code, limitMs: null, autoIndent: true, caption: `${s.code} snippet · auto-indent on` };
  }
}

export function moreWords(s: Settings, seed: number): string {
  return ' ' + generateWords(TIME_CHUNK, mulberry32(seed), { punctuation: s.punctuation, numbers: s.numbers });
}

export function optionLabel(mode: Mode, option: string): string {
  switch (mode) {
    case 'time':
      return `${option}s`;
    case 'words':
      return `${option} words`;
    case 'passage':
      return `${option} passage`;
    case 'code':
      return option;
  }
}
