const assert=require("node:assert/strict");
require("./review-desk-core.js");
const {validateDraft,report}=globalThis.AtlasReviewCore;
const base={
 schema:"anatolian-atlas-public-field-draft-v1",record_id:"AA-NOTE-20261220-0900",status:"draft_requires_editorial_review",
 craft:{family_id:"AA-C07",local_practice_name:null},
 place:{country:"Türkiye",region:null,district:null,permission:false},
 evidence:{basis:"public_source",observation_date:null,sources:[{title:"Source",url:"https://example.org/source",access_date:"2026-12-20"}]},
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