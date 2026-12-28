import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { EQUATIONS, type EquationEntry } from '../data/paperData';
import { lyapunovHorizon } from '../lib/physics';
import { MathFormula } from './MathFormula';

const CATEGORIES = [
  { id: 'all', label: 'All (12)' },
  { id: 'chaos', label: 'Chaos & Predictability' },
  { id: 'ensembles', label: 'Ensembles & Scoring' },
  { id: 'multiscale', label: 'Multiscale Closure' },
  { id: 'resources', label: 'Physical Limits' },
  { id: 'quantum', label: 'Quantum' },
  { id: 'thought-experiment', label: 'Thought Experiment' },
] as const;

export function EquationExplorer() {
  const [category, setCategory] = useState<string>('all');
  const [selectedId, setSelectedId] = useState<string>('eq-horizon');
  const [expandedId, setExpandedId] = useState<string>('eq-horizon');

  // Interactive Lyapunov horizon explorer parameters
  const [expNeg, setExpNeg] = useState<number>(6); // delta0 = 10^-expNeg
  const [deltaThreshold, setDeltaThreshold] = useState<number>(1.0);
  const [lambdaVal, setLambdaVal] = useState<number>(0.9056);

  const filtered = useMemo(() => {
    if (category === 'all') return EQUATIONS;
    return EQUATIONS.filter((eq) => eq.category === category);
  }, [category]);

  const activeEquation: EquationEntry = useMemo(() => {
    const found = filtered.find((eq) => eq.id === selectedId);
    return found ?? filtered[0] ?? EQUATIONS[0];
  }, [filtered, selectedId]);

  const delta0 = Math.pow(10, -expNeg);
  const computedHorizon = lyapunovHorizon(delta0, deltaThreshold, lambdaVal);
  const gainPerThousandX = Math.log(1000) / lambdaVal;

  return (
    <section id="equations" className="section-divider py-16 lg:py-20">
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs font-medium uppercase tracking-wider text-[var(--accent-primary)]">
            Section 05 · Mathematical Reference
          </p>
          <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            Equation &amp; Formula Explorer
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[var(--text-muted)]">
            Every equation cited in the paper, rendered with KaTeX, copyable as LaTeX, and paired with symbol meanings, step-by-step intuition, and explicit assumptions.
          </p>
        </div>
      </div>

      {/* Category tabs */}
      <div className="mb-6 flex flex-wrap gap-2 border-b border-[var(--border-hairline)] pb-3">
        {CATEGORIES.map((cat) => {
          const active = category === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setCategory(cat.id);
                const first =
                  cat.id === 'all'
                    ? EQUATIONS[0]
                    : EQUATIONS.find((e) => e.category === cat.id);
                if (first) setSelectedId(first.id);
              }}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[var(--accent-primary)] text-white dark:text-slate-950'
                  : 'text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Split Explorer Layout */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Equation index list */}
        <div className="space-y-1.5 lg:col-span-5">
          {filtered.map((eq) => {
            const isSelected = activeEquation.id === eq.id;
            return (
              <button
                key={eq.id}
                type="button"
                onClick={() => {
                  setSelectedId(eq.id);
                  setExpandedId(eq.id);
                }}
                className={`w-full rounded-lg border px-4 py-3 text-left transition-colors ${
                  isSelected
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
                }`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-mono text-xs font-medium text-[var(--accent-primary)] tabular-nums">
                    Eq. {eq.number} · {eq.section}
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                    {eq.status}
                  </span>
                </div>
                <p className="mt-1 text-sm font-semibold text-[var(--text-primary)]">
                  {eq.title}
                </p>
                <p className="mt-1 line-clamp-2 text-xs text-[var(--text-muted)]">
                  {eq.summary}
                </p>
              </button>
            );
          })}
        </div>

        {/* Right: Detailed Formula Workbench */}
        <div className="lg:col-span-7">
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
              <div>
                <p className="font-mono text-xs text-[var(--accent-primary)]">
                  Equation {activeEquation.number} · {activeEquation.section}
                </p>
                <h3 className="mt-0.5 text-lg font-semibold text-[var(--text-primary)]">
                  {activeEquation.title}
                </h3>
              </div>
              <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                {activeEquation.status}
              </span>
            </div>

            <div className="mt-4">
              <MathFormula latex={activeEquation.latex} copyable />
            </div>

            <p className="editorial-prose mt-4 text-[15px]">
              {activeEquation.summary}
            </p>

            {/* Variables table */}
            <div className="mt-5">
              <h4 className="font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                Variables &amp; Symbols
              </h4>
              <div className="mt-2 overflow-x-auto rounded-lg border border-[var(--border-hairline)]">
                <table className="w-full text-left text-sm">
                  <tbody className="divide-y divide-[var(--border-hairline)]">
                    {activeEquation.variables.map((v) => (
                      <tr key={v.symbol} className="bg-[var(--bg-surface)]">
                        <td className="w-28 px-3 py-2 align-top">
                          <MathFormula latex={v.symbol} displayMode={false} />
                        </td>
                        <td className="px-3 py-2 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-[13px]">
                          {v.meaning}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Expandable Step-by-Step, Example, Assumptions */}
            <div className="mt-5 border-t border-[var(--border-hairline)] pt-4">
              <button
                type="button"
                onClick={() =>
                  setExpandedId(expandedId === activeEquation.id ? '' : activeEquation.id)
                }
                className="flex w-full items-center justify-between text-left text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]"
              >
                <span>Step-by-step explanation, example &amp; assumptions</span>
                {expandedId === activeEquation.id ? (
                  <ChevronUp className="h-4 w-4 text-[var(--text-muted)]" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-[var(--text-muted)]" />
                )}
              </button>

              {expandedId === activeEquation.id && (
                <div className="mt-3 space-y-4 text-sm">
                  <ol className="list-decimal space-y-1.5 pl-5 text-[13px] leading-relaxed text-[var(--text-secondary)]">
                    {activeEquation.stepByStep.map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ol>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3">
                      <p className="font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                        Why it matters
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                        {activeEquation.importance}
                      </p>
                    </div>
                    <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3">
                      <p className="font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                        Example from paper
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                        {activeEquation.example}
                      </p>
                    </div>
                  </div>
                  <div className="rounded-lg border border-[var(--border-hairline)] px-3 py-2.5">
                    <p className="font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--accent-secondary)]">
                      Assumptions &amp; Limitations
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {activeEquation.assumptionsAndLimits}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Interactive Horizon Calculator built directly into the Explorer for Eq 2 & 3 */}
            <div className="mt-6 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--accent-primary)]">
                  Interactive Parameter Explorer · Predictability Horizon Formula
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setLambdaVal(0.9056)}
                    className={`font-mono text-[11px] underline-offset-2 ${
                      Math.abs(lambdaVal - 0.9056) < 0.001
                        ? 'font-semibold text-[var(--accent-primary)] underline'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    Lorenz-63 (0.9056)
                  </button>
                  <span className="text-[var(--border-strong)]">·</span>
                  <button
                    type="button"
                    onClick={() => setLambdaVal(1.64)}
                    className={`font-mono text-[11px] underline-offset-2 ${
                      Math.abs(lambdaVal - 1.64) < 0.01
                        ? 'font-semibold text-[var(--accent-primary)] underline'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    Lorenz-96 (1.64)
                  </button>
                </div>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                <label className="block">
                  <div className="flex justify-between text-xs">
                    <span className="text-[var(--text-muted)]">Initial error δ₀</span>
                    <span className="font-mono font-medium text-[var(--text-primary)] tabular-nums">
                      10⁻{expNeg}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={12}
                    step={1}
                    value={expNeg}
                    onChange={(e) => setExpNeg(Number(e.target.value))}
                    className="lab-slider mt-2 w-full"
                  />
                </label>

                <label className="block">
                  <div className="flex justify-between text-xs">
                    <span className="text-[var(--text-muted)]">Threshold Δ</span>
                    <span className="font-mono font-medium text-[var(--text-primary)] tabular-nums">
                      {deltaThreshold.toFixed(1)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.1}
                    max={5.0}
                    step={0.1}
                    value={deltaThreshold}
                    onChange={(e) => setDeltaThreshold(Number(e.target.value))}
                    className="lab-slider mt-2 w-full"
                  />
                </label>

                <label className="block">
                  <div className="flex justify-between text-xs">
                    <span className="text-[var(--text-muted)]">Lyapunov λ</span>
                    <span className="font-mono font-medium text-[var(--text-primary)] tabular-nums">
                      {lambdaVal.toFixed(4)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.2}
                    max={3.0}
                    step={0.01}
                    value={lambdaVal}
                    onChange={(e) => setLambdaVal(Number(e.target.value))}
                    className="lab-slider mt-2 w-full"
                  />
                </label>
              </div>

              <div className="mt-4 flex flex-wrap items-baseline justify-between gap-4 border-t border-[var(--border-hairline)] pt-3">
                <div>
                  <span className="text-xs text-[var(--text-muted)]">Predicted Horizon T</span>
                  <p className="font-mono text-2xl font-semibold text-[var(--text-primary)] tabular-nums">
                    {computedHorizon.toFixed(2)}{' '}
                    <span className="text-xs font-normal text-[var(--text-muted)]">time units</span>
                  </p>
                </div>
                <div className="text-left sm:text-right">
                  <span className="text-xs text-[var(--text-muted)]">Gain per 1,000× better δ₀</span>
                  <p className="font-mono text-lg font-medium text-[var(--accent-primary)] tabular-nums">
                    +{gainPerThousandX.toFixed(2)}{' '}
                    <span className="text-xs font-normal text-[var(--text-muted)]">time units</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
