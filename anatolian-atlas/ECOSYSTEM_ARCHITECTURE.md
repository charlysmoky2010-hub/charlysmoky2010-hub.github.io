# Anatolian Atlas — Connected Creative Ecosystem

**Snapshot:** 2026-12-19  
**Status:** architecture and branch implementation in progress; not a public launch approval.

## The purpose

Anatolian Atlas is not a single product, a small digital shop, or a seller directory. It is an independent cultural and creative venture whose purpose is to introduce Türkiye's culture, art, traditional knowledge, crafts and human creativity to the world — while building sustainable work and income for its founder.

The founder's position is not limited to "selling a PDF". The connected roles are:

- Ebru artist and maker: create and document original work.
- Cultural storyteller and publisher: research, interpret and communicate cultural knowledge.
- Curator and creative producer: shape exhibitions, workshops, editorial projects and collaborations.
- Entrepreneur and host: build paid offers, public experiences and fair partnerships around the work.

The project can become a connected platform while every project retains its own identity and evidence boundary.

## The four connected public-facing worlds

### 1. Anatolian Atlas — the cultural publication and research platform

**Role:** Introduce Türkiye's cultural landscapes, arts, crafts, materials, techniques, makers and regional stories to an international audience.

Core work:
- A free, sourced cultural atlas.
- Multilingual articles, craft dossiers, visual stories and research editions.
- Carefully attributed stories about artisans and workshops, with permission.
- Editorial research, cultural content production, translation and commissioned storytelling.
- Later, fair collaborations with named, individually verified makers and organisations.

The Atlas is the knowledge and storytelling layer. A craft record is not a seller approval or a product listing.

### 2. Ebruli — Su Lalesi — the artist's studio and living archive

**Role:** Preserve and present the founder's own Ebru practice and creative identity.

Existing repository evidence:
- An original-work and process archive is described in the Ebruli project.
- A browser-based digital Ebru studio lets visitors experiment with colour and pattern.
- A multilingual guide/assistant is part of the project.
- A real artist-facing page exists at [Ebruli — Su Lalesi](https://charlysmoky2010-hub.github.io/projects/ebruli/).

Commercial truth found during this review:
- The public Ebruli page currently says Stripe checkout is active and displays three payment buttons.
- The Stripe account connected in this session returned **zero active payment links**.
- The three exact Stripe links embedded in the Ebruli page were retrieved individually and each returned `active=false`.
- Therefore the visible "secure checkout active" claim and purchase buttons were inaccurate. The working branch has now removed all three inactive checkout links, replaced them with non-clickable paused labels, marked the reference prices as not for sale, and corrected the artist assistant's answers. The current public deployment remains unchanged until a reviewed release.
- A non-binding commission inquiry route is mentioned in project documentation, but its public Edge Function fetch returned HTTP 402 in this check. Do not rely on that route until it is independently working and tested.

The Ebruli studio must remain distinct from the Atlas publication platform. The Atlas may introduce the artist and link to the studio; it must not take over the studio's artwork, rights or order records.

### 3. Ebru Kafe — a travelling cultural experience

**Role:** Turn Ebru from a page visitors read into an experience people can encounter.

The concept under development is a mobile / travelling Ebru Kafe format: a portable creative setting that can travel to cultural centres, libraries, museums, festivals, schools/adult-learning settings and community spaces where suitable.

Possible programme modules, subject to the founder's delivery capacity and the host's conditions:
- A live Ebru demonstration and conversation about water, colour, patience and form.
- Small-group guided Ebru practice.
- A cultural table that connects Ebru to materials, craft histories and visual traditions.
- A documented exhibition or pop-up studio.
- A co-designed cultural day with a host organisation.

This is a concept, not a confirmed operating café, food business, venue, tour, event or booking offer. No dates, locations, prices, hosts or partners should be invented. If drinks/food are ever served, that is a separate operational and regulatory question, not assumed by this cultural programme description.

### 4. Film, video and public storytelling

**Role:** Carry the Atlas and Ebruli stories beyond the website through the founder's own video channel and other media.

A repeatable editorial format can draw from:
- A short visual story about a material, technique, object or region.
- The artist's own process: from water and pigment to the finished Ebru work.
- A maker story only after direct permission and source verification.
- A cultural explainer using the Atlas's sourced research.
- A field diary from an Ebru Kafe visit or hosted event, only when such a visit has actually happened.

Every video should connect to a real page, work or research record. Do not make unrelated AI demos, invented makers or generic viral content and call them Anatolian Atlas films.

## How the worlds reinforce one another

1. **Research → story:** Atlas research gives video, publications and exhibitions trustworthy context.
2. **Story → audience:** video and social storytelling bring people to the free Atlas and artist archive.
3. **Artist practice → experience:** Ebruli's real archive, studio and teaching practice give Ebru Kafe a genuine artistic source.
4. **Experience → partnership:** hosted workshops and cultural programmes create relationships with institutions and communities.
5. **Paid work → livelihood:** original art, commissions, workshops, editorial services, exhibitions, research and digital editions generate earned income when real work is contracted and delivered.
6. **Fair network → shared value:** verified makers may later be included through transparent permission, attribution, pricing and contracts.

## Income architecture — not a donation-first model

The intended income sources are distinct and should be tracked separately:

| Revenue line | What the buyer/host receives | Responsible project surface |
|---|---|---|
| Original Ebru artwork / commissioned composition | A specifically described artwork, licence and delivery agreement | Ebruli |
| Ebru learning session / hosted workshop | A real, scoped session with confirmed teacher, date, place, capacity and materials | Ebruli / Ebru Kafe |
| Cultural editorial/research commission | A defined dossier, article, translation, exhibition text or cultural story | Anatolian Atlas |
| Digital cultural publications | A complete, quality-checked publication with clear rights and file delivery | Anatolian Atlas |
| Exhibition / cultural programme | A contracted curatorial, demonstration or programme service | Atlas + Ebruli + host |
| Future maker collaboration | A fair written agreement with a verified maker and clear rights, payment and fulfilment | Anatolian Atlas |

Voluntary support may exist as a separate, optional channel, but it is not the business model and must never be confused with a purchase, donation receipt, investment or guaranteed return.

## One coherent visitor journey

- Discover: a video, cultural story, exhibition or referral.
- Explore: the free Atlas article or the real Ebruli artist archive.
- Participate: an actual public programme, hosted session or digital studio.
- Commission or contract: a clear paid scope with price, rights, delivery and cancellation terms.
- Return: follow-up stories, future programmes and new research.

No false scarcity, fake sales counters, fabricated testimonials, invented partners or automatic "buy now" claims.

## Immediate implementation sequence

### Phase A — truth and connection
- Correct the Ebruli page's false active-checkout claims.
- Add a dedicated Ebru Kafe concept page to the Atlas branch.
- Add visible links between the free Atlas, Ebruli artist studio and Ebru Kafe concept.
- Keep the artist studio and cultural publication identities distinct.

### Phase B — the founder's actual portfolio
- Audit the real Ebru photographs and videos already held in the repository.
- Record creator, date, medium, dimensions, process and rights before offering any work.
- Build a small, accurate selected-works page rather than an anonymous product catalogue.
- State the artist's practice and curatorial/editorial services in a coherent portfolio.

### Phase C — paid programme design
- Scope a real original-art commission, a workshop and a cultural research/editorial service.
- Define buyer, deliverable, time, materials, rights, price and capacity for each.
- Do not advertise a date, price or delivery promise until the founder can fulfil it.
- Create a host-facing Ebru Kafe programme brief for institutions and venues.

### Phase D — audience and partnerships
- Build an editorial calendar that joins Atlas research, the artist's process and video.
- Prepare institution-facing introductions for cultural centres, museums, libraries, festivals and adult-learning providers.
- Contact no one and send no applications until the founder explicitly approves the actual outreach.

## Non-negotiable boundaries

- No merge, production deployment, external email, partner application, paid promotion or payment activation without explicit approval.
- No local Mac development; the operating model remains cloud-first.
- No fabricated authorship, maker, workshop, event, partner, sale or income claim.
- No checkout page that points to an inactive payment link.
- No third-party artwork or maker story without documented rights/permission.
- No personal-data collection until the responsible operator, lawful basis, privacy information, retention/deletion and security are verified.
- German business/tax and benefit-reporting questions govern when money may be accepted, not whether the cultural and artistic work can be developed.

## Current proof and blockers

**Verified now**
- Atlas branch contains a 14-record craft index grouped into 11 families and linked UNESCO references.
- Ebruli has a public artist-facing page, original archive imagery references, an interactive digital studio and a multilingual assistant.
- Ebru Kafe has an established project concept from the founder's previous direction; this repository did not yet contain a dedicated public project page.
- Ebruli's three payment links embedded in the public page are inactive; the connected Stripe account showed zero active payment links.

**Still open**
- Ebruli page correction must be deployed after review.
- Ebru Kafe has no confirmed itinerary, dates, venue, host, price or booking system.
- Ebru work/image rights and full portfolio metadata need owner confirmation.
- The exact paid-service scopes and legal/tax framework need confirmation before money is accepted.

**This document is an operating blueprint, not a claim that the above offers are already available.**
