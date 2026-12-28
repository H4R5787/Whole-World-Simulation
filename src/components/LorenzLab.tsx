import { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { simulateDualLorenz63 } from '../lib/physics';

interface LorenzLabProps {
  isDark: boolean;
}

export function LorenzLab({ isDark }: LorenzLabProps) {
  const [expNeg, setExpNeg] = useState(3); // delta0 = 10^-3
  const [threshold, setThreshold] = useState(1.0);
  const [sigma, setSigma] = useState(10);
  const [rho, setRho] = useState(28);
  const [beta, setBeta] = useState(8 / 3);
  const [isPlaying, setIsPlaying] = useState(true);
  const [playIdx, setPlayIdx] = useState(120);
  const [yaw, setYaw] = useState(0.15);
  const [zoom, setZoom] = useState(1.0);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragRef = useRef<{ active: boolean; lastX: number }>({
    active: false,
    lastX: 0,
  });

  const delta0 = Math.pow(10, -expNeg);

  const sim = useMemo(() => {
    return simulateDualLorenz63({
      params: { sigma, rho, beta },
      delta0,
      threshold,
      dt: 0.005,
      totalSteps: 6400, // t = 32.0
      sampleEvery: 6,
      spinupSteps: 3000,
    });
  }, [sigma, rho, beta, delta0, threshold]);

  // Reset playback cursor when parameters change
  useEffect(() => {
    setPlayIdx(Math.min(180, sim.times.length - 1));
  }, [sim]);

  // Playback timer
  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      setPlayIdx((prev) => {
        if (prev >= sim.times.length - 1) return 1;
        return Math.min(sim.times.length - 1, prev + 4);
      });
    }, 30);
    return () => window.clearInterval(id);
  }, [isPlaying, sim.times.length]);

  // Draw 3D projection canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = canvas.clientWidth || 560;
    const height = canvas.clientHeight || 340;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    const gridColor = isDark ? 'rgba(226,232,240,0.08)' : 'rgba(15,23,42,0.08)';
    const labelColor = isDark ? '#94a3b8' : '#64748b';
    const colA = isDark ? '#7ea6ff' : '#1d4ed8';
    const colB = isDark ? '#ffa15c' : '#c2410c';

    const scale = (Math.min(width, height) / 50) * zoom;
    const cos = Math.cos(yaw);
    const sin = Math.sin(yaw);
    const proj = (p: [number, number, number]): [number, number] => {
      const rx = p[0] * cos - p[1] * sin;
      const ry = p[0] * sin + p[1] * cos;
      const rz = p[2] - 25;
      return [width * 0.5 + rx * scale, height * 0.53 - (rz * 0.92 + ry * 0.16) * scale];
    };

    // Coordinate axes
    ctx.strokeStyle = gridColor;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(width * 0.5, 16);
    ctx.lineTo(width * 0.5, height - 16);
    ctx.moveTo(16, height * 0.53);
    ctx.lineTo(width - 16, height * 0.53);
    ctx.stroke();

    const end = Math.min(playIdx, sim.trajA.length - 1);
    const start = Math.max(0, end - 600);

    const drawPath = (pts: Array<[number, number, number]>, color: string) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let i = start; i <= end; i++) {
        const [px, py] = proj(pts[i]);
        if (i === start) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      const [hx, hy] = proj(pts[end]);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(hx, hy, 4, 0, Math.PI * 2);
      ctx.fill();
    };

    drawPath(sim.trajA, colA);
    drawPath(sim.trajB, colB);

    // Distance line between heads
    const [ax, ay] = proj(sim.trajA[end]);
    const [bx, by] = proj(sim.trajB[end]);
    if (Math.hypot(ax - bx, ay - by) > 4) {
      ctx.save();
      ctx.strokeStyle = isDark ? 'rgba(226,232,240,0.45)' : 'rgba(15,23,42,0.4)';
      ctx.setLineDash([4, 3]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.stroke();
      ctx.restore();
    }

    ctx.fillStyle = labelColor;
    ctx.font = '11px "IBM Plex Mono", monospace';
    ctx.fillText('Drag to rotate · RK4 3D projection', 12, height - 12);
  }, [sim, playIdx, yaw, zoom, isDark]);

  // SVG time series of log10(distance)
  const svgW = 600;
  const svgH = 180;
  const pad = { l: 46, r: 16, t: 16, b: 28 };
  const maxT = sim.times[sim.times.length - 1] || 32;
  const minLog = -10;
  const maxLog = 2;
  const xMap = (t: number) => pad.l + (t / maxT) * (svgW - pad.l - pad.r);
  const yMapLog = (d: number) => {
    const lv = Math.max(minLog, Math.min(maxLog, Math.log10(Math.max(d, 1e-12))));
    return pad.t + ((maxLog - lv) / (maxLog - minLog)) * (svgH - pad.t - pad.b);
  };

  const logPath = sim.times
    .map((t, i) => `${i === 0 ? 'M' : 'L'} ${xMap(t).toFixed(1)} ${yMapLog(sim.distances[i]).toFixed(1)}`)
    .join(' ');

  const currentT = sim.times[Math.min(playIdx, sim.times.length - 1)] ?? 0;
  const currentDist = sim.distances[Math.min(playIdx, sim.distances.length - 1)] ?? delta0;

  return (
    <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
        <div>
          <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--accent-primary)]">
            Lab 01 · Live RK4 Simulation (Deterministic Model)
          </p>
          <h3 className="mt-1 text-lg font-semibold text-[var(--text-primary)]">
            Lorenz-63 Dual-Trajectory Divergence
          </h3>
          <p className="mt-1 max-w-2xl text-xs text-[var(--text-muted)]">
            Adjust the starting separation δ₀, divergence threshold Δ, and ODE parameters to watch two deterministic runs split apart.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {isPlaying ? 'Pause' : 'Play'}
          </button>
          <button
            type="button"
            onClick={() => {
              setExpNeg(3);
              setThreshold(1.0);
              setSigma(10);
              setRho(28);
              setBeta(8 / 3);
              setZoom(1.0);
              setYaw(0.55);
              setPlayIdx(1);
            }}
            className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-hairline)] px-3 py-1.5 text-xs font-medium text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Two-zone sandbox layout */}
      <div className="mt-5 grid gap-6 lg:grid-cols-12">
        {/* Stage */}
        <div className="space-y-4 lg:col-span-8">
          <div
            className="relative h-[300px] overflow-hidden rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] sm:h-[340px]"
            onPointerDown={(e) => {
              dragRef.current = { active: true, lastX: e.clientX };
            }}
            onPointerMove={(e) => {
              if (!dragRef.current.active) return;
              const dx = e.clientX - dragRef.current.lastX;
              dragRef.current.lastX = e.clientX;
              setYaw((y) => y + dx * 0.008);
            }}
            onPointerUp={() => {
              dragRef.current.active = false;
            }}
            onPointerLeave={() => {
              dragRef.current.active = false;
            }}
          >
            <canvas
              ref={canvasRef}
              className="h-full w-full cursor-grab active:cursor-grabbing"
              aria-label="Interactive 3D projection of dual Lorenz-63 trajectories"
            />
            <div className="absolute left-3 top-3 flex items-center gap-3 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)]/90 px-2.5 py-1 font-mono text-[11px] tabular-nums">
              <span className="text-[var(--accent-primary)]">Reference</span>
              <span className="text-[var(--accent-secondary)]">Perturbed (+10⁻{expNeg})</span>
            </div>
          </div>

          {/* Synchronized log-error divergence chart */}
          <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3">
            <div className="mb-1 flex items-center justify-between text-xs">
              <span className="font-mono font-medium text-[var(--text-primary)]">
                Log₁₀ separation δ(t) over time
              </span>
              <span className="font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
                t = {currentT.toFixed(2)} · δ(t) = {currentDist.toExponential(2)}
              </span>
            </div>
            <svg viewBox={`0 0 ${svgW} ${svgH}`} className="h-auto w-full" role="img" aria-label="Log-scale divergence between two Lorenz-63 trajectories">
              {[-9, -6, -3, 0].map((v) => {
                const y = pad.t + ((maxLog - v) / (maxLog - minLog)) * (svgH - pad.t - pad.b);
                return (
                  <g key={v}>
                    <line
                      x1={pad.l}
                      y1={y}
                      x2={svgW - pad.r}
                      y2={y}
                      stroke="var(--grid-line)"
                      strokeWidth="1"
                    />
                    <text
                      x={pad.l - 8}
                      y={y + 4}
                      textAnchor="end"
                      fontSize="10"
                      fill="var(--text-muted)"
                      className="font-mono"
                    >
                      10^{v}
                    </text>
                  </g>
                );
              })}

              {/* Threshold line */}
              <line
                x1={pad.l}
                y1={yMapLog(threshold)}
                x2={svgW - pad.r}
                y2={yMapLog(threshold)}
                stroke="var(--accent-secondary)"
                strokeDasharray="4 4"
                strokeWidth="1.2"
              />
              <text
                x={pad.l + 6}
                y={yMapLog(threshold) - 6}
                textAnchor="start"
                fontSize="10"
                fill="var(--accent-secondary)"
                className="font-mono"
              >
                Δ = {threshold.toFixed(1)}
              </text>

              {/* Observed divergence marker */}
              {sim.divergenceTime !== null && (
                <line
                  x1={xMap(sim.divergenceTime)}
                  y1={pad.t}
                  x2={xMap(sim.divergenceTime)}
                  y2={svgH - pad.b}
                  stroke="var(--accent-primary)"
                  strokeDasharray="3 3"
                  strokeWidth="1"
                />
              )}

              {/* Distance curve */}
              <path
                d={logPath}
                fill="none"
                stroke="var(--accent-primary)"
                strokeWidth="1.8"
              />

              {/* Playhead */}
              <circle
                cx={xMap(currentT)}
                cy={yMapLog(currentDist)}
                r="4"
                fill="var(--accent-secondary)"
              />

              {[0, 8, 16, 24, 32].map((tVal) => (
                <text
                  key={tVal}
                  x={xMap(tVal)}
                  y={svgH - 8}
                  textAnchor="middle"
                  fontSize="10"
                  fill="var(--text-muted)"
                  className="font-mono"
                >
                  {tVal}
                </text>
              ))}
            </svg>
          </div>
        </div>

        {/* Control Deck */}
        <div className="space-y-4 lg:col-span-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                Observed T(Δ)
              </p>
              <p className="mt-1 font-mono text-xl font-semibold text-[var(--text-primary)] tabular-nums">
                {sim.divergenceTime !== null ? sim.divergenceTime.toFixed(2) : '> 32.0'}
              </p>
            </div>
            <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                Formula T(Δ)
              </p>
              <p className="mt-1 font-mono text-xl font-semibold text-[var(--accent-primary)] tabular-nums">
                {sim.theoreticalHorizon.toFixed(2)}
              </p>
            </div>
          </div>

          <div className="space-y-3.5 rounded-lg border border-[var(--border-hairline)] p-4">
            <label className="block">
              <div className="flex justify-between text-xs">
                <span className="text-[var(--text-secondary)]">Initial shift δ₀ (in x)</span>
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

            <label className="block">
              <div className="flex justify-between text-xs">
                <span className="text-[var(--text-secondary)]">Divergence threshold Δ</span>
                <span className="font-mono font-medium text-[var(--text-primary)] tabular-nums">
                  {threshold.toFixed(1)}
                </span>
              </div>
              <input
                type="range"
                min={0.1}
                max={5.0}
                step={0.1}
                value={threshold}
                onChange={(e) => setThreshold(Number(e.target.value))}
                className="lab-slider mt-2 w-full"
              />
            </label>

            <label className="block">
              <div className="flex justify-between text-xs">
                <span className="text-[var(--text-secondary)]">Projection zoom</span>
                <span className="font-mono font-medium text-[var(--text-primary)] tabular-nums">
                  {zoom.toFixed(2)}×
                </span>
              </div>
              <input
                type="range"
                min={0.65}
                max={1.6}
                step={0.05}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="lab-slider mt-2 w-full"
              />
            </label>

            <div className="border-t border-[var(--border-hairline)] pt-3">
              <p className="mb-2 font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                Lorenz-63 ODE Parameters
              </p>
              <div className="space-y-2.5">
                <label className="block">
                  <div className="flex justify-between text-xs">
                    <span className="text-[var(--text-muted)]">σ (standard: 10)</span>
                    <span className="font-mono text-[var(--text-primary)] tabular-nums">{sigma.toFixed(1)}</span>
                  </div>
                  <input
                    type="range"
                    min={4}
                    max={18}
                    step={0.5}
                    value={sigma}
                    onChange={(e) => setSigma(Number(e.target.value))}
                    className="lab-slider mt-1 w-full"
                  />
                </label>

                <label className="block">
                  <div className="flex justify-between text-xs">
                    <span className="text-[var(--text-muted)]">ρ (standard: 28)</span>
                    <span className="font-mono text-[var(--text-primary)] tabular-nums">{rho.toFixed(1)}</span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={40}
                    step={0.5}
                    value={rho}
                    onChange={(e) => setRho(Number(e.target.value))}
                    className="lab-slider mt-1 w-full"
                  />
                </label>

                <label className="block">
                  <div className="flex justify-between text-xs">
                    <span className="text-[var(--text-muted)]">β (standard: 2.67)</span>
                    <span className="font-mono text-[var(--text-primary)] tabular-nums">{beta.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={5}
                    step={0.05}
                    value={beta}
                    onChange={(e) => setBeta(Number(e.target.value))}
                    className="lab-slider mt-1 w-full"
                  />
                </label>
              </div>
            </div>
          </div>

          <p className="text-[11px] leading-relaxed text-[var(--text-muted)]">
            Note: This single live run illustrates one trajectory pair at dt = 0.005. The paper’s Table 1 reports medians across 5 fixed seeds × 200 starts each at dt = 0.001.
          </p>
        </div>
      </div>
    </div>
  );
}
