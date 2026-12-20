const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
require("./registry-integration-audit-core.js");
const Audit=globalThis.AtlasRegistryAudit;
const registry=JSON.parse(fs.readFileSync(path.join(__dirname,"evidence-registry-data.json"),"utf8"));
const schema=JSON.parse(fs.readFileSync(path.join(__dirname,"schemas/evidence-registry.schema.json"),"utf8"));
const sourceId="SRC-AA-NOTE-TEST-01-01";
function proposal(){
 return {
  schema:"anatolian-atlas-registry-change-proposal-v1",proposal_id:"AA-PROPOSAL-TEST",created_at:"2026-12-20T12:00:00.000Z",
  proposal_status:"ready_for_manual_registry_editor",
  based_on:{draft_record_id:"AA-NOTE-TEST-01",craft_family_id:"AA-C07",evidence_basis:"public_source"},
  editorial_attestation:{primary_reviewer_reference:"ED-01",independent_reviewer_reference:"ED-02",independent_review_confirmed:true,authority_confirmed:true,checklist_ids:["check_1","check_2","check_3","check_4","check_5","check_6","check_7"],editorial_decision:"proposal_prepared_not_published"},
  proposed_source_references:[{proposed_source_id:sourceId,title:"Test source",url:"https://example.org/source",access_date:"2026-12-20",proposed_source_type:"fieldwork_reference_candidate",linked_field_record_ids:[],mapping_status:"needs_claim_and_field_record_mapping"}],
  maker_record_candidate:null,object_passport_candidate:null,
  safety:{private_researcher_notes_included:false,consent_evidence_reference_included:false,automatic_registry_ingestion:false,automatic_publication:false,registry_changed:false,publication_approved:false,id_collision_check_required:true},
  manual_integration_requirements:["Create a field record and map each source to claims."]
 };
}
const original=JSON.stringify(registry);
const invalid=Audit.audit(registry,proposal(),schema);
assert.equal(invalid.status,"manual_mapping_required");
assert(invalid.blockers.some(x=>x.code==="FIELD_RECORD_NOT_CREATED"));
assert(invalid.blockers.some(x=>x.code==="SOURCE_FIELD_MAPPING_MISSING"));
assert(invalid.blockers.some(x=>x.code==="SOURCE_CLAIM_MAPPING_MISSING"));
assert.equal(invalid.publication_approved,false);
assert.equal(invalid.registry_changed,false);
assert.equal(JSON.stringify(registry),original,"audit must not mutate supplied registry");

const mapped=proposal();
mapped.based_on.draft_record_id="AA-FIELD-EBRU-001";
mapped.proposed_source_references[0].linked_field_record_ids=["AA-FIELD-EBRU-001"];
mapped.proposed_source_references[0].claim_mappings=[{field_record_id:"AA-FIELD-EBRU-001",claim_ids:["EBRU-CLAIM-01"]}];
mapped.proposed_source_references[0].mapping_status="mapped";
let result=Audit.audit(registry,mapped,schema);
assert.equal(result.status,"ready_for_manual_editor_review");
assert.equal(result.errors.length,0);

const collision=proposal();collision.proposed_source_references[0].proposed_source_id="SRC-UNESCO-00644";
result=Audit.audit(registry,collision,schema);
assert(result.errors.some(x=>x.code==="ID_COLLISION"),"existing IDs must block candidate reuse");

const dangling=proposal();dangling.proposed_source_references[0].linked_field_record_ids=["AA-FIELD-MISSING"];
dangling.proposed_source_references[0].claim_mappings=[{field_record_id:"AA-FIELD-MISSING",claim_ids:["C-1"]}];
dangling.proposed_source_references[0].mapping_status="mapped";
result=Audit.audit(registry,dangling,schema);
assert(result.errors.some(x=>x.code==="SOURCE_FIELD_DANGLING"));
assert(result.errors.some(x=>x.code==="CLAIM_FIELD_MISSING"));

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

const objectProposal=proposal();
objectProposal.based_on.draft_record_id="AA-FIELD-EBRU-001";
objectProposal.proposed_source_references[0].linked_field_record_ids=["AA-FIELD-EBRU-001"];
objectProposal.proposed_source_references[0].claim_mappings=[{field_record_id:"AA-FIELD-EBRU-001",claim_ids:["EBRU-CLAIM-01"]}];
objectProposal.proposed_source_references[0].mapping_status="mapped";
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

const report=Audit.report(Audit.audit(registry,proposal(),schema));
assert.equal(report.decision,"not_approved");assert.equal(report.publication_approved,false);assert.equal(report.registry_changed,false);assert.equal(report.automatic_ingestion,false);
assert(!JSON.stringify(report).includes("Test source"),"report must not copy draft or source free text");
console.log("PASS: live registry matches the supplied JSON Schema and its graph references");
console.log("PASS: missing field-record and claim mappings are blocked");
console.log("PASS: ID collisions, dangling links and unsafe publication flags are blocked");
console.log("PASS: maker/object candidates remain pending and maker attribution is not inferred");
console.log("PASS: mapped proposal can pass preflight without changing or approving the live registry");
console.log("PASS: audit report excludes source and draft free text");
