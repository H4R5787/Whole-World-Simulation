import { useState } from 'react';
import { computeEarthResources, formatSci } from '../lib/physics';

const PRESETS = [
  { label: 'Earth (paper baseline)', mass: 1, atomicMass: 26, bits: 384, temp: 300 },
  { label: 'Mars (~0.107× Earth)', mass: 0.107, atomicMass: 26, bits: 384, temp: 210 },
  { label: 'Moon (~0.012× Earth)', mass: 0.0123, atomicMass: 26, bits: 384, temp: 250 },
  { label: 'Cryogenic (3 K)', mass: 1, atomicMass: 26, bits: 384, temp: 3 },
];

export function ResourceCalculator() {
  const [massMult, setMassMult] = useState(1);
  const [meanAtomicMass, setMeanAtomicMass] = useState(26);
  const [bitsPerAtom, setBitsPerAtom] = useState(384); // 6 floats * 64 bits
  const [temperatureK, setTemperatureK] = useState(300);

  const res = computeEarthResources({
    massMultiplier: massMult,
    meanAtomicMass,
    bitsPerAtom,
    temperatureK,
  });

  return (
    <section id="resources" className="section-divider py-16 lg:py-20">
      <p className="font-mono text-xs font-medium uppercase tracking-wider text-[var(--accent-primary)]">
        Section 09 · Physical Limits of Computation
      </p>
      <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl">
        Atom-by-Atom Resource &amp; Landauer Calculator
      </h2>
      <p className="mt-2 max-w-2xl text-sm text-[var(--text-muted)]">
        Explore the order-of-magnitude storage and erasure-energy numbers from Section 5. All estimates assume bulk atomic composition and irreversible classical bit erasure.
      </p>

      {/* Presets */}
      <div className="mt-6 flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => {
              setMassMult(p.mass);
              setMeanAtomicMass(p.atomicMass);
              setBitsPerAtom(p.bits);
              setTemperatureK(p.temp);
            }}
            className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Controls */}
        <div className="space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 lg:col-span-5">
          <label className="block">
            <div className="flex justify-between text-xs">
              <span className="text-[var(--text-secondary)]">Target mass (Earth = 1.0)</span>
              <span className="font-mono font-medium text-[var(--text-primary)] tabular-nums">
                {massMult.toFixed(massMult < 0.1 ? 3 : 2)}× M⊕
              </span>
            </div>
            <input
              type="range"
              min={0.01}
              max={5}
              step={0.01}
              value={massMult}
              onChange={(e) => setMassMult(Number(e.target.value))}
              className="lab-slider mt-2 w-full"
            />
          </label>

          <label className="block">
            <div className="flex justify-between text-xs">
              <span className="text-[var(--text-secondary)]">Mean atomic mass (u)</span>
              <span className="font-mono font-medium text-[var(--text-primary)] tabular-nums">
                {meanAtomicMass} u
              </span>
            </div>
            <input
              type="range"
              min={12}
              max={56}
              step={1}
              value={meanAtomicMass}
              onChange={(e) => setMeanAtomicMass(Number(e.target.value))}
              className="lab-slider mt-2 w-full"
            />
            <p className="mt-1 text-[11px] text-[var(--text-muted)]">
              Bulk Earth (Fe, O, Si, Mg) averages ~26 u [12].
            </p>
          </label>

          <label className="block">
            <div className="flex justify-between text-xs">
              <span className="text-[var(--text-secondary)]">Classical bits per atom</span>
              <span className="font-mono font-medium text-[var(--text-primary)] tabular-nums">
                {bitsPerAtom} bits
              </span>
            </div>
            <input
              type="range"
              min={64}
              max={1024}
              step={32}
              value={bitsPerAtom}
              onChange={(e) => setBitsPerAtom(Number(e.target.value))}
              className="lab-slider mt-2 w-full"
            />
            <p className="mt-1 text-[11px] text-[var(--text-muted)]">
              Default 384 bits = 6 numbers (x, y, z, v<sub>x</sub>, v<sub>y</sub>, v<sub>z</sub>) × 64-bit floats.
            </p>
          </label>

          <label className="block">
            <div className="flex justify-between text-xs">
              <span className="text-[var(--text-secondary)]">Heat-bath temperature T</span>
              <span className="font-mono font-medium text-[var(--text-primary)] tabular-nums">
                {temperatureK} K
              </span>
            </div>
            <input
              type="range"
              min={3}
              max={600}
              step={1}
              value={temperatureK}
              onChange={(e) => setTemperatureK(Number(e.target.value))}
              className="lab-slider mt-2 w-full"
            />
          </label>
        </div>

        {/* Computed Output Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
            <p className="font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
              Estimated Atom Count N
            </p>
            <p className="mt-2 font-mono text-2xl font-semibold text-[var(--text-primary)] tabular-nums">
              {formatSci(res.atomCount, 1)}
            </p>
            <p className="mt-1.5 text-xs text-[var(--text-muted)]">
              Paper baseline: ~1.4 × 10⁵⁰ atoms.
            </p>
          </div>

          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
            <p className="font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
              Single Classical Snapshot
            </p>
            <p className="mt-2 font-mono text-2xl font-semibold text-[var(--accent-primary)] tabular-nums">
              {formatSci(res.snapshotBits, 1)}{' '}
              <span className="text-xs font-normal text-[var(--text-muted)]">bits</span>
            </p>
            <p className="mt-1.5 text-xs text-[var(--text-muted)]">
              Paper baseline: ~5 × 10⁵² bits (before forces or time steps).
            </p>
          </div>

          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
            <p className="font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
              Landauer Erasure Cost (Once)
            </p>
            <p className="mt-2 font-mono text-2xl font-semibold text-[var(--accent-secondary)] tabular-nums">
              {formatSci(res.totalErasureEnergyJ, 1)}{' '}
              <span className="text-xs font-normal text-[var(--text-muted)]">J</span>
            </p>
            <p className="mt-1.5 text-xs text-[var(--text-muted)]">
              ≈ {res.solarDaysEquivalent.toFixed(1)} days of the Sun’s entire power output. Reversible computing can in principle avoid bit-erasure heat.
            </p>
          </div>

          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
            <p className="font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
              Naive Lloyd-Bound Scaling
            </p>
            <p className="mt-2 font-mono text-2xl font-semibold text-[var(--text-primary)] tabular-nums">
              {formatSci(res.lloydMaxBits, 1)}{' '}
              <span className="text-xs font-normal text-[var(--text-muted)]">bits</span>
            </p>
            <p className="mt-1.5 text-xs text-[var(--text-muted)]">
              Snapshot uses {(res.bitsToLloydRatio * 100).toFixed(3)}% of naive scaling (ignores gravity &amp; engineering; does not alone ban storage).
            </p>
          </div>

          {/* Full width quantum scale caveat */}
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-4 sm:col-span-2">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--text-primary)]">
                General Quantum State Space (2^N Amplitudes)
              </p>
              <span className="font-mono text-xs text-[var(--accent-primary)] tabular-nums">
                10^({formatSci(res.quantumLog10Amplitudes, 1)}) amplitudes
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">
              An arbitrary entangled quantum state of N two-state systems requires 2^N complex amplitudes—an integer with ~10⁵⁰ decimal digits at Earth scale. Structured or weakly entangled states can sometimes be compressed far more tightly.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
