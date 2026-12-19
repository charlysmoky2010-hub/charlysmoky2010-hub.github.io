# Ebruli — Payment Truth Audit

**Checked:** 2026-12-19  
**Scope:** read-only Stripe live-account checks and public Ebruli page inspection.  
**Status:** EKSİK — no live checkout currently verified. Working-branch correction completed; production page remains unchanged until reviewed deployment.

## Findings

1. The public page at `https://charlysmoky2010-hub.github.io/projects/ebruli/` was readable during this review. It displayed "Secure Stripe checkout is active" and three purchase/booking calls to action.
2. The connected Stripe account's live-mode `GET /v1/payment_links?active=true` returned an empty list: **0 active payment links**.
3. Each of the three exact payment-link IDs recorded for Ebruli was retrieved individually. All three returned `active=false`:
   - Digital Art Pack, reference EUR 19 — inactive.
   - Online Ebru Workshop, reference EUR 49 — inactive.
   - Custom Digital Ebru, reference EUR 79 — inactive.
4. The inactive-message metadata confirms the reasons recorded for the links: the digital pack was removed because a complete verified 12-work delivery bundle was not found; the workshop offer is paused; the custom commission was removed during financial-truth cleanup.
5. The public page's non-binding commission request route is documented in `projects/ebruli/README.md`, but a read-only fetch of `https://vlgibwclecuhnnrgycnx.supabase.co/functions/v1/ebruli-store?locale=en` returned HTTP 402 in this check. It is not treated as a verified working intake route.
6. No payment, Stripe setting, price, product, account, customer, order or checkout was changed during this audit.

## Branch correction

On branch `atlas-network-foundation-20261219`:
- Removed the three inactive Stripe checkout URLs from the Ebruli page.
- Replaced purchase and booking anchors with non-clickable "checkout paused" labels.
- Replaced the active-checkout claim with a transparent paused-payment notice.
- Marked displayed prices as reference-only, not active prices.
- Updated the Ebruli assistant's product/payment answers so it does not claim that checkout works.
- Removed the fake "thank you, your order was received" query-parameter banner and replaced it with a persistent payment-paused notice.

## Remaining work

- [ ] Review and merge the branch only after the full ecosystem page changes are accepted.
- [ ] Confirm legal/operator, tax, consumer and benefit-reporting requirements before any new sales route is activated.
- [ ] For each real offer, assemble the actual deliverable, rights/licence, fulfilment method, refund/cancellation terms and merchant details.
- [ ] Create or reactivate only a specific reviewed Stripe payment link after the product is genuinely ready and the owner explicitly approves.
- [ ] Independently test the final checkout and delivery before any page says it is available.

**Important:** The page correction is in the GitHub working branch only. The current public deployment still reflects the old main-branch version until a reviewed release occurs.
