import { useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { Session } from '../engine/session';

interface Props {
  session: Session;
  code: boolean;
  onChar: (ch: string) => void;
  onBackspace: (word: boolean) => void;
  inputRef: { current: HTMLInputElement | null };
}

interface Group {
  start: number;
  chars: string;
  /** Code mode: this group ends a line. */
  lineEnd: boolean;
}

/** Splits text into words (prose) or lines (code) so wrapping only happens between them. */
function groupText(text: string, code: boolean): Group[] {
  const groups: Group[] = [];
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if ((code && ch === '\n') || (!code && ch === ' ')) {
      groups.push({ start, chars: text.slice(start, i + 1), lineEnd: code });
      start = i + 1;
    }
  }
  if (start < text.length) groups.push({ start, chars: text.slice(start), lineEnd: false });
  return groups;
}

export function TypingArea({ session, code, onChar, onBackspace, inputRef }: Props) {
  const { target, typed } = session;
  const groups = useMemo(() => groupText(target, code), [target, code]);
  const auto = useMemo(() => new Set(session.autoIdx), [session.autoIdx]);
  const textRef = useRef<HTMLDivElement>(null);
  const [caret, setCaret] = useState({ x: 0, y: 0, h: 0 });
  const [offset, setOffset] = useState(0);
  const [focused, setFocused] = useState(false);

  useLayoutEffect(() => {
    const root = textRef.current;
    if (!root) return;
    const at = typed.length;
    let el = root.querySelector<HTMLElement>(`[data-i="${at}"]`);
    let x: number;
    let y: number;
    if (el) {
      x = el.offsetLeft;
      y = el.offsetTop;
    } else {
      el = root.querySelector<HTMLElement>(`[data-i="${at - 1}"]`);
      x = el ? el.offsetLeft + el.offsetWidth : 0;
      y = el ? el.offsetTop : 0;
    }
    const h = el?.offsetHeight ?? 0;
    setCaret({ x, y, h });
    // Keep the caret on the second visible line (prose) or keep a few lines of context (code).
    // Inline spans are shorter than the line box, so convert to the line's top first.
    const context = code ? 4 : 1;
    const lh = parseFloat(getComputedStyle(root).lineHeight) || h;
    const lineTop = y - (lh - h) / 2;
    setOffset(Math.max(0, Math.round(lineTop - context * lh)));
  }, [typed.length, target, code]);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Backspace') {
      e.preventDefault();
      onBackspace(e.ctrlKey || e.altKey || e.metaKey);
    } else if (e.key === 'Enter' && target[typed.length] === '\n') {
      e.preventDefault();
      onChar('\n');
    } else if (e.key === 'Enter' && code) {
      // A wrong Enter in code mode is still a keystroke (and an error).
      e.preventDefault();
      onChar('\n');
    }
  };

  const onInput = (e: Event) => {
    const input = e.currentTarget as HTMLInputElement;
    for (const ch of input.value) onChar(ch);
    input.value = '';
  };

  const idle = session.startedAt === null;

  return (
    <div
      class={`typing ${code ? 'is-code' : ''} ${focused ? 'is-focused' : ''}`}
      onMouseDown={(e) => {
        e.preventDefault();
        inputRef.current?.focus();
      }}
    >
      <input
        ref={inputRef}
        class="capture"
        type="text"
        aria-label="Type the text shown here"
        autocomplete="off"
        autocapitalize="off"
        spellcheck={false}
        onKeyDown={onKeyDown}
        onInput={onInput}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      />
      <div class="viewport" aria-hidden="true">
        <div class="text" ref={textRef} style={{ transform: `translateY(${-offset}px)` }}>
          {groups.map((g) => (
            <span class={g.lineEnd ? 'group line' : 'group'} key={g.start}>
              {Array.from(g.chars).map((ch, j) => {
                const i = g.start + j;
                let cls = 'ch';
                if (i < typed.length) cls += auto.has(i) || typed[i] === ch ? ' ok' : ' bad';
                if (ch === ' ') cls += ' sp';
                return (
                  <span class={cls} data-i={i} key={i}>
                    {ch === '\n' ? '↵' : ch}
                  </span>
                );
              })}
              {g.lineEnd && <br />}
            </span>
          ))}
          <span
            class={`caret ${idle ? 'blink' : ''}`}
            style={{ transform: `translate(${caret.x}px, ${caret.y}px)`, height: `${caret.h}px` }}
          />
        </div>
      </div>
      <p class="sr-only" aria-live="polite">
        {focused ? '' : 'Typing area. Focus it and start typing to begin the test.'}
      </p>
      {!focused && (
        <div class="focus-hint" aria-hidden="true">
          Click here or press any key to focus
        </div>
      )}
    </div>
  );
}
