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
