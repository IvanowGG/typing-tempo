import { useEffect, useRef } from 'preact/hooks';
import type { Session, Stats } from '../engine/session';
import { LineChart } from './LineChart';
import { KeyHeatmap } from './KeyHeatmap';

interface Props {
  session: Session;
  stats: Stats;
  label: string;
  isBest: boolean;
  onNext: () => void;
  onRepeat: () => void;
}

const fmtTime = (ms: number) => `${(ms / 1000).toFixed(1)}s`;

export function Results({ session, stats, label, isBest, onNext, onRepeat }: Props) {
  const next = useRef<HTMLButtonElement>(null);
  // The autofocus attribute only works once per page load, so focus explicitly.
  useEffect(() => next.current?.focus(), []);
  return (
    <section class="results" aria-labelledby="result-title">
      <div class="result-head">
        <div class="big">
          <h2 id="result-title" class="eyebrow">
            {label}
          </h2>
          <p class="wpm-big">
            {Math.round(stats.wpm)}
            <span>wpm</span>
          </p>
          {isBest && <p class="badge">New personal best</p>}
        </div>
        <dl class="result-grid">
          <div>
            <dt>Accuracy</dt>
            <dd>{stats.accuracy.toFixed(1)}%</dd>
          </div>
          <div>
            <dt>Raw</dt>
            <dd>{Math.round(stats.raw)}</dd>
          </div>
          <div>
            <dt>Consistency</dt>
            <dd>{Math.round(stats.consistency)}%</dd>
          </div>
          <div>
            <dt>Characters</dt>
            <dd>
              <span class="good">{stats.correctChars}</span> / <span class="bad">{stats.incorrectChars}</span>
            </dd>
          </div>
          <div>
            <dt>Time</dt>
            <dd>{fmtTime(stats.elapsedMs)}</dd>
          </div>
          <div>
            <dt>Keystrokes</dt>
            <dd>{stats.keystrokes}</dd>
          </div>
        </dl>
      </div>

      <div class="panel">
        <h3>Tempo over the test</h3>
        <LineChart
          label="Words per minute for every second of the test"
          series={[
            { name: 'wpm', values: session.samples.map((x) => x.wpm), color: 'var(--accent)' },
            { name: 'raw', values: session.samples.map((x) => x.raw), color: 'var(--muted)', dashed: true },
          ]}
          markers={session.samples.map((x) => x.errors)}
          xLabel={(i) => `${i}s`}
        />
      </div>

      <div class="panel">
        <h3>Missed keys in this test</h3>
        <KeyHeatmap hits={session.keyHits} errors={session.keyErrors} />
      </div>

      <div class="actions">
        <button class="btn primary" onClick={onNext} ref={next}>
          Next test <kbd>Enter</kbd>
        </button>
        <button class="btn" onClick={onRepeat}>
          Repeat this text
        </button>
      </div>
    </section>
  );
}
