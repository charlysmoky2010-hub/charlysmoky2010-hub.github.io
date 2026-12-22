# Anatolian Atlas — Registry integration preflight

Updated: 20 December 2026

## Purpose

This is a browser-only preflight tool between the editorial proposal package and a manually prepared registry change. Select the latest evidence-registry-data.json, the registry JSON Schema, and the downloaded registry-change proposal package. The tool validates the registry schema, checks graph references and candidate IDs, and reports missing field-record/source/claim mappings.

## Local-only handling

- Registry data, schema and proposal JSON are read in this browser tab only.
- The page uses Content Security Policy connect-src 'none'. There is no upload, API, GitHub write, automatic storage or registry mutation.
- Reports contain issue codes, paths, counts and short diagnostics. They do not copy source titles, URLs, maker names, free text or consent evidence.
- Private field-note files are not an accepted input.

## What is checked

- The supplied registry against the repository's actual JSON Schema, including required properties, value types, enums, dates, URI format and additional-property restrictions.
- Existing registry ID uniqueness and graph references between craft families, field records, sources, makers, objects and relationships.
- Candidate source, maker and object IDs against existing and proposed IDs.
- A pending field-record candidate validated against `$defs.fieldRecordCandidate` in the official registry schema, including the complete section structure, nested data types, date formats, ID patterns, allowed values and no-extra-property rules.
- Source links to the field-record candidate and exact claim-level mappings in both directions: each claim lists its supporting proposed source IDs, and each source lists the exact claim IDs it is said to support.
- Candidate source-register entries against the proposed source list, including matching IDs and claim mappings.
- Maker source references, object-specific evidence references, unverified provenance status, null maker attribution, and conservative commercial defaults.
- The candidate maker/object records are projected into a copy of the supplied registry for schema validation. The original input object is never mutated.

## Remaining integration requirements

The proposal builder now creates a full field-record candidate and maps user-entered claim rows to the numbered source entries in the same draft. The preflight validates this candidate against the field-record JSON Schema definition bundled in `schemas/evidence-registry.schema.json`. A user-declared mapping is not treated as source verification: every claim remains `unverified` and a human editor must read the source and verify the exact statement. The auditor can detect missing or inconsistent mappings, but the live registry summary does not contain the complete claim-ID catalogue from every field-record JSON. A maintainer must therefore still check candidate field-record and claim IDs against the full repository files before integration.

If a claim has no mapped source, the preflight reports a blocker. If a maker candidate is present, it still needs specific maker evidence rather than general craft sources. Object-specific provenance claims still need their own attributable evidence and remain `unverified`.

## Manual maintainer handoff

After a clean preflight with zero errors and zero blockers, the page enables a separate manual integration handoff download. It contains the candidate field-record file, proposed source nodes, claim/source mappings and proposed field-record-to-source relationships. The proposed relationship evidence state remains unverified.

The handoff is not a registry patch and is not applied. Its public_registry_changes section has apply: false, authorised: false, publication_approved: false, registry_changed: false and empty mutation arrays. The existing public registry field-record catalogue is reserved for published desk-research baselines; a draft candidate must not be added there while its status is draft_requires_editorial_review.

The suggested file path is a maintainer handoff hint only. A maintainer must separately review all evidence, rights, consent, cultural framing, claim statuses and public-page preparation before deciding whether any public registry update is appropriate.

## Decision boundary

A clean preflight means only “ready for manual editor review.” This tool does not add records to the registry. It does not approve publication, verify consent, prove identity, grant rights, authorise sales, or establish that a maker created a particular object. Maker review remains pending; object provenance claims remain unverified; commercial availability remains unknown. No patch is applied and no file is changed. An authorised maintainer must still prepare, review and commit any registry update.
