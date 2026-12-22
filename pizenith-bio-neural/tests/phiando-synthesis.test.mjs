import test from "node:test";
import assert from "node:assert/strict";
import { verifyPhiandoSynthesis } from "../js/phiando-synthesis.mjs";

const valid = {
  engine: "PHIANDO_RULES_V1",
  status: "completed",
  external_actions_executed: false,
  release: { explicit_owner_approval: true, approved_by: "anonymous-owner" },
  provenance: { signal_batch_id: "batch-001", tick_count: 100 },
  sofia_review: { handoff_id: "sofia-001", engine: "SOFIA_RULES_V1", status: "passed" },
  interpretation_boundary: [
    "Deterministic software aggregate only.",
    "No biological or psychological inference."
  ]
};

test("accepts a canonical approved synthesis with passing SOFIA provenance", () => {
  assert.equal(verifyPhiandoSynthesis(valid, { signalBatchId: "batch-001" }), true);
});

test("rejects a synthesis without explicit owner approval", () => {
  const result = structuredClone(valid);
  result.release.explicit_owner_approval = false;
  assert.equal(verifyPhiandoSynthesis(result, { signalBatchId: "batch-001" }), false);
});

test("rejects a synthesis from a different batch", () => {
  assert.equal(verifyPhiandoSynthesis(valid, { signalBatchId: "batch-002" }), false);
});

test("rejects a failed or absent SOFIA review", () => {
  const result = structuredClone(valid);
  result.sofia_review.status = "failed";
  assert.equal(verifyPhiandoSynthesis(result, { signalBatchId: "batch-001" }), false);
});

test("rejects missing provenance and non-completed synthesis", () => {
  const result = structuredClone(valid);
  delete result.provenance;
  assert.equal(verifyPhiandoSynthesis(result, { signalBatchId: "batch-001" }), false);
  assert.equal(verifyPhiandoSynthesis({ ...valid, status: "queued" }, { signalBatchId: "batch-001" }), false);
});

test("rejects malformed or empty objects", () => {
  assert.equal(verifyPhiandoSynthesis(null, { signalBatchId: "batch-001" }), false);
  assert.equal(verifyPhiandoSynthesis([], { signalBatchId: "batch-001" }), false);
});

test("rejects a result that claims external actions were executed", () => {
  const result = structuredClone(valid);
  result.external_actions_executed = true;
  assert.equal(verifyPhiandoSynthesis(result, { signalBatchId: "batch-001" }), false);
});
