# Anatolian Atlas — Evidence Graph and publication gate

Updated: 20 December 2026

## What the graph connects

The registry is a controlled evidence graph, not a seller directory.

1. Craft family — the cultural/technical area (for example AA-C07 Ebru).
2. Field record — a sourced, scoped description of the tradition and its documented claims.
3. Maker record — a specific person or workshop, only when identity, role, consent scope and field evidence have been reviewed.
4. Object passport — an individual object or production batch, linked to a maker only when that relationship is supported.
5. Provenance evidence — dated and attributable sources for materials, production, place and object history. Commercial availability and sales permission are separate claims.

A relationship is stored only when both endpoint records exist. A cultural tradition does not identify a maker; a maker's location does not establish an object's origin; a heritage inscription does not certify stock or a seller.

## Current registry baseline

- Craft families connected to a field record: 2.
- Source-led field records: Ebru (AA-FIELD-EBRU-001) and Çini (AA-FIELD-CINI-001).
- Verified maker records: 0.
- Object passports with verified provenance: 0.
- No current stock, price, capacity, income or commercial authorisation is asserted.

The two field records are pre-fieldwork desk-research baselines. Their individual claims retain cross_checked, source_recorded or unverified status and retain their linked source IDs. Neither one is a practitioner interview or workshop verification.

## Future record shapes

- schemas/evidence-registry.schema.json describes graph nodes, edges and the future maker/object structures.
- A maker profile uses anatolian-atlas-maker-record-v1. Its public fields are limited to a chosen public name, workshop name, region/district, craft roles/skills, permitted labour information and source references. It has no fields for private home address, private phone, email, date of birth or government ID.
- An object passport uses anatolian-atlas-object-passport-v1. It separates object description, material/process evidence, provenance claims, image rights and commercial availability/sales permission.

## Safe route from field capture to a public record

1. Use the browser field-capture tool. Private notes are downloaded by the researcher and must never be committed to this public repository.
2. Create an anonymous public draft only after the purpose, scope and withdrawal route have been explained. The tool does not automatically publish or approve any record.
3. A human reviewer must inspect free-text fields for names, contact details, private stories and other identifying details. The tool cannot reliably detect personal data in free text.
4. Check every claim against the cited source; distinguish direct observation, practitioner report and public-source research.
5. Review image/audio rights and permissions separately. Consent to an interview does not automatically grant permission to publish a name, image, quotation, labour details or commercial information.
6. Only after explicit scope-appropriate consent, evidence review and editorial approval may a sanitized maker or object record be added to the registry.
7. Add graph edges only when the referenced nodes exist. The CI checks node/edge references and compares the registry's counts with the underlying field-record JSON files.

No data is submitted to an application endpoint. There is no public maker application or product listing created by this page.
