# Anatolian Atlas — Network Foundation & Launch Gates

**Snapshot date:** 2026-12-19  
**Status:** implementation plan on an isolated Git branch; not deployed to the public site.  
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

### Gate 1 — truthful public information (safe to prepare)
- Explain the network as a developing producer/craft discovery and trade initiative.
- Separate maker interest, verified maker status, cooperative pilot application, legal membership, and seller approval.
- Never imply that the project is a registered German cooperative (eG), has statutory members, or can currently accept payments unless independently verified.

### Gate 2 — lawful intake (currently blocked)
Before enabling any public form, verify and document:
1. Named legal/operator entity and responsible contact.
2. Atlas-specific privacy notice, lawful basis, retention and deletion process.
3. Data-controller contact and processor arrangements.
4. Consent wording and confirmation-email / redirect behaviour.
5. Abuse protection and secure server-side handling.

Until these are verified, keep maker intake and seller application closed. Do not collect personal data as a workaround.

### Gate 3 — first genuine producer
- Obtain a voluntary application through an approved channel.
- Verify identity and producer evidence manually.
- Update the existing maker record only after evidence review and record the evidence reference.
- Publish a maker profile only with explicit publication permission.

### Gate 4 — real catalog
- Verify each product's maker, provenance, description, images, availability, price, shipping, returns and seller authority.
- Keep products in review until all required evidence is present.
- Do not enable checkout or affiliate links based on research-only records.

### Gate 5 — trade and cooperative pilot
- Keep seller KYB, EU operator, merchant contract, payment provider, returns and shipping gates fail-closed.
- Keep cooperative pilot distinct from legal cooperative membership.
- Do not open governance voting until the membership verification rules and minimum participant threshold are met.
- Do not record distributions or income without independently verified provider events.

## Immediate next work

1. Reconcile the public German/English pages and Edge Function routes against the actual disabled/enabled state.
2. Verify privacy/operator prerequisites and identify exact blockers without collecting applicant data.
3. Prepare a small, evidence-based producer onboarding workflow using the existing tables.
4. Run read-only endpoint and RLS checks before any public release.
5. Only then propose a narrowly scoped production change for explicit review.

## Release rule

This branch is a planning artifact only. No production schema, Edge Function, public page, email, invitation, payment, seller approval, or public listing is changed by this document. Merge/deploy only after route tests, privacy/operator sign-off, and explicit release review.
