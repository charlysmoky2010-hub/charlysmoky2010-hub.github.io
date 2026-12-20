(function(root,factory){
  const api=factory();
  if(typeof module!=="undefined"&&module.exports) module.exports=api;
  if(root) root.AtlasReviewCore=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(){
  "use strict";
  const has=v=>typeof v==="string"?v.trim().length>0:Array.isArray(v)?v.length>0:v!==null&&v!==undefined;
  const obj=v=>v&&typeof v==="object"&&!Array.isArray(v);
  const secureUrl=v=>{try{const u=new URL(String(v));return u.protocol==="https:";}catch{return false;}};
  const get=(o,p)=>p.split(".").reduce((v,k)=>v&&v[k]!==undefined?v[k]:undefined,o);
  function validateDraft(d){
    const errors=[],warnings=[],facts=[];
    const add=(code,message)=>errors.push({code,message});
    if(!obj(d)){add("NOT_OBJECT","The selected JSON must contain one object.");return{errors,warnings,facts,blocked:true,privateFile:false};}
    if(d.schema==="anatolian-atlas-field-note-private-v1"){
      add("PRIVATE_NOTE","This is a private field note. It is not accepted by the public-draft review desk. Keep it off public repositories.");
      return{errors,warnings,facts,blocked:true,privateFile:true};
    }
    if(d.schema!=="anatolian-atlas-public-field-draft-v1")add("SCHEMA","Unsupported file type. Select an Anatolian Atlas anonymous public draft.");
    if(!has(d.record_id)||!/^[A-Za-z0-9][A-Za-z0-9._-]{2,100}$/.test(String(d.record_id||"")))add("RECORD_ID","The record code is missing or malformed.");
    if(d.status!=="draft_requires_editorial_review")add("STATUS","The file is not marked as a draft awaiting editorial review.");
    if(!has(get(d,"craft.family_id")))add("CRAFT","Craft family is missing.");
    if(!has(get(d,"evidence.basis")))add("BASIS","Evidence basis is missing.");
    if(!Array.isArray(get(d,"evidence.sources")))add("SOURCES_TYPE","The source register must be an array.");
    const src=Array.isArray(get(d,"evidence.sources"))?d.evidence.sources:[];
    src.forEach((s,i)=>{if(!obj(s)||!has(s.title)||!secureUrl(s.url))add("SOURCE_INVALID","Source "+(i+1)+" needs a title and an HTTPS URL.");});
    if(get(d,"evidence.basis")==="public_source"&&src.length===0)add("SOURCE_REQUIRED","A public-source draft needs at least one valid source.");
    if(!Array.isArray(d.withheld_fields))add("WITHHELD","The withheld-fields register must be an array.");
    if(d.private_researcher_notes_excluded!==true)add("PRIVATE_NOTES_FLAG","The draft does not confirm that private researcher notes were excluded.");
    if(d.consent_evidence_reference_excluded!==true)add("CONSENT_REF_FLAG","The draft does not confirm that private consent references were excluded.");
    const p=d.permissions_applied||{};
    if(!obj(p))add("PERMISSIONS_TYPE","Separate permission flags are missing.");
    if(get(d,"editorial_review.status")!=="pending")add("REVIEW_STATE","Editorial review must remain pending.");
    if(get(d,"editorial_review.publication_approved")!==false)add("APPROVAL_STATE","A draft must never arrive pre-approved.");
    if(get(d,"editorial_review.requires_source_rights_provenance_and_consent_check")!==true)add("REVIEW_FLAG","Required editorial checks are not flagged.");
    if(p.scope_and_withdrawal_explained!==true)add("SCOPE_PERMISSION","Purpose, scope and withdrawal route are not confirmed.");
    const requirePermission=(path,flag,label)=>{
      if(has(get(d,path))&&p[flag]!==true)add("PERMISSION_"+flag.toUpperCase(),label+" is present without its separate publication permission.");
    };
    requirePermission("practitioner.public_name","name","A public practitioner name");
    requirePermission("practitioner.workshop_name","workshop","A workshop name");
    requirePermission("practitioner.interview_notes","practitioner_account","Practitioner interview notes");
    if(has(get(d,"practitioner.interview_notes"))&&p.anonymous_field_notes!==true)add("PERMISSION_NOTES","Interview notes are present without anonymous field-note permission.");
    requirePermission("practitioner.direct_quotation","quotation","A direct quotation");
    if(has(get(d,"practitioner.direct_quotation"))&&(p.practitioner_account!==true||p.anonymous_field_notes!==true))add("QUOTE_SCOPE","A direct quotation also requires practitioner-account and anonymous-note permissions.");
    if(has(get(d,"place.region"))||has(get(d,"place.district"))){
      if(p.place!==true)add("PERMISSION_PLACE","Location details are present without location permission.");
    }
    if(has(d.labour)){
      if(p.labour!==true)add("PERMISSION_LABOUR","Labour details are present without labour-information permission.");
      if(get(d,"evidence.basis")!=="public_source"&&p.anonymous_field_notes!==true)add("LABOUR_NOTES_SCOPE","Non-public-source labour details require anonymous field-note permission as well.");
    }
    const objectPaths=["object.reference","object.description","object.provenance_evidence"];
    if(objectPaths.some(path=>has(get(d,path)))&&p.provenance!==true)add("PERMISSION_PROVENANCE","Object or provenance details are present without provenance permission.");
    if((has(get(d,"object.stock_status"))||has(get(d,"object.price")))&&p.commercial_information!==true)add("PERMISSION_COMMERCE","Stock or price is present without separate commercial-information permission.");
    if(has(d.practice)&&get(d,"evidence.basis")!=="public_source"&&p.anonymous_field_notes!==true)add("PERMISSION_PRACTICE","Non-public-source practice notes require anonymous field-note permission.");
    const photos=get(d,"media.photographs");
    if(has(photos)){
      if(p.photographs!==true)add("PERMISSION_PHOTO","Photo references are present without photo permission.");
      if(!Array.isArray(photos))add("PHOTO_TYPE","Photo references must be an array.");
      else photos.forEach((m,i)=>{if(!obj(m)||!secureUrl(m.url)||!has(m.creator)||!has(m.licence)||!has(m.attribution))add("PHOTO_RIGHTS","Photo "+(i+1)+" needs an HTTPS URL, creator, licence and attribution.");});
    }
    const audio=get(d,"media.audio_references");
    if(has(audio)&&p.audio!==true)add("PERMISSION_AUDIO","Audio references are present without audio permission.");
    if(has(audio)&&!Array.isArray(audio))add("AUDIO_TYPE","Audio references must be an array.");
    facts.push({sourceCount:src.length,photoCount:Array.isArray(photos)?photos.length:0,audioCount:Array.isArray(audio)?audio.length:0,withheldCount:Array.isArray(d.withheld_fields)?d.withheld_fields.length:0});
    warnings.push("A successful structural check is not publication approval. A human editor must still inspect free text, consent evidence, source accuracy, rights and provenance.");
    warnings.push("This tool cannot reliably detect personal data, coercion, misleading claims, cultural harm or image-rights conflicts in free text.");
    return{errors,warnings,facts,blocked:errors.length>0,privateFile:false};
  }
  function report(d,result,checks){
    const items=Array.isArray(checks)?checks:[];
    return{
      schema:"anatolian-atlas-editorial-review-report-v1",
      record_id:has(d&&d.record_id)?String(d.record_id):null,
      reviewed_at:new Date().toISOString(),
      validation:{status:result&&result.blocked?"blocked":"structurally_valid_review_required",error_codes:(result&&result.errors||[]).map(x=>x.code),facts:result&&result.facts||{}},
      manual_checks:items.map(x=>({id:String(x.id),checked:x.checked===true})),
      decision:"not_approved",
      publication_approved:false,
      registry_changed:false,
      note:"This report records checks only. It does not publish, approve, ingest or alter the evidence registry."
    };
  }

  function buildRegistryProposal(d,result,checks,decision){
    if(!d||!result||result.blocked||result.privateFile)throw new Error("Only a structurally valid anonymous public draft can be packaged.");
    if(!Array.isArray(checks)||checks.length!==7||checks.some(x=>x.checked!==true))throw new Error("All seven human editorial checks must be completed.");
    const primary=String(decision&&decision.primaryReviewerRef||"").trim();
    const independent=String(decision&&decision.independentReviewerRef||"").trim();
    if(primary.length<2||independent.length<2)throw new Error("Two reviewer references are required.");
    if(primary.toLowerCase()===independent.toLowerCase())throw new Error("Primary and independent reviewer references must be different.");
    if(decision.authorityConfirmed!==true||decision.independentReviewConfirmed!==true)throw new Error("Both editorial attestations must be explicitly confirmed.");
    const p=d.permissions_applied||{},id=String(d.record_id),token=id.toUpperCase().replace(/[^A-Z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,42);
    const sourceCandidates=(d.evidence.sources||[]).map((s,i)=>({
      proposed_source_id:"SRC-"+token+"-"+String(i+1).padStart(2,"0"),
      title:String(s.title).trim(),url:String(s.url).trim(),
      access_date:s.access_date||null,
      proposed_source_type:"fieldwork_reference_candidate",
      linked_field_record_ids:[],
      mapping_status:"needs_claim_and_field_record_mapping"
    }));
    const labour=d.labour||{},pr=d.practitioner||{},place=d.place||{},objData=d.object||{};
    const makerPresent=!!(pr.public_name||pr.workshop_name||pr.interview_notes||has(labour.roles)||has(labour.working_time)||has(labour.compensation_and_conditions)||has(labour.learning_path));
    let maker=null;
    if(makerPresent){
      const region=p.place===true&&has(place.region)?place.region:null;
      const district=p.place===true&&has(place.district)?place.district:null;
      maker={
        schema:"anatolian-atlas-maker-record-v1",
        maker_id:"AA-MAKER-"+token,
        status:"consent_verified",
        craft_family_ids:[d.craft.family_id],
        public_name:p.name===true?pr.public_name||null:null,
        workshop_name:p.workshop===true?pr.workshop_name||null:null,
        place:{region,district,precision:district?"district":region?"region":"not_public"},
        consent:{
          scope_explained:p.scope_and_withdrawal_explained===true,
          withdrawal_explained:p.scope_and_withdrawal_explained===true,
          name_publication:p.name===true?"granted":"not_requested",
          workshop_publication:p.workshop===true?"granted":"not_requested",
          place_publication:p.place===true?"granted":"not_requested",
          interview_publication:p.practitioner_account===true&&p.anonymous_field_notes===true?"granted":"not_requested",
          image_publication:p.photographs===true?"granted":"not_requested",
          labour_publication:p.labour===true?"granted":"not_requested"
        },
        practice:{
          roles:p.labour===true&&Array.isArray(labour.roles)?labour.roles:[],
          skills:[],
          learning_path:p.labour===true?labour.learning_path||null:null
        },
        labour:{
          details_status:p.labour===true?"consent_verified":"not_collected",
          working_time:p.labour===true?labour.working_time||null:null,
          compensation_context:p.labour===true?labour.compensation_and_conditions||null:null
        },
        source_ids:[],
        review:{review_status:"pending",independent_cross_check:true,publication_approved:false}
      };
    }
    const provenanceLines=String(objData.provenance_evidence||"").split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
    let objectCandidate=null;
    if(p.provenance===true&&(has(objData.reference)||has(objData.description)||provenanceLines.length)){
      objectCandidate={
        schema:"anatolian-atlas-object-passport-v1",
        object_id:"AA-OBJECT-"+token,
        craft_family_id:d.craft.family_id,
        maker_id:null,
        status:"evidence_pending",
        description:[objData.reference,objData.description].filter(Boolean).join(" — "),
        materials:[],
        process:[],
        provenance_claims:provenanceLines.map(claim=>({claim,status:"unverified",evidence_ids:[]})),
        rights:{
          image_rights:p.photographs===true?"granted":"not_applicable",
          publication_permission:"granted"
        },
        commercial:{availability:"unknown",sales_permission:"not_requested",price:null,currency:null,verified_at:null,evidence_ids:[]}
      };
    }
    return{
      schema:"anatolian-atlas-registry-change-proposal-v1",
      proposal_id:"AA-PROPOSAL-"+token,
      created_at:new Date().toISOString(),
      proposal_status:"ready_for_manual_registry_editor",
      based_on:{draft_record_id:id,craft_family_id:d.craft.family_id,evidence_basis:d.evidence.basis},
      editorial_attestation:{
        primary_reviewer_reference:primary,
        independent_reviewer_reference:independent,
        independent_review_confirmed:true,
        authority_confirmed:true,
        checklist_ids:checks.map(x=>x.id),
        editorial_decision:"proposal_prepared_not_published"
      },
      proposed_source_references:sourceCandidates,
      maker_record_candidate:maker,
      object_passport_candidate:objectCandidate,
      safety:{
        private_researcher_notes_included:false,
        consent_evidence_reference_included:false,
        automatic_registry_ingestion:false,
        automatic_publication:false,
        registry_changed:false,
        publication_approved:false,
        id_collision_check_required:true
      },
      manual_integration_requirements:[
        "Check candidate IDs against the latest registry before using them.",
        "Create a field-record entry for this draft before linking proposed sources; do not attach fieldwork sources to an unrelated tradition-level record.",
        "Map each source reference to the exact claim it supports and replace empty evidence_ids only after checking the source.",
        "Do not promote the maker beyond consent_verified until identity, role and field evidence are separately verified.",
        "Keep the object passport at evidence_pending until every object-specific provenance claim has attributable evidence.",
        "Keep commercial availability unknown and sales permission not_requested unless separately verified and authorised.",
        "A maintainer must manually review and commit any registry changes; this downloaded proposal does not modify the live registry."
      ]
    };
  }
  return{validateDraft,report,buildRegistryProposal};
});