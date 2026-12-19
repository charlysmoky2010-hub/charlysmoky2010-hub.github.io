# Anatolian Atlas — Intake Safety Reconciliation

**Checked:** 2026-12-19  
**Scope:** read-only inspection of GitHub `main`, isolated branch `atlas-network-foundation-20261219`, Supabase Edge Function `anatolian-atlas-store`, and public table metadata.  
**Status:** verified discrepancy; proposed remediation is NOT deployed.

## Verified findings

1. The Edge Function's legacy `action=interest` handler (`aaReceive`) accepts POSTed maker/buyer form data and writes name, email, city/region, craft/product interest, consent flag and related metadata to `public.aa_leads`. It applies basic field validation, an origin check when Origin is present, a honeypot and a per-email hourly duplicate limit. It does not itself enforce the newer Atlas-specific privacy/operator approval gate.
2. The newer `action=seller_interest` handler is explicitly fail-closed: `intakeOpen=false`; it returns HTTP 423 and `personal_data_collected:false` before processing application data. Its stated reason is that the Atlas-specific privacy notice and legal operator are not verified.
3. `action=trade_status` reports `partner_application_enabled:false`, `live_checkout_enabled:false`, and `provider_order_ingestion_enabled:false`.
4. The cooperative portal is a separate authenticated workflow. Its `coop_apply` route requires a verified Supabase session and explicit application consent. It must not be presented as a public maker-interest form or legal eG membership.
5. The older `COOPERATIVE_OS.md` claims the legacy maker-interest form operates. That statement is incomplete relative to the newer compliance gate and must be treated as stale until reconciled.
6. The `aa_leads` table has RLS enabled, zero RLS policies, and the inspected table grants show privileges for `postgres` and `service_role` only; no direct `anon` or `authenticated` table grants were returned. This is a useful access boundary, but does not stop the Edge Function's service-role handler from writing records.\n7. Existing database structures should be reused: `aa_leads`, `aa_makers`, `aa_products`, `atlas_trade_sellers`, `atlas_trade_candidate_products`, and the cooperative pilot tables. No duplicate applicant, maker, seller, product or order system is warranted.

## Safest immediate operating decision

- Do not direct new people to the legacy `action=interest` form until the operator confirms the controller identity, Atlas-specific privacy notice, lawful basis, retention/deletion process, contact details, processor arrangements and consent language.
- Keep `seller_interest` closed, checkout closed, provider order ingestion closed, seller approvals manual, and cooperative membership/voting gates unchanged.
- Do not collect test names, emails or fabricated producer records. Do not send invitations or emails.
- Keep the existing public portal read-only for discovery/status, and clearly label maker/seller intake as temporarily unavailable pending legal/privacy verification.

## Proposed implementation sequence (branch only until separately reviewed)

1. **Legal/operator record:** identify the responsible legal person/entity and contact; confirm the correct controller/processor roles.
2. **Privacy artefacts:** publish Atlas-specific privacy notice, retention/deletion procedure, lawful basis, consent text, and processor list. Obtain qualified review where needed.
3. **Single intake gate:** introduce one server-side configuration gate used by every personal-data intake route, including legacy `interest` and newer `seller_interest`. Default must be closed. Never rely only on hiding a browser form.
4. **Route alignment:** ensure German, English and Turkish pages describe the same status and route to the same approved endpoint. If closed, show a non-collecting information page with no name/email fields.
5. **Security verification:** inspect RLS and grants for `aa_leads`; confirm anonymous clients cannot directly read or write the table; verify server-side credentials are never exposed. Add abuse controls and a clear deletion workflow.
6. **Controlled test:** use a dedicated synthetic test environment only if one is available and isolated from production. No fake records in production.
7. **Release:** deploy only after legal/privacy sign-off, route tests, RLS review, and explicit production-release approval. Verify live GET/POST responses and database deltas after deployment.

## Not done

- No production database, Edge Function, public page, deployment, form, seller record, maker record, payment flow or email was changed.
- No applicant personal data was submitted or created.
- This document is an evidence-based remediation plan, not legal advice or proof of GDPR compliance.

## Release blockers

- Named legal operator/controller and contact: **EKSİK / not verified**
- Atlas-specific privacy notice and retention/deletion process: **EKSİK / not verified**
- RLS/grants audit for `aa_leads`: **DOĞRULANDI** — RLS enabled, zero policies, grants observed only for postgres/service_role; service-role Edge Function remains a privileged intake path and must be gated.
- All public routes reconciled and tested: **EKSİK**
- Production release approval after review: **ONAY BEKLİYOR**
