# Anatolian Atlas — Open Culture Lab

**Path:** `anatolian-atlas/open-lab.html`  
**Status:** browser-only integration, published through GitHub Pages.

## Free internet services integrated

1. **Pollinations Classic image endpoint** — no API key, account or payment for the classic image URL. The current provider documentation states one generated image per IP per 45 seconds, up to 768×768, using the Sana model. Prompts are sent to Pollinations. Do not send personal or confidential information.
2. **NVIDIA Sana** — the referenced model source is Apache-2.0 licensed. AI output is labelled as a contemporary concept image, never as historical evidence, a real maker's work or verified inventory.
3. **Wikimedia Commons API** — public media search through the MediaWiki API. Only preview files with recognised CC0, Public Domain, CC BY or CC BY-SA metadata; show creator, licence and source file page. Other licence types are linked to the source page without automatic image preview.
4. **Wikidata API** — multilingual open knowledge lookup for the same search term. A match is an index pointer, not provenance or maker verification.

## Privacy and infrastructure

- Runs entirely in the visitor's browser.
- No new server, database, API key, account or backend function.
- Search terms are sent to Commons/Wikidata; visual prompts are sent to Pollinations.
- This page does not store prompts or search history on Atlas servers.
- API outages and rate limits must be shown as failures; do not present cached or fabricated data as live.

## Sources

- Pollinations API quick start: https://github.com/pollinations/pollinations/blob/main/gen.pollinations.ai/src/docs/quick-start.md
- Sana license: https://github.com/NVlabs/Sana/blob/main/LICENSE
- Wikimedia Commons API: https://commons.wikimedia.org/w/api.php
- Wikidata API: https://www.wikidata.org/w/api.php


## Optional browser-based multilingual research assistant

The three language versions now include an opt-in assistant using onnx-community/Qwen3-0.6B-DQ-ONNX with Transformers.js.

- The visitor must click Load model before the Transformers.js runtime or model weights are imported.
- The model repository is approximately 370 MB. First use downloads its files from Hugging Face; the browser may retain these files in its cache.
- Inference uses WebGPU in the visitor's browser. No inference-provider API key, Atlas backend, server function or database write is used.
- The current Commons/Wikidata search snapshot is added only when the visitor leaves the source-context checkbox enabled.
- Search metadata is untrusted descriptive data. The assistant is instructed not to treat it as proof of authenticity, origin, maker identity, date or legal licence status.
- Conversation history is held in page memory only. It is not written to localStorage, a database or Atlas servers.
- The 0.6B model is lightweight but experimental and can hallucinate. It must not be used as evidence for attribution, provenance, authenticity, copyright status or product availability.
- WebGPU and sufficient device memory are required. If the browser lacks a compatible adapter, the assistant remains unavailable; Commons/Wikidata search and the Sana concept-image feature continue to work.

### Model and library references

- Base model: Qwen3-0.6B, Apache-2.0: https://huggingface.co/Qwen/Qwen3-0.6B
- Qwen3 multilingual support (119 languages and dialects, including Turkish): https://qwenlm.github.io/blog/qwen3/
- Browser-ready quantized ONNX repository: https://huggingface.co/onnx-community/Qwen3-0.6B-DQ-ONNX
- Transformers.js browser tutorial: https://huggingface.co/docs/transformers.js/tutorials/vanilla-js
- Transformers.js quantisation guide: https://huggingface.co/docs/transformers.js/en/guides/dtypes

The ONNX repository is a third-party quantized conversion of the Qwen3-0.6B base model. The underlying Qwen3 model is Apache-2.0; review the model repository and upstream notices before redistributing any model files.
