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

### Stage 2 — editorial quality, founder support and collaboration (information only)
- Keep the craft descriptions clear and traceable to reliable sources.
- Distinguish a UNESCO inscription from the proof of an individual maker, workshop, object's origin or product.
- Label research regions as research targets, never as confirmed suppliers.
- Record when source links were reviewed and correct outdated descriptions rather than silently presenting them as current.
- Explain the project as an independent founder-led cultural and digital research venture — not as a charity, registered cooperative or investment offer.
- Show two intended, separately recorded support purposes: the founder's work/time and Atlas project costs.
- Provide transparent rules: voluntary support, no shares, voting rights, repayment, profit share, financial return or charitable tax receipt; no fabricated impact or revenue claims.
- Offer collaboration as a future path for documented sources, licensed images, translation, research and clearly scoped joint work.
- State the founder's livelihood objective plainly: build an independent creative business from presenting Türkiye's culture, art and craftsmanship to the world.
- Develop earned-income streams in a sensible order: (1) the founder's own Ebru/artworks and authorised prints; (2) digital craft/culture guides and research editions; (3) paid editorial, research, exhibition and workshop services; (4) future fair, contract-based collaboration with individually verified makers.
- Keep the public cultural index free. Distinguish paid products/services from voluntary founder/project support; never disguise a sale as a donation or vice versa.
- The support page is informational only. No payment links, data-collection forms or new intake paths are active.

### Stage 3 — payment activation (not part of this release)
Only activate payments after documenting the legal operating form, tax classification, accounting treatment, benefit-reporting requirements and the separation of founder support from Atlas project expenses. The actual payment agreement and any reward or service must be clear before money is accepted. Do not describe payments as tax-deductible donations or investments. Keep all payment links disabled until the owner has reviewed and approved the setup.

### Stage 4 — optional producer or marketplace functions (not part of this release)
Only consider this stage if the owner later chooses to develop it. Before collecting personal data, determine the legal operating form and responsible controller, publish the Atlas-specific privacy notice and retention/deletion process, and verify security and contact details. Supplier verification, product evidence, shipping, returns, seller authority and payment-provider checks are separate prerequisites. Keep all routes closed until those gates are met.

## Immediate next work — connected ecosystem

1. **Connect the three public worlds:** Anatolian Atlas (cultural research and publication), Ebruli — Su Lalesi (the artist's archive and studio), and Ebru Kafe (travelling cultural-experience concept). Keep their identities and data boundaries separate.
2. **Correct public truth:** the Ebruli page used to claim checkout was active even though the connected Stripe account showed zero active payment links. The working branch now pauses all three old checkout buttons and corrects the assistant responses. Production still requires reviewed release.
3. **Build the artist portfolio from evidence:** inspect existing Ebru photographs and videos; document authorship, date, medium, dimensions, process and rights before describing any work as available for sale or licensing.
4. **Design a balanced offer portfolio:** original artworks and commissions; hosted Ebru learning sessions; cultural research/editorial services; digital cultural publications; exhibitions and institutional programmes. Each offer needs a buyer/host, real deliverable, capacity, rights, timeline and terms.
5. **Develop Ebru Kafe as a host-ready programme:** prepare a demonstration/workshop/pop-up format and host-facing brief, without inventing dates, prices, partner venues or bookings.
6. **Create a real storytelling pipeline:** connect Atlas research, the artist's practice and future field visits to the founder's video/publication channels; no unrelated AI demos or fabricated maker stories.
7. Keep intake, accounts, seller approvals, payments and checkout closed until legal, privacy, rights, fulfilment and merchant gates are satisfied.
8. Review the branch and deployment checks before any public release; do not merge or publish without explicit release approval. No local Mac development.


## Release rule

This branch is a planning artifact only. No production schema, Edge Function, public page, email, invitation, payment, seller approval, or public listing is changed by this document. Merge/deploy only after route tests, privacy/operator sign-off, and explicit release review.
