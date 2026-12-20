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

## Limits

- This is a simplified leaky integrate-and-fire simulation over a connectome-derived graph.
- It is not a full biochemical neuron model, an entire fly body/nerve cord, or a digital copy of a living fly.
- It does not create consciousness or establish subjective experience.
- Only groups with a non-zero neuron count in the source metadata contribute to activity averages; missing groups are not invented.
- Browser compute and network access are required for initial data loading.
