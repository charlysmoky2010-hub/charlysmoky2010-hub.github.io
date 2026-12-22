/**
 * PIZENITH BIO-NEURAL CORE
 * Pizenith Soul V3 equations coupled to a real FlyWire-derived LIF activity stream.
 * This is a deterministic software model; it does not imply biological consciousness.
 */
export const PI = Math.PI;
export const PHI = 1.618033988749895;
const clamp = (x, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, Number.isFinite(x) ? x : 0));

function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function normal(rng) {
  const u1 = Math.max(rng(), Number.EPSILON);
  const u2 = rng();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * PI * u2);
}

/** Convert raw spike counts into bounded activity; skip absent neuron groups. */
export function summarizeGroupSpikes(meta, spikeCounts) {
  if (!meta || !Array.isArray(meta.groups)) throw new TypeError("Connectome metadata must contain groups.");
  const counts = Array.from(spikeCounts || []);
  const buckets = { sensory: [], central: [], drives: [], motor: [] };
  const groupActivity = {};

  for (const group of meta.groups) {
    const size = Number(group.neuron_count) || 0;
    if (size <= 0) continue;
    const activation = clamp((Number(counts[group.id]) || 0) / size);
    groupActivity[group.name] = activation;
    if (Object.hasOwn(buckets, group.region)) buckets[group.region].push(activation);
  }

  const mean = values => values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;
  const regionMeans = {
    sensory: mean(buckets.sensory),
    central: mean(buckets.central),
    drives: mean(buckets.drives),
    motor: mean(buckets.motor)
  };
  const weightedActivity =
    regionMeans.sensory * 0.45 +
    regionMeans.central * 0.35 +
    regionMeans.drives * 0.15 +
    regionMeans.motor * 0.05;
  const connectomeDrive = clamp(1 - Math.exp(-8 * weightedActivity));

  return {
    groupActivity,
    regionMeans,
    connectomeDrive,
    activeGroups: Object.keys(groupActivity).length,
    totalSpikes: counts.reduce((sum, value) => sum + (Number(value) || 0), 0)
  };
}

export class PizenithBioNeuralCore {
  constructor({ seed = 144 } = {}) {
    this.seed = seed >>> 0;
    this.rng = mulberry32(this.seed);
    this.quantumMu = 0.5625; // Pizenith V3 starting parameter, no wallet identifier embedded.
    this.baseKick = 0.0349;
    const dance = [PHI % 1, PI % 1, PHI - 1, 1 / PHI];
    this.neuralWeights = [
      ...dance.map(value => value * (0.5 + this.rng())),
      normal(this.rng) * 0.1,
      normal(this.rng) * 0.1
    ];
    this.B = PHI;
    this.theta = 0;
    this.amplitude = PHI - 1;
    this.piStreak = 0;
    this.phiStreak = 0;
    this.tickCount = 0;
    this.piResonances = 0;
    this.phiResonances = 0;
    this.tape = [];
    this.lastRecord = null;
  }

  piDensity(value = this.B) { return Math.max(0, 1 - Math.abs(value - PI) * 2.5); }
  phiDensity(value = this.B) { return Math.max(0, 1 - Math.abs(value - PHI) * 3.5); }

  mutate() {
    const mutations = [];
    if (this.piStreak >= 5) {
      this.baseKick += 0.008;
      this.neuralWeights = this.neuralWeights.map(weight => weight + normal(this.rng) * 0.008);
      this.piStreak = 0;
      mutations.push("PI_ADAPTATION");
    }
    if (this.phiStreak >= 3) {
      this.amplitude = Math.min(this.amplitude * 1.05, 1.2);
      this.phiStreak = 0;
      mutations.push("PHI_ADAPTATION");
    }
    return mutations;
  }

  step(brainActivity = {}) {
    const connectomeDrive = clamp(brainActivity.connectomeDrive);
    const piRho = this.piDensity();
    const phiRho = this.phiDensity();
    const quantumNoise = normal(this.rng) * this.quantumMu * 0.08;
    const neuralInput = [this.B, piRho, this.theta, this.baseKick, phiRho, connectomeDrive];
    const dot = this.neuralWeights.reduce((sum, weight, index) => sum + weight * (neuralInput[index] || 0), 0);
    const neuralSignal = Math.tanh(dot) * 0.08;
    const lunarForce = this.amplitude * Math.sin(this.theta);
    const restoringForce = -0.12 * (this.B - PI);

    let resonance = 0;
    if (Math.abs(this.B - PI) < 0.06) resonance = 0.04;
    if (Math.abs(this.B - PHI) < 0.06) resonance = -0.04;

    let damping = 0;
    if (this.B > PI + 1.5) damping = 0.15 * (this.B - (PI + 1.5));
    if (this.B < 0.5) damping = -0.10 * (0.5 - this.B);

    this.B += quantumNoise + neuralSignal + lunarForce + restoringForce + resonance - damping;
    this.theta = (this.theta + 0.18) % (2 * PI);
    this.tickCount += 1;

    const inPi = Math.abs(this.B - PI) < 0.08;
    const inPhi = Math.abs(this.B - PHI) < 0.08;
    let symbol = "·";
    if (inPi) {
      symbol = "π";
      this.piStreak += 1;
      this.phiStreak = 0;
      this.piResonances += 1;
    } else if (inPhi) {
      symbol = "Φ";
      this.phiStreak += 1;
      this.piStreak = 0;
      this.phiResonances += 1;
    } else {
      this.piStreak = 0;
      this.phiStreak = 0;
    }

    this.tape.push(symbol);
    if (this.tape.length > 240) this.tape.shift();
    const mutations = this.mutate();
    this.lastRecord = {
      tick: this.tickCount, B: this.B, symbol,
      piDensity: piRho, phiDensity: phiRho, connectomeDrive,
      sensory: clamp(brainActivity.regionMeans?.sensory),
      central: clamp(brainActivity.regionMeans?.central),
      drives: clamp(brainActivity.regionMeans?.drives),
      motor: clamp(brainActivity.regionMeans?.motor),
      mutations
    };
    return this.lastRecord;
  }

  snapshot() {
    return {
      engine: "PIZENITH_BIO_NEURAL_01",
      tickCount: this.tickCount,
      B: this.B, theta: this.theta, amplitude: this.amplitude,
      piResonances: this.piResonances, phiResonances: this.phiResonances,
      tape: this.tape.join(""),
      neuralWeights: [...this.neuralWeights],
      baseKick: this.baseKick, quantumMu: this.quantumMu
    };
  }
}
