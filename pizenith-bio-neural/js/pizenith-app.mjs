import { PizenithBioNeuralCore, summarizeGroupSpikes } from "./pizenith-core.mjs";

const SOURCE_COMMIT = "9191824d17871b7851645782d53d23f213ddb938";
const SOURCE_ROOT = "https://raw.githubusercontent.com/snedea/flybrain/" + SOURCE_COMMIT;
const META_URL = SOURCE_ROOT + "/data/neuron_meta.json";
const CONNECTOME_URL = SOURCE_ROOT + "/data/connectome.bin.gz";
const $ = selector => document.querySelector(selector);
const state = {
  worker: null, meta: null, groupIndices: [], stimuli: {},
  ready: false, paused: false, core: new PizenithBioNeuralCore({ seed: 144 })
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
    renderCore(state.core.step(activity));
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
