const assert=require("node:assert/strict");
require("./review-desk-core.js");
const {validateDraft,report,buildRegistryProposal}=globalThis.AtlasReviewCore;
const base={
 schema:"anatolian-atlas-public-field-draft-v1",record_id:"AA-NOTE-20261220-0900",status:"draft_requires_editorial_review",
 craft:{family_id:"AA-C07",local_practice_name:null},
 place:{country:"Türkiye",region:null,district:null,permission:false},
 evidence:{basis:"public_source",observation_date:null,sources:[{title:"Source",url:"https://example.org/source",access_date:"2026-12-20"}]},
 claims:[{claim_text:"This practice is described in the source.",source_indexes:[0],source_mapping_valid:true}],
 practice:null,practitioner:{public_name:null,workshop_name:null,interview_notes:null,direct_quotation:null},
 labour:null,object:{reference:null,description:null,provenance_evidence:null,stock_status:null,price:null},
 media:{photographs:[],audio_references:[]},
 permissions_applied:{scope_and_withdrawal_explained:true,anonymous_field_notes:false,practitioner_account:false,name:false,workshop:false,place:false,quotation:false,photographs:false,audio:false,labour:false,provenance:false,commercial_information:false},
 withheld_fields:[],private_researcher_notes_excluded:true,consent_evidence_reference_excluded:true,
 editorial_review:{status:"pending",publication_approved:false,requires_source_rights_provenance_and_consent_check:true}
};
let r=validateDraft(base);assert.equal(r.blocked,false,"valid anonymous public-source draft should pass structural checks");
r=validateDraft({schema:"anatolian-atlas-field-note-private-v1",fields:{privateNotes:"secret"}});assert.equal(r.privateFile,true,"private files must be rejected");
const name=structuredClone(base);name.practitioner.public_name="Public name";r=validateDraft(name);assert(r.errors.some(e=>e.code==="PERMISSION_NAME"),"name without permission must block");
const stock=structuredClone(base);stock.object.price="10 EUR";r=validateDraft(stock);assert(r.errors.some(e=>e.code==="PERMISSION_COMMERCE"),"price without separate commercial permission must block");
const badSource=structuredClone(base);badSource.evidence.sources[0].url="http://example.org";r=validateDraft(badSource);assert(r.errors.some(e=>e.code==="SOURCE_INVALID"),"non-HTTPS source must block");
const privateFlag=structuredClone(base);privateFlag.private_researcher_notes_excluded=false;r=validateDraft(privateFlag);assert(r.errors.some(e=>e.code==="PRIVATE_NOTES_FLAG"),"missing privacy guard must block");
const approved=structuredClone(base);approved.editorial_review.publication_approved=true;r=validateDraft(approved);assert(r.errors.some(e=>e.code==="APPROVAL_STATE"),"pre-approved drafts must block");
const rep=report(base,validateDraft(base),[{id:"check_1",checked:true}]);assert.equal(rep.publication_approved,false);assert.equal(rep.decision,"not_approved");assert.equal(rep.registry_changed,false);assert.equal("practice" in rep,false);
console.log("PASS: anonymous public draft structural checks");
console.log("PASS: private note rejection, permission gates, HTTPS sources and privacy flags");
console.log("PASS: report excludes draft content and never approves or changes registry");

const allChecks=Array.from({length:7},(_,i)=>({id:"check_"+(i+1),checked:true}));
assert.throws(()=>buildRegistryProposal(base,validateDraft(base),allChecks.slice(0,6),{primaryReviewerRef:"A1",independentReviewerRef:"B2",independentReviewConfirmed:true,authorityConfirmed:true}),/seven human editorial checks/);
assert.throws(()=>buildRegistryProposal(base,validateDraft(base),allChecks,{primaryReviewerRef:"A1",independentReviewerRef:"A1",independentReviewConfirmed:true,authorityConfirmed:true}),/must be different/);
assert.throws(()=>buildRegistryProposal(base,validateDraft(base),allChecks,{primaryReviewerRef:"A1",independentReviewerRef:"B2",independentReviewConfirmed:false,authorityConfirmed:true}),/attestations/);
const emptyProposal=buildRegistryProposal(base,validateDraft(base),allChecks,{primaryReviewerRef:"ED-01",independentReviewerRef:"ED-02",independentReviewConfirmed:true,authorityConfirmed:true});
assert.equal(emptyProposal.schema,"anatolian-atlas-registry-change-proposal-v1");
assert.equal(emptyProposal.safety.registry_changed,false);
assert.equal(emptyProposal.safety.publication_approved,false);
assert.equal(emptyProposal.maker_record_candidate,null);
assert.equal(emptyProposal.object_passport_candidate,null);
const consented=structuredClone(base);
consented.practitioner.public_name="Public maker name";
consented.practitioner.workshop_name="Public workshop";
consented.place.region="Aydın";
consented.place.permission=true;
consented.labour={roles:["Ebru uygulayıcısı"],working_time:"Two days",compensation_and_conditions:"Shared voluntarily",learning_path:"Apprenticeship"};
consented.object={reference:"OBJ-01",description:"Handmade marbled paper",provenance_evidence:"Material and production evidence need claim-level mapping",stock_status:"Available",price:"100 EUR"};
consented.permissions_applied.name=true;
consented.permissions_applied.workshop=true;
consented.permissions_applied.place=true;
consented.permissions_applied.labour=true;
consented.permissions_applied.provenance=true;
consented.permissions_applied.commercial_information=true;
consented.permissions_applied.scope_and_withdrawal_explained=true;
consented.permissions_applied.anonymous_field_notes=true;
consented.permissions_applied.practitioner_account=true;
const consentResult=validateDraft(consented);assert.equal(consentResult.blocked,false,JSON.stringify(consentResult.errors));
const proposal=buildRegistryProposal(consented,consentResult,allChecks,{primaryReviewerRef:"ED-01",independentReviewerRef:"ED-02",independentReviewConfirmed:true,authorityConfirmed:true});
assert.equal(proposal.maker_record_candidate.status,"consent_verified");
assert.equal(proposal.maker_record_candidate.public_name,"Public maker name");
assert.equal(proposal.maker_record_candidate.review.publication_approved,false);
assert.equal(proposal.maker_record_candidate.review.review_status,"pending");
assert.equal(proposal.object_passport_candidate.status,"evidence_pending");
assert.equal(proposal.object_passport_candidate.maker_id,null,"maker-to-object authorship must not be inferred");
assert(proposal.object_passport_candidate.provenance_claims.every(x=>x.status==="unverified"&&x.evidence_ids.length===0));
assert.equal(proposal.object_passport_candidate.commercial.availability,"unknown");
assert.equal(proposal.object_passport_candidate.commercial.sales_permission,"not_requested");
assert.equal(proposal.object_passport_candidate.commercial.price,null);
assert.equal(proposal.field_record_candidate.schema,"anatolian-atlas-field-record-v1");
assert.equal(proposal.field_record_candidate.review.review_status,"pending");
assert.equal(proposal.field_record_candidate.review.publication_approved,false);
assert.equal(proposal.field_record_candidate.claims[0].claim_status,"unverified");
assert.deepEqual(proposal.field_record_candidate.claims[0].evidence_source_ids,[proposal.proposed_source_references[0].proposed_source_id]);
assert.deepEqual(proposal.field_record_candidate.source_register[0].supports_claim_ids,[proposal.field_record_candidate.claims[0].claim_id]);
assert.equal(proposal.proposed_source_references[0].linked_field_record_ids[0],proposal.field_record_candidate.record_id);
assert.deepEqual(proposal.proposed_source_references[0].claim_mappings[0].claim_ids,[proposal.field_record_candidate.claims[0].claim_id]);
assert.equal(proposal.proposed_source_references[0].mapping_status,"mapped");
assert.equal(proposal.safety.automatic_registry_ingestion,false);
assert(proposal.manual_integration_requirements.length>=6);
console.log("PASS: registry proposal requires all checks, two distinct editors and explicit attestations");
console.log("PASS: maker consent scope is separated from publication approval");
console.log("PASS: object provenance and commercial data remain pending/unverified without claim mapping");
console.log("PASS: proposal is an offline package and never mutates the live registry");