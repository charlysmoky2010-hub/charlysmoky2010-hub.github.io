import test from "node:test";
import assert from "node:assert/strict";
import { PizenithBioNeuralCore, summarizeGroupSpikes, PI, PHI } from "../js/pizenith-core.mjs";

const meta = {
  group_count: 5,
  groups: [
    { id: 0, name: "VIS", region: "sensory", neuron_count: 100 },
    { id: 1, name: "MB", region: "central", neuron_count: 50 },
    { id: 2, name: "DRIVE", region: "drives", neuron_count: 10 },
    { id: 3, name: "MOTOR", region: "motor", neuron_count: 20 },
    { id: 4, name: "EMPTY", region: "motor", neuron_count: 0 }
  ]
};

test("group spike counts are normalized and empty groups are ignored", () => {
  const result = summarizeGroupSpikes(meta, [10, 5, 2, 4, 99]);
  assert.equal(result.groupActivity.VIS, 0.1);
  assert.equal(result.groupActivity.MB, 0.1);
  assert.equal(result.groupActivity.DRIVE, 0.2);
  assert.equal(result.groupActivity.MOTOR, 0.2);
  assert.equal(Object.hasOwn(result.groupActivity, "EMPTY"), false);
  assert.ok(result.connectomeDrive > 0 && result.connectomeDrive < 1);
});
test("zero firing returns finite zero drive", () => {
  const result = summarizeGroupSpikes(meta, [0, 0, 0, 0, 0]);
  assert.equal(result.connectomeDrive, 0);
  assert.equal(result.activeGroups, 4);
  assert.ok(Object.values(result.regionMeans).every(Number.isFinite));
});
test("same seed creates reproducible trajectories", () => {
  const a = new PizenithBioNeuralCore({ seed: 144 });
  const b = new PizenithBioNeuralCore({ seed: 144 });
  const input = { connectomeDrive: 0.25, regionMeans: { sensory: 0.2, central: 0.1, drives: 0, motor: 0 } };
  const pathA = Array.from({ length: 60 }, () => a.step(input).B);
  const pathB = Array.from({ length: 60 }, () => b.step(input).B);
  assert.deepEqual(pathA, pathB);
  assert.ok(pathA.every(Number.isFinite));
});
test("core retains Pizenith PI/PHI seed state and advances", () => {
  const core = new PizenithBioNeuralCore({ seed: 144 });
  assert.equal(core.B, PHI);
  const before = core.snapshot();
  const record = core.step({ connectomeDrive: 0.1, regionMeans: {} });
  assert.equal(record.tick, 1);
  assert.ok(Number.isFinite(record.B));
  assert.equal(before.engine, "PIZENITH_BIO_NEURAL_01");
  assert.ok(Math.abs(PI - Math.PI) < 1e-12);
});
