# Anatolian Atlas — Local editorial review desk

Updated: 20 December 2026

## Purpose

The review desk is a local browser-only checkpoint between the field-capture tool and any future editorial work on the evidence registry. It accepts only \`anatolian-atlas-public-field-draft-v1\` anonymous public drafts.

## Privacy and handling

- The page uses a restrictive Content Security Policy with \`connect-src 'none'\`; it has no upload endpoint, network API, cookie or automatic storage.
- The selected JSON is read in browser memory only.
- Private field-note files (\`anatolian-atlas-field-note-private-v1\`) are rejected and their contents are not rendered.
- The tool does not store, submit, publish, ingest or modify a registry record.
- Review reports contain only the draft code, validation codes, counts and checklist tick states. They do not include draft free text, source URLs, private notes or consent evidence.

## Automated structural gates

The core checker blocks a draft when it has an unsupported schema, malformed record code, invalid/missing source, missing privacy exclusions, an invalid editorial state or a permission mismatch. Separate gates cover public name, workshop, interview, quotation, location, labour, object/provenance, commercial information, photographs and audio.

A structural pass means only that the file is eligible for human review. It does not mean that claims are true, consent is valid, rights are cleared or publication is appropriate.

## Required human checks

The reviewer must inspect free text for personal data and identifying details, verify claims against sources, confirm separate consent scope and withdrawal routes, check image/audio rights, substantiate object-specific provenance and commercial claims, assess cultural representation and obtain an independent second review.

## Publication boundary

The review desk does not grant publication approval. There is no publish button and no automated ingestion path.

The review report always records \`decision: not_approved\`, \`publication_approved: false\` and \`registry_changed: false\`. There is no publish button and no automated ingestion path. A separate authorised editorial decision and sanitized registry change would be required later.