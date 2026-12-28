import { useState } from 'react';
import { branchingHistoriesLog10, formatSciFromLog10 } from '../lib/physics';

const PROTOCOL_STEPS = [
  {
    step: '01',
    title: 'Rewind Baseline',
    detail: 'Restore the simulated physical state to the chosen earlier moment t₀.',
  },
  {
    step: '02',
    title: 'Insert Traveler',
    detail: 'Place the traveler’s atoms/state into a copy of the simulation while keeping an unchanged control run.',
  },
  {
    step: '03',
    title: 'Matched Perturbations',
    detail: 'Add identical ensembles of tiny measurement-scale shifts to both the control and intervention runs.',
  },
  {
    step: '04',
    title: 'Compare Distributions',
    detail: 'Measure outcome probabilities across both ensembles rather than relying on one single trajectory.',
  },
  {
    step: '05',
    title: 'Separate Signal vs Spread',
    detail: 'Only differences larger than ordinary ensemble spread count as evidence of the intervention’s effect.',
  },
];

export function BranchingLab() {
  const [branches, setBranches] = useState(2);
  const [steps, setSteps] = useState(100);

  const log10Count = branchingHistoriesLog10(branches, steps);
  const formattedCount = formatSciFromLog10(log10Count, 1);

  // Draw a crisp illustrative SVG tree up to depth 3 (max visual cap so SVG stays clean)
  const visDepth = 3;
  const visB = Math.min(branches, 3);
  const nodes: Array<{ x: number; y: number; depth: number; parentX?: number; parentY?: number }> = [];
  const W = 520;
  const H = 190;

  const buildTree = (x: number, y: number, depth: number, spread: number, px?: number, py?: number) => {
    nodes.push({ x, y, depth, parentX: px, parentY: py });
    if (depth >= visDepth) return;
    const nextY = y + 52;
    const count = visB;
    for (let i = 0; i < count; i++) {
      const offset = count === 1 ? 0 : ((i / (count - 1)) - 0.5) * spread;
      buildTree(x + offset, nextY, depth + 1, spread / Math.max(count, 2) * 0.9, x, y);
    }
  };
  buildTree(W / 2, 18, 0, W * 0.72);

  return (
    <section id="thought-experiment" className="section-divider py-16 lg:py-20">
      <div className="rounded-xl border border-[var(--accent-secondary)]/40 bg-[var(--bg-surface)] p-5 sm:p-7">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border-hairline)] pb-4">
          <div>
            <p className="font-mono text-xs font-medium uppercase tracking-wider text-[var(--accent-secondary)]">
              Section 10 · Untested Thought Experiment (No Data)
            </p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              Branching Histories &amp; Counterfactual Protocol
            </h2>
          </div>
          <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--accent-secondary)]">
            Illustrative Analogy Only
          </span>
        </div>

        <p className="editorial-prose mt-4 text-[15px]">
          Section 7 proposes a thought experiment: how would you test a hypothetical traveler’s effect inside a simulated world without confusing ordinary chaotic drift for the traveler’s impact? No code or empirical data supports this section. Everett’s many-worlds formulation [5] is cited strictly as an analogy.
        </p>

        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* Combinatorial Branching Tree */}
          <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-4 lg:col-span-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-mono text-[11px] font-medium text-[var(--text-primary)]">
                B = b^n Sequence Count
              </p>
              <span className="font-mono text-lg font-semibold text-[var(--accent-secondary)] tabular-nums">
                {formattedCount}
              </span>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-4">
              <label className="block">
                <div className="flex justify-between text-xs">
                  <span className="text-[var(--text-muted)]">Branches b</span>
                  <span className="font-mono text-[var(--text-primary)] tabular-nums">{branches}</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={5}
                  step={1}
                  value={branches}
                  onChange={(e) => setBranches(Number(e.target.value))}
                  className="lab-slider mt-1.5 w-full"
                />
              </label>

              <label className="block">
                <div className="flex justify-between text-xs">
                  <span className="text-[var(--text-muted)]">Steps n</span>
                  <span className="font-mono text-[var(--text-primary)] tabular-nums">{steps}</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={100}
                  step={5}
                  value={steps}
                  onChange={(e) => setSteps(Number(e.target.value))}
                  className="lab-slider mt-1.5 w-full"
                />
              </label>
            </div>

            <svg viewBox={`0 0 ${W} ${H}`} className="mt-4 h-auto w-full" role="img" aria-label="Illustrative branching tree showing first 3 levels of exponential growth">
              {nodes.map((n, idx) =>
                n.parentX !== undefined && n.parentY !== undefined ? (
                  <line
                    key={`l-${idx}`}
                    x1={n.parentX}
                    y1={n.parentY}
                    x2={n.x}
                    y2={n.y}
                    stroke="var(--border-strong)"
                    strokeWidth="1.2"
                  />
                ) : null
              )}
              {nodes.map((n, idx) => (
                <circle
                  key={`c-${idx}`}
                  cx={n.x}
                  cy={n.y}
                  r={n.depth === 0 ? 5 : 3.2}
                  fill={n.depth === 0 ? 'var(--accent-secondary)' : 'var(--accent-primary)'}
                />
              ))}
            </svg>
            <p className="mt-1 text-[11px] text-[var(--text-muted)]">
              First {visDepth} levels shown visually (capped at 3 branches/node). Note: B counts distinct histories, not necessarily distinct macroscopic outcomes.
            </p>
          </div>

          {/* 5-step Counterfactual Protocol */}
          <div className="space-y-2.5 lg:col-span-6">
            <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
              Proposed 5-Step Simulation Protocol
            </p>
            {PROTOCOL_STEPS.map((s) => (
              <div
                key={s.step}
                className="flex items-start gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2.5"
              >
                <span className="mt-0.5 font-mono text-xs font-semibold text-[var(--accent-secondary)] tabular-nums">
                  {s.step}
                </span>
                <div>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">{s.title}</p>
                  <p className="text-xs leading-relaxed text-[var(--text-muted)]">{s.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
