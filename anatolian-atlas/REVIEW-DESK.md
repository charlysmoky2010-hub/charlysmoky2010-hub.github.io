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

## Registry-change proposal package

After the structural checks pass, all seven editorial checklist items are marked, two different editor references are entered, the independent-review attestation is confirmed and the submitter confirms their authority, the desk can download a separate `anatolian-atlas-registry-change-proposal-v1` JSON package.

The package is a manual integration aid, not a registry patch that can be applied automatically:

- The package includes an `anatolian-atlas-field-record-v1` candidate with a separate draft ID, pending review state and explicit evidence limits. It is not inserted into the public register.
- The field-capture desk accepts one claim per line in the format `Claim text | source numbers`. The source numbers refer to the non-empty source rows in the same draft. The proposal builder creates draft claim IDs and links those claims to provisional source IDs.
- Proposed source references link to the new field-record candidate and carry the same claim mappings. A source/claim association is still a user-declared mapping, not proof that the source supports the claim; all candidate claims stay `unverified` until human source checking.
- A maker candidate may be marked `consent_verified` when the selected public fields and their separate permissions are present. Its publication review remains `pending` and `publication_approved: false`.
- An object candidate remains `evidence_pending`. Its provenance claims remain `unverified` and have no evidence IDs until claim-level source mapping is completed. Maker-to-object authorship is never inferred.
- Commercial availability stays `unknown`; sales permission stays `not_requested`; no price is carried into the candidate.
- Field-record, claim, source, maker and object candidate IDs must be checked against the latest registry and existing full field-record files before manual integration.

The package records two reviewer references and the editor's attestation locally. It is not proof that the people named actually reviewed the work; reviewers must never be invented. The downloaded package contains only the consented public fields used for the proposed record and the references entered by the editors.

## Publication boundary

The review desk does not grant publication approval. There is no publish button and no automated ingestion path.

The review report always records \`decision: not_approved\`, \`publication_approved: false\` and \`registry_changed: false\`. There is no publish button and no automated ingestion path. A separate authorised editorial decision and sanitized registry change would be required later.