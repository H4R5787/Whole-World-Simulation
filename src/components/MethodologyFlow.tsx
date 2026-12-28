import { ArrowRight } from 'lucide-react';

const FLOW_STEPS = [
  {
    id: '01',
    title: 'Define Models',
    detail: 'Lorenz-63 (3 vars), Lorenz-96 (40-site ring), and two-scale Lorenz-96 (36 slow + 360 fast).',
  },
  {
    id: '02',
    title: 'Integrate via RK4',
    detail: '4th-order Runge-Kutta with explicit step checks (dt = 0.002, 0.001, 0.0005 for Lorenz-63).',
  },
  {
    id: '03',
    title: 'Fix Seeds & Perturb',
    detail: 'Spin up onto attractor (t = 20), then apply perturbations δ₀ = 10⁻³, 10⁻⁶, 10⁻⁹ across fixed random seeds.',
  },
  {
    id: '04',
    title: 'Score & Compare',
    detail: 'Measure median divergence times, ensemble Brier score (2,000 cases), and slow-variable RMSE (80 cases).',
  },
  {
    id: '05',
    title: 'Check Limits',
    detail: 'Compare empirical shifts against Lyapunov formula and compute Landauer/Lloyd resource bounds.',
  },
];

export function MethodologyFlow() {
  return (
    <section id="methodology" className="section-divider py-16 lg:py-20">
      <p className="font-mono text-xs font-medium uppercase tracking-wider text-[var(--accent-primary)]">
        Section 07 · Research Methodology
      </p>
      <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl">
        Reproducible Numerical Workflow
      </h2>
      <p className="mt-2 max-w-2xl text-sm text-[var(--text-muted)]">
        Every quantitative claim in Section 4 comes from deterministic RK4 runs executed in <span className="font-mono">experiments.py</span> with fixed random seeds and transparent error metrics.
      </p>

      {/* Responsive horizontal / vertical flowchart */}
      <div className="mt-8 grid gap-3 md:grid-cols-5">
        {FLOW_STEPS.map((item, idx) => (
          <div key={item.id} className="relative flex flex-col">
            <div className="flex h-full flex-col rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold text-[var(--accent-primary)] tabular-nums">
                  Step {item.id}
                </span>
                {idx < FLOW_STEPS.length - 1 && (
                  <ArrowRight className="hidden h-3.5 w-3.5 text-[var(--text-muted)] md:block" />
                )}
              </div>
              <h3 className="mt-2 text-sm font-semibold text-[var(--text-primary)]">
                {item.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">
                {item.detail}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Assumptions & Controls Strip */}
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-4">
          <p className="font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
            Lorenz-63 Benchmark
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
            σ = 10, ρ = 28, β = 8/3 · dt = 0.001 · spinup t = 20 · 5 seeds × 200 starts · shift in x · λ_pub = 0.9056 [10] · paper estimate = 0.897 ± 0.009.
          </p>
        </div>
        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-4">
          <p className="font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
            Ensemble Scoring Test
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
            Event: x &gt; 0 · dt = 0.01 · Gaussian observation error SD = 0.5 · 2,000 verification cases · perfect-model setup (same ODE for truth and forecast).
          </p>
        </div>
        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-4">
          <p className="font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
            Two-Scale Closure Test
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
            36 slow, 360 fast · F = 10, h = 1, c = 10, b = 10 · dt = 0.002 (full) vs dt = 0.01 (reduced) · 80 cases × 20 members · closure U(X) = 0.321X + 0.165.
          </p>
        </div>
      </div>
    </section>
  );
}
