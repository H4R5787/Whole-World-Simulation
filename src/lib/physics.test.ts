import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_LORENZ63,
  PHYSICAL_CONSTANTS,
  branchingHistoriesLog10,
  brierScore,
  computeEarthResources,
  formatSciFromLog10,
  lorenz63Derivative,
  lorenz96Derivative,
  lyapunovHorizon,
  rk4StepVec3,
  rmsDifference,
  simulateDualLorenz63,
} from './physics.ts';

describe('Lyapunov horizon and error growth', () => {
  it('matches paper table theoretical horizon values for Lorenz-63 (lambda=0.9056, Delta=1)', () => {
    const lam = PHYSICAL_CONSTANTS.LORENZ63_PUBLISHED_LAMBDA;
    const t3 = lyapunovHorizon(1e-3, 1, lam);
    const t6 = lyapunovHorizon(1e-6, 1, lam);
    const t9 = lyapunovHorizon(1e-9, 1, lam);

    assert.ok(Math.abs(t3 - 7.63) < 0.01, `expected ~7.63, got ${t3}`);
    assert.ok(Math.abs(t6 - 15.26) < 0.01, `expected ~15.26, got ${t6}`);
    assert.ok(Math.abs(t9 - 22.88) < 0.01, `expected ~22.88, got ${t9}`);
  });

  it('matches paper table theoretical horizon values for Lorenz-96 (lambda=1.64, Delta=1)', () => {
    const lam = PHYSICAL_CONSTANTS.LORENZ96_ESTIMATED_LAMBDA;
    const t3 = lyapunovHorizon(1e-3, 1, lam);
    const t6 = lyapunovHorizon(1e-6, 1, lam);
    const t9 = lyapunovHorizon(1e-9, 1, lam);

    assert.ok(Math.abs(t3 - 4.21) < 0.02, `expected ~4.21, got ${t3}`);
    assert.ok(Math.abs(t6 - 8.42) < 0.03, `expected ~8.42, got ${t6}`);
    assert.ok(Math.abs(t9 - 12.63) < 0.04, `expected ~12.63, got ${t9}`);
  });

  it('returns 0 if initial error already exceeds threshold', () => {
    assert.equal(lyapunovHorizon(2, 1, 0.9056), 0);
  });
});

describe('RK4 integrators and chaotic ODEs', () => {
  it('computes Lorenz-63 fixed point at origin correctly', () => {
    const d = lorenz63Derivative([0, 0, 0], DEFAULT_LORENZ63);
    assert.deepEqual(d, [0, 0, 0]);
  });

  it('leaves exact fixed point unchanged under RK4 step', () => {
    const next = rk4StepVec3([0, 0, 0], 0.005, (v) =>
      lorenz63Derivative(v, DEFAULT_LORENZ63)
    );
    assert.deepEqual(next, [0, 0, 0]);
  });

  it('produces diverging dual trajectories for Lorenz-63', () => {
    const res = simulateDualLorenz63({
      delta0: 1e-3,
      threshold: 1,
      dt: 0.005,
      totalSteps: 3000,
      sampleEvery: 10,
      spinupSteps: 1000,
    });
    assert.ok(res.times.length > 100);
    assert.ok(Math.abs(res.distances[0] - 1e-3) < 1e-12);
    assert.ok(
      res.divergenceTime !== null && res.divergenceTime > 0 && res.divergenceTime < 15,
      `unexpected divergence time: ${res.divergenceTime}`
    );
  });

  it('handles Lorenz-96 ring equilibrium X_k = F', () => {
    const state = new Array(40).fill(8);
    const deriv = lorenz96Derivative(state, 8);
    for (const v of deriv) {
      assert.ok(Math.abs(v) < 1e-12);
    }
  });

  it('computes RMS difference accurately', () => {
    assert.equal(rmsDifference([0, 0, 0, 0], [1, 1, 1, 1]), 1);
    assert.equal(rmsDifference([2, 2], [2, 2]), 0);
  });
});

describe('Brier score, resource limits, and branching counts', () => {
  it('calculates exact Brier score for climatology p=0.5', () => {
    assert.equal(brierScore([0.5, 0.5, 0.5, 0.5], [1, 0, 1, 0]), 0.25);
    assert.equal(brierScore([1, 0], [1, 0]), 0);
    assert.equal(brierScore([0, 1], [1, 0]), 1);
  });

  it('reproduces Earth atom-by-atom order-of-magnitude estimates from Section 5', () => {
    const est = computeEarthResources({
      massMultiplier: 1,
      meanAtomicMass: 26,
      bitsPerAtom: 384, // 6 numbers * 64 bits
      temperatureK: 300,
    });
    assert.ok(est.atomCount > 1.3e50 && est.atomCount < 1.5e50);
    assert.ok(est.snapshotBits > 5e52 && est.snapshotBits < 5.6e52);
    assert.ok(est.landauerEnergyPerBitJ > 2.8e-21 && est.landauerEnergyPerBitJ < 3.0e-21);
    assert.ok(est.solarDaysEquivalent > 3.5 && est.solarDaysEquivalent < 5.0);
    assert.ok(est.lloydMaxBits > 5.9e55 && est.lloydMaxBits < 6.1e55);
  });

  it('matches b=2, n=100 branching history count (~1.3 × 10^30)', () => {
    const logVal = branchingHistoriesLog10(2, 100);
    assert.equal(formatSciFromLog10(logVal, 1), '1.3 × 10^30');
  });
});
