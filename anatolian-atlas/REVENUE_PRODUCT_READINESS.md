# Anatolian Atlas — Revenue Product Readiness

**Checked:** 2026-12-19  
**Branch:** `atlas-network-foundation-20261219`  
**Status:** EKSİK — no product is verified as ready for paid release. This is a working record only; it does not authorize checkout, publication, payment collection or PR merge.

## Executive finding

There are two distinct potential creative assets in the repository. They must not be conflated:

1. **2026 Ebru image set:** 13 WebP image files exist under `assets/ebru-2026/`. The repository does not establish, in the inspected records, the creator, ownership, titles, materials, dimensions, provenance, image permissions, or whether each file is a photograph of a physical Ebru work. Do not attribute, sell, license, or publish them as verified founder-owned works until these facts are confirmed.
2. **INK & WATER — Edition 02:** an existing digital-workbook landing page describes 26 printable pages in each of A4 and US Letter, 12 guided drawing/composition exercises and six original vector pattern plates. Its own disclosure says it is inspired by Turkish Ebru, Japanese Suminagashi and Spanish papel de aguas; it is not handmade Ebru and not a traditional technique course.

These are different offers. INK & WATER is a digitally composed art-journaling workbook, not handmade Turkish Ebru and not a traditional technique course.

## 1. Ebru image inventory — metadata and rights unresolved

Files present in the branch:

| File | Current evidence status |
|---|---|
| `assets/ebru-2026/IMG_7882.webp` | File exists; creator, rights and artwork metadata not documented |
| `assets/ebru-2026/IMG_7883.webp` | File exists; creator, rights and artwork metadata not documented |
| `assets/ebru-2026/IMG_7886.webp` | File exists; creator, rights and artwork metadata not documented |
| `assets/ebru-2026/IMG_7887.webp` | File exists; creator, rights and artwork metadata not documented |
| `assets/ebru-2026/IMG_7889.webp` | File exists; creator, rights and artwork metadata not documented |
| `assets/ebru-2026/IMG_7890.webp` | File exists; creator, rights and artwork metadata not documented |
| `assets/ebru-2026/IMG_7891.webp` | File exists; creator, rights and artwork metadata not documented |
| `assets/ebru-2026/IMG_7893.webp` | File exists; creator, rights and artwork metadata not documented |
| `assets/ebru-2026/IMG_7894.webp` | File exists; creator, rights and artwork metadata not documented |
| `assets/ebru-2026/IMG_7896.webp` | File exists; creator, rights and artwork metadata not documented |
| `assets/ebru-2026/IMG_7898.webp` | File exists; creator, rights and artwork metadata not documented |
| `assets/ebru-2026/IMG_7899.webp` | File exists; creator, rights and artwork metadata not documented |
| `assets/ebru-2026/IMG_7902.webp` | File exists; creator, rights and artwork metadata not documented |

Before any image is offered publicly or commercially, record for each work: confirmed creator/rights holder, title (or an owner-approved descriptive title), year, medium and technique, original dimensions, whether the image depicts the physical original or a digital work, image-editing history, permitted uses, and the intended offer (original, print, licence or portfolio-only). Leave unknown values explicitly unknown.

## 2. INK & WATER — Edition 02

### What is present

- Landing page: `anatolian-atlas/ink-water.html`.
- Free warm-up exercise page: `anatolian-atlas/free-wave-exercise.html`.
- Display-only fail-closed sales gate: `anatolian-atlas/ink-water-sales-gate.js`.
- Release metadata: `anatolian-atlas/ink-water-release.json`.
- Proposed display price: **€8.90**. This is a proposal in the existing page, not a confirmed final price.
- Two 26-page PDF editions have now been generated in this conversation: A4 and US Letter.
- Each edition has 12 guided drawing exercises, six original digitally composed vector pattern plates, introductory/context pages, colour vocabulary, palette work, reflection space and proposed personal-use terms.
- Both PDFs were rendered for visual inspection. A4 and US Letter versions each contain exactly 26 pages.
- Detailed production checks and SHA-256 fingerprints are recorded in [INK_WATER_EDITION02_QA.md](INK_WATER_EDITION02_QA.md).

### What remains unverified

- The generated PDF files are available as conversation downloads, but they have **not** been uploaded into the GitHub Pages branch or attached to the Ko-fi product.
- The six plates are original digitally composed vector graphics for this workbook. They are not photographs, scans or reproductions of handmade Ebru.
- The release JSON remains deliberately fail-closed:
  - `state = prelaunch`
  - `checkout_url = null`
  - `owner_release_approved = false`
  - `verified_paid_fulfillment = false`
  - `verified_product_rights = false`
  - `verified_merchant_compliance = false`
- The proposed personal-use licence still requires the owner's confirmation and alignment with the seller's final terms.
- The decorative hero graphic on the product page is explicitly labelled as an illustration, not a preview of the actual workbook.
- The public Ko-fi page fetch did not expose a verifiable product card, checkout, or delivered file. Product listing and fulfilment remain unverified.

The JavaScript sales gate continues to fall back to the free worksheet; do not activate checkout until the release conditions are verified.

### Ko-fi public check

On 2026-12-19, the public Ko-fi profile and shop URLs were fetched read-only. The profile text was returned, but the shop extraction did not provide a verifiable product card, product URL, price, delivered file, or order evidence. This is **not proof that no listing exists**; the listing and fulfilment state remain unverified. Do not describe INK & WATER as available for sale until the exact listing and delivery have been checked.

## Storefront copy prepared

- Multilingual EN/DE/TR Ko-fi listing copy is prepared in [KO_FI_LISTING_DRAFT.md](KO_FI_LISTING_DRAFT.md). It is a draft only; no Ko-fi product has been created or updated.

## 3. Release checklist

- [ ] Confirm the creator and commercial rights for every Ebru image proposed for use.
- [ ] Inspect and select the actual Ebru works; assign accurate, owner-approved metadata.
- [ ] Decide whether the first offer is an original artwork, a print, a digital licence, or a portfolio/editorial service. Do not imply an original is for sale if only a photograph exists.
- [x] Generate both complete PDF files; each has 26 pages, 12 exercises and six vector pattern plates. PDFs were rendered for visual inspection and checked for page counts.
- [ ] Upload the exact A4 and US Letter files to the product host and verify download integrity.
- [ ] Verify the Ko-fi shop item, exact item URL, price, digital file attachment, delivery behaviour, refund/terms information and creator account configuration.
- [ ] Verify the merchant, creator rights, font and asset terms; retain the clear disclosure that the plates are digitally composed vector graphics, not handmade Ebru.
- [ ] Resolve the appropriate German operating/tax form and the founder's applicable benefit-reporting requirements before accepting revenue or voluntary support.
- [ ] Obtain explicit owner release approval before changing the release JSON to a live state or inserting a checkout URL.
- [ ] Perform a documented end-to-end test before public launch; do not fabricate an order or revenue record.

## 4. Recommended sequence

1. Build a verified catalogue of the 13 Ebru image files without publicly claiming ownership or sale rights.
2. Select one genuine work that can be described accurately and lawfully offered.
3. Upload and verify the completed INK & WATER PDF deliverables, confirm the proposed licence and merchant requirements, then retain the prelaunch gate until the owner authorizes release.
4. Only after content, rights, delivery, merchant and German compliance checks are complete should a real first offer be released.

## Germany — first-revenue compliance

A separate research gate records the official German benefit-reporting, freelance-versus-commercial classification, VAT, and DDG/Impressum checks required before the first payment: [GERMANY_REVENUE_COMPLIANCE_GATE.md](GERMANY_REVENUE_COMPLIANCE_GATE.md). This is an operational checklist, not an individual tax or legal ruling. The founder's benefit type remains unconfirmed, so payment activation stays blocked.

## Safety and scope

This file changes only the GitHub working branch. It does not change the live website, Supabase, Ko-fi settings, prices, payment links, accounts, seller intake, or customer data. No email, invitation, transaction or payment has been made.
