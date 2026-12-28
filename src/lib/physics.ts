/**
 * Pure scientific computation engine for Limits and Possibilities of Whole-World Simulation.
 * Decoupled from React so numerical routines can be unit-tested with node:test.
 */

export const PHYSICAL_CONSTANTS = {
  EARTH_MASS_KG: 5.97e24,
  ATOMIC_MASS_UNIT_KG: 1.66e-27,
  DEFAULT_MEAN_ATOMIC_MASS: 26,
  BOLTZMANN_K_J_PER_K: 1.380649e-23,
  SUN_POWER_WATTS: 3.828e26,
  SECONDS_PER_DAY: 86400,
  LLOYD_BITS_PER_KG: 1e31,
  LLOYD_OPS_PER_SEC_PER_KG: 1e51,
  LORENZ63_PUBLISHED_LAMBDA: 0.9056,
  LORENZ96_ESTIMATED_LAMBDA: 1.64,
} as const;

export type Vec3 = [number, number, number];

export interface Lorenz63Params {
  sigma: number;
  rho: number;
  beta: number;
}

export const DEFAULT_LORENZ63: Lorenz63Params = {
  sigma: 10,
  rho: 28,
  beta: 8 / 3,
};

export function lorenz63Derivative(state: Vec3, p: Lorenz63Params): Vec3 {
  const [x, y, z] = state;
  return [
    p.sigma * (y - x),
    x * (p.rho - z) - y,
    x * y - p.beta * z,
  ];
}

export function rk4StepVec3(
  state: Vec3,
  dt: number,
  deriv: (s: Vec3) => Vec3
): Vec3 {
  const k1 = deriv(state);
  const k2 = deriv([
    state[0] + 0.5 * dt * k1[0],
    state[1] + 0.5 * dt * k1[1],
    state[2] + 0.5 * dt * k1[2],
  ]);
  const k3 = deriv([
    state[0] + 0.5 * dt * k2[0],
    state[1] + 0.5 * dt * k2[1],
    state[2] + 0.5 * dt * k2[2],
  ]);
  const k4 = deriv([
    state[0] + dt * k3[0],
    state[1] + dt * k3[1],
    state[2] + dt * k3[2],
  ]);
  return [
    state[0] + (dt / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]),
    state[1] + (dt / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]),
    state[2] + (dt / 6) * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]),
  ];
}

export function euclideanDistance3(a: Vec3, b: Vec3): number {
  const dx = a[0] - b[0];
  const dy = a[1] - b[1];
  const dz = a[2] - b[2];
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

export function lyapunovHorizon(
  delta0: number,
  thresholdDelta: number,
  lambda: number
): number {
  if (delta0 <= 0 || thresholdDelta <= 0 || lambda <= 0) return 0;
  if (delta0 >= thresholdDelta) return 0;
  return Math.log(thresholdDelta / delta0) / lambda;
}

export function exponentialErrorGrowth(
  delta0: number,
  lambda: number,
  t: number
): number {
  return delta0 * Math.exp(lambda * t);
}

export function lorenz63Spinup(
  params: Lorenz63Params = DEFAULT_LORENZ63,
  steps = 4000,
  dt = 0.005,
  initial: Vec3 = [1, 1, 1]
): Vec3 {
  let s: Vec3 = [initial[0], initial[1], initial[2]];
  const deriv = (v: Vec3) => lorenz63Derivative(v, params);
  for (let i = 0; i < steps; i++) {
    s = rk4StepVec3(s, dt, deriv);
  }
  return s;
}

export interface DualLorenzResult {
  times: number[];
  trajA: Vec3[];
  trajB: Vec3[];
  distances: number[];
  divergenceTime: number | null;
  theoreticalHorizon: number;
}

export function simulateDualLorenz63(options: {
  params?: Lorenz63Params;
  delta0: number;
  threshold: number;
  dt?: number;
  totalSteps?: number;
  sampleEvery?: number;
  spinupSteps?: number;
}): DualLorenzResult {
  const params = options.params ?? DEFAULT_LORENZ63;
  const dt = options.dt ?? 0.005;
  const totalSteps = options.totalSteps ?? 7000;
  const sampleEvery = options.sampleEvery ?? 4;
  const spinupSteps = options.spinupSteps ?? 4000;

  let a = lorenz63Spinup(params, spinupSteps, dt);
  let b: Vec3 = [a[0] + options.delta0, a[1], a[2]];

  const times: number[] = [0];
  const trajA: Vec3[] = [[a[0], a[1], a[2]]];
  const trajB: Vec3[] = [[b[0], b[1], b[2]]];
  const distances: number[] = [euclideanDistance3(a, b)];
  let divergenceTime: number | null = distances[0] >= options.threshold ? 0 : null;

  const deriv = (v: Vec3) => lorenz63Derivative(v, params);
  for (let step = 1; step <= totalSteps; step++) {
    a = rk4StepVec3(a, dt, deriv);
    b = rk4StepVec3(b, dt, deriv);
    const t = step * dt;
    const dist = euclideanDistance3(a, b);
    if (divergenceTime === null && dist >= options.threshold) {
      divergenceTime = t;
    }
    if (step % sampleEvery === 0) {
      times.push(t);
      trajA.push([a[0], a[1], a[2]]);
      trajB.push([b[0], b[1], b[2]]);
      distances.push(dist);
    }
  }

  return {
    times,
    trajA,
    trajB,
    distances,
    divergenceTime,
    theoreticalHorizon: lyapunovHorizon(
      options.delta0,
      options.threshold,
      PHYSICAL_CONSTANTS.LORENZ63_PUBLISHED_LAMBDA
    ),
  };
}

/**
 * Lorenz-96 ring ODE (single scale): dX_k/dt = (X_{k+1} - X_{k-2}) X_{k-1} - X_k + F
 */
export function lorenz96Derivative(state: number[], F: number): number[] {
  const N = state.length;
  const out = new Array<number>(N);
  for (let k = 0; k < N; k++) {
    const xp1 = state[(k + 1) % N];
    const xm1 = state[(k - 1 + N) % N];
    const xm2 = state[(k - 2 + N) % N];
    out[k] = (xp1 - xm2) * xm1 - state[k] + F;
  }
  return out;
}

export function rk4StepArray(
  state: number[],
  dt: number,
  deriv: (s: number[]) => number[]
): number[] {
  const n = state.length;
  const k1 = deriv(state);
  const s2 = new Array<number>(n);
  for (let i = 0; i < n; i++) s2[i] = state[i] + 0.5 * dt * k1[i];
  const k2 = deriv(s2);
  const s3 = new Array<number>(n);
  for (let i = 0; i < n; i++) s3[i] = state[i] + 0.5 * dt * k2[i];
  const k3 = deriv(s3);
  const s4 = new Array<number>(n);
  for (let i = 0; i < n; i++) s4[i] = state[i] + dt * k3[i];
  const k4 = deriv(s4);
  const next = new Array<number>(n);
  for (let i = 0; i < n; i++) {
    next[i] = state[i] + (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]);
  }
  return next;
}

export function rmsDifference(a: number[], b: number[]): number {
  const n = Math.min(a.length, b.length);
  if (n === 0) return 0;
  let sumSq = 0;
  for (let i = 0; i < n; i++) {
    const d = a[i] - b[i];
    sumSq += d * d;
  }
  return Math.sqrt(sumSq / n);
}

/**
 * Deterministic reduced Lorenz-96 with optional linear closure U(X) = 0.321*X + 0.165
 * (Section 3.8 & 4.3 of the paper).
 */
export function lorenz96ReducedDerivative(
  state: number[],
  F: number,
  useClosure: boolean
): number[] {
  const N = state.length;
  const out = new Array<number>(N);
  for (let k = 0; k < N; k++) {
    const xp1 = state[(k + 1) % N];
    const xm1 = state[(k - 1 + N) % N];
    const xm2 = state[(k - 2 + N) % N];
    const u = useClosure ? 0.321 * state[k] + 0.165 : 0;
    out[k] = (xp1 - xm2) * xm1 - state[k] + F - u;
  }
  return out;
}

/**
 * Full two-scale Lorenz-96 derivative for K slow variables and J fast variables per slow variable.
 * State vector layout: [X_0..X_{K-1}, Y_{0,0}..Y_{K-1,J-1}]
 */
export function lorenz96TwoScaleDerivative(
  state: number[],
  K: number,
  J: number,
  F: number,
  h: number,
  c: number,
  b: number
): number[] {
  const totalY = K * J;
  const out = new Array<number>(K + totalY);
  const coupling = (h * c) / b;

  for (let k = 0; k < K; k++) {
    const xp1 = state[(k + 1) % K];
    const xm1 = state[(k - 1 + K) % K];
    const xm2 = state[(k - 2 + K) % K];
    let sumY = 0;
    const base = K + k * J;
    for (let j = 0; j < J; j++) sumY += state[base + j];
    out[k] = (xp1 - xm2) * xm1 - state[k] + F - coupling * sumY;
  }

  for (let idx = 0; idx < totalY; idx++) {
    const k = Math.floor(idx / J);
    const y = state[K + idx];
    const yp1 = state[K + ((idx + 1) % totalY)];
    const yp2 = state[K + ((idx + 2) % totalY)];
    const ym1 = state[K + ((idx - 1 + totalY) % totalY)];
    out[K + idx] = -c * b * yp1 * (yp2 - ym1) - c * y + coupling * state[k];
  }

  return out;
}

/**
 * Brier score = mean of (p_i - o_i)^2 where o_i is 0 or 1.
 */
export function brierScore(
  forecasts: number[],
  outcomes: Array<0 | 1>
): number {
  const n = Math.min(forecasts.length, outcomes.length);
  if (n === 0) return 0;
  let sum = 0;
  for (let i = 0; i < n; i++) {
    const diff = forecasts[i] - outcomes[i];
    sum += diff * diff;
  }
  return sum / n;
}

export function ensembleSamplingError(ensembleSizeM: number): number {
  if (ensembleSizeM <= 0) return Infinity;
  return 1 / Math.sqrt(ensembleSizeM);
}

export interface EarthResourceInputs {
  massMultiplier: number; // 1 = Earth mass
  meanAtomicMass: number; // default 26
  bitsPerAtom: number; // default 6 * 64 = 384 bits
  temperatureK: number; // default 300 K
}

export interface EarthResourceEstimate {
  atomCount: number;
  snapshotBits: number;
  landauerEnergyPerBitJ: number;
  totalErasureEnergyJ: number;
  solarDaysEquivalent: number;
  lloydMaxBits: number;
  bitsToLloydRatio: number;
  quantumLog10Amplitudes: number; // N * log10(2)
}

export function computeEarthResources(
  inputs: EarthResourceInputs
): EarthResourceEstimate {
  const massKg = PHYSICAL_CONSTANTS.EARTH_MASS_KG * inputs.massMultiplier;
  const atomCount =
    massKg / (inputs.meanAtomicMass * PHYSICAL_CONSTANTS.ATOMIC_MASS_UNIT_KG);
  const snapshotBits = atomCount * inputs.bitsPerAtom;
  const landauerEnergyPerBitJ =
    PHYSICAL_CONSTANTS.BOLTZMANN_K_J_PER_K * inputs.temperatureK * Math.LN2;
  const totalErasureEnergyJ = snapshotBits * landauerEnergyPerBitJ;
  const solarDaysEquivalent =
    totalErasureEnergyJ /
    (PHYSICAL_CONSTANTS.SUN_POWER_WATTS * PHYSICAL_CONSTANTS.SECONDS_PER_DAY);
  const lloydMaxBits = massKg * PHYSICAL_CONSTANTS.LLOYD_BITS_PER_KG;
  return {
    atomCount,
    snapshotBits,
    landauerEnergyPerBitJ,
    totalErasureEnergyJ,
    solarDaysEquivalent,
    lloydMaxBits,
    bitsToLloydRatio: snapshotBits / lloydMaxBits,
    quantumLog10Amplitudes: atomCount * Math.LOG10E * Math.LN2,
  };
}

/**
 * Branching histories count B = b^n returned as base-10 log and formatted string
 * so values like 2^100 never lose clarity.
 */
export function branchingHistoriesLog10(branchesPerStep: number, steps: number): number {
  if (branchesPerStep <= 0 || steps < 0) return 0;
  return steps * Math.log10(branchesPerStep);
}

export function formatSciFromLog10(log10Val: number, digits = 1): string {
  if (!Number.isFinite(log10Val)) return '∞';
  const exp = Math.floor(log10Val);
  const mantissa = Math.pow(10, log10Val - exp);
  return `${mantissa.toFixed(digits)} × 10^${exp}`;
}

export function formatSci(value: number, digits = 1): string {
  if (value === 0) return '0';
  if (!Number.isFinite(value)) return '∞';
  return formatSciFromLog10(Math.log10(Math.abs(value)), digits);
}
