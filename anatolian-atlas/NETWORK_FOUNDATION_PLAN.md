# Anatolian Atlas — Network Foundation & Launch Gates

**Snapshot date:** 2026-12-19  
**Status:** founder has identified themself as project owner. The simplified cultural-index MVP is being prepared on an isolated Git branch; it is not deployed to the public site.  
**Principle:** no fabricated producers, products, memberships, votes, sales, or revenue.

## Current verified database snapshot

Project: `vlgibwclecuhnnrgycnx`

| Record set | Count | Current state |
|---|---:|---|
| `aa_makers` | 1 | active record, verification pending |
| `aa_products` | 2 | review, verification pending |
| `aa_leads` | 0 | no maker-interest submissions |
| `atlas_coop_members` | 0 | no cooperative pilot members |
| `atlas_coop_proposals` | 0 | no proposals |
| `atlas_coop_votes` | 0 | no votes |
| `atlas_coop_events` | 0 | no governance events |
| `atlas_trade_sellers` | 1 | candidate, not an approved seller |
| `atlas_trade_candidate_products` | 1 | research_only; not a listing |

These are database record counts, not unique people, verified producers, available products, buyers, orders, or income.

## Existing foundation to reuse

- Core maker and product records: `aa_makers`, `aa_products`.
- Consent/interest intake ledger: `aa_leads`.
- Cooperative pilot governance: `atlas_coop_members`, `atlas_coop_proposals`, `atlas_coop_votes`, `atlas_coop_events`, distribution-policy and money-event controls.
- Trade due-diligence records: `atlas_trade_sellers`, `atlas_trade_candidate_products`, referrals and external-order evidence.
- Existing Supabase Edge Function: `anatolian-atlas-store`.
- Existing GitHub Pages project: `charlysmoky2010-hub.github.io/anatolian-atlas/`.

Do not create duplicate maker, product, seller, membership, or order systems.

## Launch sequence

### Stage 1 — simple public cultural atlas (current MVP)
- One multilingual homepage, one searchable craft index, and one non-collecting project-status page.
- The index contains 14 individual craft records grouped into 11 broader craft families.
- 12 relevant UNESCO intangible-cultural-heritage references are linked where applicable; multinational inscriptions are clearly identified as shared records.
- Four existing regional references are distinguished from research-only locations.
- No producer applications, accounts, cooperative membership, seller approval, product listings, orders, checkout or personal-data collection.
- The founder is the project owner. The public site does not claim that a particular company, registered association or German cooperative exists.

### Stage 2 — editorial and source quality
- Keep the craft descriptions clear and traceable to reliable sources.
- Distinguish a UNESCO inscription from the proof of an individual maker, workshop, object's origin or product.
- Label research regions as research targets, never as confirmed suppliers.
- Record when source links were reviewed and correct outdated descriptions rather than silently presenting them as current.

### Stage 3 — optional producer or commercial functions (not part of this release)
Only consider this stage if the owner later chooses to develop it. Before collecting personal data, determine the legal operating form and responsible controller, publish the Atlas-specific privacy notice and retention/deletion process, and verify security and contact details. Supplier verification, product evidence, shipping, returns, seller authority and payment-provider checks are separate prerequisites. Keep all routes closed until those gates are met.

## Immediate next work

1. Finish the simple public homepage, craft index and status page on this branch.
2. Verify all internal links, multilingual labels, counts and official source links.
3. Keep intake, accounts, cooperative applications, seller approvals and payments closed.
4. Review the branch and deployment checks before any public release; do not merge or publish without explicit release approval.

## Release rule

This branch is a planning artifact only. No production schema, Edge Function, public page, email, invitation, payment, seller approval, or public listing is changed by this document. Merge/deploy only after route tests, privacy/operator sign-off, and explicit release review.
