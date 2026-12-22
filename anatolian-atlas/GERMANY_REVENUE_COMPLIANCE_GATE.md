# Germany — First-Revenue Compliance Gate

**Checked:** 2026-12-19  
**Project:** Anatolian Atlas / INK & WATER  
**Status:** BLOCKING — do not accept payments, tips, product orders or other project income until the founder's actual benefit type, legal activity classification, tax setup and public information duties are clarified.

This is an operational issue list based on official sources. It is not individual tax, legal or social-benefit advice. The correct treatment depends on the founder's current benefit notice, the exact work performed, the sales channel and the business structure.

## 1. Identify the benefit route before income starts

### If receiving Arbeitslosengeld I (ALG I)

The Bundesagentur für Arbeit says a side activity must be registered with the Agentur für Arbeit in advance. The activity must remain **below 15 hours per calendar week**; at 15 hours or more, the person must deregister from unemployment. The general monthly allowance is **€165**, above which ALG I is reduced. See the [BA side-job guidance](https://www.arbeitsagentur.de/arbeitslos-arbeit-finden/arbeitslosengeld/das-muessen-sie-beachten/nebenjob-und-arbeitslosengeld).

For self-employment, the BA's official guidance to §155 SGB III describes a standard deduction of 30% of operating receipts for business expenses unless higher actual expenses are evidenced. The final calculation must be confirmed with the Agentur für Arbeit; do not treat the €165 figure as a guaranteed amount of money the founder can keep from every sales channel. See the [BA guidance to §155 SGB III](https://www.arbeitsagentur.de/datei/fachliche-weisung-sgb-iii-155-anrechnung-von-nebeneinkommen_ba042284.pdf).

### If receiving Grundsicherungsgeld (formerly Bürgergeld)

The Bundesagentur für Arbeit states that **Grundsicherungsgeld replaced Bürgergeld from 1 July 2026**. Anyone taking up work or self-employment must notify the Jobcenter promptly. See [BA: starting or taking up work](https://www.arbeitsagentur.de/grundsicherung/arbeit-finden/arbeit-aufnehmen).

Self-employment and freelance income can require the **Anlage EKS**. The BA's current EKS form requires a forecast at the start of the approval period and a final statement with evidence after the period. The normal approval period is generally six months; actual profit may differ from the forecast and can lead to later recalculation or repayment. See the [official EKS form](https://www.arbeitsagentur.de/datei/anlageeks_ba033540.pdf) and [official EKS completion notes](https://www.arbeitsagentur.de/datei/hinweis-selbstaendige_ba015224.pdf).

The Jobcenter generally considers money received as income and deducts permitted expenses/allowances according to the applicable rules. Do not assume gross sales, net profit and the amount counted by the Jobcenter are the same. See [BA: Grundsicherung income and assets](https://www.arbeitsagentur.de/grundsicherung/finanziell-absichern/voraussetzungen-einkommen-vermoegen) and [SGB II §11b](https://www.gesetze-im-internet.de/sgb_2/__11b.html).

### If no benefit is received, or another benefit is involved

The activity still needs a correct registration/tax classification. Other benefits can have different reporting rules. Obtain written confirmation from the responsible body before the first payment.

## 2. Decide whether the activity is freelance or commercial

Do not label the whole Atlas activity automatically as `freiberuflich` or `Gewerbe`.

The federal start-up portal says the distinction depends on the nature of the actual activity and that the Finanzamt and/or Gewerbeamt makes the final classification. See [BMWK: freelance profession or trade](https://www.existenzgruendungsportal.de/Redaktion/DE/So-gehts/Unternehmensanmeldung/wer-muss-was-der-feine-unterschied).

The Ministry's information on digital products and artistic work notes that original creative design can sometimes qualify as artistic freelance work, while self-marketing and running one's own online sales structure can be commercial. This is a fact-specific distinction, not a blanket rule for all digital downloads. See [BMWK information on selling digital products](https://www.existenzgruendungsportal.de/Redaktion/DE/BMWK-Infopool/Antworten/Gruendungsplanung/Freie-Berufe/kuenstl-publ-Taetig/Digitale-Produkte-verkaufen-freiberufliche-Taetigkeit). The page is guidance, not a binding ruling.

For Anatolian Atlas, keep these activities separately described until the Finanzamt has clarified the classification:
- the founder's own original artworks and any authorised reproductions;
- digital printable publications and workbooks;
- commissioned editorial, research, design or workshop services;
- future commercial sales or commissions involving third-party makers.

## 3. VAT / Kleinunternehmerregelung is not an all-tax exemption

The BMF describes the §19 UStG small-business VAT rules, effective from 1 January 2025, using a prior-year turnover threshold of **€25,000** and a current-year turnover threshold of **€100,000**, subject to the legal conditions and not having opted out. See the [BMF explanation of the §19 UStG change](https://www.bundesfinanzministerium.de/Content/DE/Downloads/BMF_Schreiben/Steuerarten/Umsatzsteuer/2024-12-09-voranmeldungs-vorauszahlungsverf-2025.pdf?__blob=publicationFile&v=3#page=2).

This is a VAT treatment only. It does not by itself remove income-tax duties, registration duties, record-keeping duties, benefit-reporting duties or other legal requirements. The founder's exact start date and turnover must be considered by the Finanzamt.

## 4. Public legal information / Impressum

Section 5 DDG requires providers of businesslike digital services normally offered for payment to make specific provider information permanently available and easy to reach. The statute includes the provider's name and address and an email address for direct electronic contact. See [DDG §5](https://www.gesetze-im-internet.de/ddg/__5.html).

Do not activate a commercial sales page until a lawful, usable and accurate Impressum/contact solution and any required privacy/consumer information have been reviewed. Do not invent a business address, legal form, tax number, VAT ID or registration.

## 5. Required decisions before first money

- [ ] Confirm the current benefit type from the latest official notice: ALG I, Grundsicherungsgeld, another benefit, or none.
- [ ] Ask the responsible Agentur für Arbeit / Jobcenter how the proposed activity, hours, receipts, expenses and any voluntary support must be reported; obtain the answer in writing where possible.
- [ ] Describe the proposed activity to the Finanzamt and ask for the correct freelance/commercial classification; obtain separate advice if the activity combines artistic work and direct online retail.
- [ ] Confirm whether a Gewerbeanmeldung is required and at what point.
- [ ] Complete the tax registration process and clarify VAT treatment, including whether §19 UStG is appropriate.
- [ ] Prepare a separate ledger for product sales, creator support, project support, business expenses and any payments to third-party makers. Do not merge support and sales into one category.
- [ ] Confirm DDG/Impressum, privacy, terms, digital delivery and consumer-rights information for the exact sales channel.
- [ ] Confirm the Ko-fi seller and file-delivery configuration; upload and test both PDFs only after the above.
- [ ] Obtain explicit owner release approval before changing the sales-gate JSON or enabling checkout.

## Current project decision

Keep `anatolian-atlas/ink-water-release.json` at `state = prelaunch`, with a null checkout URL and all owner, paid-fulfilment, product-rights and merchant-compliance flags false. This gate protects the founder while the product is prepared; it is not evidence that the business is already registered or compliant.
