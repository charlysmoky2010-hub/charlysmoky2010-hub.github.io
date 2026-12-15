-- Anatolian Atlas multi-craft taxonomy
-- Additive, private taxonomy schema. All family rows remain DRAFT.
-- Does not alter aa_objects, aa_products, aa_makers, orders, commissions,
-- inventory, verification status, seller records or checkout settings.
-- UNESCO records are attached only to the exact inscribed elements described
-- by their source pages; an inscription is not a maker/product/origin certificate.

BEGIN;

CREATE TABLE IF NOT EXISTS public.aa_craft_families (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  craft_key text NOT NULL UNIQUE,
  slug text NOT NULL UNIQUE,
  family_group_key text NOT NULL,
  name_tr text NOT NULL,
  name_en text NOT NULL,
  name_de text NOT NULL,
  description_tr text NOT NULL,
  description_en text NOT NULL,
  description_de text NOT NULL,
  status text NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft','published','archived')),
  source_snapshot date NOT NULL DEFAULT DATE '2026-12-15',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$')
);

CREATE TABLE IF NOT EXISTS public.aa_craft_family_terms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  craft_family_id uuid NOT NULL REFERENCES public.aa_craft_families(id) ON DELETE RESTRICT,
  term_type text NOT NULL CHECK (term_type IN ('technique','material')),
  term_key text NOT NULL,
  name_tr text NOT NULL,
  name_en text NOT NULL,
  name_de text NOT NULL,
  technique_id bigint NULL REFERENCES public.aa_techniques(id) ON DELETE RESTRICT,
  material_id bigint NULL REFERENCES public.aa_materials(id) ON DELETE RESTRICT,
  record_status text NOT NULL CHECK (record_status IN ('existing_database_record','proposed_taxonomy_term')),
  evidence_note text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (craft_family_id,term_type,term_key),
  CHECK (
    (term_type='technique' AND material_id IS NULL) OR
    (term_type='material' AND technique_id IS NULL)
  ),
  CHECK (
    (record_status='existing_database_record' AND
      ((term_type='technique' AND technique_id IS NOT NULL) OR
       (term_type='material' AND material_id IS NOT NULL)))
    OR
    (record_status='proposed_taxonomy_term' AND technique_id IS NULL AND material_id IS NULL)
  )
);

CREATE TABLE IF NOT EXISTS public.aa_craft_family_place_refs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  craft_family_id uuid NOT NULL REFERENCES public.aa_craft_families(id) ON DELETE RESTRICT,
  atlas_place_id bigint NULL REFERENCES public.aa_places(id) ON DELETE RESTRICT,
  region_label text NOT NULL,
  reference_kind text NOT NULL CHECK (reference_kind IN ('existing_place_record','research_focus')),
  evidence_status text NOT NULL DEFAULT 'not_assessed'
    CHECK (evidence_status IN ('not_assessed','source_checked','maker_confirmed','rejected')),
  evidence_note text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (craft_family_id,region_label,reference_kind)
);

CREATE TABLE IF NOT EXISTS public.aa_craft_family_objects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  craft_family_id uuid NOT NULL REFERENCES public.aa_craft_families(id) ON DELETE RESTRICT,
  object_id uuid NOT NULL REFERENCES public.aa_objects(id) ON DELETE RESTRICT,
  relationship_type text NOT NULL DEFAULT 'archive_record'
    CHECK (relationship_type IN ('archive_record','representative_work','study')),
  link_note text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (craft_family_id,object_id)
);

CREATE TABLE IF NOT EXISTS public.aa_craft_family_sources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  craft_family_id uuid NOT NULL REFERENCES public.aa_craft_families(id) ON DELETE RESTRICT,
  source_key text NOT NULL REFERENCES public.aa_research_sources(source_key) ON DELETE RESTRICT,
  evidence_scope text NOT NULL,
  recognition_year integer NOT NULL CHECK (recognition_year BETWEEN 2000 AND 2100),
  recognition_list text NOT NULL CHECK (recognition_list IN ('representative_list','urgent_safeguarding_list')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (craft_family_id,source_key)
);

CREATE INDEX IF NOT EXISTS aa_craft_family_terms_family_idx
  ON public.aa_craft_family_terms(craft_family_id,term_type);
CREATE INDEX IF NOT EXISTS aa_craft_family_places_family_idx
  ON public.aa_craft_family_place_refs(craft_family_id);
CREATE INDEX IF NOT EXISTS aa_craft_family_objects_family_idx
  ON public.aa_craft_family_objects(craft_family_id);
CREATE INDEX IF NOT EXISTS aa_craft_family_sources_family_idx
  ON public.aa_craft_family_sources(craft_family_id);

ALTER TABLE public.aa_craft_families ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.aa_craft_family_terms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.aa_craft_family_place_refs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.aa_craft_family_objects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.aa_craft_family_sources ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.aa_craft_families FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.aa_craft_family_terms FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.aa_craft_family_place_refs FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.aa_craft_family_objects FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.aa_craft_family_sources FROM PUBLIC, anon, authenticated;

GRANT ALL ON TABLE public.aa_craft_families TO service_role;
GRANT ALL ON TABLE public.aa_craft_family_terms TO service_role;
GRANT ALL ON TABLE public.aa_craft_family_place_refs TO service_role;
GRANT ALL ON TABLE public.aa_craft_family_objects TO service_role;
GRANT ALL ON TABLE public.aa_craft_family_sources TO service_role;

COMMENT ON TABLE public.aa_craft_families IS
  'Internal taxonomy of Anatolian craft families. New rows remain draft and imply no maker verification or commerce approval.';
COMMENT ON TABLE public.aa_craft_family_terms IS
  'Technique/material terms for craft families; proposed terms are not verified maker or product claims.';
COMMENT ON TABLE public.aa_craft_family_place_refs IS
  'Place references distinguish existing Atlas place rows from research focus; evidence status starts not_assessed.';
COMMENT ON TABLE public.aa_craft_family_objects IS
  'Non-commercial taxonomy links to existing archive objects; no object sale or verification states are changed.';
COMMENT ON TABLE public.aa_craft_family_sources IS
  'Primary heritage source references attached only to the exact element and scope described by each source.';

INSERT INTO public.aa_craft_families
(craft_key,slug,family_group_key,name_tr,name_en,name_de,description_tr,description_en,description_de,status,source_snapshot)
VALUES
('AA-C01', 'aa-c01', 'earth-fire', 'Çini ve seramik', 'Çini painting & ceramics', 'Çini-Malerei & Keramik', 'Kil, şekillendirme, desen, sır ve fırınlama bilgisini bir araya getiren yüzey ve nesne üretimi. Çiniyi genel seramik üretiminden ayıran adımlar ayrıca belgelenmeli.', 'Surface and object making that brings together clay, forming, pattern, glaze and firing. The specific çini process should be documented separately from general ceramics.', 'Oberflächen- und Objektgestaltung mit Ton, Formgebung, Muster, Glasur und Brand. Der spezifische Çini-Prozess ist getrennt von allgemeiner Keramik zu dokumentieren.', 'draft', '2026-12-15'),
('AA-C02', 'aa-c02', 'earth-fire', 'Çömlekçilik ve çark üretimi', 'Pottery & wheel throwing', 'Töpferei & Drehscheibenarbeit', 'Kil hazırlama, çarkta şekillendirme, kurutma ve pişirim aşamalarını kapsar. Avanos, Atlas''ın mevcut bölgesel kayıtlarından biridir.', 'Covers clay preparation, wheel forming, drying and firing. Avanos is one of the Atlas''s existing regional records.', 'Umfasst Tonaufbereitung, Formgebung auf der Drehscheibe, Trocknung und Brand. Avanos gehört zu den bereits erfassten Regionen des Atlas.', 'draft', '2026-12-15'),
('AA-C03', 'aa-c03', 'metal-jewellery', 'Bakırcılık ve el dövme', 'Copperwork & hand hammering', 'Kupferschmiedekunst & Treibarbeit', 'Bakırın dövülmesi, biçimlendirilmesi, kabartılması ve yüzeyinin işlenmesi. Gaziantep, Atlas veri tabanında kayıtlı bir bölgesel odaktır.', 'Copper is hammered, shaped, embossed and surface-finished. Gaziantep is an existing regional record in the Atlas database.', 'Kupfer wird gehämmert, geformt, getrieben und oberflächenbearbeitet. Gaziantep ist als Region im Atlas erfasst.', 'draft', '2026-12-15'),
('AA-C04', 'aa-c04', 'metal-jewellery', 'Telkari ve gümüş işçiliği', 'Telkari filigree & silversmithing', 'Telkari-Filigran & Silberschmiedekunst', 'İnce metal tellerin çekilmesi, bükülmesi, motif hâline getirilmesi ve birleştirilmesiyle oluşan kuyumculuk dalı. Telkari, genel gümüş işçiliğinin içinde kaybolmamalı; ayrı teknik olarak kataloglanmalı.', 'A jewellery practice in which fine metal wires are drawn, twisted, arranged into motifs and joined. Telkari should remain a distinct technique rather than disappearing inside the broader silversmithing category.', 'Ein Goldschmiedehandwerk, bei dem feine Metalldrähte gezogen, gedreht, zu Mustern gelegt und verbunden werden. Telkari sollte als eigene Technik und nicht nur unter Silberschmiedekunst geführt werden.', 'draft', '2026-12-15'),
('AA-C05', 'aa-c05', 'fibre-weaving', 'Halı, kilim ve düz dokuma', 'Carpets, kilims & flatweaves', 'Teppiche, Kilims & Flachgewebe', 'Atkı-çözgü, düğüm ve cicim, zili, sumak gibi farklı dokuma yapılarıyla gelişen tekstil üretimi. Atlas''ta el dokumacılığı, yün ve pamuk kayıtları ile Denizli ve Kütahya yerleri bulunuyor.', 'Textile making through warp and weft, knotting and structures such as cicim, zili and sumak. The Atlas already records hand weaving, wool, cotton, Denizli and Kütahya.', 'Textile Herstellung mit Kette und Schuss, Knüpfung und Strukturen wie Cicim, Zili und Sumak. Im Atlas sind Handweberei, Wolle, Baumwolle sowie Denizli und Kütahya erfasst.', 'draft', '2026-12-15'),
('AA-C06', 'aa-c06', 'fibre-weaving', 'İpek ve koza üretim zinciri', 'Silk & cocoon production chain', 'Seide & Kokonherstellung', 'İpekböcekçiliği, koza işleme, iplik çekimi, boyama ve dokumayı birbirine bağlayan üretim zinciri. Yalnızca kumaşa değil, hammadde ve süreç bilgisine de odaklanır.', 'A production chain connecting sericulture, cocoon processing, reeling, dyeing and weaving. It covers raw materials and process knowledge, not only finished textiles.', 'Eine Produktionskette aus Seidenraupenzucht, Kokonverarbeitung, Abhaspeln, Färben und Weben. Sie umfasst Rohstoffe und Prozesswissen, nicht nur fertige Textilien.', 'draft', '2026-12-15'),
('AA-C07', 'aa-c07', 'paper-book', 'Ebru ve kâğıt üzerinde mermerleme', 'Ebru & paper marbling', 'Ebru & Papiermarmorierung', 'Pigmentlerin su yüzeyinde desen oluşturması ve desenin kâğıda aktarılması. Atlas ile ilişkili EBRULI arşivinde özgün eser kayıtları bulunuyor; bu kayıtlar ticari ürün veya çoğaltma izni anlamına gelmiyor.', 'Pigments are arranged on a water surface and transferred to paper. The EBRULI archive connected to the Atlas contains original-work records; those records do not imply a commercial product or reproduction permission.', 'Pigmente werden auf einer Wasseroberfläche angeordnet und auf Papier übertragen. Das mit dem Atlas verbundene EBRULI-Archiv enthält Originalwerknachweise; daraus folgen weder ein Verkaufsangebot noch Vervielfältigungsrechte.', 'draft', '2026-12-15'),
('AA-C08', 'aa-c08', 'wood-inlay', 'Ahşap oyma ve sedef kakma', 'Wood carving & mother-of-pearl inlay', 'Holzbildhauerei & Perlmuttintarsie', 'Ahşap yüzeyin oyulması ve sedef parçalarının kakma yoluyla yerleştirilmesi. Sedef kakma, genel ahşap oyma başlığından ayrı teknik olarak izlenmeli.', 'Wood surfaces are carved and mother-of-pearl pieces are set into them as inlay. Mother-of-pearl inlay should be tracked as a distinct technique alongside general wood carving.', 'Holzoberflächen werden geschnitzt und mit eingelegten Perlmuttstücken gestaltet. Perlmuttintarsie sollte neben allgemeiner Holzschnitzerei als eigene Technik geführt werden.', 'draft', '2026-12-15'),
('AA-C09', 'aa-c09', 'stone-surface', 'Taş işçiliği ve taş oyma', 'Stone craft & stone carving', 'Steinhandwerk & Steinmetzarbeit', 'Taşın seçilmesi, kesilmesi, yontulması, kabartılması ve yapı/yüzey unsurlarına dönüştürülmesi. Yeni üretim ile tarihî yapı restorasyonu ayrı tutulmalı.', 'Stone is selected, cut, carved and shaped into architectural or decorative elements. New production must be distinguished from historic-building restoration.', 'Stein wird ausgewählt, geschnitten, behauen und zu Bau- oder Dekorelementen verarbeitet. Neuanfertigung und Restaurierung historischer Gebäude sind zu trennen.', 'draft', '2026-12-15'),
('AA-C10', 'aa-c10', 'glass-light', 'Cam işçiliği', 'Glasswork', 'Glasverarbeitung', 'Camın sıcak veya soğuk yöntemlerle şekillendirilmesi, kesilmesi, birleştirilmesi ve yüzeylenmesi. Genel başlık, teknikler doğrulanmadan tek bir üretim biçimi gibi sunulmamalı.', 'Glass can be shaped hot or cold, cut, joined and surface-finished. The broad category should not be presented as one production method before specific techniques are verified.', 'Glas kann heiß oder kalt geformt, geschnitten, verbunden und oberflächenbearbeitet werden. Die Sammelkategorie darf ohne Prüfung der konkreten Techniken nicht als ein einziges Verfahren dargestellt werden.', 'draft', '2026-12-15'),
('AA-C11', 'aa-c11', 'leather-everyday', 'Deri işleme ve yemeni', 'Leatherwork & yemeni footwear', 'Lederhandwerk & Yemeni-Schuhwerk', 'Deri tabaklama ve hazırlamadan kalıp, kesim, dikim ve taban yapımına uzanan süreç. Yemeni, genel deri işçiliği içinde ayrı ürün/teknik olarak kaydedilmeli.', 'A process extending from tanning and preparation to patterning, cutting, stitching and sole-making. Yemeni should be recorded as a distinct product/technique within leatherwork.', 'Ein Prozess von Gerbung und Vorbereitung bis zu Schnittmuster, Zuschnitt, Nähen und Sohlenherstellung. Yemeni sollte innerhalb des Lederhandwerks als eigene Produkt-/Technikform erfasst werden.', 'draft', '2026-12-15'),
('AA-C12', 'aa-c12', 'embroidery', 'İğne oyası, tel kırma ve yöresel işlemeler', 'Needle lace, tel kırma & regional embroidery', 'Nadelspitze, Tel Kırma & regionale Stickerei', 'İğne, metal iplik, gergef ve kumaş üzerinde kurulan farklı bezeme teknikleri. Tel kırma ve iğne oyası birbirinden ayrı teknikler olarak tanımlanmalı.', 'Distinct ornament practices worked with needles, metallic threads, frames and fabric. Tel kırma and needle lace should be described as separate techniques.', 'Unterschiedliche Ziertechniken mit Nadeln, Metallgarnen, Stickrahmen und Stoff. Tel Kırma und Nadelspitze sollten als getrennte Techniken beschrieben werden.', 'draft', '2026-12-15'),
('AA-C13', 'aa-c13', 'plant-fibre', 'Keçecilik, sepet ve bitkisel örücülük', 'Feltmaking, basketry & plant-fibre weaving', 'Filzherstellung, Korbflechterei & Pflanzenfaserflechten', 'Yün lifinin sıkıştırılması; saz, kamış, sap ve diğer bitkisel liflerin örülmesi. Keçe üretimi ile sepet örücülüğü ayrı teknik kayıtları gerektirir.', 'Includes felting wool fibres and weaving reeds, rushes, stalks and other plant fibres. Feltmaking and basketry require separate technique records.', 'Umfasst das Verfilzen von Wollfasern sowie das Flechten von Schilf, Binsen, Halmen und anderen Pflanzenfasern. Filzherstellung und Korbflechterei benötigen getrennte Technikdatensätze.', 'draft', '2026-12-15'),
('AA-C14', 'aa-c14', 'book-ornament', 'Hat, tezhip, minyatür, cilt ve çalgı yapımı', 'Calligraphy, illumination, miniature, bookbinding & instrument making', 'Kalligrafie, Illumination, Miniatur, Buchbinderei & Instrumentenbau', 'Kâğıt, mürekkep, altın varak, deri, ahşap ve metalin bir araya geldiği kitap sanatları ile çalgı üretim bilgisini kapsayan geniş araştırma ailesi. Kendi içinde alt dallara ayrılmalı.', 'A broad research family covering book arts that bring together paper, ink, gold leaf, leather, wood and metal, alongside instrument-making knowledge. It should be split into distinct subfields.', 'Eine breite Recherchefamilie zu Buchkünsten mit Papier, Tinte, Blattgold, Leder, Holz und Metall sowie zum Instrumentenbau. Sie sollte in einzelne Teilbereiche gegliedert werden.', 'draft', '2026-12-15')
ON CONFLICT (craft_key) DO NOTHING;

INSERT INTO public.aa_craft_family_terms
(craft_family_id,term_type,term_key,name_tr,name_en,name_de,technique_id,material_id,record_status,evidence_note)
VALUES
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C01'),'technique','tech-01','Çini boyama','Çini painting','Çini-Malerei',(SELECT id FROM public.aa_techniques WHERE slug = 'cini-painting'),NULL,'existing_database_record','Linked to an existing technique dictionary row; taxonomy link only, not a maker, object, origin or sale verification.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C01'),'technique','tech-02','Şekillendirme','Forming','Formgebung',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C01'),'technique','tech-03','Sırlama','Glazing','Glasieren',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C01'),'technique','tech-04','Fırınlama','Firing','Brennen',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C01'),'material','mat-01','Seramik kili','Ceramic clay','Keramikton',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy material from the Atlas field guide; not yet a verified object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C01'),'material','mat-02','Sır','Glaze','Glasur',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy material from the Atlas field guide; not yet a verified object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C01'),'material','mat-03','Mineral pigmentler','Mineral pigments','Mineralpigmente',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy material from the Atlas field guide; not yet a verified object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C01'),'material','mat-04','Seramik','Ceramic','Keramik',NULL,(SELECT id FROM public.aa_materials WHERE slug = 'ceramic'),'existing_database_record','Linked to an existing material dictionary row; taxonomy link only, not a maker, object, origin or sale verification.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C02'),'technique','tech-01','Kil hazırlama','Clay preparation','Tonaufbereitung',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C02'),'technique','tech-02','Çarkta şekillendirme','Wheel throwing','Drehen',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C02'),'technique','tech-03','Kurutma','Drying','Trocknung',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C02'),'technique','tech-04','Pişirme','Firing','Brennen',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C02'),'technique','tech-05','Çömlekçilik','Pottery','Töpferei',(SELECT id FROM public.aa_techniques WHERE slug = 'pottery'),NULL,'existing_database_record','Linked to an existing technique dictionary row; taxonomy link only, not a maker, object, origin or sale verification.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C02'),'material','mat-01','Kil','Clay','Ton',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy material from the Atlas field guide; not yet a verified object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C02'),'material','mat-02','Su','Water','Wasser',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy material from the Atlas field guide; not yet a verified object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C02'),'material','mat-03','Pişirim enerjisi','Firing energy','Brennenergie',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy material from the Atlas field guide; not yet a verified object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C02'),'material','mat-04','Seramik','Ceramic','Keramik',NULL,(SELECT id FROM public.aa_materials WHERE slug = 'ceramic'),'existing_database_record','Linked to an existing material dictionary row; taxonomy link only, not a maker, object, origin or sale verification.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C03'),'technique','tech-01','El dövme','Hand hammering','Handtreiben',(SELECT id FROM public.aa_techniques WHERE slug = 'hand-hammering'),NULL,'existing_database_record','Linked to an existing technique dictionary row; taxonomy link only, not a maker, object, origin or sale verification.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C03'),'technique','tech-02','Kabartma','Repoussé','Treiben',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C03'),'technique','tech-03','Kalem işi','Engraving','Gravur',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C03'),'technique','tech-04','Kalaylama','Tinning','Verzinnen',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C03'),'material','mat-01','Bakır','Copper','Kupfer',NULL,(SELECT id FROM public.aa_materials WHERE slug = 'copper'),'existing_database_record','Linked to an existing material dictionary row; taxonomy link only, not a maker, object, origin or sale verification.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C03'),'material','mat-02','Kalay','Tin','Zinn',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy material from the Atlas field guide; not yet a verified object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C03'),'material','mat-03','Yardımcı alaşımlar','Supporting alloys','Weitere Legierungen',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy material from the Atlas field guide; not yet a verified object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C04'),'technique','tech-01','Tel çekme','Wire drawing','Drahtziehen',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C04'),'technique','tech-02','Tel bükme','Wire twisting','Drahtdrehen',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C04'),'technique','tech-03','Motif oluşturma','Motif construction','Motivaufbau',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C04'),'technique','tech-04','Lehimleme','Soldering','Löten',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C04'),'technique','tech-05','Parlatma','Polishing','Polieren',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C04'),'technique','tech-06','Gümüş işçiliği','Silversmithing','Silberschmiedekunst',(SELECT id FROM public.aa_techniques WHERE slug = 'silversmithing'),NULL,'existing_database_record','Linked to an existing technique dictionary row; taxonomy link only, not a maker, object, origin or sale verification.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C04'),'material','mat-01','Gümüş','Silver','Silber',NULL,(SELECT id FROM public.aa_materials WHERE slug = 'silver'),'existing_database_record','Linked to an existing material dictionary row; taxonomy link only, not a maker, object, origin or sale verification.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C04'),'material','mat-02','Gerektiğinde altın','Gold where applicable','Bei Bedarf Gold',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy material from the Atlas field guide; not yet a verified object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C05'),'technique','tech-01','Düğüm','Knotting','Knüpfung',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C05'),'technique','tech-02','Atkı-çözgü','Warp and weft','Kette und Schuss',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C05'),'technique','tech-03','Cicim','Cicim','Cicim',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C05'),'technique','tech-04','Zili','Zili','Zili',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C05'),'technique','tech-05','Sumak','Sumak','Sumak',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C05'),'technique','tech-06','El dokumacılığı','Hand weaving','Handweberei',(SELECT id FROM public.aa_techniques WHERE slug = 'hand-weaving'),NULL,'existing_database_record','Linked to an existing technique dictionary row; taxonomy link only, not a maker, object, origin or sale verification.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C05'),'material','mat-01','Yün','Wool','Wolle',NULL,(SELECT id FROM public.aa_materials WHERE slug = 'wool'),'existing_database_record','Linked to an existing material dictionary row; taxonomy link only, not a maker, object, origin or sale verification.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C05'),'material','mat-02','Pamuk','Cotton','Baumwolle',NULL,(SELECT id FROM public.aa_materials WHERE slug = 'cotton'),'existing_database_record','Linked to an existing material dictionary row; taxonomy link only, not a maker, object, origin or sale verification.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C05'),'material','mat-03','İpek','Silk','Seide',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy material from the Atlas field guide; not yet a verified object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C05'),'material','mat-04','Bitkisel lifler','Plant fibres','Pflanzenfasern',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy material from the Atlas field guide; not yet a verified object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C05'),'material','mat-05','Doğal/sentetik boyalar','Natural/synthetic dyes','Natürliche/synthetische Farbstoffe',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy material from the Atlas field guide; not yet a verified object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C06'),'technique','tech-01','İpekböcekçiliği','Sericulture','Seidenraupenzucht',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C06'),'technique','tech-02','Koza işleme','Cocoon processing','Kokonverarbeitung',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C06'),'technique','tech-03','İplik çekimi','Reeling','Abhaspeln',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C06'),'technique','tech-04','Boyama','Dyeing','Färben',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C06'),'technique','tech-05','Dokuma','Weaving','Weben',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C06'),'material','mat-01','İpek','Silk','Seide',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy material from the Atlas field guide; not yet a verified object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C06'),'material','mat-02','Dut yaprağı','Mulberry leaves','Maulbeerblätter',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy material from the Atlas field guide; not yet a verified object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C06'),'material','mat-03','Doğal/sentetik boya','Natural/synthetic dyes','Natürliche/synthetische Farbstoffe',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy material from the Atlas field guide; not yet a verified object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C07'),'technique','tech-01','Boya serpme','Dropping pigments','Farbauftrag auf Wasser',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C07'),'technique','tech-02','Su yüzeyinde desen','Creating patterns on water','Musterbildung auf Wasser',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C07'),'technique','tech-03','Taraklama','Combing','Kämmen',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C07'),'technique','tech-04','Kâğıda aktarma','Paper transfer','Übertragung auf Papier',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C07'),'material','mat-01','Su','Water','Wasser',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy material from the Atlas field guide; not yet a verified object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C07'),'material','mat-02','Kıvamlandırılmış banyo','Thickened bath','Angedicktes Bad',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy material from the Atlas field guide; not yet a verified object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C07'),'material','mat-03','Pigment','Pigments','Pigmente',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy material from the Atlas field guide; not yet a verified object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C07'),'material','mat-04','Kâğıt','Paper','Papier',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy material from the Atlas field guide; not yet a verified object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C08'),'technique','tech-01','Oyma','Carving','Schnitzen',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C08'),'technique','tech-02','Kakma','Inlay','Intarsie',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C08'),'technique','tech-03','Yüzey hazırlığı','Surface preparation','Oberflächenvorbereitung',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C08'),'technique','tech-04','Parlatma','Polishing','Polieren',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C08'),'technique','tech-05','Cila','Finishing','Finish',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C08'),'material','mat-01','Ceviz ve diğer sert ağaçlar','Walnut and other hardwoods','Nussbaum und andere Harthölzer',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy material from the Atlas field guide; not yet a verified object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C08'),'material','mat-02','Sedef','Mother-of-pearl','Perlmutt',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy material from the Atlas field guide; not yet a verified object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C08'),'material','mat-03','Reçine','Resin','Harz',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy material from the Atlas field guide; not yet a verified object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C08'),'material','mat-04','Metal detaylar','Metal details','Metalldetails',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy material from the Atlas field guide; not yet a verified object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C08'),'material','mat-05','Ahşap','Wood','Holz',NULL,(SELECT id FROM public.aa_materials WHERE slug = 'wood'),'existing_database_record','Linked to an existing material dictionary row; taxonomy link only, not a maker, object, origin or sale verification.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C09'),'technique','tech-01','Kesme','Cutting','Schneiden',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C09'),'technique','tech-02','Yontma','Carving','Behauen',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C09'),'technique','tech-03','Kabartma','Relief work','Reliefarbeit',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C09'),'technique','tech-04','Yüzey oyma','Surface engraving','Oberflächengravur',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C09'),'material','mat-01','Volkanik taş','Volcanic stone','Vulkanstein',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy material from the Atlas field guide; not yet a verified object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C09'),'material','mat-02','Yerel yapı taşları','Local building stone','Lokaler Baustein',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy material from the Atlas field guide; not yet a verified object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C09'),'material','mat-03','Harç','Mortar','Mörtel',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy material from the Atlas field guide; not yet a verified object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C10'),'technique','tech-01','Cam şekillendirme','Glass forming','Glasformung',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C10'),'technique','tech-02','Üfleme','Blowing','Glasblasen',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C10'),'technique','tech-03','Kesme','Cutting','Schneiden',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C10'),'technique','tech-04','Vitray ve renkli cam (uygulama bazında)','Stained/coloured glass (verify per practice)','Bleiverglasung/Farbglas (praxisbezogen prüfen)',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C10'),'technique','tech-05','Cam işçiliği','Glasswork','Glasverarbeitung',(SELECT id FROM public.aa_techniques WHERE slug = 'glasswork'),NULL,'existing_database_record','Linked to an existing technique dictionary row; taxonomy link only, not a maker, object, origin or sale verification.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C10'),'material','mat-01','Cam','Glass','Glas',NULL,(SELECT id FROM public.aa_materials WHERE slug = 'glass'),'existing_database_record','Linked to an existing material dictionary row; taxonomy link only, not a maker, object, origin or sale verification.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C10'),'material','mat-02','Mineral renklendiriciler','Mineral colourants','Mineralische Farbstoffe',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy material from the Atlas field guide; not yet a verified object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C10'),'material','mat-03','Metal bağlayıcılar','Metal came or connectors','Metallprofile/Verbinder',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy material from the Atlas field guide; not yet a verified object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C11'),'technique','tech-01','Tabaklama','Tanning','Gerben',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C11'),'technique','tech-02','Kesim','Cutting','Schneiden',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C11'),'technique','tech-03','Kalıp','Patterning','Schnittmuster',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C11'),'technique','tech-04','Dikim','Stitching','Nähen',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C11'),'technique','tech-05','Taban hazırlama','Sole construction','Sohlenfertigung',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C11'),'material','mat-01','Deri','Leather','Leder',NULL,(SELECT id FROM public.aa_materials WHERE slug = 'leather'),'existing_database_record','Linked to an existing material dictionary row; taxonomy link only, not a maker, object, origin or sale verification.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C11'),'material','mat-02','İplik','Thread','Garn',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy material from the Atlas field guide; not yet a verified object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C11'),'material','mat-03','Taban malzemeleri','Sole materials','Sohlenmaterialien',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy material from the Atlas field guide; not yet a verified object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C11'),'material','mat-04','Tabaklama kimyasalları','Tanning chemicals','Gerbchemikalien',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy material from the Atlas field guide; not yet a verified object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C12'),'technique','tech-01','İğne oyası','Needle lace','Nadelspitze',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C12'),'technique','tech-02','Tel kırma','Tel kırma metallic-thread work','Tel-Kırma-Metallfadenarbeit',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C12'),'technique','tech-03','Sim sırma','Metallic embroidery','Metallstickerei',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C12'),'technique','tech-04','Gergef işleme','Frame embroidery','Rahmenstickerei',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C12'),'technique','tech-05','Aplike','Appliqué','Applikation',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C12'),'material','mat-01','Pamuk iplik','Cotton thread','Baumwollgarn',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy material from the Atlas field guide; not yet a verified object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C12'),'material','mat-02','İpek iplik','Silk thread','Seidengarn',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy material from the Atlas field guide; not yet a verified object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C12'),'material','mat-03','Metal iplik','Metallic thread','Metallgarn',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy material from the Atlas field guide; not yet a verified object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C12'),'material','mat-04','Tül ve kumaş','Tulle and fabric','Tüll und Stoff',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy material from the Atlas field guide; not yet a verified object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C13'),'technique','tech-01','Islak keçe','Wet felting','Nassfilzen',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C13'),'technique','tech-02','İğneli keçe','Needle felting','Nadelfilzen',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C13'),'technique','tech-03','Sepet örme','Basket weaving','Korbflechten',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C13'),'technique','tech-04','Hasır/bitkisel örücülük','Reed/plant-fibre weaving','Schilf-/Pflanzenfaserflechten',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C13'),'material','mat-01','Yün','Wool','Wolle',NULL,(SELECT id FROM public.aa_materials WHERE slug = 'wool'),'existing_database_record','Linked to an existing material dictionary row; taxonomy link only, not a maker, object, origin or sale verification.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C13'),'material','mat-02','Saz','Reed','Schilf',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy material from the Atlas field guide; not yet a verified object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C13'),'material','mat-03','Kamış','Rush','Binse',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy material from the Atlas field guide; not yet a verified object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C13'),'material','mat-04','Hasır','Straw','Stroh',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy material from the Atlas field guide; not yet a verified object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C13'),'material','mat-05','Bitkisel lifler','Plant fibres','Pflanzenfasern',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy material from the Atlas field guide; not yet a verified object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C14'),'technique','tech-01','Hat','Calligraphy','Kalligrafie',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C14'),'technique','tech-02','Tezhip','Illumination','Illumination',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C14'),'technique','tech-03','Minyatür','Miniature painting','Miniaturmalerei',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C14'),'technique','tech-04','Kitap ciltleme','Bookbinding','Buchbinden',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C14'),'technique','tech-05','Çalgı gövdesi ve akort işçiliği','Instrument body and tuning work','Instrumentenkorpus und Stimmarbeit',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy term from the Atlas field guide; not yet a verified maker, object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C14'),'material','mat-01','Kâğıt','Paper','Papier',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy material from the Atlas field guide; not yet a verified object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C14'),'material','mat-02','Mürekkep','Ink','Tinte',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy material from the Atlas field guide; not yet a verified object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C14'),'material','mat-03','Altın varak','Gold leaf','Blattgold',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy material from the Atlas field guide; not yet a verified object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C14'),'material','mat-04','Deri','Leather','Leder',NULL,(SELECT id FROM public.aa_materials WHERE slug = 'leather'),'existing_database_record','Linked to an existing material dictionary row; taxonomy link only, not a maker, object, origin or sale verification.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C14'),'material','mat-05','Ahşap','Wood','Holz',NULL,(SELECT id FROM public.aa_materials WHERE slug = 'wood'),'existing_database_record','Linked to an existing material dictionary row; taxonomy link only, not a maker, object, origin or sale verification.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C14'),'material','mat-06','Metal','Metal','Metall',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy material from the Atlas field guide; not yet a verified object or product claim.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C14'),'material','mat-07','Tel','Strings','Saiten',NULL,NULL,'proposed_taxonomy_term','Proposed taxonomy material from the Atlas field guide; not yet a verified object or product claim.')
ON CONFLICT (craft_family_id,term_type,term_key) DO NOTHING;

INSERT INTO public.aa_craft_family_place_refs
(craft_family_id,atlas_place_id,region_label,reference_kind,evidence_status,evidence_note)
VALUES
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C01'),(SELECT id FROM public.aa_places WHERE slug='kutahya'),'Kütahya','existing_place_record','not_assessed','An Atlas place row exists; this link does not independently confirm local craft provenance, a maker or a supplier.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C01'),NULL,'İznik','research_focus','not_assessed','Research focus only; this regional association has not yet been assessed against a primary local source or maker confirmation.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C02'),(SELECT id FROM public.aa_places WHERE slug='avanos'),'Avanos / Nevşehir','existing_place_record','not_assessed','An Atlas place row exists; this link does not independently confirm local craft provenance, a maker or a supplier.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C03'),(SELECT id FROM public.aa_places WHERE slug='gaziantep'),'Gaziantep','existing_place_record','not_assessed','An Atlas place row exists; this link does not independently confirm local craft provenance, a maker or a supplier.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C03'),NULL,'Mardin','research_focus','not_assessed','Research focus only; this regional association has not yet been assessed against a primary local source or maker confirmation.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C04'),NULL,'Midyat / Mardin','research_focus','not_assessed','Research focus only; this regional association has not yet been assessed against a primary local source or maker confirmation.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C04'),NULL,'Beypazarı','research_focus','not_assessed','Research focus only; this regional association has not yet been assessed against a primary local source or maker confirmation.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C04'),(SELECT id FROM public.aa_places WHERE slug='kutahya'),'Kütahya','research_focus','not_assessed','Research focus only; this regional association has not yet been assessed against a primary local source or maker confirmation.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C05'),(SELECT id FROM public.aa_places WHERE slug='denizli'),'Denizli','existing_place_record','not_assessed','An Atlas place row exists; this link does not independently confirm local craft provenance, a maker or a supplier.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C05'),(SELECT id FROM public.aa_places WHERE slug='kutahya'),'Kütahya','existing_place_record','not_assessed','An Atlas place row exists; this link does not independently confirm local craft provenance, a maker or a supplier.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C05'),(SELECT id FROM public.aa_places WHERE slug='gaziantep'),'Gaziantep','research_focus','not_assessed','Research focus only; this regional association has not yet been assessed against a primary local source or maker confirmation.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C05'),NULL,'Mardin','research_focus','not_assessed','Research focus only; this regional association has not yet been assessed against a primary local source or maker confirmation.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C06'),NULL,'Bursa','research_focus','not_assessed','Research focus only; this regional association has not yet been assessed against a primary local source or maker confirmation.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C08'),(SELECT id FROM public.aa_places WHERE slug='gaziantep'),'Gaziantep','research_focus','not_assessed','Research focus only; this regional association has not yet been assessed against a primary local source or maker confirmation.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C08'),(SELECT id FROM public.aa_places WHERE slug='kutahya'),'Kütahya','research_focus','not_assessed','Research focus only; this regional association has not yet been assessed against a primary local source or maker confirmation.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C09'),NULL,'Ahlat / Bitlis','research_focus','not_assessed','Research focus only; this regional association has not yet been assessed against a primary local source or maker confirmation.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C09'),NULL,'Mardin','research_focus','not_assessed','Research focus only; this regional association has not yet been assessed against a primary local source or maker confirmation.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C11'),(SELECT id FROM public.aa_places WHERE slug='gaziantep'),'Gaziantep','research_focus','not_assessed','Research focus only; this regional association has not yet been assessed against a primary local source or maker confirmation.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C11'),NULL,'Mardin','research_focus','not_assessed','Research focus only; this regional association has not yet been assessed against a primary local source or maker confirmation.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C12'),(SELECT id FROM public.aa_places WHERE slug='gaziantep'),'Gaziantep','research_focus','not_assessed','Research focus only; this regional association has not yet been assessed against a primary local source or maker confirmation.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C12'),NULL,'Midyat / Mardin','research_focus','not_assessed','Research focus only; this regional association has not yet been assessed against a primary local source or maker confirmation.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C12'),(SELECT id FROM public.aa_places WHERE slug='denizli'),'Denizli / Buldan','research_focus','not_assessed','Research focus only; this regional association has not yet been assessed against a primary local source or maker confirmation.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C13'),(SELECT id FROM public.aa_places WHERE slug='kutahya'),'Kütahya','research_focus','not_assessed','Research focus only; this regional association has not yet been assessed against a primary local source or maker confirmation.'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C13'),NULL,'Diğer bölgeler için saha doğrulaması','research_focus','not_assessed','Research focus only; this regional association has not yet been assessed against a primary local source or maker confirmation.')
ON CONFLICT (craft_family_id,region_label,reference_kind) DO NOTHING;

-- Official UNESCO source records. These are cultural-heritage references only,
-- not commercial verification, maker endorsement or a certificate for any item.

INSERT INTO public.aa_research_sources
(source_key,title,canonical_url,source_type,publisher,verification_status,notes,verified_at)
VALUES
('unesco_cini_2016','Traditional craftsmanship of Çini-making','https://ich.unesco.org/en/RL/traditional-craftsmanship-of-cini-making-01058','official_heritage_record','UNESCO Intangible Cultural Heritage','primary_verified','The inscription concerns traditional Çini-making; it does not certify every ceramic object or maker.',now()),
('unesco_silk_2022','Sericulture and traditional production of silk for weaving','https://ich.unesco.org/en/RL/sericulture-and-traditional-production-of-silk-for-weaving-01890?RL=01890','official_heritage_record','UNESCO Intangible Cultural Heritage','primary_verified','Multinational inscription including Türkiye; relates to sericulture and silk production for weaving.',now()),
('unesco_ebru_2014','Ebru, Turkish art of marbling','https://ich.unesco.org/en/RL/traditional-turkish-art-of-ebru-00644','official_heritage_record','UNESCO Intangible Cultural Heritage','primary_verified','Specific inscription for Ebru; an archive record still needs its own artist, date, material and rights evidence.',now()),
('unesco_mop_inlay_2023','Craftsmanship of mother of pearl inlay','https://ich.unesco.org/en/RL/craftsmanship-of-mother-of-pearl-inlay-01874','official_heritage_record','UNESCO Intangible Cultural Heritage','primary_verified','Multinational inscription including Türkiye; concerns mother-of-pearl inlay, not all wood carving.',now()),
('unesco_ahlat_stone_2022','Traditional Ahlat stonework','https://ich.unesco.org/en/USL/traditional-ahlat-stonework-00655','official_heritage_record','UNESCO Intangible Cultural Heritage','primary_verified','Specific to Ahlat stonework in Bitlis; placed on the List of Intangible Cultural Heritage in Need of Urgent Safeguarding.',now()),
('unesco_antep_isi_2025','Antep İşi, drawn thread embroidery of Gaziantep','https://ich.unesco.org/en/RL/antep-isi-drawn-thread-embroidery-of-gaziantep-02294','official_heritage_record','UNESCO Intangible Cultural Heritage','primary_verified','Specific to Antep İşi drawn-thread embroidery of Gaziantep; it does not represent every embroidery technique.',now()),
('unesco_felt_2026','Traditional felt making','https://ich.unesco.org/en/RL/traditional-felt-making-02255','official_heritage_record','UNESCO Intangible Cultural Heritage','primary_verified','Multinational inscription including Türkiye; specifically concerns traditional felt making, not all basketry or plant-fibre crafts.',now()),
('unesco_husni_hat_2021','Hüsn-i Hat, traditional calligraphy in Islamic art in Turkey','https://ich.unesco.org/en/RL/husn-i-hat-traditional-calligraphy-in-islamic-art-in-turkey-01684','official_heritage_record','UNESCO Intangible Cultural Heritage','primary_verified','Specific inscription for Hüsn-i Hat; not an accreditation for every calligraphy work.',now()),
('unesco_miniature_2020','Art of miniature','https://ich.unesco.org/en/RL/art-of-miniature-01598','official_heritage_record','UNESCO Intangible Cultural Heritage','primary_verified','Multinational inscription including Türkiye; relates to miniature art.',now()),
('unesco_tezhip_2023','Art of illumination: Təzhib/Tazhib/Zarhalkori/Tezhip/Naqqoshlik','https://ich.unesco.org/en/RL/art-of-illumination-tzhib-tazhib-zarhalkori-tezhip-naqqoshlik-01981','official_heritage_record','UNESCO Intangible Cultural Heritage','primary_verified','Multinational inscription including Türkiye; relates specifically to illumination/Tezhip.',now()),
('unesco_mey_2023','Craftsmanship and performing art of balaban/mey','https://ich.unesco.org/en/RL/craftsmanship-and-performing-art-of-balaban-mey-01704','official_heritage_record','UNESCO Intangible Cultural Heritage','primary_verified','Multinational inscription including Türkiye; relates specifically to Balaban/Mey craft and performance.',now()),
('unesco_gayda_tulum_2024','Traditional bagpipe (Gayda/Tulum) making and performing','https://ich.unesco.org/en/RL/traditional-bagpipe-gayda-tulum-making-and-performing-02114','official_heritage_record','UNESCO Intangible Cultural Heritage','primary_verified','Joint inscription of North Macedonia and Türkiye; concerns Gayda/Tulum making and performing.',now())
ON CONFLICT (source_key) DO NOTHING;

INSERT INTO public.aa_craft_family_sources
(craft_family_id,source_key,evidence_scope,recognition_year,recognition_list)
VALUES
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C01'),'unesco_cini_2016','The inscription concerns traditional Çini-making; it does not certify every ceramic object or maker.',2016,'representative_list'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C06'),'unesco_silk_2022','Multinational inscription including Türkiye; relates to sericulture and silk production for weaving.',2022,'representative_list'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C07'),'unesco_ebru_2014','Specific inscription for Ebru; an archive record still needs its own artist, date, material and rights evidence.',2014,'representative_list'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C08'),'unesco_mop_inlay_2023','Multinational inscription including Türkiye; concerns mother-of-pearl inlay, not all wood carving.',2023,'representative_list'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C09'),'unesco_ahlat_stone_2022','Specific to Ahlat stonework in Bitlis; placed on the List of Intangible Cultural Heritage in Need of Urgent Safeguarding.',2022,'urgent_safeguarding_list'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C12'),'unesco_antep_isi_2025','Specific to Antep İşi drawn-thread embroidery of Gaziantep; it does not represent every embroidery technique.',2025,'representative_list'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C13'),'unesco_felt_2026','Multinational inscription including Türkiye; specifically concerns traditional felt making, not all basketry or plant-fibre crafts.',2026,'representative_list'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C14'),'unesco_husni_hat_2021','Specific inscription for Hüsn-i Hat; not an accreditation for every calligraphy work.',2021,'representative_list'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C14'),'unesco_miniature_2020','Multinational inscription including Türkiye; relates to miniature art.',2020,'representative_list'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C14'),'unesco_tezhip_2023','Multinational inscription including Türkiye; relates specifically to illumination/Tezhip.',2023,'representative_list'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C14'),'unesco_mey_2023','Multinational inscription including Türkiye; relates specifically to Balaban/Mey craft and performance.',2023,'representative_list'),
((SELECT id FROM public.aa_craft_families WHERE craft_key='AA-C14'),'unesco_gayda_tulum_2024','Joint inscription of North Macedonia and Türkiye; concerns Gayda/Tulum making and performing.',2024,'representative_list')
ON CONFLICT (craft_family_id,source_key) DO NOTHING;


-- Attach existing Ebru records as archive references only. Preserve their current
-- not-for-sale/review states; never convert an archive record into a product.
INSERT INTO public.aa_craft_family_objects
(craft_family_id,object_id,relationship_type,link_note)
SELECT cf.id,o.id,'archive_record',
       'Existing EBRULI archive relation only; not a product listing, sales approval or reproduction licence.'
FROM public.aa_craft_families cf
JOIN public.aa_objects o ON o.source_system='ebru_art_assets'
WHERE cf.craft_key='AA-C07'
  AND o.object_kind IN ('archive_artwork_record','original_artwork')
ON CONFLICT (craft_family_id,object_id) DO NOTHING;

COMMIT;
