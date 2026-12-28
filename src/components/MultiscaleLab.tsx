import { useState } from 'react';
import { ENSEMBLE_BRIER_DATA, TWO_SCALE_RMSE_DATA } from '../data/paperData';
import { ensembleSamplingError } from '../lib/physics';

export function MultiscaleLab() {
  const [selectedLeadIdx, setSelectedLeadIdx] = useState(2); // lead 4 for Brier
  const [hoveredRmseIdx, setHoveredRmseIdx] = useState<number | null>(null);
  const [ensembleM, setEnsembleM] = useState(50);

  const activeBrier = ENSEMBLE_BRIER_DATA[selectedLeadIdx];
  const sampleErr = ensembleSamplingError(ensembleM);

  // SVG dimensions
  const W = 540;
  const H = 250;
  const pad = { l: 48, r: 24, t: 22, b: 36 };

  // Two-scale RMSE chart coordinates
  const maxLeadRmse = 4.0;
  const maxRmse = 4.0;
  const rx = (lead: number) => pad.l + (lead / maxLeadRmse) * (W - pad.l - pad.r);
  const ry = (val: number) => pad.t + ((maxRmse - val) / maxRmse) * (H - pad.t - pad.b);

  const rmsePath = (key: 'full' | 'closure' | 'noClosure') =>
    TWO_SCALE_RMSE_DATA.map(
      (d, i) => `${i === 0 ? 'M' : 'L'} ${rx(d.lead).toFixed(1)} ${ry(d[key]).toFixed(1)}`
    ).join(' ');

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Ensemble Brier Score Explorer (Exact Paper Data) */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-6">
        <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--accent-primary)]">
          Lab 03 · Exact Paper Data (2,000 Cases)
        </p>
        <h3 className="mt-1 text-lg font-semibold text-[var(--text-primary)]">
          Ensemble Size vs Brier Score (Lower Is Better)
        </h3>
        <p className="mt-1 text-xs text-[var(--text-muted)]">
          Select a forecast lead time in Lorenz-63 to compare single trajectories against ensembles of M = 10 to 500 runs.
        </p>

        {/* Lead selector */}
        <div className="mt-4 flex flex-wrap gap-2">
          {ENSEMBLE_BRIER_DATA.map((d, idx) => (
            <button
              key={d.lead}
              type="button"
              onClick={() => setSelectedLeadIdx(idx)}
              className={`rounded-md border px-3 py-1 font-mono text-xs tabular-nums transition-colors ${
                selectedLeadIdx === idx
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] font-semibold text-[var(--accent-primary)]'
                  : 'border-[var(--border-hairline)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              Lead {d.lead}
            </button>
          ))}
        </div>

        {/* Clean horizontal comparison bars */}
        <div className="mt-5 space-y-3">
          {[
            { label: 'Single run', val: activeBrier.single, color: 'bg-[var(--accent-secondary)]' },
            { label: 'M = 10', val: activeBrier.m10, color: 'bg-[var(--accent-primary)] opacity-60' },
            { label: 'M = 50', val: activeBrier.m50, color: 'bg-[var(--accent-primary)] opacity-80' },
            { label: 'M = 100', val: activeBrier.m100, color: 'bg-[var(--accent-primary)] opacity-90' },
            { label: 'M = 500', val: activeBrier.m500, color: 'bg-[var(--accent-primary)]' },
            { label: 'Climatology', val: activeBrier.clim, color: 'bg-[var(--text-muted)] opacity-50' },
          ].map((row) => (
            <div key={row.label} className="grid grid-cols-[96px_1fr_52px] items-center gap-3 text-xs">
              <span className="font-mono text-[var(--text-secondary)]">{row.label}</span>
              <div className="h-3 overflow-hidden rounded-sm bg-[var(--bg-subtle)]">
                <div
                  className={`h-full transition-all duration-300 ${row.color}`}
                  style={{ width: `${Math.min(100, (row.val / 0.55) * 100)}%` }}
                />
              </div>
              <span className="text-right font-mono font-medium text-[var(--text-primary)] tabular-nums">
                {row.val.toFixed(3)}
              </span>
            </div>
          ))}
        </div>

        {/* Interactive 1/sqrt(M) Sampling Noise Calculator */}
        <div className="mt-5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[var(--text-secondary)]">Monte Carlo Sampling Factor (1/√M)</span>
            <span className="font-mono font-semibold text-[var(--text-primary)] tabular-nums">
              M = {ensembleM} → ±{(sampleErr * 100).toFixed(1)}%
            </span>
          </div>
          <input
            type="range"
            min={5}
            max={500}
            step={5}
            value={ensembleM}
            onChange={(e) => setEnsembleM(Number(e.target.value))}
            className="lab-slider mt-2 w-full"
          />
          <p className="mt-1.5 text-[11px] text-[var(--text-muted)]">
            4× more members halves random sampling noise—notice how quickly gains flatten beyond M = 50 in the chart above.
          </p>
        </div>
      </div>

      {/* Two-Scale Lorenz-96 Closure RMSE Comparison (Exact Paper Data) */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-6">
        <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--accent-primary)]">
          Lab 04 · Exact Paper Data (80 Cases, 20 Members)
        </p>
        <h3 className="mt-1 text-lg font-semibold text-[var(--text-primary)]">
          Two-Scale Closure vs Full Model (~92× Faster)
        </h3>
        <p className="mt-1 text-xs text-[var(--text-muted)]">
          RMSE of ensemble-mean slow variables (climatological SD ≈ 3.57). Hover any lead point for exact values.
        </p>

        <div className="mt-4">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="h-auto w-full"
            role="img"
            aria-label="Two-scale Lorenz-96 RMSE comparison between full model, linear closure, and no closure"
          >
            {[0, 1, 2, 3, 4].map((v) => (
              <g key={v}>
                <line
                  x1={pad.l}
                  y1={ry(v)}
                  x2={W - pad.r}
                  y2={ry(v)}
                  stroke="var(--grid-line)"
                  strokeWidth="1"
                />
                <text
                  x={pad.l - 8}
                  y={ry(v) + 4}
                  textAnchor="end"
                  fontSize="10"
                  fill="var(--text-muted)"
                  className="font-mono"
                >
                  {v.toFixed(1)}
                </text>
              </g>
            ))}

            {/* Climatological SD reference line */}
            <line
              x1={pad.l}
              y1={ry(3.57)}
              x2={W - pad.r}
              y2={ry(3.57)}
              stroke="var(--text-muted)"
              strokeDasharray="4 4"
              strokeWidth="1"
            />
            <text
              x={pad.l + 6}
              y={ry(3.57) - 5}
              fontSize="9.5"
              fill="var(--text-muted)"
              className="font-mono"
            >
              Slow-var SD ≈ 3.57
            </text>

            {/* Curves */}
            <path d={rmsePath('noClosure')} fill="none" stroke="var(--accent-secondary)" strokeWidth="2.2" />
            <path d={rmsePath('closure')} fill="none" stroke="var(--accent-primary)" strokeWidth="2.2" />
            <path d={rmsePath('full')} fill="none" stroke="var(--accent-nominal)" strokeWidth="2.2" strokeDasharray="5 3" />

            {/* Interactive data points */}
            {TWO_SCALE_RMSE_DATA.map((d, idx) => (
              <g
                key={d.lead}
                onMouseEnter={() => setHoveredRmseIdx(idx)}
                onMouseLeave={() => setHoveredRmseIdx(null)}
                className="cursor-pointer"
              >
                <rect
                  x={rx(d.lead) - 24}
                  y={pad.t}
                  width={48}
                  height={H - pad.t - pad.b}
                  fill="transparent"
                />
                <circle cx={rx(d.lead)} cy={ry(d.noClosure)} r={hoveredRmseIdx === idx ? 5.5 : 4} fill="var(--accent-secondary)" />
                <circle cx={rx(d.lead)} cy={ry(d.closure)} r={hoveredRmseIdx === idx ? 5.5 : 4} fill="var(--accent-primary)" />
                <circle cx={rx(d.lead)} cy={ry(d.full)} r={hoveredRmseIdx === idx ? 5.5 : 4} fill="var(--accent-nominal)" />
                <text
                  x={rx(d.lead)}
                  y={H - 12}
                  textAnchor="middle"
                  fontSize="10"
                  fill="var(--text-muted)"
                  className="font-mono"
                >
                  {d.lead.toFixed(1)}
                </text>
              </g>
            ))}

            <text
              x={(pad.l + W - pad.r) / 2}
              y={H - 1}
              textAnchor="middle"
              fontSize="10"
              fill="var(--text-muted)"
              className="font-mono"
            >
              Forecast lead time
            </text>
          </svg>
        </div>

        {/* Legend & Hover Readout */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3 text-xs">
          <div className="flex flex-wrap items-center gap-3 font-mono text-[11px]">
            <span className="inline-flex items-center gap-1.5 text-[var(--accent-nominal)]">
              <span className="h-0.5 w-3 bg-[var(--accent-nominal)]" />
              Full (360 fast)
            </span>
            <span className="inline-flex items-center gap-1.5 text-[var(--accent-primary)]">
              <span className="h-0.5 w-3 bg-[var(--accent-primary)]" />
              Closure U(X)
            </span>
            <span className="inline-flex items-center gap-1.5 text-[var(--accent-secondary)]">
              <span className="h-0.5 w-3 bg-[var(--accent-secondary)]" />
              No closure
            </span>
          </div>
          {hoveredRmseIdx !== null && (
            <span className="font-mono text-[11px] text-[var(--text-primary)] tabular-nums">
              Lead {TWO_SCALE_RMSE_DATA[hoveredRmseIdx].lead}: Full {TWO_SCALE_RMSE_DATA[hoveredRmseIdx].full} · Closure {TWO_SCALE_RMSE_DATA[hoveredRmseIdx].closure} · None {TWO_SCALE_RMSE_DATA[hoveredRmseIdx].noClosure}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
