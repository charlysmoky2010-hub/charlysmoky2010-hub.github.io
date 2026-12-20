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
- Source links to existing field records and the presence of exact claim-level mappings.
- Maker source references, object-specific evidence references, unverified provenance status, null maker attribution, and conservative commercial defaults.
- The candidate maker/object records are projected into a copy of the supplied registry for schema validation. The original input object is never mutated.

## Current integration gap

The proposal builder currently exports source candidates without claim mappings and does not create a field-record candidate. Therefore a newly generated package is expected to report blockers until a separate field-record entry exists, each source is linked to that field record and exact claims, maker sources are mapped, and every object-specific provenance claim has attributable evidence. The registry summary does not contain the full claim catalogue; a human must verify claim IDs against the complete field-record JSON before proceeding.

## Decision boundary

A clean preflight means only “ready for manual editor review.” This tool does not add records to the registry. It does not approve publication, verify consent, prove identity, grant rights, authorise sales, or establish that a maker created a particular object. Maker review remains pending; object provenance claims remain unverified; commercial availability remains unknown. No patch is applied and no file is changed. An authorised maintainer must still prepare, review and commit any registry update.
