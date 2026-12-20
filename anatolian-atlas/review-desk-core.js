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
    if(d.claims!==undefined){
      if(!Array.isArray(d.claims))add("CLAIMS_TYPE","Claim rows must be an array.");
      else d.claims.forEach((claim,i)=>{
        if(!obj(claim)){add("CLAIM_ROW_TYPE","Claim row "+(i+1)+" must be an object.");return;}
        if(!has(claim.claim_text)||String(claim.claim_text).trim().length<8)add("CLAIM_TEXT","Claim row "+(i+1)+" needs a clear statement of at least eight characters.");
        if(!Array.isArray(claim.source_indexes))add("CLAIM_SOURCE_INDEXES","Claim row "+(i+1)+" must contain a source-index array.");
        else{
          const seen=new Set();
          claim.source_indexes.forEach(index=>{
            if(!Number.isInteger(index)||index<0||index>=src.length)add("CLAIM_SOURCE_RANGE","Claim row "+(i+1)+" points to a source number that is not present.");
            if(seen.has(index))add("CLAIM_SOURCE_DUPLICATE","Claim row "+(i+1)+" repeats a source number.");
            seen.add(index);
          });
        }
        if(claim.source_mapping_valid===false)add("CLAIM_SOURCE_FORMAT","Claim row "+(i+1)+" has an invalid source-number mapping. Use comma-separated source numbers such as 1,2.");
      });
      if(d.claims.length===0)warnings.push("No claim rows were supplied. A field-record candidate can be prepared, but the integration auditor will block it until claims and source mappings are added.");
    }else{
      warnings.push("This is an older draft without explicit claim-to-source mappings. Add claim rows in the field-capture desk before preparing a new registry proposal.");
    }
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
    const src=Array.isArray(d.evidence.sources)?d.evidence.sources:[];
    const inputClaims=Array.isArray(d.claims)?d.claims:[];
    if(!inputClaims.length)throw new Error("Add at least one claim row and map each supported claim to source numbers in the field-capture desk.");
    inputClaims.forEach((claim,i)=>{
      if(!claim||typeof claim.claim_text!=="string"||claim.claim_text.trim().length<8)throw new Error("Claim row "+(i+1)+" needs a clear statement.");
      if(claim.source_mapping_valid===false||!Array.isArray(claim.source_indexes)||claim.source_indexes.some(index=>!Number.isInteger(index)||index<0||index>=src.length))throw new Error("Claim row "+(i+1)+" has an invalid source mapping.");
    });
    const fieldRecordId="AA-FIELD-DRAFT-"+token;
    const claimCandidates=inputClaims.map((claim,i)=>{
      const claimId="CLM-DRAFT-"+token+"-"+String(i+1).padStart(3,"0");
      const evidenceIds=[...new Set(claim.source_indexes||[])].map(index=>"SRC-"+token+"-"+String(index+1).padStart(2,"0"));
      return{
        claim_id:claimId,
        statement:{tr:String(claim.claim_text).trim(),en:"",de:""},
        claim_status:"unverified",
        evidence_source_ids:evidenceIds
      };
    });
    const sourceCandidates=src.map((s,i)=>{
      const sourceId="SRC-"+token+"-"+String(i+1).padStart(2,"0");
      const claimIds=claimCandidates.filter(claim=>claim.evidence_source_ids.includes(sourceId)).map(claim=>claim.claim_id);
      return{
        proposed_source_id:sourceId,
        title:String(s.title||"").trim(),url:String(s.url||"").trim(),
        access_date:s.access_date||null,
        proposed_source_type:"fieldwork_reference_candidate",
        linked_field_record_ids:[fieldRecordId],
        claim_mappings:claimIds.length?[{field_record_id:fieldRecordId,claim_ids:claimIds}]:[],
        mapping_status:claimIds.length?"mapped":"needs_claim_mapping"
      };
    });
    const sourceRegister=sourceCandidates.map((s,i)=>({
      source_id:s.proposed_source_id,
      source_type:s.proposed_source_type,
      title:s.title,
      author_or_publisher:null,
      publication_or_inscription_date:null,
      url:s.url,
      access_date:s.access_date,
      rights_status:"pending_editorial_rights_check",
      supports_claim_ids:claimCandidates.filter(claim=>claim.evidence_source_ids.includes(s.proposed_source_id)).map(claim=>claim.claim_id)
    }));
    const date=String(d.created_at||new Date().toISOString()).slice(0,10);
    const practice=d.practice||{};
    const localName=d.craft.local_practice_name||"";
    const place=d.place||{};
    const labour=d.labour||{};
    const steps=Array.isArray(practice.process_steps)?practice.process_steps:[];
    const fieldRecordCandidate={
      schema:"anatolian-atlas-field-record-v1",
      record_id:fieldRecordId,
      version:1,
      record_date:date,
      updated_date:date,
      status:"draft_requires_editorial_review",
      record_type:"anonymous_submission_pre_fieldwork_draft",
      craft_family_id:d.craft.family_id,
      title:{
        tr:"Saha kayıt taslağı"+(localName?" — "+localName:""),
        en:"Field record draft — "+d.craft.family_id,
        de:"Felddatensatz-Entwurf — "+d.craft.family_id
      },
      scope:{
        tr:"Anonim saha kayıt aracından alınan taslak. İddialar ayrı ayrı kaynaklarla eşleştirilmiş olabilir; hiçbir iddia bağımsız editoryal kontrolden geçmemiştir. Kişi, atölye, nesne ve yer bilgileri ayrıca denetlenmelidir.",
        en:"Draft from the anonymous field-capture tool. Claims may be mapped to sources, but none has passed independent editorial review. Person, workshop, object and location details require separate checks.",
        de:"Entwurf aus dem anonymen Felderfassungstool. Aussagen können Quellen zugeordnet sein, wurden aber noch keiner unabhängigen redaktionellen Prüfung unterzogen. Angaben zu Personen, Werkstätten, Objekten und Orten müssen gesondert geprüft werden."
      },
      evidence_limits:{
        field_visit_completed:false,
        practitioner_interview_completed:false,
        workshop_verified:false,
        maker_verified:false,
        specific_object_provenance_verified:false,
        current_material_batch_verified:false,
        product_stock_or_price_verified:false,
        commercial_authorisation_verified:false,
        images_reproduced:false,
        statement:{
          tr:"Bu kayıt bir editoryal taslaktır. Kaynak eşlemesi, bağımsız doğrulama veya yayın onayı anlamına gelmez.",
          en:"This is an editorial draft. Source mapping does not mean independent verification or publication approval.",
          de:"Dies ist ein redaktioneller Entwurf. Eine Quellenzuordnung bedeutet weder unabhängige Verifizierung noch Veröffentlichungsfreigabe."
        }
      },
      craft:{
        local_practice_name:localName||null,
        language_or_variant:null,
        description:{tr:"",en:"",de:""}
      },
      place:{
        country:"Türkiye",
        province_or_region:p.place===true?(place.region||null):null,
        district:p.place===true?(place.district||null):null,
        location_status:p.place===true?"user_submitted_permission_scoped_pending_review":"national_scope_only_no_local_site_verified",
        place_evidence_refs:[],
        note:{
          tr:"Yer bilgisi varsa, yalnızca izin kapsamındaki kullanıcı beyanıdır; bağımsız konum doğrulaması değildir.",
          en:"Any location is a permission-scoped user submission, not an independently verified site.",
          de:"Etwaige Ortsangaben sind eine zustimmungsgemäß bereitgestellte Nutzerangabe, kein unabhängig verifizierter Standort."
        }
      },
      documented_process_overview:{
        tr:steps,
        en:[],
        de:[],
        caveat:{
          tr:"Gönderilen işlem adımları taslak notlardır; kaynak ve saha doğrulaması yapılmadan geleneksel veya evrensel reçete sayılmaz.",
          en:"Submitted process steps are draft notes, not a traditional or universal recipe before source and field verification.",
          de:"Übermittelte Arbeitsschritte sind Entwurfsnotizen und ohne Quellen- und Feldprüfung kein traditionelles oder allgemeingültiges Rezept."
        }
      },
      materials_and_tools:[],
      technique_families_source_recorded:[],
      labour_and_transmission:{
        transmission:{tr:"",en:"",de:""},
        roles_source_recorded:[],
        working_time:"not_recorded",
        compensation_or_price:"not_recorded",
        labour_conditions:"not_recorded",
        current_market_status:"not_researched",
        source_ids:[]
      },
      historical_context:{tr:"",en:"",de:""},
      claims:claimCandidates,
      fieldwork_questions:[],
      labour_and_economy:{
        status:"not_collected",
        note:{
          tr:"Ücret, fiyat, kapasite ve gelir hakkında doğrulanmış bir iddia bu taslakta üretilmez.",
          en:"No verified claim about wages, prices, capacity or income is created in this draft.",
          de:"Dieser Entwurf enthält keine verifizierte Aussage zu Löhnen, Preisen, Kapazität oder Einkommen."
        }
      },
      media:[],
      consent:{
        identifiable_person_or_workshop_included:!!(p.name===true||p.workshop===true),
        interview_consent:p.practitioner_account===true?"granted":"not_applicable_no_interview",
        name_publication_consent:p.name===true?"granted":"not_applicable_no_person_named",
        image_or_audio_publication_consent:(p.photographs===true||p.audio===true)?"granted":"not_applicable_no_media_reproduced",
        scope_and_withdrawal_explained:p.scope_and_withdrawal_explained===true,
        evidence_reference:null
      },
      review:{
        review_status:"pending",
        independent_field_verification:false,
        reviewer:null,
        review_date:null,
        publication_approved:false,
        approval_scope:"Draft package only; not approved for public publication.",
        open_questions:[
          "Independently verify every claim and its cited source.",
          "Check the separate consent scope, withdrawal route, identifying details and media rights.",
          "Do not infer maker identity, object authorship, provenance or commercial permission."
        ]
      },
      source_register:sourceRegister,
      publication_note:{
        tr:"Bu dosya henüz yayınlanmamış bir adaydır. Kaynak eşlemesi, iddianın doğrulandığı veya yayına uygun olduğu anlamına gelmez.",
        en:"This file is an unpublished candidate. Source mapping does not mean a claim is verified or ready for publication.",
        de:"Diese Datei ist ein unveröffentlichter Vorschlag. Eine Quellenzuordnung bedeutet nicht, dass eine Aussage verifiziert oder veröffentlichungsreif ist."
      }
    };
    const practitioner=d.practitioner||{},objectData=d.object||{};
    const makerPresent=!!(practitioner.public_name||practitioner.workshop_name||practitioner.interview_notes||has(labour.roles)||has(labour.working_time)||has(labour.compensation_and_conditions)||has(labour.learning_path));
    let maker=null;
    if(makerPresent){
      const region=p.place===true&&has(place.region)?place.region:null;
      const district=p.place===true&&has(place.district)?place.district:null;
      maker={
        schema:"anatolian-atlas-maker-record-v1",
        maker_id:"AA-MAKER-"+token,
        status:"consent_verified",
        craft_family_ids:[d.craft.family_id],
        public_name:p.name===true?practitioner.public_name||null:null,
        workshop_name:p.workshop===true?practitioner.workshop_name||null:null,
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
    const provenanceLines=String(objectData.provenance_evidence||"").split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
    let objectCandidate=null;
    if(p.provenance===true&&(has(objectData.reference)||has(objectData.description)||provenanceLines.length)){
      objectCandidate={
        schema:"anatolian-atlas-object-passport-v1",
        object_id:"AA-OBJECT-"+token,
        craft_family_id:d.craft.family_id,
        maker_id:null,
        status:"evidence_pending",
        description:[objectData.reference,objectData.description].filter(Boolean).join(" — "),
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
      based_on:{draft_record_id:id,field_record_candidate_id:fieldRecordId,craft_family_id:d.craft.family_id,evidence_basis:d.evidence.basis},
      editorial_attestation:{
        primary_reviewer_reference:primary,
        independent_reviewer_reference:independent,
        independent_review_confirmed:true,
        authority_confirmed:true,
        checklist_ids:checks.map(x=>x.id),
        editorial_decision:"proposal_prepared_not_published"
      },
      field_record_candidate:fieldRecordCandidate,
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
        "Check the field-record, claim, source, maker and object candidate IDs against the repository before integration.",
        "Verify each claim against its source; all claim statuses remain unverified until a human reviewer records a justified status.",
        "Add the new field-record candidate to the full field-record JSON catalogue only after a maintainer checks the record shape and all source mappings.",
        "Do not promote the maker beyond consent_verified until identity, role and field evidence are separately verified.",
        "Keep the object passport at evidence_pending until every object-specific provenance claim has attributable evidence.",
        "Keep commercial availability unknown and sales permission not_requested unless separately verified and authorised.",
        "A maintainer must manually review and commit any registry changes; this downloaded proposal does not modify the live registry."
      ]
    };
  }
  return{validateDraft,report,buildRegistryProposal};
});