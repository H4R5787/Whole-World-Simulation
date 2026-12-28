import { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { lorenz96Derivative, rk4StepArray, rmsDifference } from '../lib/physics';

interface Lorenz96LabProps {
  isDark: boolean;
}

const N = 40;

function makeInitialState(forcing: number): number[] {
  const s = new Array<number>(N).fill(forcing);
  s[0] += 0.01;
  // Warm up onto chaotic ring
  let cur = s;
  for (let i = 0; i < 400; i++) {
    cur = rk4StepArray(cur, 0.01, (x) => lorenz96Derivative(x, forcing));
  }
  return cur;
}

export function Lorenz96Lab({ isDark }: Lorenz96LabProps) {
  const [forcing, setForcing] = useState(8);
  const [expNeg, setExpNeg] = useState(3);
  const [isPlaying, setIsPlaying] = useState(true);
  const [elapsedT, setElapsedT] = useState(0);
  const [rmsErr, setRmsErr] = useState(1e-3);

  const stateARef = useRef<number[]>([]);
  const stateBRef = useRef<number[]>([]);
  const timeRef = useRef(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const resetSim = (F: number, exp: number) => {
    const a = makeInitialState(F);
    const b = [...a];
    b[0] += Math.pow(10, -exp);
    stateARef.current = a;
    stateBRef.current = b;
    timeRef.current = 0;
    setElapsedT(0);
    setRmsErr(rmsDifference(a, b));
  };

  useEffect(() => {
    resetSim(forcing, expNeg);
  }, [forcing, expNeg]);

  useEffect(() => {
    let raf = 0;
    let lastTick = 0;

    const renderRing = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth || 520;
      const h = canvas.clientHeight || 270;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const a = stateARef.current;
      const b = stateBRef.current;
      if (a.length !== N || b.length !== N) return;

      const colA = isDark ? '#7ea6ff' : '#1d4ed8';
      const colB = isDark ? '#ffa15c' : '#c2410c';
      const ringGuide = isDark ? 'rgba(226,232,240,0.12)' : 'rgba(15,23,42,0.1)';

      // Left half: polar ring
      const cx = Math.min(w * 0.28, 155);
      const cy = h * 0.5;
      const baseR = Math.min(cx, cy) - 34;

      ctx.strokeStyle = ringGuide;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, baseR, 0, Math.PI * 2);
      ctx.stroke();

      const drawPolar = (arr: number[], color: string, fillAlpha: string) => {
        ctx.beginPath();
        for (let i = 0; i < N; i++) {
          const ang = (i / N) * Math.PI * 2 - Math.PI / 2;
          const rad = baseR + arr[i] * 2.4;
          const x = cx + Math.cos(ang) * rad;
          const y = cy + Math.sin(ang) * rad;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fillStyle = fillAlpha;
        ctx.fill();
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      };

      drawPolar(a, colA, isDark ? 'rgba(126,166,255,0.12)' : 'rgba(29,78,216,0.1)');
      drawPolar(b, colB, isDark ? 'rgba(255,161,92,0.10)' : 'rgba(194,65,12,0.08)');

      ctx.fillStyle = isDark ? '#94a3b8' : '#64748b';
      ctx.font = '10px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('40-site ring', cx, cy + 4);

      // Right half: per-site |X_A - X_B| error bars
      const gx = w * 0.52;
      const gw = w - gx - 18;
      const gy = 26;
      const gh = h - 54;
      const barW = Math.max(2, gw / N - 1.5);

      ctx.strokeStyle = ringGuide;
      ctx.beginPath();
      ctx.moveTo(gx, gy + gh);
      ctx.lineTo(gx + gw, gy + gh);
      ctx.stroke();

      for (let i = 0; i < N; i++) {
        const diff = Math.abs(a[i] - b[i]);
        const frac = Math.min(1, diff / 10);
        const bh = Math.max(1.5, frac * gh);
        ctx.fillStyle = diff > 1 ? colB : colA;
        ctx.fillRect(gx + i * (gw / N), gy + gh - bh, barW, bh);
      }

      ctx.textAlign = 'left';
      ctx.fillStyle = isDark ? '#cbd5e1' : '#334155';
      ctx.fillText('Per-site |A − B| divergence', gx, 16);
      ctx.fillStyle = isDark ? '#94a3b8' : '#64748b';
      ctx.fillText('Site k = 0', gx, h - 10);
      ctx.textAlign = 'right';
      ctx.fillText('k = 39', gx + gw, h - 10);
    };

    const tick = (now: number) => {
      if (isPlaying && now - lastTick > 36) {
        lastTick = now;
        const dt = 0.008;
        const deriv = (x: number[]) => lorenz96Derivative(x, forcing);
        for (let s = 0; s < 3; s++) {
          stateARef.current = rk4StepArray(stateARef.current, dt, deriv);
          stateBRef.current = rk4StepArray(stateBRef.current, dt, deriv);
          timeRef.current += dt;
        }
        const rms = rmsDifference(stateARef.current, stateBRef.current);
        setElapsedT(timeRef.current);
        setRmsErr(rms);
      }
      renderRing();
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying, forcing, isDark]);

  return (
    <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
        <div>
          <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--accent-primary)]">
            Lab 02 · Live RK4 Simulation (40 Coupled Variables)
          </p>
          <h3 className="mt-1 text-lg font-semibold text-[var(--text-primary)]">
            Lorenz-96 Ring Wave Propagation &amp; Error Spread
          </h3>
          <p className="mt-1 max-w-2xl text-xs text-[var(--text-muted)]">
            A perturbation placed at a single site k = 0 spreads around the entire periodic ring through nonlinear neighbor coupling.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-strong)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {isPlaying ? 'Pause' : 'Play'}
          </button>
          <button
            type="button"
            onClick={() => resetSim(forcing, expNeg)}
            className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-hairline)] px-3 py-1.5 text-xs font-medium text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Restart
          </button>
        </div>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="h-[260px] overflow-hidden rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] sm:h-[280px]">
            <canvas
              ref={canvasRef}
              aria-label="Live Lorenz-96 40-variable ring simulation showing wave divergence around a periodic circle"
              className="h-full w-full"
            />
          </div>
        </div>

        <div className="space-y-4 lg:col-span-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                Elapsed time t
              </p>
              <p className="mt-1 font-mono text-xl font-semibold text-[var(--text-primary)] tabular-nums">
                {elapsedT.toFixed(2)}
              </p>
            </div>
            <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                Ring RMS Error
              </p>
              <p
                className={`mt-1 font-mono text-xl font-semibold tabular-nums ${
                  rmsErr >= 1 ? 'text-[var(--accent-secondary)]' : 'text-[var(--accent-primary)]'
                }`}
              >
                {rmsErr < 0.01 ? rmsErr.toExponential(1) : rmsErr.toFixed(2)}
              </p>
            </div>
          </div>

          <div className="space-y-3 rounded-lg border border-[var(--border-hairline)] p-4">
            <label className="block">
              <div className="flex justify-between text-xs">
                <span className="text-[var(--text-secondary)]">External forcing F</span>
                <span className="font-mono font-medium text-[var(--text-primary)] tabular-nums">
                  {forcing.toFixed(1)}
                </span>
              </div>
              <input
                type="range"
                min={2}
                max={14}
                step={0.5}
                value={forcing}
                onChange={(e) => setForcing(Number(e.target.value))}
                className="lab-slider mt-2 w-full"
              />
              <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                Paper value F = 8 produces chaotic traveling waves (λ ≈ 1.64).
              </p>
            </label>

            <label className="block">
              <div className="flex justify-between text-xs">
                <span className="text-[var(--text-secondary)]">Initial shift δ₀ at site 0</span>
                <span className="font-mono font-medium text-[var(--text-primary)] tabular-nums">
                  10⁻{expNeg}
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={9}
                step={1}
                value={expNeg}
                onChange={(e) => setExpNeg(Number(e.target.value))}
                className="lab-slider mt-2 w-full"
              />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
