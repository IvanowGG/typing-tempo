const ROWS: string[][] = [
  ['`', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '='],
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', '[', ']', '\\'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', "'", 'enter'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/'],
  ['space'],
];

interface Props {
  hits: Record<string, number>;
  errors: Record<string, number>;
}

/** Error rate at which a key is drawn at full intensity. */
const FULL = 0.2;

export function errorRate(hits: Record<string, number>, errors: Record<string, number>, key: string): number {
  const h = hits[key] ?? 0;
  return h > 0 ? (errors[key] ?? 0) / h : 0;
}

export function worstKeys(hits: Record<string, number>, errors: Record<string, number>, n = 5) {
  return Object.keys(errors)
    .filter((k) => (errors[k] ?? 0) > 0)
    .map((k) => ({ key: k, rate: errorRate(hits, errors, k), errors: errors[k] }))
    .sort((a, b) => b.rate - a.rate || b.errors - a.errors)
    .slice(0, n);
}

export function KeyHeatmap({ hits, errors }: Props) {
  const worst = worstKeys(hits, errors);
  return (
    <div class="heatmap">
      <div class="keyboard" role="img" aria-label="Keyboard heatmap of error rate per key">
        {ROWS.map((row, r) => (
          <div class={`krow r${r}`} key={r}>
            {row.map((k) => {
              const h = hits[k] ?? 0;
              const rate = errorRate(hits, errors, k);
              const heat = Math.min(1, rate / FULL);
              return (
                <span
                  key={k}
                  class={`key ${h === 0 ? 'unused' : ''} k-${k.length > 1 ? k : 'c'}`}
                  style={{ '--heat': `${Math.round(heat * 100)}%` }}
                  title={h ? `${k}: ${errors[k] ?? 0} errors in ${h} presses (${(rate * 100).toFixed(1)}%)` : `${k}: not typed`}
                >
                  {k}
                </span>
              );
            })}
          </div>
        ))}
      </div>
      <div class="heat-side">
        <div class="scale" aria-hidden="true">
          <span>0%</span>
          <i />
          <span>{FULL * 100}%+</span>
        </div>
        {worst.length > 0 ? (
          <ol class="worst">
            {worst.map((w) => (
              <li key={w.key}>
                <kbd>{w.key}</kbd>
                <span>{(w.rate * 100).toFixed(1)}% missed</span>
              </li>
            ))}
          </ol>
        ) : (
          <p class="muted">No mistakes recorded. Clean run!</p>
        )}
      </div>
    </div>
  );
}
