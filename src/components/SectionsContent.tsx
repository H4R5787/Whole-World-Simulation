import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import {
  ENSEMBLE_BRIER_DATA,
  FUTURE_DIRECTIONS,
  LIMITATIONS_LIST,
  LORENZ63_DIVERGENCE_DATA,
  LORENZ63_THRESHOLD_DATA,
  LORENZ63_TIMESTEP_DATA,
  LORENZ96_DIVERGENCE_DATA,
  PAPER_META,
  REFERENCES,
  TWO_SCALE_RMSE_DATA,
} from '../data/paperData';

export function AbstractBackgroundSection() {
  const scales = [
    {
      name: 'Electronic / Quantum',
      atoms: '10² – 10³ atoms',
      use: 'Bond breaking, chemistry, quantum effects (depends on method).',
    },
    {
      name: 'Molecular Dynamics',
      atoms: '10⁶+ atoms',
      use: 'Classical forces over small regions and short durations.',
    },
    {
      name: 'Multiscale Modeling',
      atoms: 'Hybrid + closures',
      use: 'Fine detail only where needed; coarser laws (e.g. fluid equations) elsewhere.',
    },
    {
      name: 'Digital Twin',
      atoms: 'Targeted system',
      use: 'Continuously updated from live sensor observations to track reality.',
    },
  ];

  return (
    <section id="abstract" className="section-divider py-16 lg:py-20">
      <p className="font-mono text-xs font-medium uppercase tracking-wider text-[var(--accent-primary)]">
        Section 02 · Abstract &amp; Background
      </p>
      <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl">
        Why Whole-World Simulation Matters — and Where It Hits Walls
      </h2>

      <div className="mt-6 grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <p className="editorial-prose">
            Simulation underpins modern science and engineering—from GPU-accelerated robotics training in NVIDIA Isaac Sim [2] and Isaac Lab [1] (where models learn in virtual worlds before sim-to-real transfer) to global weather forecasting. Because simulated tools are advancing rapidly, it is natural to ask whether we could simulate an entire planet accurately far into the future.
          </p>
          <p className="editorial-prose">
            This paper examines that question for the physical Earth only. It breaks the problem into practical scale limits, chaotic divergence, measurement uncertainty, and quantum state complexity. Using transparent RK4 tests on Lorenz-63, Lorenz-96, and two-scale Lorenz-96, it shows why single long-range trajectories fail while multiscale closures and probabilistic ensembles work.
          </p>
          <p className="editorial-prose">
            Historical context matters: Lorenz (1963) [3] proved that simple deterministic equations can produce unpredictable nonperiodic flow, and on 7 December 1992 the US National Meteorological Center began operational ensemble forecasting [4]. Meanwhile, Lorenz’s 1969 multiscale view [8] is often summarised as a two-week weather limit—though Shen et al. (2023) [9] argue that specific figure stems from particular model assumptions rather than a settled intrinsic law of nature.
          </p>
          <p className="font-mono text-[11px] text-[var(--text-muted)]">
            Keywords: {PAPER_META.keywords.join(' · ')}
          </p>
        </div>

        {/* Simulation Scales Ladder */}
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 lg:col-span-5">
          <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
            Scales of Physical Simulation (Section 2.2)
          </p>
          <div className="mt-4 divide-y divide-[var(--border-hairline)]">
            {scales.map((s, idx) => (
              <div key={s.name} className="py-3 first:pt-0 last:pb-0">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-sm font-semibold text-[var(--text-primary)]">
                    <span className="mr-2 font-mono text-xs text-[var(--accent-primary)] tabular-nums">
                      0{idx + 1}
                    </span>
                    {s.name}
                  </span>
                  <span className="font-mono text-[11px] text-[var(--text-muted)]">{s.atoms}</span>
                </div>
                <p className="mt-1 pl-6 text-xs leading-relaxed text-[var(--text-muted)]">
                  {s.use}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-4 border-t border-[var(--border-hairline)] pt-3 text-xs text-[var(--text-muted)]">
            Practical route (Section 6): Choose relevant variables → represent unresolved physics with a tested closure → run an ensemble → calibrate against observations.
          </div>
        </div>
      </div>
    </section>
  );
}

export function FindingsSection() {
  const [activeTab, setActiveTab] = useState<'l63' | 'l96' | 'brier' | 'rmse' | 'checks'>('l63');

  const tabs = [
    { id: 'l63', label: 'Lorenz-63 Divergence' },
    { id: 'l96', label: 'Lorenz-96 Ring' },
    { id: 'brier', label: 'Ensemble Brier' },
    { id: 'rmse', label: 'Two-Scale RMSE' },
    { id: 'checks', label: 'Sensitivity & dt Checks' },
  ] as const;

  return (
    <section id="findings" className="section-divider py-16 lg:py-20">
      <p className="font-mono text-xs font-medium uppercase tracking-wider text-[var(--accent-primary)]">
        Section 08 · Research Findings &amp; Exact Tables
      </p>
      <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl">
        Empirical Results from Reference Models
      </h2>
      <p className="mt-2 max-w-2xl text-sm text-[var(--text-muted)]">
        Exact numerical values reported in Section 4 of the paper. Every table uses deterministic RK4 integration and fixed random seeds.
      </p>

      {/* Switchable Table Tabs */}
      <div className="mt-6 flex flex-wrap gap-2 border-b border-[var(--border-hairline)] pb-3">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              activeTab === t.id
                ? 'bg-[var(--accent-primary)] text-white dark:text-slate-950'
                : 'text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-5 overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        {activeTab === 'l63' && (
          <div className="p-4 sm:p-5">
            <p className="mb-3 text-xs text-[var(--text-muted)]">
              Lorenz-63 divergence times at threshold Δ = 1 (mean over 5 seeds, 200 starts each; dt = 0.001, spinup t = 20). Published λ = 0.9056 [10]; paper estimate = 0.897 ± 0.009 over 20 trajectories.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead className="border-b border-[var(--border-hairline)] font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  <tr>
                    <th className="py-2.5 pr-4">Perturbation δ₀</th>
                    <th className="py-2.5 px-4">Median T</th>
                    <th className="py-2.5 px-4">10th–90th pct</th>
                    <th className="py-2.5 px-4">Seed SD</th>
                    <th className="py-2.5 pl-4">Formula T</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)] font-mono tabular-nums">
                  {LORENZ63_DIVERGENCE_DATA.map((row) => (
                    <tr key={row.perturbation}>
                      <td className="py-3 pr-4 font-medium text-[var(--text-primary)]">{row.perturbation}</td>
                      <td className="py-3 px-4 font-semibold text-[var(--accent-primary)]">{row.median.toFixed(2)}</td>
                      <td className="py-3 px-4 text-[var(--text-secondary)]">{row.p10.toFixed(2)}–{row.p90.toFixed(2)}</td>
                      <td className="py-3 px-4 text-[var(--text-muted)]">{row.sd.toFixed(2)}</td>
                      <td className="py-3 pl-4 text-[var(--text-secondary)]">{row.formula.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 border-t border-[var(--border-hairline)] pt-3 text-xs text-[var(--text-muted)]">
              Key finding: The Lyapunov formula overestimates absolute divergence time by ~0.85 units, yet predicts the increment per 1,000× tighter starting precision (+7.63) almost identically to the observed shift (+7.60 from 6.77 to 14.37, and +7.67 to 22.04).
            </p>
          </div>
        )}

        {activeTab === 'l96' && (
          <div className="p-4 sm:p-5">
            <p className="mb-3 text-xs text-[var(--text-muted)]">
              Lorenz-96 ring (40 variables, F = 8, dt = 0.005, RMS threshold 1.0, 200 starts; estimated λ ≈ 1.64).
            </p>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[460px] text-left text-sm">
                <thead className="border-b border-[var(--border-hairline)] font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  <tr>
                    <th className="py-2.5 pr-4">Perturbation δ₀</th>
                    <th className="py-2.5 px-4">Median T</th>
                    <th className="py-2.5 px-4">10th–90th pct</th>
                    <th className="py-2.5 pl-4">Formula T (λ=1.64)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)] font-mono tabular-nums">
                  {LORENZ96_DIVERGENCE_DATA.map((row) => (
                    <tr key={row.perturbation}>
                      <td className="py-3 pr-4 font-medium text-[var(--text-primary)]">{row.perturbation}</td>
                      <td className="py-3 px-4 font-semibold text-[var(--accent-primary)]">{row.median.toFixed(2)}</td>
                      <td className="py-3 px-4 text-[var(--text-secondary)]">{row.p10.toFixed(2)}–{row.p90.toFixed(2)}</td>
                      <td className="py-3 pl-4 text-[var(--text-secondary)]">{row.formula.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'brier' && (
          <div className="p-4 sm:p-5">
            <p className="mb-3 text-xs text-[var(--text-muted)]">
              Ensemble Brier score for event x &gt; 0 in Lorenz-63 (dt = 0.01, Gaussian obs error SD = 0.5, 2,000 verification cases). Lower is better; climatology = 0.250.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[540px] text-left text-sm">
                <thead className="border-b border-[var(--border-hairline)] font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  <tr>
                    <th className="py-2.5 pr-3">Lead</th>
                    <th className="py-2.5 px-3">Single</th>
                    <th className="py-2.5 px-3">M = 10</th>
                    <th className="py-2.5 px-3">M = 50</th>
                    <th className="py-2.5 px-3">M = 100</th>
                    <th className="py-2.5 px-3">M = 500</th>
                    <th className="py-2.5 pl-3">Clim.</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)] font-mono tabular-nums">
                  {ENSEMBLE_BRIER_DATA.map((row) => (
                    <tr key={row.lead}>
                      <td className="py-3 pr-3 font-medium text-[var(--text-primary)]">{row.lead}</td>
                      <td className="py-3 px-3 text-[var(--accent-secondary)]">{row.single.toFixed(3)}</td>
                      <td className="py-3 px-3 text-[var(--text-secondary)]">{row.m10.toFixed(3)}</td>
                      <td className="py-3 px-3 font-semibold text-[var(--accent-primary)]">{row.m50.toFixed(3)}</td>
                      <td className="py-3 px-3 text-[var(--text-secondary)]">{row.m100.toFixed(3)}</td>
                      <td className="py-3 px-3 text-[var(--text-secondary)]">{row.m500.toFixed(3)}</td>
                      <td className="py-3 pl-3 text-[var(--text-muted)]">{row.clim.toFixed(3)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'rmse' && (
          <div className="p-4 sm:p-5">
            <p className="mb-3 text-xs text-[var(--text-muted)]">
              Two-scale Lorenz-96 RMSE of ensemble-mean slow variables (80 cases, 20 members; slow-variable climatological SD ≈ 3.57). Reduced model ran ~92× faster in NumPy (hardware/code dependent).
            </p>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[440px] text-left text-sm">
                <thead className="border-b border-[var(--border-hairline)] font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  <tr>
                    <th className="py-2.5 pr-4">Lead time</th>
                    <th className="py-2.5 px-4">Full model</th>
                    <th className="py-2.5 px-4">Linear closure U(X)</th>
                    <th className="py-2.5 pl-4">No closure</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)] font-mono tabular-nums">
                  {TWO_SCALE_RMSE_DATA.map((row) => (
                    <tr key={row.lead}>
                      <td className="py-3 pr-4 font-medium text-[var(--text-primary)]">{row.lead.toFixed(1)}</td>
                      <td className="py-3 px-4 text-[var(--accent-nominal)]">{row.full.toFixed(2)}</td>
                      <td className="py-3 px-4 font-semibold text-[var(--accent-primary)]">{row.closure.toFixed(2)}</td>
                      <td className="py-3 pl-4 text-[var(--accent-secondary)]">{row.noClosure.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'checks' && (
          <div className="grid gap-6 p-4 sm:p-5 md:grid-cols-2">
            <div>
              <h4 className="mb-2 font-mono text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
                Threshold Sensitivity (Median T, Lorenz-63)
              </h4>
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[var(--border-hairline)] font-mono text-[11px] text-[var(--text-muted)]">
                  <tr>
                    <th className="py-2 pr-3">δ₀</th>
                    <th className="py-2 px-3">Δ = 0.1</th>
                    <th className="py-2 px-3">Δ = 1</th>
                    <th className="py-2 pl-3">Δ = 5</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)] font-mono tabular-nums">
                  {LORENZ63_THRESHOLD_DATA.map((r) => (
                    <tr key={r.perturbation}>
                      <td className="py-2.5 pr-3 text-[var(--text-primary)]">{r.perturbation}</td>
                      <td className="py-2.5 px-3 text-[var(--text-secondary)]">{r.d01.toFixed(2)}</td>
                      <td className="py-2.5 px-3 font-semibold text-[var(--accent-primary)]">{r.d1.toFixed(2)}</td>
                      <td className="py-2.5 pl-3 text-[var(--text-secondary)]">{r.d5.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div>
              <h4 className="mb-2 font-mono text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
                Time-Step Convergence Check (Seed 0, Δ = 1)
              </h4>
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[var(--border-hairline)] font-mono text-[11px] text-[var(--text-muted)]">
                  <tr>
                    <th className="py-2 pr-3">dt</th>
                    <th className="py-2 px-3">10⁻³</th>
                    <th className="py-2 px-3">10⁻⁶</th>
                    <th className="py-2 pl-3">10⁻⁹</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)] font-mono tabular-nums">
                  {LORENZ63_TIMESTEP_DATA.map((r) => (
                    <tr key={r.dt}>
                      <td className="py-2.5 pr-3 text-[var(--text-primary)]">{r.dt}</td>
                      <td className="py-2.5 px-3 text-[var(--text-secondary)]">{r.p3.toFixed(2)}</td>
                      <td className="py-2.5 px-3 text-[var(--text-secondary)]">{r.p6.toFixed(2)}</td>
                      <td className="py-2.5 pl-3 text-[var(--text-secondary)]">{r.p9.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export function LimitationsAndFutureSection() {
  return (
    <section id="limitations" className="section-divider py-16 lg:py-20">
      <p className="font-mono text-xs font-medium uppercase tracking-wider text-[var(--accent-primary)]">
        Section 11 · Limitations &amp; Future Research
      </p>
      <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl">
        What This Study Does Not Claim
      </h2>

      <div className="mt-6 grid gap-3 md:grid-cols-2">
        {LIMITATIONS_LIST.map((item) => (
          <div
            key={item.category}
            className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                {item.category}
              </h3>
              <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent-secondary)]">
                {item.severity}
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">
              {item.detail}
            </p>
          </div>
        ))}
      </div>

      {/* Future Directions clearly separated */}
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--accent-primary)]">
            Future Directions · Directly Motivated by Paper
          </p>
          <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
            {FUTURE_DIRECTIONS.fromPaper.map((d, i) => (
              <li key={i} className="flex gap-2.5">
                <span className="font-mono text-xs text-[var(--accent-primary)]">0{i + 1}</span>
                <span>{d}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-5">
          <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
            Context &amp; Companion Implementation Notes
          </p>
          <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-[var(--text-muted)]">
            {FUTURE_DIRECTIONS.additionalContext.map((d, i) => (
              <li key={i}>• {d}</li>
            ))}
          </ul>
          <div className="mt-5 border-t border-[var(--border-hairline)] pt-3 text-xs text-[var(--text-muted)]">
            <strong className="font-medium text-[var(--text-secondary)]">AI Declaration: </strong>
            AI assistance (Claude, Anthropic) helped revise text and wrote/ran added numerical experiments (<span className="font-mono">experiments.py</span>); the author remains responsible for checking all content.
          </div>
        </div>
      </div>
    </section>
  );
}

export function ReferencesSection() {
  return (
    <section id="references" className="section-divider pb-20 pt-16 lg:pt-20">
      <p className="font-mono text-xs font-medium uppercase tracking-wider text-[var(--accent-primary)]">
        Section 12 · Bibliography
      </p>
      <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl">
        References (1–12)
      </h2>

      <ol className="mt-6 divide-y divide-[var(--border-hairline)] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-5">
        {REFERENCES.map((ref) => (
          <li key={ref.num} className="flex items-start gap-3 py-3.5 text-sm">
            <span className="w-6 shrink-0 font-mono text-xs font-medium text-[var(--accent-primary)] tabular-nums">
              [{ref.num}]
            </span>
            <div className="min-w-0">
              <p className="text-[13px] leading-relaxed text-[var(--text-secondary)]">
                <span className="font-medium text-[var(--text-primary)]">{ref.authors}</span>{' '}
                ({ref.year}). <em>{ref.title}</em>. {ref.venue}.
              </p>
              {ref.url && (
                <a
                  href={ref.url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 inline-flex max-w-full items-center gap-1 break-all font-mono text-[11px] text-[var(--accent-primary)] hover:underline"
                >
                  <span>{ref.url}</span>
                  <ExternalLink className="h-3 w-3 shrink-0" />
                </a>
              )}
            </div>
          </li>
        ))}
      </ol>

      <footer className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-hairline)] pt-6 text-xs text-[var(--text-muted)]">
        <p>
          {PAPER_META.title} · {PAPER_META.author} · {PAPER_META.date}
        </p>
        <p className="font-mono text-[11px]">
          Interactive edition · RK4 physics runs locally in your browser
        </p>
      </footer>
    </section>
  );
}
