import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { PROBLEMS, SOLUTIONS } from '../data/paperData';

export function ProblemSolutionMap() {
  const [activeProblemId, setActiveProblemId] = useState<string>('prob-chaos');
  const [activeSolutionId, setActiveSolutionId] = useState<string | null>(null);

  const selectedProblem = PROBLEMS.find((p) => p.id === activeProblemId) ?? PROBLEMS[0];
  const highlightedSolutionIds = activeSolutionId
    ? [activeSolutionId]
    : selectedProblem.solutionIds;
  const selectedSolution =
    SOLUTIONS.find((s) => s.id === (activeSolutionId ?? selectedProblem.solutionIds[0])) ??
    SOLUTIONS[0];

  return (
    <>
      {/* Problem Statement Section */}
      <section id="problems" className="section-divider py-16 lg:py-20">
        <p className="font-mono text-xs font-medium uppercase tracking-wider text-[var(--accent-primary)]">
          Section 03 · Problem Statement
        </p>
        <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl">
          Four Core Obstacles to Whole-World Simulation
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-[var(--text-muted)]">
          Select any obstacle below to inspect why it exists, its mathematical or physical limit, and which proposed approaches address it.
        </p>

        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {PROBLEMS.map((prob) => {
            const isSelected = activeProblemId === prob.id && !activeSolutionId;
            return (
              <button
                key={prob.id}
                type="button"
                onClick={() => {
                  setActiveProblemId(prob.id);
                  setActiveSolutionId(null);
                }}
                className={`rounded-xl border p-4 text-left transition-colors ${
                  isSelected
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
                }`}
              >
                <div className="flex items-center justify-between font-mono text-[11px]">
                  <span className="font-semibold text-[var(--accent-primary)]">{prob.code}</span>
                  <span className="uppercase tracking-wider text-[var(--text-muted)]">
                    {prob.classification}
                  </span>
                </div>
                <h3 className="mt-2 text-base font-semibold leading-snug text-[var(--text-primary)]">
                  {prob.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)]">
                  {prob.shortDesc}
                </p>
              </button>
            );
          })}
        </div>

        {/* Selected Problem Deep Dive */}
        <div className="mt-6 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
            <div>
              <p className="font-mono text-xs text-[var(--accent-primary)]">
                {selectedProblem.code} · {selectedProblem.classification} Limit
              </p>
              <h3 className="mt-0.5 text-xl font-semibold text-[var(--text-primary)]">
                {selectedProblem.title}
              </h3>
            </div>
            <p className="font-mono text-[11px] text-[var(--text-muted)]">
              Linked solutions: {selectedProblem.solutionIds.map((id) => SOLUTIONS.find((s) => s.id === id)?.code).join(', ')}
            </p>
          </div>

          <p className="editorial-prose mt-4 text-[15px]">{selectedProblem.explanation}</p>

          <div className="mt-5 grid gap-4 md:grid-cols-3">
            <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3.5">
              <p className="font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                Why It Exists
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                {selectedProblem.whyItExists}
              </p>
            </div>
            <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3.5">
              <p className="font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                Scientific / Technical Limit
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                {selectedProblem.scientificLimits}
              </p>
            </div>
            <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3.5">
              <p className="font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                Real-World Implication
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                {selectedProblem.implications}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Proposed Solutions & Interactive Problem -> Solution Relationship */}
      <section id="solutions" className="section-divider py-16 lg:py-20">
        <p className="font-mono text-xs font-medium uppercase tracking-wider text-[var(--accent-primary)]">
          Section 04 · Proposed Approaches
        </p>
        <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl">
          Problem → Solution Relationship
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-[var(--text-muted)]">
          Practical forecasting relies on combining appropriate scale, ensembles, and live data updates—clearly separated from theoretical caveats like reversible computing.
        </p>

        {/* Interactive Mapping Matrix */}
        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          <div className="space-y-2 lg:col-span-5">
            {SOLUTIONS.map((sol) => {
              const isLinked = highlightedSolutionIds.includes(sol.id);
              const isFocus = selectedSolution.id === sol.id;
              return (
                <button
                  key={sol.id}
                  type="button"
                  onClick={() => setActiveSolutionId(sol.id)}
                  className={`w-full rounded-xl border p-4 text-left transition-colors ${
                    isFocus
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                      : isLinked
                        ? 'border-[var(--border-strong)] bg-[var(--bg-surface)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] opacity-75 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                    <span className="font-semibold text-[var(--accent-primary)]">{sol.code}</span>
                    <span
                      className={`text-[10px] uppercase tracking-wider ${
                        sol.feasibility === 'Practically achievable today'
                          ? 'text-[var(--accent-nominal)]'
                          : sol.feasibility === 'Partially achievable'
                            ? 'text-[var(--accent-primary)]'
                            : 'text-[var(--accent-secondary)]'
                      }`}
                    >
                      {sol.feasibility}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-[var(--text-primary)]">
                    {sol.title}
                  </p>
                  <p className="mt-1 flex flex-wrap items-center gap-1.5 font-mono text-[11px] text-[var(--text-muted)]">
                    <span>Addresses</span>
                    <ArrowRight className="h-3 w-3" />
                    {sol.addressesProblemIds
                      .map((id) => PROBLEMS.find((p) => p.id === id)?.code)
                      .join(', ')}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Solution detail panel */}
          <div className="lg:col-span-7">
            <div className="h-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
                <div>
                  <p className="font-mono text-xs text-[var(--accent-primary)]">
                    {selectedSolution.code} · {selectedSolution.feasibility}
                  </p>
                  <h3 className="mt-0.5 text-xl font-semibold text-[var(--text-primary)]">
                    {selectedSolution.title}
                  </h3>
                </div>
              </div>

              <div className="mt-4 space-y-4 text-sm">
                <div>
                  <h4 className="font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                    What it is
                  </h4>
                  <p className="mt-1 text-[14px] leading-relaxed text-[var(--text-secondary)]">
                    {selectedSolution.whatItIs}
                  </p>
                </div>

                <div>
                  <h4 className="font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                    How it works
                  </h4>
                  <p className="mt-1 text-[14px] leading-relaxed text-[var(--text-secondary)]">
                    {selectedSolution.howItWorks}
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3.5">
                    <p className="font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--accent-nominal)]">
                      Advantages
                    </p>
                    <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {selectedSolution.advantages.map((a, i) => (
                        <li key={i}>• {a}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3.5">
                    <p className="font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--accent-secondary)]">
                      Limitations
                    </p>
                    <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {selectedSolution.limitations.map((l, i) => (
                        <li key={i}>• {l}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <p className="border-t border-[var(--border-hairline)] pt-3 text-xs text-[var(--text-muted)]">
                  <strong className="font-medium text-[var(--text-secondary)]">Key assumption: </strong>
                  {selectedSolution.assumptions}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
