// Verifies the canonical PHIANDO result returned by the database trigger.
// It does not create or alter the synthesis; it checks provenance and release gates.
export function verifyPhiandoSynthesis(result, expected = {}) {
  if (!result || typeof result !== "object" || Array.isArray(result)) return false;
  if (result.engine !== "PHIANDO_RULES_V1" || result.status !== "completed" || result.external_actions_executed !== false) return false;
  if (result.release?.explicit_owner_approval !== true) return false;
  if (typeof result.release?.approved_by !== "string" || !result.release.approved_by) return false;
  if (result.provenance?.signal_batch_id !== expected.signalBatchId) return false;
  if (result.provenance?.tick_count !== 100) return false;
  if (result.sofia_review?.engine !== "SOFIA_RULES_V1" || result.sofia_review?.status !== "passed") return false;
  if (!result.sofia_review?.handoff_id) return false;
  if (!Array.isArray(result.interpretation_boundary) || result.interpretation_boundary.length < 2) return false;
  return true;
}
