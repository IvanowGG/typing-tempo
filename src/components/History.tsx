import { useState } from 'preact/hooks';
import { aggregateKeys, personalBests, type HistoryEntry } from '../lib/storage';
import { optionLabel } from '../lib/settings';
import { LineChart } from './LineChart';
import { KeyHeatmap } from './KeyHeatmap';

interface Props {
  history: HistoryEntry[];
  onClear: () => void;
}

/** Trailing moving average, so the trend line starts with the first test. */
export function movingAverage(values: number[], window: number): number[] {
  return values.map((_, i) => {
    const slice = values.slice(Math.max(0, i - window + 1), i + 1);
    return slice.reduce((a, b) => a + b, 0) / slice.length;
  });
}

export function History({ history, onClear }: Props) {
  const [confirm, setConfirm] = useState(false);
  if (history.length === 0) {
    return (
      <section class="history empty" aria-labelledby="history-title">
        <h2 id="history-title">Your rhythm</h2>
        <p class="muted">Finish a test and your progress chart, personal bests and all-time key heatmap appear here.</p>
      </section>
    );
  }
  const recent = history.slice(-100);
  const wpms = recent.map((e) => e.wpm);
  const bests = [...personalBests(history).entries()].sort((a, b) => b[1].wpm - a[1].wpm).slice(0, 6);
  const keys = aggregateKeys(history);
  const avg = history.reduce((a, e) => a + e.wpm, 0) / history.length;
  const avgAcc = history.reduce((a, e) => a + e.accuracy, 0) / history.length;
  const totalMin = history.reduce((a, e) => a + e.durationMs, 0) / 60000;

  return (
    <section class="history" aria-labelledby="history-title">
      <div class="history-head">
        <h2 id="history-title">Your rhythm</h2>
        <dl class="mini-stats">
          <div>
            <dt>Tests</dt>
            <dd>{history.length}</dd>
          </div>
          <div>
            <dt>Avg wpm</dt>
            <dd>{Math.round(avg)}</dd>
          </div>
          <div>
            <dt>Avg accuracy</dt>
            <dd>{avgAcc.toFixed(1)}%</dd>
          </div>
          <div>
            <dt>Time typing</dt>
            <dd>{totalMin < 1 ? `${Math.round(totalMin * 60)}s` : `${Math.round(totalMin)}m`}</dd>
          </div>
        </dl>
      </div>
      <div class="history-grid">
        <div class="panel">
          <h3>Progress (last {recent.length} tests)</h3>
          <LineChart
            label="Words per minute for each finished test"
            series={[
              { name: 'wpm', values: wpms, color: 'var(--accent)' },
              { name: '10-test average', values: movingAverage(wpms, 10), color: 'var(--accent-2)', dashed: true },
            ]}
            xLabel={(i) => `#${history.length - recent.length + i}`}
          />
        </div>
        <div class="panel">
          <h3>Personal bests</h3>
          <ol class="bests">
            {bests.map(([key, e]) => (
              <li key={key}>
                <span class="pb-mode">{optionLabel(e.mode, e.option)}</span>
                <span class="pb-mode-sub">{e.mode}</span>
                <strong>{Math.round(e.wpm)}</strong>
                <span class="muted">{e.accuracy.toFixed(0)}%</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <div class="panel">
        <h3>All-time key heatmap</h3>
        <KeyHeatmap hits={keys.hits} errors={keys.errors} />
      </div>
      <div class="clear-row">
        {confirm ? (
          <>
            <span>Delete all {history.length} tests?</span>
            <button
              class="btn danger"
              onClick={() => {
                onClear();
                setConfirm(false);
              }}
            >
              Yes, clear history
            </button>
            <button class="btn" onClick={() => setConfirm(false)}>
              Cancel
            </button>
          </>
        ) : (
          <button class="btn ghost" onClick={() => setConfirm(true)}>
            Clear history
          </button>
        )}
      </div>
    </section>
  );
}
