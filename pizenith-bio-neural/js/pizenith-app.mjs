import { PizenithBioNeuralCore, summarizeGroupSpikes } from "./pizenith-core.mjs";
import { reviewSignalBatch } from "./sofia-review.mjs";
import { verifyPhiandoSynthesis } from "./phiando-synthesis.mjs";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.120.1";

const SUPABASE_URL = "https://vlgibwclecuhnnrgycnx.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_AE6_88Ue_rI9s7kDpibajw_SnhMJJNL";
const SOURCE_VERSION = "flybrain-fafb-v783@9191824d17871b7851645782d53d23f213ddb938";
const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storageKey: "pizenith-bio-neural-auth",
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false
  }
});
function createCloudSessionId() {
  // A fresh run ID prevents tick-index collisions after reload or manual reset.
  return crypto.randomUUID();
}

const SOURCE_COMMIT = "9191824d17871b7851645782d53d23f213ddb938";
const SOURCE_ROOT = "https://raw.githubusercontent.com/snedea/flybrain/" + SOURCE_COMMIT;
const META_URL = SOURCE_ROOT + "/data/neuron_meta.json";
const CONNECTOME_URL = SOURCE_ROOT + "/data/connectome.bin.gz";
const $ = selector => document.querySelector(selector);
const state = {
  worker: null, meta: null, groupIndices: [], stimuli: {},
  ready: false, paused: false, core: new PizenithBioNeuralCore({ seed: 144 }),
  cloudEnabled: false,
  cloudOwnerId: null,
  cloudSessionId: createCloudSessionId(),
  cloudBatchIndex: 0,
  cloudBuffer: null,
  cloudQueue: [],
  cloudSending: false,
  cloudLastAttemptAt: 0,
  cloudInserted: 0,
  sofiaRunning: false,
  phiandoCandidate: null,
  phiandoBusy: false
};
const stimulusGroups = {
  food: ["OLF_ORN_FOOD", "GUS_GRN_SWEET"],
  danger: ["OLF_ORN_DANGER"], touch: ["MECH_BRISTLE"], wind: ["MECH_JO"],
  light: ["VIS_R1R6", "VIS_R7R8", "VIS_LPTC"],
  warm: ["THERMO_WARM"], cool: ["THERMO_COOL"]
};

function setStatus(message, kind = "") {
  const el = $("#status");
  el.textContent = message;
  el.dataset.kind = kind;
}
function renderCore(record) {
  $("#pizenith-b").textContent = record.B.toFixed(5);
  $("#pizenith-tick").textContent = record.tick;
  $("#pi-count").textContent = state.core.piResonances;
  $("#phi-count").textContent = state.core.phiResonances;
  $("#brain-drive").textContent = (record.connectomeDrive * 100).toFixed(1) + "%";
  for (const region of ["sensory", "central", "drives", "motor"]) {
    const value = record[region] * 100;
    $("#region-" + region).textContent = value.toFixed(2) + "%";
    $("#bar-" + region).style.width = Math.min(100, value).toFixed(2) + "%";
  }
  $("#tape").textContent = state.core.tape.slice(-100).join("");
  $("#last-event").textContent = record.mutations.length
    ? record.mutations.join(" + ")
    : record.symbol === "·" ? "No resonance this tick" : record.symbol + " resonance";
}


function setCloudStatus(message, kind = "") {
  const el = $("#cloud-status");
  if (!el) return;
  el.textContent = message;
  el.dataset.kind = kind;
}

async function enableCloudSync() {
  const button = $("#cloud-enable");
  button.disabled = true;
  setCloudStatus("Creating a no-email anonymous technical session…");
  try {
    const current = await supabase.auth.getSession();
    if (current.error) throw current.error;
    let session = current.data.session;
    if (!session) {
      const signed = await supabase.auth.signInAnonymously();
      if (signed.error) {
        throw new Error("Anonymous sign-in is unavailable. Enable Anonymous Sign-Ins in the Supabase Auth provider settings, then retry. Details: " + signed.error.message);
      }
      session = signed.data.session;
    }
    if (!session || session.user?.is_anonymous !== true || !session.user.id) {
      throw new Error("A separate anonymous technical session is required; the app will not use a personal account.");
    }
    // Supabase-issued identity is sent as the row owner; RLS independently verifies it against auth.uid().
    state.cloudOwnerId = session.user.id;
    state.cloudEnabled = true;
    button.textContent = "Cloud sync active";
    $("#cloud-pause").disabled = false;
    setCloudStatus("Connected · anonymous session · only 10-second aggregate signal batches are stored.", "ok");
    void runSofiaWorker();
    if (state.cloudQueue.length) void flushCloudQueue(true);
  } catch (error) {
    state.cloudEnabled = false;
    button.disabled = false;
    setCloudStatus(error instanceof Error ? error.message : String(error), "error");
  }
}

function collectCloudSample(activity, record) {
  if (!state.cloudEnabled) return;
  if (!state.cloudBuffer) {
    state.cloudBuffer = {
      batchIndex: state.cloudBatchIndex++,
      tickStart: record.tick,
      tickEnd: record.tick,
      tickCount: 0,
      sums: { sensory: 0, central: 0, drives: 0, motor: 0 },
      driveSum: 0,
      lastRecord: record
    };
  }
  const batch = state.cloudBuffer;
  batch.tickEnd = record.tick;
  batch.tickCount += 1;
  for (const key of ["sensory", "central", "drives", "motor"]) {
    batch.sums[key] += Number(activity.regionMeans[key] || 0);
  }
  batch.driveSum += Number(activity.connectomeDrive || 0);
  batch.lastRecord = record;

  if (batch.tickCount >= 100) {
    const count = batch.tickCount;
    state.cloudQueue.push({
      owner_user_id: state.cloudOwnerId,
      session_id: state.cloudSessionId,
      batch_index: batch.batchIndex,
      source_version: SOURCE_VERSION,
      tick_start: batch.tickStart,
      tick_end: batch.tickEnd,
      tick_count: count,
      region_activity: {
        sensory: batch.sums.sensory / count,
        central: batch.sums.central / count,
        drives: batch.sums.drives / count,
        motor: batch.sums.motor / count
      },
      connectome_drive: batch.driveSum / count,
      pizenith_state: {
        B: batch.lastRecord.B,
        pi_resonances: state.core.piResonances,
        phi_resonances: state.core.phiResonances,
        last_symbol: batch.lastRecord.symbol
      }
    });
    state.cloudBuffer = null;
    setCloudStatus("Batch queued · waiting for secure database write…");
    void flushCloudQueue();
  }
}

async function runSofiaWorker() {
  if (!state.cloudEnabled || !state.cloudOwnerId || state.sofiaRunning) return;
  state.sofiaRunning = true;
  try {
    const { data: handoffs, error: handoffError } = await supabase
      .from("pizenith_agent_handoffs")
      .select("id, signal_batch_id, state, result, created_at")
      .eq("target_agent", "SOFIA")
      .in("state", ["queued", "completed", "failed"])
      .order("created_at", { ascending: false })
      .limit(20);
    if (handoffError) throw handoffError;

    const reviewed = (handoffs || []).map(item => ({ ...item }));
    const pending = reviewed.filter(item => item.state === "queued");
    let passedNow = 0;
    let failedNow = 0;

    if (pending.length) {
      const batchIds = [...new Set(pending.map(item => item.signal_batch_id))];
      const { data: batches, error: batchError } = await supabase
        .from("pizenith_signal_batches")
        .select("id, source_version, tick_start, tick_end, tick_count, region_activity, connectome_drive, pizenith_state")
        .in("id", batchIds);
      if (batchError) throw batchError;

      const batchesById = new Map((batches || []).map(batch => [batch.id, batch]));
      for (const handoff of pending) {
        if (!state.cloudEnabled) break;
        const batch = batchesById.get(handoff.signal_batch_id);
        if (!batch) throw new Error("SOFIA could not read its own source batch.");
        const localReview = reviewSignalBatch(batch);

        // Only the state transition is sent. The database trigger recomputes
        // and stores the canonical result from the source batch itself.
        const { data: processed, error: processError } = await supabase
          .from("pizenith_agent_handoffs")
          .update({ state: "completed" })
          .eq("id", handoff.id)
          .eq("state", "queued")
          .select("id, state, result")
          .maybeSingle();
        if (processError) throw processError;
        if (!processed) continue;
        const databaseStatus = processed.result?.status;
        if (processed.result?.engine !== "SOFIA_RULES_V1" || databaseStatus !== localReview.status) {
          throw new Error("SOFIA local/database integrity checks did not agree.");
        }
        handoff.state = processed.state;
        handoff.result = processed.result;
        if (processed.state === "completed" && databaseStatus === "passed") passedNow += 1;
        else failedNow += 1;
      }
    }

    const priorPassed = reviewed.filter(item =>
      item.state === "completed" && item.result?.status === "passed"
    ).length;
    const priorFailed = reviewed.filter(item =>
      item.state === "failed" || (item.state === "completed" && item.result?.status !== "passed")
    ).length;
    const passed = priorPassed + passedNow;
    const failed = priorFailed + failedNow;

    const passedReviews = reviewed.filter(item =>
      item.state === "completed" &&
      item.result?.engine === "SOFIA_RULES_V1" &&
      item.result?.status === "passed"
    );
    if (passedReviews.length) {
      const passedBatchIds = [...new Set(passedReviews.map(item => item.signal_batch_id))];
      const { data: phiandoRows, error: phiandoError } = await supabase
        .from("pizenith_agent_handoffs")
        .select("id, signal_batch_id, state, result, created_at")
        .eq("target_agent", "PHIANDO")
        .in("signal_batch_id", passedBatchIds)
        .in("state", ["blocked", "completed", "failed"])
        .order("created_at", { ascending: false });
      if (phiandoError) throw phiandoError;

      const blocked = (phiandoRows || []).filter(item => item.state === "blocked");
      const completed = (phiandoRows || []).find(item => item.state === "completed");
      if (blocked.length) {
        state.phiandoCandidate = {
          id: blocked[0].id,
          signalBatchId: blocked[0].signal_batch_id
        };
        $("#phiando-release").disabled = !state.cloudEnabled;
        $("#phiando-status").textContent =
          "SOFIA passed. One batch is eligible. PHIANDO is still locked until you approve the release.";
      } else if (completed) {
        state.phiandoCandidate = null;
        $("#phiando-release").disabled = true;
        const summary = completed.result?.synthesis || {};
        $("#phiando-status").textContent =
          "PHIANDO synthesis completed · dominant region: " +
          (summary.dominant_region || "not available") +
          " · regional spread: " +
          (Number.isFinite(Number(summary.regional_spread)) ? Number(summary.regional_spread).toFixed(4) : "not available") +
          ". No external action was executed.";
      } else {
        state.phiandoCandidate = null;
        $("#phiando-release").disabled = true;
        $("#phiando-status").textContent = "SOFIA passed, but no releasable PHIANDO handoff was found.";
      }
    } else {
      state.phiandoCandidate = null;
      $("#phiando-release").disabled = true;
      $("#phiando-status").textContent = "Waiting for a successful SOFIA review. PHIANDO remains blocked.";
    }

    if (reviewed.length || pending.length) {
      setCloudStatus(
        state.cloudInserted + " batch(es) stored · SOFIA rules review: " +
        (passed + failed) + " checked (" + passed + " passed, " + failed +
        " flagged) · PHIANDO requires your explicit approval.",
        failed ? "error" : "ok"
      );
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    setCloudStatus("SOFIA rules worker paused: " + message, "error");
  } finally {
    state.sofiaRunning = false;
  }
}

async function releasePhiando() {
  if (!state.cloudEnabled || !state.cloudOwnerId || !state.phiandoCandidate || state.phiandoBusy) return;
  state.phiandoBusy = true;
  const button = $("#phiando-release");
  button.disabled = true;
  $("#phiando-status").textContent = "Requesting explicit release; the database will re-check SOFIA before synthesis…";
  try {
    const candidate = state.phiandoCandidate;
    const { data: released, error } = await supabase
      .from("pizenith_agent_handoffs")
      .update({ state: "queued" })
      .eq("id", candidate.id)
      .eq("signal_batch_id", candidate.signalBatchId)
      .eq("target_agent", "PHIANDO")
      .eq("state", "blocked")
      .select("id, state, result")
      .maybeSingle();
    if (error) throw error;
    if (!released) throw new Error("No blocked PHIANDO handoff could be released; SOFIA may have changed.");
    if (!verifyPhiandoSynthesis(released.result, { signalBatchId: candidate.signalBatchId })) {
      throw new Error("PHIANDO result did not pass the local provenance and approval checks.");
    }
    state.phiandoCandidate = null;
    $("#phiando-status").textContent =
      "PHIANDO synthesis completed · " +
      released.result.synthesis.dominant_region +
      " is the dominant region · spread " +
      Number(released.result.synthesis.regional_spread).toFixed(4) +
      ". Explicit release recorded; no external action was executed.";
    setCloudStatus("PHIANDO_RULES_V1 completed after your explicit approval. No external action was executed.", "ok");
    void runSofiaWorker();
  } catch (error) {
    $("#phiando-status").textContent = error instanceof Error ? error.message : String(error);
    button.disabled = !state.cloudEnabled || !state.phiandoCandidate;
  } finally {
    state.phiandoBusy = false;
  }
}

async function flushCloudQueue(force = false) {
  if (!state.cloudEnabled || state.cloudSending || state.cloudQueue.length === 0) return;
  const wait = 8000 - (Date.now() - state.cloudLastAttemptAt);
  if (!force && wait > 0) return;
  state.cloudSending = true;
  state.cloudLastAttemptAt = Date.now();
  try {
    const payload = state.cloudQueue[0];
    if (!state.cloudOwnerId || payload.owner_user_id !== state.cloudOwnerId) {
      throw new Error("Anonymous session owner mismatch; re-enable cloud sync before sending.");
    }
    const { data: existing, error: lookupError } = await supabase
      .from("pizenith_signal_batches")
      .select("id")
      .eq("session_id", payload.session_id)
      .eq("batch_index", payload.batch_index)
      .maybeSingle();
    if (lookupError) throw lookupError;
    if (!existing) {
      const { error: insertError } = await supabase
        .from("pizenith_signal_batches")
        .insert(payload);
      if (insertError && insertError.code !== "23505") throw insertError;
    }
    state.cloudQueue.shift();
    state.cloudInserted += 1;
    setCloudStatus(state.cloudInserted + " batch(es) stored · starting SOFIA integrity review…", "ok");
    void runSofiaWorker();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    setCloudStatus("Cloud write paused: " + message + ". The unsent batch remains in this page's memory; retry scheduled.", "error");
    if (state.cloudEnabled && state.cloudQueue.length) {
      setTimeout(() => { void flushCloudQueue(true); }, 9000);
    }
  } finally {
    state.cloudSending = false;
  }
  if (state.cloudEnabled && state.cloudQueue.length) {
    setTimeout(() => { void flushCloudQueue(true); }, 9000);
  }
}

function pauseCloudSync() {
  state.cloudEnabled = false;
  state.cloudOwnerId = null;
  state.cloudBuffer = null;
  $("#cloud-enable").disabled = false;
  $("#cloud-enable").textContent = "Resume cloud sync";
  $("#cloud-pause").disabled = true;
  setCloudStatus("Paused · no new signals are sent. Unsent batches remain in this page's memory.");
}

function makeGroupIndex(groupIds, groupCount) {
  const lists = Array.from({ length: groupCount }, () => []);
  for (let neuron = 0; neuron < groupIds.length; neuron += 1) {
    const group = Number(groupIds[neuron]);
    if (group >= 0 && group < groupCount) lists[group].push(neuron);
  }
  return lists.map(list => Uint32Array.from(list));
}
function buildStimulusMessage() {
  const selected = new Map([["CX_FC", 0.035], ["CX_EPG", 0.035], ["CX_PFN", 0.035]]);
  for (const [key, active] of Object.entries(state.stimuli)) {
    if (active) for (const name of stimulusGroups[key] || []) selected.set(name, 0.15);
  }
  let total = 0;
  const segments = [];
  for (const [name, intensity] of selected) {
    const group = state.meta.groups.find(item => item.name === name);
    const indices = group ? state.groupIndices[group.id] : null;
    if (!indices || indices.length === 0) continue;
    segments.push({ indices, intensity });
    total += indices.length;
  }
  const allIndices = new Uint32Array(total);
  const allIntensities = new Float32Array(total);
  let offset = 0;
  for (const segment of segments) {
    allIndices.set(segment.indices, offset);
    allIntensities.fill(segment.intensity, offset, offset + segment.indices.length);
    offset += segment.indices.length;
  }
  state.worker.postMessage({
    type: "setStimulusState",
    indices: total ? allIndices : null,
    intensities: total ? allIntensities : null
  });
}
function updateStimulusButtons() {
  document.querySelectorAll("[data-stimulus]").forEach(button => {
    const active = Boolean(state.stimuli[button.dataset.stimulus]);
    button.setAttribute("aria-pressed", String(active));
    button.classList.toggle("active", active);
  });
}
$("#cloud-enable").addEventListener("click", enableCloudSync);
$("#cloud-pause").addEventListener("click", pauseCloudSync);
$("#phiando-release").addEventListener("click", releasePhiando);
setCloudStatus("Off by default · enable only when you want aggregate neural telemetry stored in the cloud.");

function handleWorkerMessage(event) {
  const data = event.data;
  if (data.type === "ready") {
    const groupIds = data.groupId instanceof Uint16Array
      ? data.groupId : new Uint16Array(data.groupId.buffer || data.groupId);
    state.groupIndices = makeGroupIndex(groupIds, state.meta.group_count);
    state.ready = true;
    $("#neuron-count").textContent = Number(data.neuronCount).toLocaleString();
    $("#edge-count").textContent = Number(data.edgeCount).toLocaleString();
    $("#group-count").textContent = state.meta.group_count.toLocaleString();
    buildStimulusMessage();
    state.worker.postMessage({ type: "start" });
    setStatus("FlyWire LIF core running · Pizenith linked", "ok");
    $("#pause-button").disabled = false;
    document.querySelectorAll("[data-stimulus]").forEach(button => { button.disabled = false; });
    return;
  }
  if (data.type === "tick") {
    const activity = summarizeGroupSpikes(state.meta, data.groupSpikeCounts);
    const record = state.core.step(activity);
    renderCore(record);
    collectCloudSample(activity, record);
    return;
  }
  if (data.type === "stats") {
    $("#worker-stats").textContent =
      Number(data.firedNeurons || 0).toLocaleString() + " firing · " +
      Number(data.activeNeurons || 0).toLocaleString() + " active · " +
      Number(data.avgTickMs || 0).toFixed(2) + " ms/tick";
    return;
  }
  if (data.type === "error") setStatus("Neural worker error: " + data.message, "error");
}
async function start() {
  try {
    setStatus("Downloading pinned FlyWire connectome metadata…");
    const metaResponse = await fetch(META_URL, { cache: "force-cache" });
    if (!metaResponse.ok) throw new Error("Metadata HTTP " + metaResponse.status);
    state.meta = await metaResponse.json();

    setStatus("Downloading connectome graph (about 12 MB compressed)…");
    const connectomeResponse = await fetch(CONNECTOME_URL, { cache: "force-cache" });
    if (!connectomeResponse.ok) throw new Error("Connectome HTTP " + connectomeResponse.status);
    const buffer = await connectomeResponse.arrayBuffer();
    if (buffer.byteLength < 1000) throw new Error("Connectome payload is unexpectedly small.");
    if (!("DecompressionStream" in self)) {
      throw new Error("This browser lacks gzip DecompressionStream. Use a current Chrome, Edge, or Firefox.");
    }
    state.worker = new Worker("./js/sim-worker.js");
    state.worker.onmessage = handleWorkerMessage;
    state.worker.onerror = error => setStatus("Worker failed: " + error.message, "error");
    state.worker.postMessage({ type: "init", buffer }, [buffer]);
    setStatus("Connectome transferred to neural worker; preparing neurons…");
  } catch (error) {
    console.error(error);
    setStatus("Startup failed: " + error.message, "error");
    $("#retry-button").hidden = false;
  }
}

document.querySelectorAll("[data-stimulus]").forEach(button => {
  button.addEventListener("click", () => {
    if (!state.ready) return;
    const key = button.dataset.stimulus;
    state.stimuli[key] = !state.stimuli[key];
    updateStimulusButtons();
    buildStimulusMessage();
  });
});
$("#pause-button").addEventListener("click", () => {
  if (!state.ready) return;
  if (state.paused) {
    state.worker.postMessage({ type: "start" });
    state.paused = false;
    $("#pause-button").textContent = "Pause";
    setStatus("Simulation resumed · state preserved", "ok");
  } else {
    state.worker.postMessage({ type: "stop" });
    state.paused = true;
    $("#pause-button").textContent = "Resume";
    setStatus("Simulation paused · Pizenith state preserved");
  }
});
$("#reset-button").addEventListener("click", () => {
  if (!state.ready) return;
  state.core = new PizenithBioNeuralCore({ seed: 144 });
  state.worker.postMessage({ type: "reset" });
  // Reset the telemetry session too: tick counters restart at zero.
  state.cloudSessionId = createCloudSessionId();
  state.cloudBatchIndex = 0;
  state.cloudBuffer = null;
  state.stimuli = {};
  updateStimulusButtons();
  buildStimulusMessage();
  renderCore({
    B: state.core.B, tick: 0, connectomeDrive: 0,
    sensory: 0, central: 0, drives: 0, motor: 0,
    symbol: "·", mutations: []
  });
  setStatus("Pizenith and neural state reset · connectome remains loaded", "ok");
});
$("#retry-button").addEventListener("click", () => {
  if (state.worker) state.worker.terminate();
  state.worker = null; state.meta = null; state.groupIndices = [];
  state.ready = false; state.paused = false;
  $("#retry-button").hidden = true;
  start();
});
window.addEventListener("beforeunload", () => { if (state.worker) state.worker.terminate(); });
start();
