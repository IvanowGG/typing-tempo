import { CODE_LANGS } from '../data/code';
import type { Mode } from '../lib/storage';
import { PASSAGE_OPTIONS, TIME_OPTIONS, WORD_OPTIONS, type Settings } from '../lib/settings';

interface Props {
  settings: Settings;
  onChange: (patch: Partial<Settings>) => void;
  disabled?: boolean;
}

const MODES: { id: Mode; label: string }[] = [
  { id: 'time', label: 'time' },
  { id: 'words', label: 'words' },
  { id: 'passage', label: 'passage' },
  { id: 'code', label: 'code' },
];

function Segmented<T extends string | number>({
  label,
  options,
  value,
  format = String,
  onPick,
}: {
  label: string;
  options: readonly T[];
  value: T;
  format?: (v: T) => string;
  onPick: (v: T) => void;
}) {
  return (
    <div class="seg" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button
          key={String(o)}
          role="radio"
          aria-checked={o === value}
          class={o === value ? 'on' : ''}
          onClick={() => onPick(o)}
        >
          {format(o)}
        </button>
      ))}
    </div>
  );
}

export function ModeBar({ settings, onChange, disabled }: Props) {
  const s = settings;
  const wordy = s.mode === 'time' || s.mode === 'words';
  return (
    <nav class={`modebar ${disabled ? 'dim' : ''}`} aria-label="Test settings">
      {wordy && (
        <div class="toggles">
          <button class={s.punctuation ? 'on' : ''} aria-pressed={s.punctuation} onClick={() => onChange({ punctuation: !s.punctuation })}>
            <span aria-hidden="true">@</span> punctuation
          </button>
          <button class={s.numbers ? 'on' : ''} aria-pressed={s.numbers} onClick={() => onChange({ numbers: !s.numbers })}>
            <span aria-hidden="true">#</span> numbers
          </button>
        </div>
      )}
      <Segmented label="Mode" options={MODES.map((m) => m.id)} value={s.mode} onPick={(mode) => onChange({ mode })} />
      {s.mode === 'time' && (
        <Segmented label="Seconds" options={TIME_OPTIONS} value={s.time as (typeof TIME_OPTIONS)[number]} onPick={(time) => onChange({ time })} />
      )}
      {s.mode === 'words' && (
        <Segmented label="Word count" options={WORD_OPTIONS} value={s.words as (typeof WORD_OPTIONS)[number]} onPick={(words) => onChange({ words })} />
      )}
      {s.mode === 'passage' && (
        <Segmented label="Passage length" options={PASSAGE_OPTIONS} value={s.passage} onPick={(passage) => onChange({ passage })} />
      )}
      {s.mode === 'code' && (
        <Segmented
          label="Language"
          options={CODE_LANGS}
          value={s.code}
          format={(l) => ({ javascript: 'js', python: 'python', go: 'go', rust: 'rust' })[l]}
          onPick={(code) => onChange({ code })}
        />
      )}
    </nav>
  );
}
