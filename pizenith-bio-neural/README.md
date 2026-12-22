# Pizenith Bio-Neural 01

A cloud-hosted research prototype coupling the Pizenith Soul V3 oscillator to a FlyWire FAFB v783 connectome simulation.

## What is connected

- A pinned version of the MIT-licensed snedea/flybrain LIF browser worker runs the connectome simulation.
- The worker loads the public FlyWire-derived connectome.bin.gz and neuron_meta.json datasets from a pinned source commit.
- FlyWire group spike counts are normalized by the number of neurons in each populated functional group.
- The four region-level activity means (sensory, central, drives, motor) are combined into a bounded connectome signal.
- That live signal replaces the market-change input in Pizenith's six-feature neural input vector. The PI/PHI densities, lunar oscillator, restoring force, resonance, damping, and adaptation rules are retained from Pizenith V3.

## Source pin and data

- Upstream simulator: https://github.com/snedea/flybrain
- Pinned upstream commit: 9191824d17871b7851645782d53d23f213ddb938
- Worker: js/sim-worker.js
- Connectome metadata: data/neuron_meta.json
- Connectome binary: data/connectome.bin.gz
- The connectome binary is about 12.4 MB compressed. The browser caches the raw assets after first download.
- Dataset cited by upstream FlyBrain: FlyWire FAFB v783; see FlyWire Codex and Dorkenwald et al., Nature 634, 124–138 (2024), DOI: https://doi.org/10.1038/s41586-024-07558-y.
- The full biological wiring diagram has more synaptic detail than the 2,698,236 directed edges represented in this particular browser simulation. Do not equate these counts.

## Pizenith compatibility

This is a new JavaScript runtime adapter, not a bit-for-bit port of NumPy's random number generator. It keeps the original V3 state equations and starting constants while using a deterministic JavaScript PRNG (seed 144) for repeatable browser experiments. The former BTC-change feature is replaced by normalized connectome activity. The original Python file in PHITRACTATUSNEXUS/Modules/Pizenith_Soul/ is not overwritten.

## Run

Open this folder through GitHub Pages after the feature branch is merged, or serve the repository root with any static HTTP server. The browser fetches pinned connectome assets from raw.githubusercontent.com. Use a modern browser with Web Workers and DecompressionStream('gzip').

No package install or paid API is required.


## Optional cloud signal sync

Cloud sync is **off by default**. The browser only connects after the user presses **Enable cloud sync**.

- Uses a Supabase anonymous Auth session; no email address or personal account is needed.
- Sends one compact batch per 100 simulation ticks, not the raw per-neuron spike array or connectome.
- The batch contains mean activity for sensory, central, drives and motor regions, a bounded connectome-drive score, and the latest Pizenith oscillator state.
- A fresh session UUID is used for each browser run and after a manual Pizenith reset.
- The client uses only the project's publishable key. The service-role key never enters browser code.
- Database RLS limits inserts to the current anonymous owner and the pinned FlyWire source version. A database trigger validates ranges, limits writes to one batch per eight seconds, and fans out a technical observation plus two handoff records.
- When cloud sync is enabled, a browser-side SOFIA Rules Engine reads only this anonymous owner’s SOFIA handoffs while the page is open. It checks the pinned source, exact 100-tick window, bounded region values and Pizenith state. A database trigger independently calculates and stores the canonical review result; the browser sends only the completion request.
- SOFIA is a deterministic integrity checker, not a generative AI model or a biological interpretation engine. PHIANDO remains blocked; its synthesis worker has not been implemented.
- Pending batches are kept in page memory only. Closing or reloading the browser can lose a batch that was not yet sent.

### First-use setting

The Supabase project must have **Authentication → Providers → Anonymous Sign-Ins** enabled. This app does not change Auth provider settings automatically. When the setting is disabled, the cloud panel reports that anonymous sign-in is unavailable; local simulation continues to work.

The deployed database objects are:
- `public.pizenith_signal_batches`
- `public.pizenith_agent_handoffs`
- `public.brain_observations` (existing shared observation ledger)

No additional Edge Function or paid model call is required for this first-stage signal path. The SOFIA and PHIANDO controls run only in an open browser tab after explicit cloud opt-in; neither is an always-on server process. PHIANDO is a deterministic synthesis layer, not a generative AI model.

## Limits

- This is a simplified leaky integrate-and-fire simulation over a connectome-derived graph.
- It is not a full biochemical neuron model, an entire fly body/nerve cord, or a digital copy of a living fly.
- It does not create consciousness or establish subjective experience.
- Only groups with a non-zero neuron count in the source metadata contribute to activity averages; missing groups are not invented.
- Browser compute and network access are required for initial data loading.
