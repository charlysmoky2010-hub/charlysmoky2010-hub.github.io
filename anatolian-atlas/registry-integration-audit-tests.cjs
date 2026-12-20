const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
require("./registry-integration-audit-core.js");
require("./review-desk-core.js");
const Audit=globalThis.AtlasRegistryAudit;
const Review=globalThis.AtlasReviewCore;
const registry=JSON.parse(fs.readFileSync(path.join(__dirname,"evidence-registry-data.json"),"utf8"));
const schema=JSON.parse(fs.readFileSync(path.join(__dirname,"schemas/evidence-registry.schema.json"),"utf8"));
const sourceId="SRC-AA-NOTE-TEST-01-01";
const fieldId="AA-FIELD-DRAFT-AA-NOTE-TEST-01";
const claimId="CLM-DRAFT-AA-NOTE-TEST-01-001";
function proposal(){
 const claim={claim_id:claimId,statement:{tr:"Test claim about a submitted craft practice.",en:"",de:""},claim_status:"unverified",evidence_source_ids:[]};
 const source={source_id:sourceId,source_type:"fieldwork_reference_candidate",title:"Test source",author_or_publisher:null,publication_or_inscription_date:null,url:"https://example.org/source",access_date:"2026-12-20",rights_status:"pending_editorial_rights_check",supports_claim_ids:[]};
 const fieldRecord={
  schema:"anatolian-atlas-field-record-v1",record_id:fieldId,version:1,record_date:"2026-12-20",updated_date:"2026-12-20",
  status:"draft_requires_editorial_review",record_type:"anonymous_submission_pre_fieldwork_draft",craft_family_id:"AA-C07",
  title:{tr:"Saha kayıt taslağı",en:"Field record draft",de:"Felddatensatz-Entwurf"},
  scope:{tr:"Unreviewed draft.",en:"Unreviewed draft.",de:"Ungeprüfter Entwurf."},
  evidence_limits:{field_visit_completed:false,practitioner_interview_completed:false,workshop_verified:false,maker_verified:false,specific_object_provenance_verified:false,current_material_batch_verified:false,product_stock_or_price_verified:false,commercial_authorisation_verified:false,images_reproduced:false,statement:{tr:"Draft only",en:"Draft only",de:"Nur Entwurf"}},
  craft:{local_practice_name:null,language_or_variant:null,description:{tr:"",en:"",de:""}},
  place:{country:"Türkiye",province_or_region:null,district:null,location_status:"national_scope_only_no_local_site_verified",place_evidence_refs:[],note:{tr:"",en:"",de:""}},
  documented_process_overview:{tr:[],en:[],de:[],caveat:{tr:"",en:"",de:""}},
  materials_and_tools:[],technique_families_source_recorded:[],
  labour_and_transmission:{transmission:{tr:"",en:"",de:""},roles_source_recorded:[],working_time:"not_recorded",compensation_or_price:"not_recorded",labour_conditions:"not_recorded",current_market_status:"not_researched",source_ids:[]},
  historical_context:{tr:"",en:"",de:""},claims:[claim],fieldwork_questions:[],
  labour_and_economy:{status:"not_collected",note:{tr:"",en:"",de:""}},media:[],
  consent:{identifiable_person_or_workshop_included:false,interview_consent:"not_applicable_no_interview",name_publication_consent:"not_applicable_no_person_named",image_or_audio_publication_consent:"not_applicable_no_media_reproduced",scope_and_withdrawal_explained:true,evidence_reference:null},
  review:{review_status:"pending",independent_field_verification:false,reviewer:null,review_date:null,publication_approved:false,approval_scope:"Draft only",open_questions:["Verify each claim and source before publication."]},
  source_register:[source],
  publication_note:{tr:"Not approved",en:"Not approved",de:"Nicht freigegeben"}
 };
 return {
  schema:"anatolian-atlas-registry-change-proposal-v1",proposal_id:"AA-PROPOSAL-TEST",created_at:"2026-12-20T12:00:00.000Z",
  proposal_status:"ready_for_manual_registry_editor",
  based_on:{draft_record_id:"AA-NOTE-TEST-01",field_record_candidate_id:fieldId,craft_family_id:"AA-C07",evidence_basis:"public_source"},
  editorial_attestation:{primary_reviewer_reference:"ED-01",independent_reviewer_reference:"ED-02",independent_review_confirmed:true,authority_confirmed:true,checklist_ids:["check_1","check_2","check_3","check_4","check_5","check_6","check_7"],editorial_decision:"proposal_prepared_not_published"},
  field_record_candidate:fieldRecord,
  proposed_source_references:[{proposed_source_id:sourceId,title:"Test source",url:"https://example.org/source",access_date:"2026-12-20",proposed_source_type:"fieldwork_reference_candidate",linked_field_record_ids:[fieldId],claim_mappings:[],mapping_status:"needs_claim_mapping"}],
  maker_record_candidate:null,object_passport_candidate:null,
  safety:{private_researcher_notes_included:false,consent_evidence_reference_included:false,automatic_registry_ingestion:false,automatic_publication:false,registry_changed:false,publication_approved:false,id_collision_check_required:true},
  manual_integration_requirements:["Create a field record and map each source to claims."]
 };
}
function mapFirstClaim(p){
 p.field_record_candidate.claims[0].evidence_source_ids=[sourceId];
 p.field_record_candidate.source_register[0].supports_claim_ids=[claimId];
 p.proposed_source_references[0].claim_mappings=[{field_record_id:fieldId,claim_ids:[claimId]}];
 p.proposed_source_references[0].mapping_status="mapped";
 return p;
}
const original=JSON.stringify(registry);
const invalid=Audit.audit(registry,proposal(),schema);
assert.equal(invalid.status,"manual_mapping_required",JSON.stringify(invalid.errors));
assert(invalid.blockers.some(x=>x.code==="FIELD_CLAIM_UNMAPPED"));
assert(invalid.blockers.some(x=>x.code==="SOURCE_CLAIM_MAPPING_MISSING"));
assert.equal(invalid.publication_approved,false);
assert.equal(invalid.registry_changed,false);
assert.equal(JSON.stringify(registry),original,"audit must not mutate supplied registry");

const mapped=mapFirstClaim(proposal());
let result=Audit.audit(registry,mapped,schema);
assert.equal(result.status,"ready_for_manual_editor_review");
assert.equal(result.errors.length,0);
const handoff=Audit.buildHandoff(registry,mapped,result);
assert.equal(handoff.schema,"anatolian-atlas-registry-integration-handoff-v1");
assert.equal(handoff.handoff_status,"manual_maintainer_review_required");
assert.equal(handoff.candidate_files.field_record.content.review.publication_approved,false);
assert.equal(handoff.candidate_files.field_record.content.claims[0].claim_status,"unverified");
assert.equal(handoff.proposed_source_nodes.length,1);
assert.deepEqual(handoff.proposed_source_nodes[0].linked_field_record_ids,[fieldId]);
assert.equal(handoff.proposed_relationships[0].evidence_status,"unverified");
assert.equal(handoff.public_registry_changes.apply,false);
assert.equal(handoff.public_registry_changes.registry_changed,false);
assert.deepEqual(handoff.public_registry_changes.field_records,[]);
assert.deepEqual(handoff.public_registry_changes.sources,[]);
assert.deepEqual(handoff.public_registry_changes.relationships,[]);
assert.equal(handoff.safety.automatic_commit,false);
assert.throws(()=>Audit.buildHandoff(registry,proposal(),invalid),/clean preflight/);

const collision=proposal();collision.proposed_source_references[0].proposed_source_id="SRC-UNESCO-00644";
result=Audit.audit(registry,collision,schema);
assert(result.errors.some(x=>x.code==="ID_COLLISION"),"existing IDs must block candidate reuse");

const dangling=proposal();
dangling.proposed_source_references[0].linked_field_record_ids=["AA-FIELD-MISSING"];
dangling.proposed_source_references[0].claim_mappings=[{field_record_id:"AA-FIELD-MISSING",claim_ids:[claimId]}];
dangling.proposed_source_references[0].mapping_status="mapped";
result=Audit.audit(registry,dangling,schema);
assert(result.errors.some(x=>x.code==="SOURCE_FIELD_DANGLING"));
assert(result.errors.some(x=>x.code==="CLAIM_FIELD_MISSING"));

const noField=proposal();delete noField.field_record_candidate;
result=Audit.audit(registry,noField,schema);
assert(result.blockers.some(x=>x.code==="FIELD_RECORD_CANDIDATE_MISSING"));

const tamperedMap=mapFirstClaim(proposal());
tamperedMap.field_record_candidate.source_register[0].supports_claim_ids=[];
result=Audit.audit(registry,tamperedMap,schema);
assert(result.errors.some(x=>x.code==="FIELD_SOURCE_CLAIM_MISMATCH"),"candidate source register and claims must agree");

const promoted=mapFirstClaim(proposal());
promoted.field_record_candidate.claims[0].claim_status="cross_checked";
result=Audit.audit(registry,promoted,schema);
assert(result.errors.some(x=>x.code==="FIELD_CLAIM_PROMOTION"),"claims may not be promoted automatically");

const noSourceMap=proposal();
noSourceMap.maker_record_candidate={
 schema:"anatolian-atlas-maker-record-v1",maker_id:"AA-MAKER-TEST",status:"consent_verified",craft_family_ids:["AA-C07"],public_name:null,workshop_name:null,
 place:{region:null,district:null,precision:"not_public"},
 consent:{scope_explained:true,withdrawal_explained:true,name_publication:"not_requested",workshop_publication:"not_requested",place_publication:"not_requested",interview_publication:"not_requested",image_publication:"not_requested",labour_publication:"not_requested"},
 practice:{roles:[],skills:[],learning_path:null},labour:{details_status:"not_collected",working_time:null,compensation_context:null},source_ids:[],
 review:{review_status:"pending",independent_cross_check:true,publication_approved:false}
};
result=Audit.audit(registry,noSourceMap,schema);
assert(result.blockers.some(x=>x.code==="MAKER_SOURCE_MAPPING_MISSING"));

const objectProposal=mapFirstClaim(proposal());
objectProposal.object_passport_candidate={
 schema:"anatolian-atlas-object-passport-v1",object_id:"AA-OBJECT-TEST",craft_family_id:"AA-C07",maker_id:null,status:"evidence_pending",description:"Test object",
 materials:[],process:[],provenance_claims:[{claim:"Object-specific origin needs checking",status:"unverified",evidence_ids:[]}],
 rights:{image_rights:"not_applicable",publication_permission:"granted"},
 commercial:{availability:"unknown",sales_permission:"not_requested",price:null,currency:null,verified_at:null,evidence_ids:[]}
};
result=Audit.audit(registry,objectProposal,schema);
assert(result.blockers.some(x=>x.code==="OBJECT_EVIDENCE_MISSING"));
objectProposal.object_passport_candidate.provenance_claims[0].evidence_ids=[sourceId];
result=Audit.audit(registry,objectProposal,schema);
assert.equal(result.status,"ready_for_manual_editor_review","mapped candidate stays pending but may pass preflight");
assert.equal(result.errors.length,0);

const unsafe=proposal();unsafe.safety.automatic_publication=true;
result=Audit.audit(registry,unsafe,schema);
assert(result.errors.some(x=>x.code==="SAFETY_FLAG"));
const forcedAuthor=JSON.parse(JSON.stringify(objectProposal));forcedAuthor.object_passport_candidate.maker_id="AA-MAKER-SOMEBODY";
result=Audit.audit(registry,forcedAuthor,schema);
assert(result.errors.some(x=>x.code==="OBJECT_AUTHORSHIP"));

const badRegistry=JSON.parse(original);badRegistry.unexpected="not allowed";
result=Audit.audit(badRegistry,proposal(),schema);
assert(result.errors.some(x=>x.code==="SCHEMA_EXTRA_PROPERTY"));

const allChecks=Array.from({length:7},(_,i)=>({id:"check_"+(i+1),checked:true}));
const captureDraft={
 schema:"anatolian-atlas-public-field-draft-v1",record_id:"AA-NOTE-AUDIT-INTEGRATION",created_at:"2026-12-20T12:00:00.000Z",
 status:"draft_requires_editorial_review",craft:{family_id:"AA-C07",local_practice_name:"Ebru"},
 place:{country:"Türkiye",region:null,district:null,permission:false},
 evidence:{basis:"public_source",observation_date:null,sources:[{title:"Mapped source",url:"https://example.org/mapped",access_date:"2026-12-20"}]},
 claims:[{claim_text:"This practice statement is linked to source one.",source_indexes:[0],source_mapping_valid:true}],
 practice:null,practitioner:{public_name:null,workshop_name:null,interview_notes:null,direct_quotation:null},labour:null,
 object:{reference:null,description:null,provenance_evidence:null,stock_status:null,price:null},
 media:{photographs:[],audio_references:[]},
 permissions_applied:{scope_and_withdrawal_explained:true,anonymous_field_notes:false,practitioner_account:false,name:false,workshop:false,place:false,quotation:false,photographs:false,audio:false,labour:false,provenance:false,commercial_information:false},
 withheld_fields:[],private_researcher_notes_excluded:true,consent_evidence_reference_excluded:true,
 editorial_review:{status:"pending",publication_approved:false,requires_source_rights_provenance_and_consent_check:true}
};
const captureResult=Review.validateDraft(captureDraft);
assert.equal(captureResult.blocked,false,JSON.stringify(captureResult.errors));
const built=Review.buildRegistryProposal(captureDraft,captureResult,allChecks,{primaryReviewerRef:"ED-01",independentReviewerRef:"ED-02",independentReviewConfirmed:true,authorityConfirmed:true});
result=Audit.audit(registry,built,schema);
assert.equal(result.status,"ready_for_manual_editor_review",JSON.stringify(result.errors.concat(result.blockers)));
assert.equal(built.field_record_candidate.claims[0].claim_status,"unverified");
assert.equal(built.field_record_candidate.review.publication_approved,false);
assert.equal(built.proposed_source_references[0].linked_field_record_ids[0],built.field_record_candidate.record_id);

assert(schema.$defs&&schema.$defs.fieldRecordCandidate,"official schema must define the field-record candidate model");
const extraField=structuredClone(built);
extraField.field_record_candidate.unexpected_private_field="must be rejected";
result=Audit.audit(registry,extraField,schema);
assert(result.errors.some(x=>x.code==="FIELD_RECORD_SCHEMA_EXTRA_PROPERTY"),"extra field-record properties must fail the schema gate");

const malformedDate=structuredClone(built);
malformedDate.field_record_candidate.record_date="2026-02-31";
result=Audit.audit(registry,malformedDate,schema);
assert(result.errors.some(x=>x.code==="FIELD_RECORD_SCHEMA_FORMAT_DATE"),"impossible dates must fail the schema gate");

const wrongType=structuredClone(built);
wrongType.field_record_candidate.title.tr=42;
result=Audit.audit(registry,wrongType,schema);
assert(result.errors.some(x=>x.code==="FIELD_RECORD_SCHEMA_TYPE"),"wrong nested field types must fail the schema gate");

const badClaimCode=structuredClone(built);
badClaimCode.field_record_candidate.claims[0].claim_id="CLM-INVALID";
result=Audit.audit(registry,badClaimCode,schema);
assert(result.errors.some(x=>x.code==="FIELD_RECORD_SCHEMA_PATTERN"),"invalid claim IDs must fail the schema gate");

const duplicateClaimEvidence=structuredClone(built);
duplicateClaimEvidence.field_record_candidate.claims[0].evidence_source_ids.push(duplicateClaimEvidence.field_record_candidate.claims[0].evidence_source_ids[0]);
result=Audit.audit(registry,duplicateClaimEvidence,schema);
assert(result.errors.some(x=>x.code==="FIELD_RECORD_SCHEMA_UNIQUE_ITEMS"),"duplicate evidence references must fail the schema gate");


const unmappedDraft=structuredClone(captureDraft);
unmappedDraft.claims[0].source_indexes=[];
const unmappedResult=Review.validateDraft(unmappedDraft);
const unmappedBuilt=Review.buildRegistryProposal(unmappedDraft,unmappedResult,allChecks,{primaryReviewerRef:"ED-01",independentReviewerRef:"ED-02",independentReviewConfirmed:true,authorityConfirmed:true});
result=Audit.audit(registry,unmappedBuilt,schema);
assert.equal(result.status,"manual_mapping_required");
assert(result.blockers.some(x=>x.code==="FIELD_CLAIM_UNMAPPED"));
assert(result.blockers.some(x=>x.code==="SOURCE_CLAIM_MAPPING_MISSING"));

const report=Audit.report(Audit.audit(registry,proposal(),schema));
assert.equal(report.decision,"not_approved");assert.equal(report.publication_approved,false);assert.equal(report.registry_changed,false);assert.equal(report.automatic_ingestion,false);
assert(!JSON.stringify(report).includes("Test source"),"report must not copy draft or source free text");
console.log("PASS: live registry matches the supplied JSON Schema and its graph references");
console.log("PASS: clean preflight exports a manual handoff without any public registry mutation");
console.log("PASS: field-capture proposal builder output passes the audit when claims and sources are mapped");
console.log("PASS: field-record schema blocks malformed dates, extra fields, wrong types and invalid IDs");
console.log("PASS: source-free claims remain unverified and block manual registry integration");
console.log("PASS: proposed field record, claims and source mappings are checked in both directions");
console.log("PASS: missing field-record and claim mappings, ID collisions and dangling links are blocked");
console.log("PASS: claim promotion, unsafe publication flags and inferred object authorship are blocked");
console.log("PASS: maker/object candidates remain pending and require independent evidence");
console.log("PASS: fully mapped proposal passes preflight without changing or approving the live registry");
console.log("PASS: audit report excludes source and draft free text");
