import { useCallback, useEffect, useMemo, useRef, useState } from 'preact/hooks';
import {
  backspace,
  closeSamples,
  computeStats,
  createSession,
  extendTarget,
  finish,
  typeChar,
  type Session,
} from './engine/session';
import { buildTest, DEFAULT_SETTINGS, moreWords, optionLabel, type Settings, type TestSpec } from './lib/settings';
import { addHistory, clearHistory, loadHistory, loadSetting, personalBests, saveSetting, type HistoryEntry } from './lib/storage';
import { ModeBar } from './components/ModeBar';
import { TypingArea } from './components/TypingArea';
import { Results } from './components/Results';
import { History } from './components/History';
import { Logo } from './components/Logo';

type Theme = 'light' | 'dark';

const newSeed = () => Math.floor(Math.random() * 2 ** 31);
const now = () => performance.now();

function initialTheme(): Theme {
  const saved = loadSetting<Theme | null>('theme', null);
  if (saved === 'light' || saved === 'dark') return saved;
  return typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function sessionFor(spec: TestSpec): Session {
  return createSession(spec.text, { limitMs: spec.limitMs, autoIndent: spec.autoIndent });
}

export function App() {
  const [settings, setSettings] = useState<Settings>(() => ({ ...DEFAULT_SETTINGS, ...loadSetting('settings', {}) }));
  const [seed, setSeed] = useState(newSeed);
  const spec = useMemo(() => buildTest(settings, seed), [settings, seed]);
  const [session, setSession] = useState<Session>(() => sessionFor(spec));
  const [tick, setTick] = useState(now);
  const [history, setHistory] = useState<HistoryEntry[]>(loadHistory);
  const [best, setBest] = useState(false);
  const [theme, setTheme] = useState<Theme>(initialTheme);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  // A new spec (settings changed or new seed) starts a fresh session.
  useEffect(() => {
    setSession(sessionFor(spec));
    setBest(false);
    inputRef.current?.focus();
  }, [spec]);

  const running = session.startedAt !== null && session.finishedAt === null;

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      const t = now();
      setTick(t);
      setSession((s) => {
        if (s.finishedAt !== null || s.startedAt === null) return s;
        if (s.limitMs !== null && t - s.startedAt >= s.limitMs) return finish(s, t);
        return closeSamples(s, t);
      });
    }, 100);
    return () => clearInterval(id);
  }, [running]);

  // Save a finished test exactly once.
  const savedFor = useRef<number | null>(null);
  useEffect(() => {
    if (session.finishedAt === null || session.keystrokes === 0 || savedFor.current === session.startedAt) return;
    savedFor.current = session.startedAt;
    const st = computeStats(session, session.finishedAt);
    const prev = personalBests(history).get(`${settings.mode} ${spec.option}`);
    setBest(history.length > 0 && (!prev || st.wpm > prev.wpm));
    setHistory(
      addHistory({
        id: `${Date.now()}-${seed}`,
        date: new Date().toISOString(),
        mode: settings.mode,
        option: spec.option,
        wpm: st.wpm,
        raw: st.raw,
        accuracy: st.accuracy,
        consistency: st.consistency,
        chars: st.correctChars + st.incorrectChars,
        durationMs: st.elapsedMs,
        keyHits: session.keyHits,
        keyErrors: session.keyErrors,
      }),
    );
  }, [session, history, settings.mode, spec.option, seed]);

  const onChar = useCallback(
    (ch: string) => {
      setSession((s) => {
        let next = typeChar(s, ch, now());
        if (next.limitMs !== null && next.finishedAt === null && next.target.length - next.typed.length < 120) {
          next = extendTarget(next, moreWords(settings, seed + next.target.length));
        }
        return next;
      });
    },
    [settings, seed],
  );

  const onBackspace = useCallback((word: boolean) => setSession((s) => backspace(s, word)), []);

  const restart = useCallback((sameText = false) => {
    if (sameText) {
      setSession(sessionFor(spec));
      setBest(false);
      setTimeout(() => inputRef.current?.focus());
    } else {
      setSeed(newSeed());
    }
  }, [spec]);

  const changeSettings = (patch: Partial<Settings>) => {
    const next = { ...settings, ...patch };
    setSettings(next);
    saveSetting('settings', next);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        restart();
        return;
      }
      const active = document.activeElement;
      const typing = active === inputRef.current;
      if (!typing && session.finishedAt === null && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        if (active && active !== document.body && active.tagName === 'BUTTON' && e.key === ' ') return;
        e.preventDefault();
        inputRef.current?.focus();
        onChar(e.key);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [restart, onChar, session.finishedAt]);

  const finished = session.finishedAt !== null;
  const stats = computeStats(session, finished ? session.finishedAt! : tick);
  const label = optionLabel(settings.mode, spec.option);
  const remaining = session.limitMs !== null ? Math.ceil((session.limitMs - stats.elapsedMs) / 1000) : null;
  const typedWords = session.typed.split(/\s+/).filter(Boolean).length;
  const totalWords = session.target.split(/\s+/).filter(Boolean).length;
  const progress = session.limitMs !== null ? stats.elapsedMs / session.limitMs : session.typed.length / session.target.length;

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    saveSetting('theme', next);
  };

  return (
    <div class="app">
      <header class="top">
        <a class="brand" href="./" aria-label="typing tempo home">
          <Logo />
          <span>
            typing<em>tempo</em>
          </span>
        </a>
        <div class="top-actions">
          <a class="icon-btn" href="https://github.com/IvanowGG/typing-tempo" aria-label="Source code on GitHub">
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path
                fill="currentColor"
                d="M12 .5a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.2.5-2.3 1.2-3.1-.1-.4-.5-1.6.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17.3 4.6 18.3 5 18.3 5c.6 1.6.2 2.8.1 3.2.8.8 1.2 1.9 1.2 3.1 0 4.6-2.8 5.6-5.5 6 .4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .5Z"
              />
            </svg>
          </a>
          <button class="icon-btn" onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}>
            {theme === 'dark' ? (
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                <circle cx="12" cy="12" r="4.5" fill="currentColor" />
                <g stroke="currentColor" stroke-width="2" stroke-linecap="round">
                  <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
                </g>
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                <path fill="currentColor" d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
              </svg>
            )}
          </button>
        </div>
      </header>

      <main>
        <ModeBar settings={settings} onChange={changeSettings} disabled={running} />

        {finished && session.keystrokes > 0 ? (
          <Results
            session={session}
            stats={stats}
            label={label}
            isBest={best}
            onNext={() => restart()}
            onRepeat={() => restart(true)}
          />
        ) : (
          <section class="test" aria-label="Typing test">
            <div class="live" aria-live="off">
              <span class="live-main">
                {remaining !== null ? (
                  <>
                    {Math.max(0, remaining)}
                    <small>s</small>
                  </>
                ) : (
                  <>
                    {typedWords}
                    <small>/{totalWords}</small>
                  </>
                )}
              </span>
              <span class={`live-stat ${running ? '' : 'faded'}`}>
                {Math.round(stats.wpm)} <small>wpm</small>
              </span>
              <span class={`live-stat ${running ? '' : 'faded'}`}>
                {Math.round(stats.accuracy)}
                <small>% acc</small>
              </span>
              {spec.caption && <span class="caption">{spec.caption}</span>}
            </div>
            <div class="progress" aria-hidden="true">
              <i style={{ transform: `scaleX(${Math.min(1, progress)})` }} />
            </div>
            <TypingArea
              session={session}
              code={settings.mode === 'code'}
              onChar={onChar}
              onBackspace={onBackspace}
              inputRef={inputRef}
            />
            <div class="under">
              <button class="btn ghost restart" onClick={() => restart()} aria-label="Restart with new text">
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                  <path
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    d="M4 12a8 8 0 1 0 2.3-5.7M4 4v4h4"
                  />
                </svg>
                restart
              </button>
              <p class="hint">
                <kbd>tab</kbd> + <kbd>enter</kbd> or <kbd>esc</kbd> restart · <kbd>ctrl</kbd> + <kbd>backspace</kbd> delete word
              </p>
            </div>
          </section>
        )}

        <History
          history={history}
          onClear={() => {
            clearHistory();
            setHistory([]);
          }}
        />
      </main>

      <footer class="foot">
        <p>
          All practice texts are original and CC0. Your results never leave this browser. ·{' '}
          <a href="https://github.com/IvanowGG/typing-tempo">GitHub</a>
        </p>
      </footer>
    </div>
  );
}
