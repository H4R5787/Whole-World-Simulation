/**
 * Structured, strictly paper-accurate data for:
 * "Limits and Possibilities of Whole-World Simulation" by Harsh Vishwakarma (December 2026).
 * Zero fabricated findings, equations, derivations, or citations.
 */

export interface EquationEntry {
  id: string;
  number: string;
  title: string;
  category: 'chaos' | 'quantum' | 'ensembles' | 'multiscale' | 'resources' | 'thought-experiment';
  latex: string;
  section: string;
  summary: string;
  variables: Array<{ symbol: string; meaning: string }>;
  stepByStep: string[];
  importance: string;
  example: string;
  assumptionsAndLimits: string;
  status: 'Established equation' | 'Numerical model' | 'Paper fit' | 'Order-of-magnitude' | 'Untested analogy';
  interactiveType?: 'horizon' | 'lorenz63' | 'landauer' | 'brier' | 'branching' | 'closure';
}

export interface ProblemEntry {
  id: string;
  code: string;
  title: string;
  shortDesc: string;
  explanation: string;
  whyItExists: string;
  scientificLimits: string;
  implications: string;
  equationRefs: string[];
  solutionIds: string[];
  classification: 'Practical' | 'Mathematical' | 'Physical' | 'Fundamental';
}

export interface SolutionEntry {
  id: string;
  code: string;
  title: string;
  whatItIs: string;
  howItWorks: string;
  addressesProblemIds: string[];
  advantages: string[];
  limitations: string[];
  assumptions: string;
  feasibility: 'Practically achievable today' | 'Partially achievable' | 'Theoretically possible (caveats)';
}

export interface ReferenceEntry {
  num: number;
  authors: string;
  year: string;
  title: string;
  venue: string;
  url?: string;
}

export const PAPER_META = {
  title: 'Limits and Possibilities of Whole-World Simulation',
  headline: 'How far can a simulated world see ahead?',
  author: 'Harsh Vishwakarma',
  date: 'December 2026',
  keywords: [
    'predictability',
    'chaos',
    'Lyapunov exponent',
    'ensemble forecasting',
    'multiscale modeling',
    'physical limits of computation',
    'counterfactual simulation',
  ],
  researchQuestion:
    'How far can a simulation of the Earth’s physical system predict the future, and what limits it?',
  scopeNote:
    'Scope covers the physical Earth only; human decisions, economies, and societies lie outside this paper’s scope.',
  plainSummary:
    'We cannot copy the whole Earth atom by atom and press fast-forward. Tiny errors at the start grow until the forecast is useless, and the amount of data is enormous. What works is choosing a sensible level of detail, running the model many times from slightly different starting points, and reporting probabilities.',
  objectives: [
    'Separate practical engineering limits (data, compute, scale) from mathematical and physical limits (chaos, measurement error, quantum indeterminacy).',
    'Test chaotic divergence, ensemble probability scoring, and multiscale closure directly on transparent RK4 reference models.',
    'Compare Earth atom-by-atom resource requirements against established physical bounds (Landauer and Lloyd).',
    'Outline a practical forecasting route and frame an explicitly untested thought experiment about counterfactual interventions.',
  ],
};

export const EQUATIONS: EquationEntry[] = [
  {
    id: 'eq-lorenz63',
    number: '1',
    title: 'Lorenz-63 Atmospheric Toy Model',
    category: 'chaos',
    section: 'Section 3.1',
    latex: '\\dot{x} = \\sigma(y - x), \\quad \\dot{y} = x(\\rho - z) - y, \\quad \\dot{z} = xy - \\beta z',
    summary: 'Three coupled nonlinear differential equations that exhibit deterministic chaos despite having no random terms.',
    variables: [
      { symbol: 'x, y, z', meaning: 'Three dimensionless state variables representing convection and temperature gradients in a simplified fluid.' },
      { symbol: '\\dot{x}, \\dot{y}, \\dot{z}', meaning: 'Rates of change with respect to dimensionless time t.' },
      { symbol: '\\sigma', meaning: 'Prandtl-like parameter (standard value 10).' },
      { symbol: '\\rho', meaning: 'Rayleigh-like heating parameter (standard value 28).' },
      { symbol: '\\beta', meaning: 'Geometric aspect parameter (standard value 8/3).' },
    ],
    stepByStep: [
      'Start from a state point (x, y, z) on the attractor after spinning up past transient motion.',
      'Compute the instantaneous velocity vector using the three coupled rules.',
      'Advance the state by small time steps dt using 4th-order Runge-Kutta (RK4).',
      'Compare two trajectories started only slightly apart in x to observe sensitive dependence.',
    ],
    importance: 'Demonstrates that determinism does not imply long-term predictability; tiny initial differences amplify rapidly.',
    example: 'With σ = 10, ρ = 28, β = 8/3 and a perturbation δ₀ = 10⁻⁶ in x, the median divergence time to distance Δ = 1 is 14.37 time units in the paper’s test.',
    assumptionsAndLimits: 'Idealised three-variable model; it is not the real atmosphere and omits spatial scales, moisture, and radiation.',
    status: 'Established equation',
    interactiveType: 'lorenz63',
  },
  {
    id: 'eq-exp-growth',
    number: '2',
    title: 'Exponential Error Growth',
    category: 'chaos',
    section: 'Section 3.2',
    latex: '\\delta(t) \\approx \\delta_0 e^{\\lambda t}',
    summary: 'Describes how small initial separations between two chaotic trajectories grow on average while they remain close.',
    variables: [
      { symbol: '\\delta(t)', meaning: 'Estimated separation between reference and perturbed trajectories at time t.' },
      { symbol: '\\delta_0', meaning: 'Initial perturbation magnitude at t = 0.' },
      { symbol: '\\lambda', meaning: 'Largest Lyapunov exponent measuring average exponential divergence rate (positive for chaos).' },
      { symbol: 't', meaning: 'Elapsed simulation time.' },
    ],
    stepByStep: [
      'Assume the two trajectories start very close together in the small-error (linear) regime.',
      'Each unit of time multiplies the error by approximately e^λ on average.',
      'The approximation breaks down once δ(t) approaches the size of the attractor itself.',
    ],
    importance: 'Explains why shrinking measurement error linearly yields only a logarithmic gain in useful forecast lead time.',
    example: 'For Lorenz-63 (λ ≈ 0.9056), the distance multiplies by roughly e^0.9056 ≈ 2.47 per unit time on average.',
    assumptionsAndLimits: 'Local divergence rates vary across the attractor, and exponential growth stops once errors saturate near attractor scale.',
    status: 'Established equation',
    interactiveType: 'horizon',
  },
  {
    id: 'eq-horizon',
    number: '3',
    title: 'Predictability Horizon Formula',
    category: 'chaos',
    section: 'Section 3.3',
    latex: 'T \\approx \\frac{1}{\\lambda} \\ln\\frac{\\Delta}{\\delta_0}',
    summary: 'Solving exponential error growth for the time T when an initial error δ₀ reaches an unacceptably large threshold Δ.',
    variables: [
      { symbol: 'T', meaning: 'Approximate predictability horizon (time until error reaches Δ).' },
      { symbol: '\\lambda', meaning: 'Largest Lyapunov exponent of the system.' },
      { symbol: '\\Delta', meaning: 'Chosen error threshold beyond which the point forecast is no longer useful.' },
      { symbol: '\\delta_0', meaning: 'Initial state error magnitude.' },
      { symbol: '\\ln', meaning: 'Natural logarithm (base e).' },
    ],
    stepByStep: [
      'Set δ(T) = Δ in the exponential growth law δ(t) ≈ δ₀ e^(λt).',
      'Divide both sides by δ₀ to get Δ / δ₀ = e^(λT).',
      'Take the natural logarithm of both sides: ln(Δ / δ₀) = λT.',
      'Divide by λ to isolate T. Cutting δ₀ by factor k adds only (ln k) / λ to T.',
    ],
    importance: 'Shows the severe diminishing returns of chasing ever-finer initial measurements in chaotic systems.',
    example: 'Improving δ₀ by 1,000× (from 10⁻³ to 10⁻⁶) adds ln(1000) / 0.9056 ≈ 7.63 time units in Lorenz-63, matching the observed shift from 6.77 to 14.37 (+7.60).',
    assumptionsAndLimits: 'Overestimates absolute divergence time in the paper’s Lorenz-63 test by ~0.85 units because early growth is uneven before aligning with the fastest direction.',
    status: 'Established equation',
    interactiveType: 'horizon',
  },
  {
    id: 'eq-schrodinger',
    number: '4',
    title: 'Time-Dependent Schrödinger Equation',
    category: 'quantum',
    section: 'Section 3.4',
    latex: 'i\\hbar\\,\\partial_t \\psi = \\hat{H}\\psi',
    summary: 'Governs the continuous, deterministic evolution of a closed quantum system’s wave function ψ.',
    variables: [
      { symbol: 'i', meaning: 'Imaginary unit (√-1).' },
      { symbol: '\\hbar', meaning: 'Reduced Planck constant.' },
      { symbol: '\\partial_t \\psi', meaning: 'Partial time derivative of the quantum state ψ.' },
      { symbol: '\\hat{H}', meaning: 'Hamiltonian operator representing the total energy of the system.' },
    ],
    stepByStep: [
      'Specify the system’s total energy operator Ĥ.',
      'Apply Ĥ to the current state ψ to determine its instantaneous rate of rotation/change in state space.',
      'Between measurements, evolution is fully deterministic; probabilistic outcomes enter during measurement.',
    ],
    importance: 'Highlights a key nuance: the quantum state itself evolves deterministically, while what happens during measurement remains interpreted differently across physics.',
    example: 'Not simulated numerically in this paper; included to distinguish quantum state evolution from classical chaos.',
    assumptionsAndLimits: 'Different interpretations of quantum mechanics disagree on measurement collapse; this paper does not claim to resolve that debate.',
    status: 'Established equation',
  },
  {
    id: 'eq-ensemble',
    number: '5',
    title: 'Ensemble Probability & Sampling Error',
    category: 'ensembles',
    section: 'Section 3.5',
    latex: 'p \\approx \\frac{k}{M}, \\qquad \\text{sampling error} \\propto \\frac{1}{\\sqrt{M}}',
    summary: 'Estimates event probability from the fraction of M slightly perturbed simulation runs in which the event occurs.',
    variables: [
      { symbol: 'p', meaning: 'Estimated probability of the target event (e.g. x > 0 at lead time t).' },
      { symbol: 'k', meaning: 'Count of ensemble members in which the event occurs.' },
      { symbol: 'M', meaning: 'Total number of ensemble members.' },
    ],
    stepByStep: [
      'Sample M starting states consistent with observation uncertainty around the current measurement.',
      'Run the same dynamical model forward independently for each member.',
      'Count how many runs k satisfy the target event criterion and compute p = k / M.',
      'Increasing M reduces Monte Carlo sampling noise as 1/√M (4× more runs halves sampling error).',
    ],
    importance: 'Shifts the goal from predicting one fragile future path to quantifying uncertainty transparently.',
    example: 'In the paper’s Lorenz-63 test at lead 4, a single forecast gets Brier score 0.468 while M = 50 gets 0.239 and M = 500 reaches 0.236.',
    assumptionsAndLimits: 'Assumes independent runs from the true error distribution; larger ensembles cannot fix systematic model error.',
    status: 'Established equation',
    interactiveType: 'brier',
  },
  {
    id: 'eq-brier',
    number: '6',
    title: 'Brier Score',
    category: 'ensembles',
    section: 'Section 3.6',
    latex: '\\text{BS} = \\frac{1}{N_{\\text{cases}}} \\sum_{i=1}^{N_{\\text{cases}}} (p_i - o_i)^2',
    summary: 'Proper scoring rule measuring the mean squared error of probabilistic binary forecasts.',
    variables: [
      { symbol: 'p_i', meaning: 'Forecast probability (between 0 and 1) for case i.' },
      { symbol: 'o_i', meaning: 'Actual binary outcome: 1 if the event happened, 0 otherwise.' },
      { symbol: 'N_{\\text{cases}}', meaning: 'Number of verification cases evaluated (2,000 in the paper’s Lorenz-63 test).' },
    ],
    stepByStep: [
      'For each case, take the difference between forecast probability p_i and observed outcome o_i.',
      'Square the difference so confident wrong forecasts are heavily penalized.',
      'Average across all cases. Lower Brier score is better: 0 is perfect, 0.25 matches always predicting 0.5 for a 50/50 event.',
    ],
    importance: 'Objectively demonstrates why single deterministic trajectories become worse than climatology (0.495 vs 0.250 at lead 8) under chaos.',
    example: 'Always forecasting p = 0.5 when the true event happens half the time yields BS = 0.250.',
    assumptionsAndLimits: 'Measures overall probabilistic accuracy (reliability + resolution + uncertainty); does not by itself diagnose bias without a reliability diagram.',
    status: 'Established equation',
    interactiveType: 'brier',
  },
  {
    id: 'eq-lorenz96',
    number: '7',
    title: 'Lorenz-96 Ring Model',
    category: 'chaos',
    section: 'Section 3.7',
    latex: '\\dot{X}_k = (X_{k+1} - X_{k-2}) X_{k-1} - X_k + F',
    summary: 'A 40-variable cyclic ring model designed by Lorenz (1996) to mimic spatial weather waves around a latitude circle.',
    variables: [
      { symbol: 'X_k', meaning: 'State variable at site k on a periodic ring (k = 0, …, N-1; N = 40).' },
      { symbol: 'F', meaning: 'Constant external forcing (F = 8 produces chaotic behaviour).' },
      { symbol: '(X_{k+1}-X_{k-2})X_{k-1}', meaning: 'Nonlinear advection-like coupling that mixes energy across neighbors.' },
      { symbol: '-X_k', meaning: 'Linear damping term.' },
    ],
    stepByStep: [
      'Arrange N = 40 variables around a closed ring so indices wrap around modulo N.',
      'At each step dt = 0.005, update all variables using RK4.',
      'Perturb one initial state by δ₀ and track the root-mean-square (RMS) difference around the entire ring.',
    ],
    importance: 'Tests whether the logarithmic horizon formula still holds in a higher-dimensional, spatially extended chaotic system.',
    example: 'With estimated λ ≈ 1.64, median divergence times (4.05, 8.35, 12.27) closely match formula values (4.20, 8.40, 12.60) across six orders of magnitude.',
    assumptionsAndLimits: 'One-dimensional periodic ring with identical sites; lacks real geography, vertical layers, or multi-physics coupling.',
    status: 'Numerical model',
  },
  {
    id: 'eq-closure',
    number: '8',
    title: 'Two-Scale Linear Closure Fit',
    category: 'multiscale',
    section: 'Section 3.8',
    latex: 'U(X) = 0.321\\,X + 0.165',
    summary: 'Simple linear parameterization fitted to represent the average drag of 360 unresolved fast variables acting on 36 slow variables.',
    variables: [
      { symbol: 'U(X)', meaning: 'Estimated subgrid coupling term subtracted from the slow equation in place of explicit fast variables.' },
      { symbol: 'X', meaning: 'Local slow-scale variable X_k.' },
      { symbol: '0.321', meaning: 'Fitted slope relating slow amplitude to average fast-variable feedback.' },
      { symbol: '0.165', meaning: 'Fitted intercept offset.' },
    ],
    stepByStep: [
      'Run the full two-scale system (36 slow, 360 fast; F=10, h=1, c=10, b=10, dt=0.002) to sample the true coupling term.',
      'Fit a straight line relating the fast-scale feedback to each slow variable X.',
      'Replace the 360 fast equations with U(X) and integrate only the 36 slow equations at coarser step dt=0.01.',
    ],
    importance: 'Illustrates multiscale modeling: approximating unresolved details cuts compute ~92× in the paper’s test while retaining most forecast skill.',
    example: 'At lead 1.0, RMSE of ensemble-mean slow variables drops from 2.09 (no closure) to 0.59 (linear closure), approaching the full model’s 0.42.',
    assumptionsAndLimits: 'Single deterministic linear closure tested at one parameter setting; ignores stochastic fluctuations and state-dependent nonlinearity.',
    status: 'Paper fit',
    interactiveType: 'closure',
  },
  {
    id: 'eq-atoms',
    number: '9',
    title: 'Earth Atom Count Estimate',
    category: 'resources',
    section: 'Section 5',
    latex: 'N \\approx \\frac{5.97 \\times 10^{24}\\text{ kg}}{26 \\times 1.66 \\times 10^{-27}\\text{ kg}} \\approx 1.4 \\times 10^{50}',
    summary: 'Order-of-magnitude estimate of how many atoms make up the entire Earth using bulk Fe, O, Si, Mg composition.',
    variables: [
      { symbol: 'N', meaning: 'Approximate total number of atoms in Earth.' },
      { symbol: '5.97 \\times 10^{24}\\text{ kg}', meaning: 'Mass of Earth.' },
      { symbol: '26', meaning: 'Approximate mean atomic mass number weighted by bulk composition (McDonough, 2003).' },
      { symbol: '1.66 \\times 10^{-27}\\text{ kg}', meaning: 'Unified atomic mass unit (u).' },
    ],
    stepByStep: [
      'Take Earth’s total mass (~5.97 × 10²⁴ kg).',
      'Divide by the mass of an average Earth atom (~26 × 1.66 × 10⁻²⁷ kg).',
      'Multiply N by 6 phase-space numbers × 64 bits to estimate one classical snapshot (~5 × 10⁵² bits).',
    ],
    importance: 'Anchors discussions of "atom-by-atom whole-world simulation" in concrete physical numbers rather than metaphors.',
    example: 'Even ignoring quantum states and forces, one snapshot demands ~5 × 10⁵² classical bits—trillions of billions of times beyond current planetary storage.',
    assumptionsAndLimits: 'Rough order-of-magnitude estimate assuming average atomic mass 26 and 6 double-precision numbers per atom (position and velocity).',
    status: 'Order-of-magnitude',
    interactiveType: 'landauer',
  },
  {
    id: 'eq-landauer',
    number: '10',
    title: 'Landauer’s Erasure Energy Bound',
    category: 'resources',
    section: 'Section 5',
    latex: 'E_{\\min} = k_B T \\ln 2 \\approx 2.9 \\times 10^{-21}\\text{ J} \\quad (T = 300\\text{ K})',
    summary: 'Minimum thermodynamic heat dissipated when erasing one classical bit of information at temperature T.',
    variables: [
      { symbol: 'E_{\\min}', meaning: 'Minimum energy dissipated per erased bit (joules).' },
      { symbol: 'k_B', meaning: 'Boltzmann constant (1.380649 × 10⁻²³ J/K).' },
      { symbol: 'T', meaning: 'Absolute temperature of the heat bath (kelvin).' },
      { symbol: '\\ln 2', meaning: 'Natural log of 2 (≈ 0.6931), corresponding to halving accessible logical states.' },
    ],
    stepByStep: [
      'Multiply Boltzmann’s constant by ambient temperature T (300 K) and ln 2.',
      'Multiply by total bits erased in a single Earth snapshot (~5 × 10⁵² bits).',
      'The result (~1.4 × 10³² J) equals roughly 4 days of the Sun’s entire power output.',
    ],
    importance: 'Establishes a thermodynamic cost floor for irreversible bit erasure in massive simulations.',
    example: 'Lowering T reduces energy per bit proportionally, though cooling an enormous computer to cryogenic temperatures carries its own cost.',
    assumptionsAndLimits: 'Applies to irreversible bit erasure—not to every logic operation. Reversible computing can in principle avoid this dissipation.',
    status: 'Established equation',
    interactiveType: 'landauer',
  },
  {
    id: 'eq-quantum-space',
    number: '11',
    title: 'Quantum State Space Dimension',
    category: 'quantum',
    section: 'Section 5',
    latex: '\\dim(\\mathcal{H}) = 2^N',
    summary: 'Number of complex amplitudes needed to specify a general quantum state of N two-state systems.',
    variables: [
      { symbol: '\\dim(\\mathcal{H})', meaning: 'Dimension of the composite Hilbert space (number of complex amplitudes).' },
      { symbol: 'N', meaning: 'Number of coupled two-state systems (e.g. qubits or spins).' },
    ],
    stepByStep: [
      'One two-state system requires 2 complex amplitudes.',
      'Each additional coupled system doubles the required joint description.',
      'For N = 300, 2³⁰⁰ already exceeds the number of atoms in the observable universe.',
    ],
    importance: 'Shows why naively storing a full generic quantum state scales exponentially worse than even classical atom-by-atom snapshots.',
    example: 'At Earth scale (N ≈ 10⁵⁰), 2^N cannot even be written out explicitly as a classical list of amplitudes.',
    assumptionsAndLimits: 'Applies to arbitrary entangled states. Structured, weakly entangled, or symmetric quantum states can sometimes be represented far more compactly.',
    status: 'Established equation',
  },
  {
    id: 'eq-branching',
    number: '12',
    title: 'Branching Histories Count (Untested)',
    category: 'thought-experiment',
    section: 'Section 7',
    latex: 'B = b^n',
    summary: 'Combinatorial count of distinct sequences when a scenario branches into b choices at each of n discrete steps.',
    variables: [
      { symbol: 'B', meaning: 'Total number of branching sequences (not necessarily distinct physical outcomes).' },
      { symbol: 'b', meaning: 'Branches per step (e.g. 2 for a binary fork).' },
      { symbol: 'n', meaning: 'Number of sequential decision or fork steps.' },
    ],
    stepByStep: [
      'At step 1 there are b possible histories.',
      'If every history splits into b more at step 2, there are b² histories.',
      'After n steps, the total sequence count grows exponentially as b^n.',
    ],
    importance: 'Illustrates why enumerating every hypothetical intervention path individually explodes combinatorially in the Section 7 thought experiment.',
    example: 'For b = 2 and n = 100 steps, B = 2¹⁰⁰ ≈ 1.3 × 10³⁰ sequences.',
    assumptionsAndLimits: 'Untested thought experiment only; no numerical simulation or empirical data supports this section. Many sequences could merge into similar macroscopic outcomes.',
    status: 'Untested analogy',
    interactiveType: 'branching',
  },
];

export const PROBLEMS: ProblemEntry[] = [
  {
    id: 'prob-scale',
    code: 'P1',
    title: 'Physical Scale & Resource Explosion',
    shortDesc: 'Earth holds ~1.4 × 10⁵⁰ atoms; storing and erasing one classical snapshot demands ~5 × 10⁵² bits and ~4 days of total solar output.',
    explanation:
      'Representing every atom in Earth classically with 6 numbers (3 position, 3 velocity) at 64 bits each requires roughly 5 × 10⁵² bits—even before counting forces, radiation, or time stepping. Storing a full arbitrary quantum state requires 2^N complex amplitudes, which grows exponentially with particle count.',
    whyItExists:
      'The physical planet contains vastly more microscopic degrees of freedom than any engineered hardware built from a fraction of Earth’s mass can practically track explicitly.',
    scientificLimits:
      'Lloyd’s ultimate bound (~6 × 10⁵⁵ bits naive Earth-mass scaling) does not by itself forbid snapshot storage, though it ignores gravity and engineering. Landauer’s bound sets a minimum heat cost of ~1.4 × 10³² J to erase ~5 × 10⁵² bits once at 300 K.',
    implications:
      'A literal atom-by-atom copy inside Earth faces both counting-argument obstacles (under ordinary atomic hardware assumptions) and prohibitive energy budgets for irreversible updates.',
    equationRefs: ['eq-atoms', 'eq-landauer', 'eq-quantum-space'],
    solutionIds: ['sol-multiscale', 'sol-digital-twin', 'sol-reversible'],
    classification: 'Physical',
  },
  {
    id: 'prob-chaos',
    code: 'P2',
    title: 'Chaotic Sensitivity & Error Growth',
    shortDesc: 'Tiny initial differences amplify exponentially until point forecasts lose all skill beyond a logarithmic horizon.',
    explanation:
      'In deterministic chaotic systems such as Lorenz-63 and Lorenz-96, two nearly identical starting states diverge on average like δ(t) ≈ δ₀ e^(λt). Once separation reaches the scale of the attractor, a single trajectory predicts no better—and often worse—than guessing the long-run average.',
    whyItExists:
      'Nonlinear coupling stretches small phase-space neighborhoods along unstable directions while folding them back into a bounded attractor.',
    scientificLimits:
      'The predictability horizon grows only logarithmically with measurement precision: T ≈ (1/λ) ln(Δ/δ₀). Cutting starting error by 1,000× adds only ~7.63 units in Lorenz-63 and ~4.21 in Lorenz-96.',
    implications:
      'Even if equations were exact and computers infinitely fast, a single deterministic trajectory cannot remain sharp arbitrarily far into the future.',
    equationRefs: ['eq-lorenz63', 'eq-exp-growth', 'eq-horizon', 'eq-lorenz96'],
    solutionIds: ['sol-ensemble', 'sol-digital-twin'],
    classification: 'Mathematical',
  },
  {
    id: 'prob-measurement',
    code: 'P3',
    title: 'Imperfect Initial Measurement & Model Error',
    shortDesc: 'No real sensor network measures every variable exactly, and simplified models omit unresolved processes.',
    explanation:
      'Real-world observations come with sensor noise, sparse coverage, and finite sampling rates. In addition, practical models replace unsimulated fine-scale physics (like turbulence or clouds) with approximations called closures or parameterisations.',
    whyItExists:
      'Measurement precision is bounded by instrumentation, access (e.g., deep oceans and Earth’s interior), and finite budgets; models must trade fidelity for runtime.',
    scientificLimits:
      'In chaotic flows, initial observation errors feed directly into δ₀. Worse, missing subgrid physics introduces systematic bias that larger ensembles alone cannot remove.',
    implications:
      'Forecast quality must always be calibrated against real observations over time rather than assumed from internal simulation consistency.',
    equationRefs: ['eq-closure', 'eq-ensemble', 'eq-brier'],
    solutionIds: ['sol-multiscale', 'sol-ensemble', 'sol-digital-twin'],
    classification: 'Practical',
  },
  {
    id: 'prob-quantum',
    code: 'P4',
    title: 'Quantum Indeterminacy & State Complexity',
    shortDesc: 'Quantum evolution is deterministic, but measurement outcomes are probabilistic and general state spaces scale as 2^N.',
    explanation:
      'While the Schrödinger equation evolves a closed quantum state continuously and deterministically, measurements yield probabilistic outcomes whose underlying interpretation remains debated in physics. Separately, representing arbitrary entangled states requires exponentially many amplitudes.',
    whyItExists:
      'Quantum mechanics replaces definite classical trajectories with superpositions and entanglement across multi-particle Hilbert spaces.',
    scientificLimits:
      'Even if microscopic quantum randomness did not seed macroscopic weather directly, generic quantum many-body simulation scales far beyond classical storage.',
    implications:
      'Whole-world simulation must treat macroscopic laws effectively and acknowledge unresolved foundational debates around quantum measurement.',
    equationRefs: ['eq-schrodinger', 'eq-quantum-space'],
    solutionIds: ['sol-multiscale', 'sol-ensemble'],
    classification: 'Fundamental',
  },
];

export const SOLUTIONS: SolutionEntry[] = [
  {
    id: 'sol-multiscale',
    code: 'S1',
    title: 'Right Scale & Multiscale Modeling with Closures',
    whatItIs: 'Focus fine resolution only where needed, govern larger scales with effective laws (e.g. fluid equations), and replace unresolved fast motion with tested closures.',
    howItWorks: 'Instead of tracking every atom or fast variable explicitly, parameterise their average feedback on slow variables—illustrated in the paper by U(X) = 0.321X + 0.165 for two-scale Lorenz-96.',
    addressesProblemIds: ['prob-scale', 'prob-measurement', 'prob-quantum'],
    advantages: [
      'Cuts runtime dramatically (~92× faster in the paper’s NumPy Lorenz-96 experiment).',
      'Retains most slow-variable skill compared to omitting subgrid effects entirely (RMSE 0.59 vs 2.09 at lead 1.0).',
      'Directly matches how operational climate, fluid, and robotics simulators operate.',
    ],
    limitations: [
      'A single linear closure misses state-dependent fluctuations and regime shifts.',
      'Requires calibration against either high-resolution simulations or real observations.',
    ],
    assumptions: 'Fast-scale effects can be summarised statistically as a function of slow variables.',
    feasibility: 'Practically achievable today',
  },
  {
    id: 'sol-ensemble',
    code: 'S2',
    title: 'Ensemble Probability Forecasting',
    whatItIs: 'Run the simulation many times from slightly different initial conditions consistent with observation uncertainty, and report probabilities instead of one fragile trajectory.',
    howItWorks: 'Operationalized by the US National Meteorological Center on 7 December 1992 [4]. Estimate event probability as p ≈ k/M and verify calibration using proper scoring rules like the Brier score.',
    addressesProblemIds: ['prob-chaos', 'prob-measurement', 'prob-quantum'],
    advantages: [
      'Beats single trajectories decisively once chaos grows (at lead 8, Brier score 0.255 for M=50 vs 0.495 for a single run).',
      'Sampling noise drops predictably as 1/√M.',
      'Communicates honest uncertainty bands instead of false precision.',
    ],
    limitations: [
      'Cannot eliminate systematic model error on its own.',
      'Computational cost scales linearly with ensemble size M.',
      'Does not push the underlying chaotic horizon further out for deterministic point forecasts.',
    ],
    assumptions: 'Initial perturbations sample the real uncertainty distribution accurately (perfect-model assumption in the paper’s idealised test).',
    feasibility: 'Practically achievable today',
  },
  {
    id: 'sol-digital-twin',
    code: 'S3',
    title: 'Continuously Updated Digital Twins',
    whatItIs: 'A simulation model of a specific real-world system that continuously assimilates fresh observations to reset drifting errors.',
    howItWorks: 'Rather than running freely from a single distant starting point, incoming sensor data periodically pulls the simulated state back toward reality, keeping δ₀ small within the usable horizon.',
    addressesProblemIds: ['prob-scale', 'prob-chaos', 'prob-measurement'],
    advantages: [
      'Prevents unbounded error drift by refreshing initial conditions.',
      'Scales practically to targeted subsystems (robots, factories, regional weather, infrastructure).',
    ],
    limitations: [
      'Limited by sensor coverage, latency, and assimilation noise.',
      'Cannot predict far beyond the subsystem’s predictability horizon without new incoming data.',
    ],
    assumptions: 'Adequate sensors exist to observe the key state variables of the modeled domain.',
    feasibility: 'Partially achievable',
  },
  {
    id: 'sol-reversible',
    code: 'S4',
    title: 'Reversible Computing (Energy Caveat)',
    whatItIs: 'A theoretical computing paradigm in which logical operations preserve information instead of erasing bits.',
    howItWorks: 'Because Landauer’s bound E_min = k_B T ln 2 applies specifically to irreversible bit erasure, reversible logic gates can in principle compute without paying that per-bit heat dissipation.',
    addressesProblemIds: ['prob-scale'],
    advantages: [
      'Shows that Landauer’s cost (~1.4 × 10³² J for erasing one Earth snapshot) is not an absolute ban on computation itself.',
    ],
    limitations: [
      'Does not remove the sheer storage requirement (~5 × 10⁵² bits classically or 2^N quantumly).',
      'Practical large-scale, fast, error-corrected reversible hardware remains far from Earth-scale engineering.',
    ],
    assumptions: 'Physical operations remain near-reversible with negligible stray dissipation and error correction overhead.',
    feasibility: 'Theoretically possible (caveats)',
  },
];

// Exact numerical tables from Section 4 of the paper
export const LORENZ63_DIVERGENCE_DATA = [
  {
    perturbation: '10⁻³',
    delta0: 1e-3,
    median: 6.77,
    p10: 4.76,
    p90: 8.97,
    sd: 0.12,
    formula: 7.63,
  },
  {
    perturbation: '10⁻⁶',
    delta0: 1e-6,
    median: 14.37,
    p10: 12.54,
    p90: 16.65,
    sd: 0.07,
    formula: 15.26,
  },
  {
    perturbation: '10⁻⁹',
    delta0: 1e-9,
    median: 22.04,
    p10: 19.86,
    p90: 24.42,
    sd: 0.18,
    formula: 22.88,
  },
];

export const LORENZ63_THRESHOLD_DATA = [
  { perturbation: '10⁻³', d01: 4.18, d1: 6.77, d5: 8.53 },
  { perturbation: '10⁻⁶', d01: 11.87, d1: 14.37, d5: 16.16 },
  { perturbation: '10⁻⁹', d01: 19.46, d1: 22.04, d5: 23.81 },
];

export const LORENZ63_TIMESTEP_DATA = [
  { dt: '0.002', p3: 6.91, p6: 14.46, p9: 22.13 },
  { dt: '0.001', p3: 6.91, p6: 14.46, p9: 22.32 },
  { dt: '0.0005', p3: 6.91, p6: 14.46, p9: 22.18 },
];

export const LORENZ96_DIVERGENCE_DATA = [
  { perturbation: '10⁻³', median: 4.05, p10: 3.18, p90: 5.24, formula: 4.20 },
  { perturbation: '10⁻⁶', median: 8.35, p10: 6.80, p90: 9.67, formula: 8.40 },
  { perturbation: '10⁻⁹', median: 12.27, p10: 10.42, p90: 14.24, formula: 12.60 },
];

export const ENSEMBLE_BRIER_DATA = [
  { lead: 1, single: 0.086, m10: 0.063, m50: 0.058, m100: 0.057, m500: 0.057, clim: 0.250 },
  { lead: 2, single: 0.246, m10: 0.165, m50: 0.152, m100: 0.150, m500: 0.150, clim: 0.249 },
  { lead: 4, single: 0.468, m10: 0.256, m50: 0.239, m100: 0.237, m500: 0.236, clim: 0.250 },
  { lead: 8, single: 0.495, m10: 0.269, m50: 0.255, m100: 0.253, m500: 0.249, clim: 0.250 },
];

export const TWO_SCALE_RMSE_DATA = [
  { lead: 0.2, full: 0.13, closure: 0.15, noClosure: 0.34 },
  { lead: 1.0, full: 0.42, closure: 0.59, noClosure: 2.09 },
  { lead: 2.0, full: 1.29, closure: 1.51, noClosure: 3.54 },
  { lead: 4.0, full: 2.52, closure: 2.76, noClosure: 3.60 },
];

export const LIMITATIONS_LIST = [
  {
    category: 'Idealised Toy Models',
    severity: 'Scope constraint',
    detail: 'All numerical experiments run on Lorenz-63 (3 variables), Lorenz-96 (40 variables), and two-scale Lorenz-96 (36 slow + 360 fast)—not full Earth atmosphere, ocean, or biosphere models.',
  },
  {
    category: 'Perfect-Model Ensemble Assumption',
    severity: 'Methodological limit',
    detail: 'The ensemble Brier score test draws initial conditions from a known Gaussian error (SD = 0.5) and advances them with the exact same equations as reality. Real forecasts face structural model error.',
  },
  {
    category: 'Small-Error Lyapunov Regime',
    severity: 'Mathematical approximation',
    detail: 'T ≈ (1/λ) ln(Δ/δ₀) assumes uniform exponential growth. On Lorenz-63 it overestimates absolute divergence times by ~0.85 units, though it matches the increment per 1000× improvement closely.',
  },
  {
    category: 'Single Linear Closure & Parameter Set',
    severity: 'Empirical limit',
    detail: 'The closure U(X) = 0.321X + 0.165 was fitted and evaluated at one parameter setting (F=10, h=1, c=10, b=10). It omits stochastic variability and regime changes.',
  },
  {
    category: 'Order-of-Magnitude Resource Bounds',
    severity: 'Estimation uncertainty',
    detail: 'Earth atom counts, Landauer energy, and naive Earth-mass Lloyd scaling omit gravity, cooling overhead, error correction, and materials engineering. Lloyd’s bound alone does not forbid snapshot storage.',
  },
  {
    category: 'Untested Thought Experiment (Section 7)',
    severity: 'Speculative framing',
    detail: 'The counterfactual traveler simulation protocol has zero experimental data or code runs. References to Everett’s many-worlds formulation serve strictly as an analogy.',
  },
  {
    category: 'Excluded Domains',
    severity: 'Out of scope',
    detail: 'Human decision-making, markets, politics, culture, and social reflexivity are deliberately outside the scope of this physical-systems study.',
  },
];

export const FUTURE_DIRECTIONS = {
  fromPaper: [
    'Replace the single linear closure U(X) with stochastic or nonlinear closures tested across multiple forcing regimes (F, h, c, b).',
    'Evaluate imperfect-model ensembles where the forecasting model differs structurally from the truth generator.',
    'Measure how operational predictability horizons shift across scales beyond idealised Lorenz systems, noting the ongoing debate around the classical two-week weather limit (Shen et al., 2023 [9]).',
    'Refine physical resource analyses with reversible computing overhead, gravity, and cooling constraints rather than idealised bounds alone.',
  ],
  additionalContext: [
    'Note (outside paper’s own experiments): Interactive browser visualizations here use RK4 at interactive step sizes for clarity; reproducing exact published tables uses experiments.py with fixed seeds and dt = 0.001 / 0.002 / 0.005.',
    'Note (outside paper’s own experiments): Applying matched counterfactual ensemble protocols (Section 7) to real climate or robotics digital twins would require well-defined intervention metrics and verified baseline calibration first.',
  ],
};

export const REFERENCES: ReferenceEntry[] = [
  {
    num: 1,
    authors: 'Mittal, M., et al.',
    year: '2025',
    title: 'Isaac Lab: A GPU-accelerated simulation framework for multi-modal robot learning',
    venue: 'arXiv:2511.04831',
    url: 'https://arxiv.org/abs/2511.04831',
  },
  {
    num: 2,
    authors: 'NVIDIA',
    year: '—',
    title: 'Isaac Sim (version 5.1.0)',
    venue: 'NVIDIA Omniverse Documentation',
    url: 'https://docs.isaacsim.omniverse.nvidia.com',
  },
  {
    num: 3,
    authors: 'Lorenz, E. N.',
    year: '1963',
    title: 'Deterministic nonperiodic flow',
    venue: 'Journal of the Atmospheric Sciences, 20, 130–141',
  },
  {
    num: 4,
    authors: 'Toth, Z., & Kalnay, E.',
    year: '1993',
    title: 'Ensemble forecasting at NMC: The generation of perturbations',
    venue: 'Bulletin of the American Meteorological Society, 74, 2317–2330',
  },
  {
    num: 5,
    authors: 'Everett, H.',
    year: '1957',
    title: '“Relative state” formulation of quantum mechanics',
    venue: 'Reviews of Modern Physics, 29, 454–462',
  },
  {
    num: 6,
    authors: 'Lloyd, S.',
    year: '2000',
    title: 'Ultimate physical limits to computation',
    venue: 'Nature, 406, 1047–1054',
  },
  {
    num: 7,
    authors: 'Landauer, R.',
    year: '1961',
    title: 'Irreversibility and heat generation in the computing process',
    venue: 'IBM Journal of Research and Development, 5, 183–191',
  },
  {
    num: 8,
    authors: 'Lorenz, E. N.',
    year: '1969',
    title: 'The predictability of a flow which possesses many scales of motion',
    venue: 'Tellus, 21, 289–307',
  },
  {
    num: 9,
    authors: 'Shen, B.-W., Pielke, R. A., Zeng, X., & Zeng, X.',
    year: '2023',
    title: 'Lorenz’s view on the predictability limit of the atmosphere',
    venue: 'Encyclopedia, 3(3), 887–899',
  },
  {
    num: 10,
    authors: 'Sprott, J. C.',
    year: '—',
    title: 'Lyapunov exponent spectrum software',
    venue: 'University of Wisconsin–Madison',
    url: 'https://sprott.physics.wisc.edu/chaos/lespec.htm',
  },
  {
    num: 11,
    authors: 'Lorenz, E. N.',
    year: '1996',
    title: 'Predictability: A problem partly solved',
    venue: 'Proc. ECMWF Seminar on Predictability',
  },
  {
    num: 12,
    authors: 'McDonough, W. F.',
    year: '2003',
    title: 'Compositional model for the Earth’s core',
    venue: 'Treatise on Geochemistry, vol. 2',
  },
];

export const TOC_SECTIONS = [
  { id: 'overview', label: 'Overview' },
  { id: 'abstract', label: 'Abstract & Background' },
  { id: 'problems', label: 'Problem Statement' },
  { id: 'solutions', label: 'Solutions & Approaches' },
  { id: 'equations', label: 'Equation Explorer' },
  { id: 'simulations', label: 'Interactive Labs' },
  { id: 'methodology', label: 'Methodology' },
  { id: 'findings', label: 'Findings & Tables' },
  { id: 'resources', label: 'Resource Limits' },
  { id: 'thought-experiment', label: 'Branching Experiment' },
  { id: 'limitations', label: 'Limitations & Future' },
  { id: 'references', label: 'References' },
] as const;

export interface SearchItem {
  id: string;
  sectionId: string;
  category: string;
  title: string;
  snippet: string;
}

export const SEARCH_INDEX: SearchItem[] = [
  {
    id: 's-overview',
    sectionId: 'overview',
    category: 'Section',
    title: PAPER_META.title,
    snippet: PAPER_META.researchQuestion,
  },
  {
    id: 's-abstract',
    sectionId: 'abstract',
    category: 'Section',
    title: 'Abstract & Background (Isaac Sim, Scales, Chaos)',
    snippet: PAPER_META.plainSummary + ' NVIDIA Isaac Sim, Isaac Lab, molecular dynamics, digital twin, December 1992 ensemble forecasting, Shen et al. 2023 two-week debate.',
  },
  {
    id: 's-methodology',
    sectionId: 'methodology',
    category: 'Section',
    title: 'Numerical Methodology (RK4, Seeds, Brier Score)',
    snippet: '4th-order Runge-Kutta (RK4), fixed random seeds, spinup t=20, dt=0.001, dt=0.002, dt=0.005, dt=0.01, RMS error, experiments.py.',
  },
  {
    id: 's-findings',
    sectionId: 'findings',
    category: 'Section',
    title: 'Findings & Exact Data Tables',
    snippet: 'Lorenz-63 divergence times (6.77, 14.37, 22.04), Lorenz-96 (4.05, 8.35, 12.27), Brier score (0.495 single vs 0.255 M=50), two-scale RMSE (0.42, 0.59, 2.09, ~92x faster).',
  },
  ...PROBLEMS.map((p) => ({
    id: `s-${p.id}`,
    sectionId: 'problems',
    category: 'Problem',
    title: `${p.code}: ${p.title}`,
    snippet: p.shortDesc,
  })),
  ...SOLUTIONS.map((s) => ({
    id: `s-${s.id}`,
    sectionId: 'solutions',
    category: 'Solution',
    title: `${s.code}: ${s.title}`,
    snippet: s.whatItIs,
  })),
  ...EQUATIONS.map((e) => ({
    id: `s-${e.id}`,
    sectionId: 'equations',
    category: 'Equation',
    title: `Eq. ${e.number}: ${e.title}`,
    snippet: e.summary,
  })),
  ...LIMITATIONS_LIST.map((l, idx) => ({
    id: `s-lim-${idx}`,
    sectionId: 'limitations',
    category: 'Limitation',
    title: l.category,
    snippet: l.detail,
  })),
  ...REFERENCES.map((r) => ({
    id: `s-ref-${r.num}`,
    sectionId: 'references',
    category: 'Reference',
    title: `[${r.num}] ${r.authors} (${r.year})`,
    snippet: `${r.title}. ${r.venue}`,
  })),
];
