import { useEffect, useRef } from 'react';
import { ArrowDownRight } from 'lucide-react';
import { PAPER_META } from '../data/paperData';
import {
  DEFAULT_LORENZ63,
  lorenz63Derivative,
  lorenz63Spinup,
  rk4StepVec3,
  type Vec3,
} from '../lib/physics';

interface HeroSectionProps {
  isDark: boolean;
  onNavigate: (id: string) => void;
}

export function HeroSection({ isDark, onNavigate }: HeroSectionProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = canvas.clientWidth || 520;
    const height = canvas.clientHeight || 380;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.scale(dpr, dpr);

    // Prepare dual Lorenz-63 trajectories with initial delta0 = 1e-3 in x
    const deriv = (v: Vec3) => lorenz63Derivative(v, DEFAULT_LORENZ63);
    const start = lorenz63Spinup(DEFAULT_LORENZ63, 2500, 0.005);
    let a: Vec3 = [start[0], start[1], start[2]];
    let b: Vec3 = [start[0] + 1e-2, start[1], start[2]];

    const maxTrail = 950;
    const trailA: Vec3[] = [[a[0], a[1], a[2]]];
    const trailB: Vec3[] = [[b[0], b[1], b[2]]];

    // Pre-populate so both butterfly wings are clearly visible on frame 0
    for (let i = 0; i < 1400; i++) {
      a = rk4StepVec3(a, 0.005, deriv);
      b = rk4StepVec3(b, 0.005, deriv);
      if (i % 2 === 0) {
        trailA.push([a[0], a[1], a[2]]);
        trailB.push([b[0], b[1], b[2]]);
        if (trailA.length > maxTrail) trailA.shift();
        if (trailB.length > maxTrail) trailB.shift();
      }
    }

    let angle = 0.08;
    let rafId = 0;

    const project = (pt: Vec3): [number, number] => {
      const x = pt[0];
      const y = pt[1];
      const z = pt[2] - 25;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const rx = x * cos - y * sin;
      const ry = x * sin + y * cos;
      const scale = Math.min(width, height) / 48;
      return [
        width * 0.5 + rx * scale,
        height * 0.54 - (z * 0.92 + ry * 0.14) * scale,
      ];
    };

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);

      const gridColor = isDark ? 'rgba(226,232,240,0.06)' : 'rgba(15,23,42,0.06)';
      const colorA = isDark ? '#7ea6ff' : '#1d4ed8';
      const colorB = isDark ? '#ffa15c' : '#c2410c';

      // Subtle crosshair coordinate frame
      ctx.strokeStyle = gridColor;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(width * 0.5, 20);
      ctx.lineTo(width * 0.5, height - 20);
      ctx.moveTo(24, height * 0.54);
      ctx.lineTo(width - 24, height * 0.54);
      ctx.stroke();

      const drawTrail = (trail: Vec3[], color: string, alphaMax: number) => {
        if (trail.length < 2) return;
        for (let i = 1; i < trail.length; i++) {
          const frac = i / trail.length;
          const [x0, y0] = project(trail[i - 1]);
          const [x1, y1] = project(trail[i]);
          ctx.strokeStyle = color;
          ctx.globalAlpha = 0.08 + frac * alphaMax;
          ctx.lineWidth = 1 + frac * 1.1;
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
        const [hx, hy] = project(trail[trail.length - 1]);
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(hx, hy, 3.8, 0, Math.PI * 2);
        ctx.fill();
      };

      drawTrail(trailA, colorA, 0.85);
      drawTrail(trailB, colorB, 0.85);

      if (!prefersReduced) {
        angle += 0.0022;
        for (let s = 0; s < 2; s++) {
          a = rk4StepVec3(a, 0.005, deriv);
          b = rk4StepVec3(b, 0.005, deriv);
        }
        trailA.push([a[0], a[1], a[2]]);
        trailB.push([b[0], b[1], b[2]]);
        if (trailA.length > maxTrail) trailA.shift();
        if (trailB.length > maxTrail) trailB.shift();

        // Periodically reset divergence cleanly so viewers always see both close & diverging phases
        const dist = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
        if (dist > 34 && trailA.length === maxTrail) {
          b = [a[0] + 0.01, a[1], a[2]];
        }
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [isDark]);

  return (
    <section id="overview" className="pb-14 pt-8 lg:pb-20 lg:pt-12">
      <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left: Editorial Headline & Research Framing */}
        <div className="lg:col-span-7">
          <p className="font-mono text-xs text-[var(--text-muted)]">
            {PAPER_META.author} · {PAPER_META.date} · Interactive Research Monograph
          </p>

          <h1 className="mt-4 text-4xl font-semibold leading-[1.08] tracking-[-0.025em] text-[var(--text-primary)] sm:text-5xl lg:text-[3.35rem]">
            {PAPER_META.headline}
          </h1>

          <p className="mt-2 font-mono text-xs font-medium uppercase tracking-wider text-[var(--accent-primary)]">
            {PAPER_META.title}
          </p>

          <p className="editorial-prose mt-5 max-w-2xl text-lg">
            {PAPER_META.plainSummary}
          </p>

          {/* Central Research Question */}
          <div className="mt-6 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-5">
            <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
              Central Research Question
            </p>
            <p className="mt-1.5 font-serif text-lg font-medium text-[var(--text-primary)]">
              “{PAPER_META.researchQuestion}”
            </p>
            <p className="mt-2 text-xs text-[var(--text-muted)]">
              {PAPER_META.scopeNote}
            </p>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('simulations')}
              className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent-primary)] px-4 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90 dark:text-slate-950"
            >
              <span>Open Interactive Labs</span>
              <ArrowDownRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('equations')}
              className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)]"
            >
              Explore 12 Equations
            </button>
          </div>
        </div>

        {/* Right: Live Dual-Trajectory Lorenz-63 Preview Stage */}
        <div className="lg:col-span-5">
          <div className="overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-4 py-2.5">
              <span className="font-mono text-[11px] font-medium text-[var(--text-primary)]">
                Lorenz-63 Attractor · Live RK4
              </span>
              <div className="flex items-center gap-3 font-mono text-[11px] text-[var(--text-muted)]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[var(--accent-primary)]" />
                  ref
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[var(--accent-secondary)]" />
                  +δ₀
                </span>
              </div>
            </div>
            <div className="relative h-[300px] w-full sm:h-[340px]">
              <canvas
                ref={canvasRef}
                aria-label="Live rotating Lorenz-63 attractor showing two trajectories diverging from a tiny initial difference"
                className="h-full w-full"
              />
            </div>
            <div className="border-t border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-4 py-2.5 text-xs text-[var(--text-muted)]">
              Two deterministic runs started nearly together separate rapidly on the attractor — an interactive illustration of Section 4.1.
            </div>
          </div>
        </div>
      </div>

      {/* Verified Key Research Highlights Strip */}
      <div className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--border-hairline)] lg:grid-cols-4">
        {[
          {
            label: 'Lorenz-63 Horizon Gain',
            value: '+7.63',
            unit: 'units / 1000×',
            note: 'Formula matches observed +7.60 shift',
          },
          {
            label: 'Lead-8 Brier Score',
            value: '0.255',
            unit: 'M=50 vs 0.495',
            note: 'Ensembles halve single-run error',
          },
          {
            label: 'Reduced Closure Speed',
            value: '~92×',
            unit: 'faster runtime',
            note: 'Two-scale Lorenz-96 NumPy benchmark',
          },
          {
            label: 'Earth Classical Snapshot',
            value: (
              <>
                5×10<sup className="text-sm font-medium">52</sup>
              </>
            ),
            unit: (
              <>
                bits (~1.4×10<sup className="text-[9px]">32</sup> J)
              </>
            ),
            note: 'Order-of-magnitude Landauer erasure',
          },
        ].map((item) => (
          <div key={item.label} className="bg-[var(--bg-surface)] p-4 sm:p-5">
            <p className="font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
              {item.label}
            </p>
            <p className="mt-2 font-mono text-2xl font-semibold tracking-tight text-[var(--text-primary)] tabular-nums">
              {item.value}
            </p>
            <p className="mt-0.5 font-mono text-[11px] text-[var(--accent-primary)]">
              {item.unit}
            </p>
            <p className="mt-1.5 text-xs text-[var(--text-muted)]">{item.note}</p>
          </div>
        ))}
      </div>

      {/* Research Objectives */}
      <div className="mt-10 grid gap-6 border-t border-[var(--border-hairline)] pt-8 md:grid-cols-2 lg:grid-cols-4">
        {PAPER_META.objectives.map((obj, idx) => (
          <div key={idx}>
            <p className="font-mono text-[11px] font-medium text-[var(--accent-primary)] tabular-nums">
              Objective 0{idx + 1}
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
              {obj}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
