// Deterministic SOFIA rules. This is data-integrity review, not AI inference.
export const SOFIA_RULES_VERSION = "SOFIA_RULES_V1";
export const PINNED_SOURCE_VERSION =
  "flybrain-fafb-v783@9191824d17871b7851645782d53d23f213ddb938";

const REGIONS = ["sensory", "central", "drives", "motor"];
const SYMBOLS = new Set(["π", "Φ", "·"]);

function isFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

export function reviewSignalBatch(batch) {
  const value = batch && typeof batch === "object" && !Array.isArray(batch) ? batch : {};
  const start = value.tick_start;
  const end = value.tick_end;
  const tickCount = value.tick_count;
  const sourcePinned = value.source_version === PINNED_SOURCE_VERSION;
  const exactWindow =
    Number.isInteger(start) &&
    Number.isInteger(end) &&
    Number.isInteger(tickCount) &&
    tickCount === 100 &&
    end >= start &&
    end - start + 1 === 100;

  const regionActivity = value.region_activity && typeof value.region_activity === "object"
    ? value.region_activity
    : {};
  const regions = {};
  let regionsBounded = true;
  for (const key of REGIONS) {
    const number = regionActivity[key];
    regions[key] = isFiniteNumber(number) ? number : 0;
    if (!isFiniteNumber(number) || number < 0 || number > 1) regionsBounded = false;
  }

  const drive = value.connectome_drive;
  const driveBounded = isFiniteNumber(drive) && drive >= 0 && drive <= 1;
  const pizenith = value.pizenith_state && typeof value.pizenith_state === "object"
    ? value.pizenith_state
    : {};
  const stateValid =
    isFiniteNumber(pizenith.B) &&
    pizenith.B >= -100 &&
    pizenith.B <= 100 &&
    isFiniteNumber(pizenith.pi_resonances) &&
    pizenith.pi_resonances >= 0 &&
    isFiniteNumber(pizenith.phi_resonances) &&
    pizenith.phi_resonances >= 0 &&
    SYMBOLS.has(pizenith.last_symbol);

  const checks = {
    pinned_source_version: sourcePinned,
    exact_100_tick_window: exactWindow,
    four_region_values_bounded: regionsBounded,
    connectome_drive_bounded: driveBounded,
    pizenith_state_shape: stateValid
  };
  const passed = Object.values(checks).every(Boolean);
  const mean = REGIONS.reduce((sum, key) => sum + regions[key], 0) / REGIONS.length;
  let dominantRegion = REGIONS[0];
  for (const key of REGIONS.slice(1)) {
    if (regions[key] > regions[dominantRegion]) dominantRegion = key;
  }
  const maximum = Math.max(...REGIONS.map(key => regions[key]));
  const activityClass =
    maximum === 0 ? "quiet" :
    maximum < 0.01 ? "sparse" :
    maximum < 0.10 ? "moderate" : "elevated";

  return {
    engine: SOFIA_RULES_VERSION,
    status: passed ? "passed" : "failed",
    checks,
    summary: {
      region_activity: regions,
      mean_region_activity: Number(mean.toFixed(8)),
      dominant_region: dominantRegion,
      maximum_region_activity: Number(maximum.toFixed(8)),
      activity_class: activityClass,
      connectome_drive: driveBounded ? drive : null
    },
    limitations: [
      "Deterministic integrity rules only; not an AI model or semantic interpretation.",
      "Activity classes describe normalized software aggregates, not biological state or behaviour.",
      "No autonomous command or external action is authorized."
    ]
  };
}
