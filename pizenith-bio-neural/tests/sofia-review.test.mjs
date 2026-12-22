import test from "node:test";
import assert from "node:assert/strict";
import { reviewSignalBatch, SOFIA_RULES_VERSION, PINNED_SOURCE_VERSION } from "../js/sofia-review.mjs";

function validBatch(overrides = {}) {
  return {
    source_version: PINNED_SOURCE_VERSION,
    tick_start: 1,
    tick_end: 100,
    tick_count: 100,
    region_activity: { sensory: 0.02, central: 0.01, drives: 0, motor: 0.1 },
    connectome_drive: 0.23,
    pizenith_state: { B: 1.6180339887, pi_resonances: 4, phi_resonances: 2, last_symbol: "Φ" },
    ...overrides
  };
}

test("SOFIA accepts a correctly pinned 100-tick aggregate", () => {
  const result = reviewSignalBatch(validBatch());
  assert.equal(result.engine, SOFIA_RULES_VERSION);
  assert.equal(result.status, "passed");
  assert.ok(Object.values(result.checks).every(Boolean));
  assert.equal(result.summary.dominant_region, "motor");
  assert.equal(result.summary.activity_class, "elevated");
});

test("SOFIA rejects a different simulator source", () => {
  const result = reviewSignalBatch(validBatch({ source_version: "untrusted-source" }));
  assert.equal(result.status, "failed");
  assert.equal(result.checks.pinned_source_version, false);
});

test("SOFIA rejects a short or discontinuous tick window", () => {
  const result = reviewSignalBatch(validBatch({ tick_end: 99, tick_count: 99 }));
  assert.equal(result.status, "failed");
  assert.equal(result.checks.exact_100_tick_window, false);
});

test("SOFIA rejects missing or out-of-range region values", () => {
  const result = reviewSignalBatch(validBatch({
    region_activity: { sensory: 0.2, central: 0.1, drives: 1.2, motor: 0.1 }
  }));
  assert.equal(result.status, "failed");
  assert.equal(result.checks.four_region_values_bounded, false);
});

test("SOFIA rejects an invalid connectome drive", () => {
  const result = reviewSignalBatch(validBatch({ connectome_drive: Number.NaN }));
  assert.equal(result.status, "failed");
  assert.equal(result.checks.connectome_drive_bounded, false);
});

test("SOFIA rejects malformed oscillator state", () => {
  const result = reviewSignalBatch(validBatch({
    pizenith_state: { B: 1000, pi_resonances: -1, phi_resonances: 0, last_symbol: "?" }
  }));
  assert.equal(result.status, "failed");
  assert.equal(result.checks.pizenith_state_shape, false);
});

test("zero signal is described as quiet without claiming a biological state", () => {
  const result = reviewSignalBatch(validBatch({
    region_activity: { sensory: 0, central: 0, drives: 0, motor: 0 },
    connectome_drive: 0
  }));
  assert.equal(result.status, "passed");
  assert.equal(result.summary.activity_class, "quiet");
  assert.match(result.limitations[1], /not biological state/i);
});

test("malformed input is rejected without throwing", () => {
  assert.equal(reviewSignalBatch(null).status, "failed");
  assert.equal(reviewSignalBatch("not a batch").status, "failed");
});
