# Anatolian Atlas — Intake Safety Reconciliation

**Checked:** 2026-12-19  
**Scope:** read-only inspection of GitHub `main`, isolated branch `atlas-network-foundation-20261219`, Supabase Edge Function `anatolian-atlas-store`, and public table metadata.  
**Status:** founder has identified themself as project owner; legal operating form and public contact are not yet documented. Live Edge Function safety hotfix remains active (version 21); static-site simplification is isolated on this branch and is NOT published.

## Verified findings

1. The Edge Function's legacy `action=interest` handler (`aaReceive`) accepts POSTed maker/buyer form data and writes name, email, city/region, craft/product interest, consent flag and related metadata to `public.aa_leads`. It applies basic field validation, an origin check when Origin is present, a honeypot and a per-email hourly duplicate limit. It does not itself enforce the newer Atlas-specific privacy/operator approval gate.
2. The newer `action=seller_interest` handler is explicitly fail-closed: `intakeOpen=false`; it returns HTTP 423 and `personal_data_collected:false` before processing application data. Its stated reason is that the Atlas-specific privacy notice and legal operator are not verified.
3. `action=trade_status` reports `partner_application_enabled:false`, `live_checkout_enabled:false`, and `provider_order_ingestion_enabled:false`.
4. The cooperative portal is a separate authenticated workflow. Its `coop_apply` route requires a verified Supabase session and explicit application consent. It must not be presented as a public maker-interest form or legal eG membership.
5. The older `COOPERATIVE_OS.md` claims the legacy maker-interest form operates. That statement is incomplete relative to the newer compliance gate and must be treated as stale until reconciled.
6. The `aa_leads` table has RLS enabled, zero RLS policies, and the inspected table grants show privileges for `postgres` and `service_role` only; no direct `anon` or `authenticated` table grants were returned. This is a useful access boundary, but does not stop the Edge Function's service-role handler from writing records.\n7. Existing database structures should be reused: `aa_leads`, `aa_makers`, `aa_products`, `atlas_trade_sellers`, `atlas_trade_candidate_products`, and the cooperative pilot tables. No duplicate applicant, maker, seller, product or order system is warranted.

## Safest immediate operating decision

- The founder has identified themself as project owner. Before any personal-data intake, document the legal operating form, determine the responsible data-controller role, and prepare the Atlas-specific privacy notice, lawful basis, retention/deletion process, public contact details, processor arrangements and consent language.
- Keep `seller_interest` closed, checkout closed, provider order ingestion closed, seller approvals manual, and cooperative membership/voting gates unchanged.
- Do not collect test names, emails or fabricated producer records. Do not send invitations or emails.
- Keep the existing public portal read-only for discovery/status, and clearly label maker/seller intake as temporarily unavailable pending legal/privacy verification.

## Safety hotfix deployed on 2026-12-19

- **Edge Function version 19:** legacy `POST ?action=interest` now returns HTTP 423 with localized pause text before parsing form data. No name, email, city or craft fields are read or inserted through this route.
- **Edge Function version 20:** the live dynamic portal no longer renders the old personal-data form. It displays a localized applications-paused notice instead.
- **Edge Function version 21:** authenticated `POST ?action=coop_apply` now returns HTTP 423 before parsing applicant data. The public cooperative status response now identifies the first step as paused pending privacy/operator verification.
- The newer `seller_interest` route remains fail-closed with `intakeOpen=false`.
- Deployment metadata confirms Edge Function `anatolian-atlas-store` is ACTIVE at version 21. The function's existing `verify_jwt=false` setting was preserved; routes enforce their own checks.
- No database schema or records were changed. No applicant data, test records, seller approvals, emails or payments were created.
- GitHub branch `atlas-network-foundation-20261219` now contains a multilingual, non-collecting status page and updated English/German homepage and cooperative pages. It also removes the new-account sign-up UI and producer-application form from those branch pages. **These static-page edits have not been merged or published.**
- A draft review request is open as [PR #18](https://github.com/charlysmoky2010-hub/charlysmoky2010-hub.github.io/pull/18). It is deliberately unmerged; GitHub reported mergeability as not yet confirmed.
- External live-page fetch verification returned HTTP 402 from the fetch service, so an independent browser-level GET/POST test could not be completed in this pass. Do not claim end-to-end live HTTP testing.

## Proposed implementation sequence (branch only until separately reviewed)

1. **Legal/operator record:** record the founder's owner decision; determine the appropriate legal operating form, public contact and controller/processor roles before collecting personal data.
2. **Privacy artefacts:** publish Atlas-specific privacy notice, retention/deletion procedure, lawful basis, consent text, and processor list. Obtain qualified review where needed.
3. **Single intake gate:** introduce one server-side configuration gate used by every personal-data intake route, including legacy `interest` and newer `seller_interest`. Default must be closed. Never rely only on hiding a browser form.
4. **Route alignment:** ensure German, English and Turkish pages describe the same status and route to the same approved endpoint. If closed, show a non-collecting information page with no name/email fields.
5. **Security verification:** inspect RLS and grants for `aa_leads`; confirm anonymous clients cannot directly read or write the table; verify server-side credentials are never exposed. Add abuse controls and a clear deletion workflow.
6. **Controlled test:** use a dedicated synthetic test environment only if one is available and isolated from production. No fake records in production.
7. **Release:** deploy only after legal/privacy sign-off, route tests, RLS review, and explicit production-release approval. Verify live GET/POST responses and database deltas after deployment.

## Not done

- Production Edge Function changed only to fail closed for legacy public intake, authenticated cooperative applications, and to remove the dynamic portal's personal-data form. No production database, static GitHub Pages deployment, seller record, maker record, payment flow or email was changed.
- No applicant personal data was submitted or created during this work.
- This document is an evidence-based remediation plan, not legal advice or proof of GDPR compliance.

## Release blockers

- Project founder/owner: **DOĞRULANDI** by the founder's own instruction. Legal operating form, public contact and formal controller/processor roles: **EKSİK / not verified**
- Atlas-specific privacy notice and retention/deletion process: **EKSİK / not verified**
- RLS/grants audit for `aa_leads`: **DOĞRULANDI** — RLS enabled, zero policies, grants observed only for postgres/service_role; service-role Edge Function remains a privileged intake path and must be gated.
- Static public pages reconciled and browser-tested: **EKSİK** — edits exist on isolated branch only; merge/release and end-to-end verification remain outstanding.
- Production release approval after review: **ONAY BEKLİYOR**


## Founder-support and collaboration model added on 2026-12-19

- The founder has clarified that the Atlas is an ordinary founder-led entrepreneurial and collaboration project, not a charity or a tax-deductible donation campaign.
- A multilingual informational page `support.html` describes two intended purposes: support for the founder's working time and support for Atlas project costs. It also describes future collaboration in research, licensed content, translation and clearly scoped joint work.
- The support page states that support confers no shares, voting rights, repayment, profit share or financial return; it does not promise a charitable donation receipt.
- The page is informational only: no payment processor, payment button, application form or personal-data collection is active.
- Separate recording of founder support and Atlas project expenses is a prerequisite before any payment route is activated.
- The homepage now links to the support and collaboration page. README and launch plan were aligned with this model.
- Payment activation remains blocked until the legal operating form, tax classification, social-benefit reporting requirements and separate records are clarified. The label used publicly does not determine the legal or benefits treatment of a payment.
