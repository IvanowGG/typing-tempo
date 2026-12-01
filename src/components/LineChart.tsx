import { useEffect, useRef, useState } from 'preact/hooks';

export interface Series {
  name: string;
  values: number[];
  /** CSS color, usually a custom property. */
  color: string;
  dashed?: boolean;
}

interface Props {
  series: Series[];
  /** Label for the x position i (1-based tests or seconds). */
  xLabel: (i: number) => string;
  /** Optional marker per x index (e.g. errors in that second). */
  markers?: number[];
  height?: number;
  label: string;
  unit?: string;
}

const PAD = { top: 16, right: 16, bottom: 28, left: 40 };

/** Picks a round tick step so that four steps cover the maximum value. */
export function niceStep(max: number): number {
  if (max <= 0) return 5;
  const raw = max / 4;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const m = [1, 2, 2.5, 5, 10].find((f) => f * mag >= raw) ?? 10;
  return m * mag;
}

export function LineChart({ series, xLabel, markers, height = 220, label, unit = 'wpm' }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(640);
  const [hover, setHover] = useState<number | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.max(240, entry.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const n = Math.max(...series.map((s) => s.values.length), 0);
  const step = niceStep(Math.max(...series.flatMap((s) => s.values), 0));
  const yMax = step * 4;
  const w = width - PAD.left - PAD.right;
  const h = height - PAD.top - PAD.bottom;
  const x = (i: number) => PAD.left + (n <= 1 ? w / 2 : (i / (n - 1)) * w);
  const y = (v: number) => PAD.top + h - (v / yMax) * h;
  const ticks = [0, 1, 2, 3, 4].map((t) => t * step);
  const xEvery = Math.max(1, Math.ceil(n / Math.max(2, Math.floor(w / 56))));

  const onMove = (e: PointerEvent) => {
    const rect = (e.currentTarget as SVGElement).getBoundingClientRect();
    const px = e.clientX - rect.left - PAD.left;
    const i = n <= 1 ? 0 : Math.round((px / w) * (n - 1));
    setHover(Math.min(n - 1, Math.max(0, i)));
  };

  if (n === 0) return <div class="chart-empty">No data yet</div>;

  return (
    <div class="chart" ref={ref}>
      <svg
        width={width}
        height={height}
        role="img"
        aria-label={label}
        onPointerMove={onMove}
        onPointerLeave={() => setHover(null)}
      >
        {ticks.map((t) => (
          <g key={t}>
            <line class="grid" x1={PAD.left} x2={width - PAD.right} y1={y(t)} y2={y(t)} />
            <text class="tick" x={PAD.left - 8} y={y(t) + 4} text-anchor="end">
              {t}
            </text>
          </g>
        ))}
        {Array.from({ length: n }, (_, i) =>
          i % xEvery === 0 || i === n - 1 ? (
            <text class="tick" key={i} x={x(i)} y={height - 8} text-anchor="middle">
              {xLabel(i + 1)}
            </text>
          ) : null,
        )}
        {series.map((s) => (
          <g key={s.name}>
            <path
              class={`line ${s.dashed ? 'dashed' : ''}`}
              style={{ stroke: s.color }}
              d={s.values.map((v, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ')}
            />
            {n <= 40 &&
              !s.dashed &&
              s.values.map((v, i) => <circle key={i} class="dot" cx={x(i)} cy={y(v)} r={2.5} style={{ fill: s.color }} />)}
          </g>
        ))}
        {markers?.map((m, i) =>
          m > 0 ? (
            <g key={i} class="marker">
              <line x1={x(i)} x2={x(i)} y1={PAD.top + h} y2={PAD.top + h - 6} />
              <text x={x(i)} y={PAD.top + h - 9} text-anchor="middle">
                {'×'}
              </text>
            </g>
          ) : null,
        )}
        {hover !== null && <line class="cursor" x1={x(hover)} x2={x(hover)} y1={PAD.top} y2={PAD.top + h} />}
      </svg>
      {hover !== null && (
        <div class="tooltip" style={{ left: `${Math.min(x(hover) + 12, width - 150)}px` }}>
          <strong>{xLabel(hover + 1)}</strong>
          {series.map((s) => (
            <span key={s.name}>
              <i style={{ background: s.color }} /> {s.name}: {Math.round(s.values[hover] ?? 0)} {unit}
            </span>
          ))}
          {markers && markers[hover] > 0 && <span class="err">{markers[hover]} error(s)</span>}
        </div>
      )}
      <ul class="legend">
        {series.map((s) => (
          <li key={s.name}>
            <i class={s.dashed ? 'dashed' : ''} style={{ background: s.color }} /> {s.name}
          </li>
        ))}
      </ul>
    </div>
  );
}
