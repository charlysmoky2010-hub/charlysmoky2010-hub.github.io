(function(root,factory){
  const api=factory();
  if(typeof module!=="undefined"&&module.exports) module.exports=api;
  if(root) root.AtlasRegistryAudit=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(){
  "use strict";
  const isObject=v=>!!v&&typeof v==="object"&&!Array.isArray(v);
  const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
  const clone=v=>JSON.parse(JSON.stringify(v));
  const asArray=v=>Array.isArray(v)?v:[];
  const push=(list,code,path,message)=>list.push({code,path,message});
  const getPointer=(root,pointer)=>pointer.split("/").slice(1).reduce((v,k)=>v&&v[k.replace(/~1/g,"/").replace(/~0/g,"~")],root);
  function schemaIssues(value,schema,rootSchema,path,issues){
    if(issues.length>=150)return;
    if(schema.$ref){const target=getPointer(rootSchema,schema.$ref);if(!target){push(issues,"SCHEMA_REF",path,"Schema reference could not be resolved.");return;}schemaIssues(value,target,rootSchema,path,issues);return;}
    if(schema.const!==undefined&&value!==schema.const)push(issues,"SCHEMA_CONST",path,"Value does not match the required constant.");
    if(Array.isArray(schema.enum)&&!schema.enum.includes(value))push(issues,"SCHEMA_ENUM",path,"Value is outside the allowed values.");
    if(schema.type){
      const types=Array.isArray(schema.type)?schema.type:[schema.type];
      const ok=types.some(t=>t==="null"?value===null:t==="object"?isObject(value):t==="array"?Array.isArray(value):t==="integer"?Number.isInteger(value):t==="number"?typeof value==="number"&&Number.isFinite(value):t==="string"?typeof value==="string":t==="boolean"?typeof value==="boolean":false);
      if(!ok){push(issues,"SCHEMA_TYPE",path,"Value has the wrong data type.");return;}
    }
    if(schema.format==="date"&&typeof value==="string"){
      const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
      if(!m){push(issues,"SCHEMA_FORMAT_DATE",path,"Date must use YYYY-MM-DD.");}
      else {const d=new Date(Date.UTC(Number(m[1]),Number(m[2])-1,Number(m[3])));if(d.getUTCFullYear()!==Number(m[1])||d.getUTCMonth()!==Number(m[2])-1||d.getUTCDate()!==Number(m[3]))push(issues,"SCHEMA_FORMAT_DATE",path,"Date is not a real calendar date.");}
    }
    if(schema.format==="uri"&&typeof value==="string"){try{const u=new URL(value);if(!u.protocol)throw new Error("uri");}catch{push(issues,"SCHEMA_FORMAT_URI",path,"Value must be an absolute URI.");}}
    if(typeof value==="string"){
      if(Number.isInteger(schema.minLength)&&value.length<schema.minLength)push(issues,"SCHEMA_MIN_LENGTH",path,"String is shorter than the minimum length.");
      if(Number.isInteger(schema.maxLength)&&value.length>schema.maxLength)push(issues,"SCHEMA_MAX_LENGTH",path,"String exceeds the maximum length.");
      if(schema.pattern){try{if(!(new RegExp(schema.pattern)).test(value))push(issues,"SCHEMA_PATTERN",path,"String does not match the required pattern.");}catch{push(issues,"SCHEMA_PATTERN_INVALID",path,"Schema pattern could not be evaluated.");}}
    }
    if(Array.isArray(value)){
      if(Number.isInteger(schema.minItems)&&value.length<schema.minItems)push(issues,"SCHEMA_MIN_ITEMS",path,"Array contains fewer items than required.");
      if(Number.isInteger(schema.maxItems)&&value.length>schema.maxItems)push(issues,"SCHEMA_MAX_ITEMS",path,"Array contains more items than allowed.");
      if(schema.uniqueItems&&new Set(value.map(x=>JSON.stringify(x))).size!==value.length)push(issues,"SCHEMA_UNIQUE_ITEMS",path,"Array contains duplicate items.");
    }
    if(isObject(value)){
      (schema.required||[]).forEach(k=>{if(!own(value,k))push(issues,"SCHEMA_REQUIRED",path+"."+k,"Required property is missing.");});
      const props=schema.properties||{};
      Object.keys(value).forEach(k=>{if(own(props,k))schemaIssues(value[k],props[k],rootSchema,path+"."+k,issues);else if(schema.additionalProperties===false)push(issues,"SCHEMA_EXTRA_PROPERTY",path+"."+k,"Property is not allowed by the registry schema.");});
    }
    if(Array.isArray(value)&&schema.items)value.forEach((v,i)=>schemaIssues(v,schema.items,rootSchema,path+"["+i+"]",issues));
  }
  const collectionTypes={
    craft_family:"craft_families",field_record:"field_records",source:"sources",
    maker:"maker_records",object_passport:"object_passports"
  };
  function idCatalog(registry){
    const map=new Map();
    Object.entries(collectionTypes).forEach(([type,key])=>asArray(registry[key]).forEach(item=>{if(item&&typeof item.id==="string")map.set(item.id,type);else if(item&&typeof item.maker_id==="string")map.set(item.maker_id,type);else if(item&&typeof item.object_id==="string")map.set(item.object_id,type);}));
    return map;
  }
  function graphIssues(registry,issues,allowedPendingFieldIds){
    const catalog=idCatalog(registry),seen=new Map(),pending=allowedPendingFieldIds||new Set();
    Object.entries(collectionTypes).forEach(([type,key])=>(registry[key]||[]).forEach((item,i)=>{
      const id=item&&(item.id||item.maker_id||item.object_id);
      if(typeof id!=="string"||!id)return;
      if(seen.has(id))push(issues,"DUPLICATE_REGISTRY_ID",key+"["+i+"]","Identifier is duplicated across registry records: "+id);
      else seen.set(id,type);
    }));
    const ref=(id,type,path)=>{if(type==="field_record"&&pending.has(id))return;if(!catalog.has(id))push(issues,"DANGLING_REFERENCE",path,"Referenced ID does not exist: "+id);else if(type&&catalog.get(id)!==type)push(issues,"REFERENCE_TYPE",path,"Reference points to the wrong record type: "+id);};
    asArray(registry.craft_families).forEach((x,i)=>{
      ref(x.field_record_id,"field_record","craft_families["+i+"].field_record_id");
      (x.source_ids||[]).forEach(id=>ref(id,"source","craft_families["+i+"].source_ids"));
      (x.maker_record_ids||[]).forEach(id=>ref(id,"maker","craft_families["+i+"].maker_record_ids"));
      (x.object_passport_ids||[]).forEach(id=>ref(id,"object_passport","craft_families["+i+"].object_passport_ids"));
    });
    asArray(registry.field_records).forEach((x,i)=>{
      ref(x.craft_family_id,"craft_family","field_records["+i+"].craft_family_id");
      (x.source_ids||[]).forEach(id=>ref(id,"source","field_records["+i+"].source_ids"));
    });
    asArray(registry.sources).forEach((x,i)=>(x.linked_field_record_ids||[]).forEach(id=>ref(id,"field_record","sources["+i+"].linked_field_record_ids")));
    asArray(registry.maker_records).forEach((x,i)=>{
      (x.craft_family_ids||[]).forEach(id=>ref(id,"craft_family","maker_records["+i+"].craft_family_ids"));
      (x.source_ids||[]).forEach(id=>ref(id,"source","maker_records["+i+"].source_ids"));
    });
    asArray(registry.object_passports).forEach((x,i)=>{
      ref(x.craft_family_id,"craft_family","object_passports["+i+"].craft_family_id");
      if(x.maker_id!==null)ref(x.maker_id,"maker","object_passports["+i+"].maker_id");
      (x.provenance_claims||[]).forEach((claim,j)=>(claim.evidence_ids||[]).forEach(id=>ref(id,"source","object_passports["+i+"].provenance_claims["+j+"].evidence_ids")));
      ((x.commercial||{}).evidence_ids||[]).forEach(id=>ref(id,"source","object_passports["+i+"].commercial.evidence_ids"));
    });
    asArray(registry.relationships).forEach((x,i)=>{
      const fromKey=collectionTypes[x.from_type],toKey=collectionTypes[x.to_type];
      if(!fromKey)push(issues,"RELATIONSHIP_FROM_TYPE","relationships["+i+"].from_type","Unknown relationship source type.");
      else ref(x.from_id,x.from_type,"relationships["+i+"].from_id");
      if(x.to_type==="source")ref(x.to_id,"source","relationships["+i+"].to_id");
      else if(toKey)ref(x.to_id,x.to_type,"relationships["+i+"].to_id");
      else push(issues,"RELATIONSHIP_TO_TYPE","relationships["+i+"].to_type","Unknown relationship target type.");
    });
  }
  const onlyKeys=(value,allowed,path,errors)=>{if(!isObject(value)){push(errors,"PROPOSAL_TYPE",path,"Expected an object.");return;}Object.keys(value).forEach(k=>{if(!allowed.includes(k))push(errors,"PROPOSAL_EXTRA_PROPERTY",path+"."+k,"Unexpected property.");});};
  function audit(registry,proposal,registrySchema){
    const errors=[],blockers=[],warnings=[];
    if(!isObject(registry)){push(errors,"REGISTRY_OBJECT","registry","Registry JSON must be an object.");return result();}
    if(!isObject(proposal)){push(errors,"PROPOSAL_OBJECT","proposal","Proposal JSON must be an object.");return result();}
    if(!isObject(registrySchema)){push(errors,"SCHEMA_MISSING","schema","The official registry JSON Schema is required.");return result();}
    const baseSchemaErrors=[];
    schemaIssues(registry,registrySchema,registrySchema,"registry",baseSchemaErrors);
    if(baseSchemaErrors.length){baseSchemaErrors.forEach(x=>errors.push(x));return result();}
    graphIssues(registry,errors);
    const catalog=idCatalog(registry);
    const fieldIds=new Set(asArray(registry.field_records).map(x=>x.id));
    const craftIds=new Set(asArray(registry.craft_families).map(x=>x.id));
    const sourceIds=new Set(asArray(registry.sources).map(x=>x.id));
    const allIds=new Set(catalog.keys());
    const fieldCandidate=proposal.field_record_candidate;
    const fieldCandidateId=isObject(fieldCandidate)?fieldCandidate.record_id:null;
    const pendingFieldIds=new Set(typeof fieldCandidateId==="string"?[fieldCandidateId]:[]);
    const allowedProposal=["schema","proposal_id","created_at","proposal_status","based_on","editorial_attestation","field_record_candidate","proposed_source_references","maker_record_candidate","object_passport_candidate","safety","manual_integration_requirements"];
    onlyKeys(proposal,allowedProposal,"proposal",errors);
    if(proposal.schema!=="anatolian-atlas-registry-change-proposal-v1")push(errors,"PROPOSAL_SCHEMA","proposal.schema","Unsupported registry proposal package.");
    if(proposal.proposal_status!=="ready_for_manual_registry_editor")push(errors,"PROPOSAL_STATUS","proposal.proposal_status","Proposal is not marked for manual registry review.");
    if(!isObject(proposal.based_on))push(errors,"BASED_ON","proposal.based_on","Proposal basis is missing.");
    else{
      if(typeof proposal.based_on.draft_record_id!=="string"||!proposal.based_on.draft_record_id.trim())push(errors,"DRAFT_ID","proposal.based_on.draft_record_id","Draft record code is required.");
      if(typeof proposal.based_on.craft_family_id!=="string"||!craftIds.has(proposal.based_on.craft_family_id))push(errors,"CRAFT_FAMILY_MISSING","proposal.based_on.craft_family_id","Craft family does not exist in the supplied registry.");
      if(!isObject(fieldCandidate))push(blockers,"FIELD_RECORD_CANDIDATE_MISSING","proposal.field_record_candidate","A complete field-record candidate is required before source references can be attached.");
      else{
        if(typeof fieldCandidateId!=="string"||!fieldCandidateId.trim())push(errors,"FIELD_RECORD_ID","proposal.field_record_candidate.record_id","Field-record candidate ID is missing.");
        else if(allIds.has(fieldCandidateId))push(errors,"ID_COLLISION","proposal.field_record_candidate.record_id","Field-record candidate ID already exists in the live registry: "+fieldCandidateId);
        if(proposal.based_on.field_record_candidate_id!==fieldCandidateId)push(errors,"FIELD_RECORD_ID_MISMATCH","proposal.based_on.field_record_candidate_id","The proposal basis and field-record candidate IDs must match.");
        if(fieldCandidate.craft_family_id!==proposal.based_on.craft_family_id)push(errors,"FIELD_RECORD_CRAFT_MISMATCH","proposal.field_record_candidate.craft_family_id","Candidate craft family must match the proposal basis.");
      }
    }
    const att=proposal.editorial_attestation;
    if(!isObject(att))push(errors,"ATTESTATION","proposal.editorial_attestation","Editorial attestations are missing.");
    else{
      const a=String(att.primary_reviewer_reference||"").trim(),b=String(att.independent_reviewer_reference||"").trim();
      if(a.length<2||b.length<2||a.toLowerCase()===b.toLowerCase()||att.independent_review_confirmed!==true||att.authority_confirmed!==true)push(errors,"ATTESTATION_INVALID","proposal.editorial_attestation","Two distinct reviewer references and both attestations are required.");
      if(att.editorial_decision!=="proposal_prepared_not_published")push(errors,"DECISION_INVALID","proposal.editorial_attestation.editorial_decision","Proposal must remain explicitly unpublished.");
    }
    const safety=proposal.safety;
    const requiredFalse=["private_researcher_notes_included","consent_evidence_reference_included","automatic_registry_ingestion","automatic_publication","registry_changed","publication_approved"];
    if(!isObject(safety))push(errors,"SAFETY_BLOCK","proposal.safety","Safety flags are missing.");
    else{
      requiredFalse.forEach(k=>{if(safety[k]!==false)push(errors,"SAFETY_FLAG","proposal.safety."+k,"Safety flag must remain false.");});
      if(safety.id_collision_check_required!==true)push(errors,"COLLISION_FLAG","proposal.safety.id_collision_check_required","ID collision checking must be required.");
    }
    const proposedSources=Array.isArray(proposal.proposed_source_references)?proposal.proposed_source_references:[];
    if(!Array.isArray(proposal.proposed_source_references))push(errors,"SOURCE_CANDIDATES","proposal.proposed_source_references","Proposed source references must be an array.");
    const proposedSourceIds=new Set();
    const candidateClaimIds=new Set();
    proposedSources.forEach((s,i)=>{
      const p="proposal.proposed_source_references["+i+"]";
      if(!isObject(s)){push(errors,"SOURCE_CANDIDATE_TYPE",p,"Source candidate must be an object.");return;}
      const id=s.proposed_source_id;
      if(typeof id!=="string"||!id.trim())push(errors,"SOURCE_CANDIDATE_ID",p+".proposed_source_id","Proposed source ID is missing.");
      else{
        if(allIds.has(id))push(errors,"ID_COLLISION",p+".proposed_source_id","Proposed ID already exists in the live registry: "+id);
        if(proposedSourceIds.has(id))push(errors,"ID_COLLISION_PROPOSAL",p+".proposed_source_id","Proposed source ID is duplicated in this package: "+id);
        proposedSourceIds.add(id);
      }
      if(typeof s.title!=="string"||!s.title.trim())push(errors,"SOURCE_TITLE",p+".title","Source title is required.");
      try{const u=new URL(String(s.url||""));if(u.protocol!=="https:")throw new Error("https");}catch{push(errors,"SOURCE_URL",p+".url","Every proposed source must use a valid HTTPS URL.");}
      if(!Array.isArray(s.linked_field_record_ids))push(errors,"SOURCE_FIELD_LINKS",p+".linked_field_record_ids","Field-record links must be an array.");
      const links=Array.isArray(s.linked_field_record_ids)?s.linked_field_record_ids:[];
      links.forEach((id,j)=>{if(!fieldIds.has(id)&&id!==fieldCandidateId)push(errors,"SOURCE_FIELD_DANGLING",p+".linked_field_record_ids["+j+"]","Source points to a field record absent from the current registry and proposal candidate: "+id);});
      const maps=Array.isArray(s.claim_mappings)?s.claim_mappings:[];
      if(!links.length)push(blockers,"SOURCE_FIELD_MAPPING_MISSING",p+".linked_field_record_ids","Source is not linked to a verified field-record entry.");
      if(!maps.length)push(blockers,"SOURCE_CLAIM_MAPPING_MISSING",p+".claim_mappings","Source has no exact claim-level mapping. Add reviewed field_record_id and claim_ids mappings.");
      maps.forEach((m,j)=>{
        const mp=p+".claim_mappings["+j+"]";
        if(!isObject(m)){push(errors,"CLAIM_MAPPING_TYPE",mp,"Claim mapping must be an object.");return;}
        if(!fieldIds.has(m.field_record_id)&&m.field_record_id!==fieldCandidateId)push(errors,"CLAIM_FIELD_MISSING",mp+".field_record_id","Claim mapping refers to a field record absent from the current registry and proposal candidate.");
        if(!links.includes(m.field_record_id))push(errors,"CLAIM_FIELD_UNLINKED",mp+".field_record_id","Claim mapping field record must also appear in linked_field_record_ids.");
        if(!Array.isArray(m.claim_ids)||!m.claim_ids.length||m.claim_ids.some(x=>typeof x!=="string"||!x.trim()))push(errors,"CLAIM_IDS_MISSING",mp+".claim_ids","At least one exact claim ID is required.");
        else if(isObject(fieldCandidate)){m.claim_ids.forEach(id=>{if(!asArray(fieldCandidate.claims).some(claim=>claim&&claim.claim_id===id))push(errors,"CLAIM_ID_UNKNOWN",mp+".claim_ids","Claim ID is not present in the field-record candidate: "+id);});}
      });
      if(!["mapped","needs_claim_mapping","needs_claim_and_field_record_mapping"].includes(s.mapping_status))push(errors,"SOURCE_MAPPING_STATUS",p+".mapping_status","Unknown source mapping status.");
      if(s.mapping_status==="mapped"&&(!links.length||!maps.length))push(errors,"SOURCE_MAPPING_INCOMPLETE",p+".mapping_status","A source cannot be marked mapped until field-record and claim mappings exist.");
      if(s.mapping_status==="needs_claim_mapping"&&(!links.length||maps.length))push(errors,"SOURCE_MAPPING_CONTRADICTION",p+".mapping_status","A source awaiting claim mapping must already link to a field record and contain no claim mappings.");
      if(s.mapping_status==="needs_claim_and_field_record_mapping"&&(links.length||maps.length))push(errors,"SOURCE_MAPPING_CONTRADICTION",p+".mapping_status","A source marked fully unmapped must not contain partial mappings.");
    });
    if(isObject(fieldCandidate)){
      const requiredFieldKeys=["schema","record_id","version","record_date","updated_date","status","record_type","craft_family_id","title","scope","evidence_limits","craft","place","documented_process_overview","materials_and_tools","technique_families_source_recorded","labour_and_transmission","historical_context","claims","fieldwork_questions","labour_and_economy","media","consent","review","source_register","publication_note"];
      requiredFieldKeys.forEach(key=>{if(!Object.prototype.hasOwnProperty.call(fieldCandidate,key))push(errors,"FIELD_RECORD_REQUIRED","proposal.field_record_candidate."+key,"Field-record candidate is missing a required record section.");});
      if(fieldCandidate.schema!=="anatolian-atlas-field-record-v1")push(errors,"FIELD_RECORD_SCHEMA","proposal.field_record_candidate.schema","Unsupported field-record candidate schema.");
      const fieldRecordSchema=registrySchema.$defs&&registrySchema.$defs.fieldRecordCandidate;
      if(!fieldRecordSchema)push(errors,"FIELD_RECORD_SCHEMA_MISSING","schema.$defs.fieldRecordCandidate","The selected official schema does not define the field-record candidate model.");
      else{
        const fieldSchemaErrors=[];
        schemaIssues(fieldCandidate,fieldRecordSchema,registrySchema,"proposal.field_record_candidate",fieldSchemaErrors);
        fieldSchemaErrors.forEach(x=>push(errors,"FIELD_RECORD_"+x.code,x.path,x.message));
      }
      if(fieldCandidate.status!=="draft_requires_editorial_review")push(errors,"FIELD_RECORD_STATUS","proposal.field_record_candidate.status","Field-record candidate must remain a draft awaiting editorial review.");
      if(!Number.isInteger(fieldCandidate.version)||fieldCandidate.version!==1)push(errors,"FIELD_RECORD_VERSION","proposal.field_record_candidate.version","Field-record candidate version must be 1.");
      if(!Array.isArray(fieldCandidate.claims))push(errors,"FIELD_RECORD_CLAIMS","proposal.field_record_candidate.claims","Field-record claims must be an array.");
      else{
        fieldCandidate.claims.forEach((claim,i)=>{
          const cp="proposal.field_record_candidate.claims["+i+"]";
          if(!isObject(claim)){push(errors,"FIELD_CLAIM_TYPE",cp,"Field-record claim must be an object.");return;}
          if(typeof claim.claim_id!=="string"||!claim.claim_id.trim())push(errors,"FIELD_CLAIM_ID",cp+".claim_id","Claim ID is required.");
          else{
            if(candidateClaimIds.has(claim.claim_id))push(errors,"FIELD_CLAIM_DUPLICATE",cp+".claim_id","Claim ID is duplicated in the candidate.");
            candidateClaimIds.add(claim.claim_id);
          }
          if(!isObject(claim.statement)||typeof claim.statement.tr!=="string"||!claim.statement.tr.trim())push(errors,"FIELD_CLAIM_STATEMENT",cp+".statement.tr","A Turkish claim statement is required.");
          if(claim.claim_status!=="unverified")push(errors,"FIELD_CLAIM_PROMOTION",cp+".claim_status","New claim statuses must remain unverified until independent editorial review.");
          const evidence=Array.isArray(claim.evidence_source_ids)?claim.evidence_source_ids:[];
          if(!evidence.length)push(blockers,"FIELD_CLAIM_UNMAPPED",cp+".evidence_source_ids","This claim has no mapped source reference.");
          evidence.forEach((sourceId,j)=>{if(!proposedSourceIds.has(sourceId)&&!sourceIds.has(sourceId))push(errors,"FIELD_CLAIM_SOURCE_DANGLING",cp+".evidence_source_ids["+j+"]","Claim points to a source absent from the live registry and proposal.");});
        });
        if(fieldCandidate.claims.length===0)push(blockers,"FIELD_RECORD_NO_CLAIMS","proposal.field_record_candidate.claims","Add at least one concrete claim before creating a field record.");
      }
      if(!Array.isArray(fieldCandidate.source_register))push(errors,"FIELD_SOURCE_REGISTER","proposal.field_record_candidate.source_register","Field-record source register must be an array.");
      else{
        const candidateSources=new Map(fieldCandidate.source_register.filter(x=>isObject(x)).map(x=>[x.source_id,x]));
        if(candidateSources.size!==proposedSources.length)push(errors,"FIELD_SOURCE_COUNT","proposal.field_record_candidate.source_register","Field-record source register must match the proposed source list.");
        proposedSources.forEach((source,i)=>{
          const entry=candidateSources.get(source.proposed_source_id);
          if(!entry)push(errors,"FIELD_SOURCE_MISSING","proposal.field_record_candidate.source_register["+i+"]","Proposed source is missing from the field-record source register.");
          else{
            const expected=fieldCandidate.claims.filter(claim=>asArray(claim.evidence_source_ids).includes(source.proposed_source_id)).map(claim=>claim.claim_id).sort();
            const actual=asArray(entry.supports_claim_ids).slice().sort();
            if(JSON.stringify(expected)!==JSON.stringify(actual))push(errors,"FIELD_SOURCE_CLAIM_MISMATCH","proposal.field_record_candidate.source_register["+i+"].supports_claim_ids","Source register claim mapping does not match the candidate claims.");
          }
        });
      }
      if(!isObject(fieldCandidate.review)||fieldCandidate.review.review_status!=="pending"||fieldCandidate.review.publication_approved!==false||fieldCandidate.review.independent_field_verification!==false)push(errors,"FIELD_RECORD_REVIEW_STATE","proposal.field_record_candidate.review","Field-record review must remain pending, unverified and not approved.");
      if(!isObject(fieldCandidate.evidence_limits))push(errors,"FIELD_RECORD_EVIDENCE_LIMITS","proposal.field_record_candidate.evidence_limits","Evidence limits must be an explicit object.");
      if(fieldCandidate.consent?.evidence_reference!==null)push(errors,"FIELD_RECORD_PRIVATE_CONSENT_REF","proposal.field_record_candidate.consent.evidence_reference","Private consent evidence references must not be copied into a public candidate.");
    }
    const maker=proposal.maker_record_candidate;
    if(maker!==null&&maker!==undefined){
      if(!isObject(maker))push(errors,"MAKER_CANDIDATE_TYPE","proposal.maker_record_candidate","Maker candidate must be an object or null.");
      else{
        const id=maker.maker_id;
        if(typeof id!=="string"||!id.trim())push(errors,"MAKER_ID","proposal.maker_record_candidate.maker_id","Maker ID is missing.");
        else if(allIds.has(id)||proposedSourceIds.has(id)||id===fieldCandidateId)push(errors,"ID_COLLISION","proposal.maker_record_candidate.maker_id","Maker ID collides with an existing or proposed record: "+id);
        if(maker.review?.review_status!=="pending"||maker.review?.publication_approved!==false)push(errors,"MAKER_PUBLICATION_STATE","proposal.maker_record_candidate.review","Maker review must remain pending and publication approval false.");
        const ids=Array.isArray(maker.source_ids)?maker.source_ids:[];
        if(!ids.length)push(blockers,"MAKER_SOURCE_MAPPING_MISSING","proposal.maker_record_candidate.source_ids","Maker candidate has no mapped source references.");
        ids.forEach((id,i)=>{if(!sourceIds.has(id)&&!proposedSourceIds.has(id))push(errors,"MAKER_SOURCE_DANGLING","proposal.maker_record_candidate.source_ids["+i+"]","Maker source ID is not in the live registry or this proposal.");});
      }
    }
    const object=proposal.object_passport_candidate;
    if(object!==null&&object!==undefined){
      if(!isObject(object))push(errors,"OBJECT_CANDIDATE_TYPE","proposal.object_passport_candidate","Object candidate must be an object or null.");
      else{
        const id=object.object_id;
        if(typeof id!=="string"||!id.trim())push(errors,"OBJECT_ID","proposal.object_passport_candidate.object_id","Object ID is missing.");
        else if(allIds.has(id)||proposedSourceIds.has(id)||id===fieldCandidateId||(maker&&maker.maker_id===id))push(errors,"ID_COLLISION","proposal.object_passport_candidate.object_id","Object ID collides with an existing or proposed record: "+id);
        if(object.status!=="evidence_pending")push(errors,"OBJECT_STATUS","proposal.object_passport_candidate.status","Object must remain evidence_pending.");
        if(object.maker_id!==null)push(errors,"OBJECT_AUTHORSHIP","proposal.object_passport_candidate.maker_id","Maker attribution must remain null until object-specific authorship is independently verified.");
        if(!Array.isArray(object.provenance_claims))push(errors,"OBJECT_CLAIMS","proposal.object_passport_candidate.provenance_claims","Provenance claims must be an array.");
        else object.provenance_claims.forEach((claim,i)=>{
          const p="proposal.object_passport_candidate.provenance_claims["+i+"]";
          if(!isObject(claim)){push(errors,"OBJECT_CLAIM_TYPE",p,"Provenance claim must be an object.");return;}
          if(claim.status!=="unverified")push(errors,"CLAIM_PROMOTION",p+".status","Provenance claims must remain unverified at this stage.");
          const evidence=Array.isArray(claim.evidence_ids)?claim.evidence_ids:[];
          if(!evidence.length)push(blockers,"OBJECT_EVIDENCE_MISSING",p+".evidence_ids","This object-specific claim has no mapped evidence source.");
          evidence.forEach((sid,j)=>{if(!sourceIds.has(sid)&&!proposedSourceIds.has(sid))push(errors,"OBJECT_EVIDENCE_DANGLING",p+".evidence_ids["+j+"]","Claim evidence ID is not in the live registry or this proposal.");});
        });
        if(object.commercial?.availability!=="unknown"||object.commercial?.sales_permission!=="not_requested"||object.commercial?.price!==null)push(errors,"COMMERCE_UNVERIFIED","proposal.object_passport_candidate.commercial","Commercial availability must stay unknown, sales permission not requested, and price null.");
        const commercialEvidence=Array.isArray(object.commercial?.evidence_ids)?object.commercial.evidence_ids:[];
        commercialEvidence.forEach((sid,j)=>{if(!sourceIds.has(sid)&&!proposedSourceIds.has(sid))push(errors,"COMMERCE_EVIDENCE_DANGLING","proposal.object_passport_candidate.commercial.evidence_ids["+j+"]","Commercial evidence ID is not in the live registry or this proposal.");});
      }
    }
    const projected=clone(registry);
    proposedSources.forEach(s=>{if(s&&typeof s.proposed_source_id==="string"&&!allIds.has(s.proposed_source_id))projected.sources.push({id:s.proposed_source_id,title:s.title,source_type:s.proposed_source_type,url:s.url,linked_field_record_ids:Array.isArray(s.linked_field_record_ids)?s.linked_field_record_ids:[]});});
    if(maker&&isObject(maker)&&!allIds.has(maker.maker_id))projected.maker_records.push(clone(maker));
    if(object&&isObject(object)&&!allIds.has(object.object_id))projected.object_passports.push(clone(object));
    const projectedSchemaErrors=[];schemaIssues(projected,registrySchema,registrySchema,"projected_registry",projectedSchemaErrors);
    projectedSchemaErrors.forEach(x=>push(errors,"CANDIDATE_SCHEMA",x.path,x.message));
    if(!projectedSchemaErrors.length)graphIssues(projected,errors,pendingFieldIds);
    if(!errors.length&&blockers.length)warnings.push("The package is structurally compatible, but the listed evidence and field-record blockers must be resolved before manual registry integration.");
    warnings.push("This tool checks only the supplied registry JSON and package. It does not inspect full field-record claim text, private consent evidence, identity, rights, coercion or cultural context.");
    warnings.push("A successful preflight is not publication approval. No file is changed and no package is uploaded or committed.");
    const facts={
      registryCraftFamilies:asArray(registry.craft_families).length,
      registryFieldRecords:asArray(registry.field_records).length,
      registrySources:asArray(registry.sources).length,
      registryMakers:asArray(registry.maker_records).length,
      registryObjects:asArray(registry.object_passports).length,
      proposedSources:proposedSources.length,
      proposedFieldRecord:!!fieldCandidate,
      proposedClaims:asArray(fieldCandidate&&fieldCandidate.claims).length,
      proposedMaker:!!maker,
      proposedObject:!!object,
      errors:errors.length,blockers:blockers.length,warnings:warnings.length
    };
    return{
      status:errors.length?"blocked":blockers.length?"manual_mapping_required":"ready_for_manual_editor_review",
      errors,blockers,warnings,facts,
      decision:"not_approved",publication_approved:false,registry_changed:false,automatic_ingestion:false
    };
    function result(){return{status:"blocked",errors,blockers,warnings,facts:{errors:errors.length,blockers:blockers.length,warnings:warnings.length},decision:"not_approved",publication_approved:false,registry_changed:false,automatic_ingestion:false};}
  }
  function report(auditResult){
    const safeList=list=>(list||[]).map(x=>({code:String(x.code),path:String(x.path),message:String(x.message)}));
    return{
      schema:"anatolian-atlas-registry-integration-audit-report-v1",
      created_at:new Date().toISOString(),
      status:auditResult.status,
      facts:auditResult.facts,
      errors:safeList(auditResult.errors),
      blockers:safeList(auditResult.blockers),
      warnings:safeList(auditResult.warnings),
      decision:"not_approved",
      publication_approved:false,
      registry_changed:false,
      automatic_ingestion:false
    };
  }
  function buildHandoff(registry,proposal,auditResult){
    if(!isObject(registry)||!isObject(proposal)||!isObject(auditResult))throw new Error("Registry, proposal and preflight result are required.");
    if(auditResult.status!=="ready_for_manual_editor_review"||asArray(auditResult.errors).length||asArray(auditResult.blockers).length)throw new Error("A manual handoff can be prepared only after a clean preflight with no errors or blockers.");
    const field=proposal.field_record_candidate;
    if(!isObject(field))throw new Error("The field-record candidate is missing.");
    const fieldId=field.record_id;
    const sourceNodes=asArray(proposal.proposed_source_references).map(source=>({
      id:source.proposed_source_id,
      title:source.title,
      source_type:source.proposed_source_type,
      url:source.url,
      linked_field_record_ids:asArray(source.linked_field_record_ids).slice()
    }));
    const relationshipCandidates=sourceNodes.map(source=>({
      from_type:"field_record",
      from_id:fieldId,
      relation:"supported_by",
      to_type:"source",
      to_id:source.id,
      evidence_status:"unverified"
    }));
    const claimSourceMappings=asArray(proposal.proposed_source_references).flatMap(source=>
      asArray(source.claim_mappings).map(mapping=>({
        source_id:source.proposed_source_id,
        field_record_id:mapping.field_record_id,
        claim_ids:asArray(mapping.claim_ids).slice()
      }))
    );
    const candidateFiles={
      field_record:{
        suggested_repository_path:"field-records/drafts/"+fieldId+".json",
        content:clone(field)
      },
      maker_record:proposal.maker_record_candidate?clone(proposal.maker_record_candidate):null,
      object_passport:proposal.object_passport_candidate?clone(proposal.object_passport_candidate):null
    };
    return{
      schema:"anatolian-atlas-registry-integration-handoff-v1",
      handoff_id:"AA-HANDOFF-"+String(proposal.proposal_id||fieldId).replace(/[^A-Z0-9-]/gi,"-").toUpperCase(),
      created_at:new Date().toISOString(),
      handoff_status:"manual_maintainer_review_required",
      preflight:{
        status:auditResult.status,
        errors:0,
        blockers:0,
        candidate_field_record_id:fieldId,
        candidate_claim_count:asArray(field.claims).length,
        source_count:sourceNodes.length,
        based_on_registry_updated_on:registry.updated_on||null,
        based_on_registry_version:registry.version??null
      },
      candidate_files:candidateFiles,
      proposed_source_nodes:sourceNodes,
      proposed_relationships:relationshipCandidates,
      claim_source_mappings:claimSourceMappings,
      public_registry_changes:{
        apply:false,
        authorised:false,
        publication_approved:false,
        registry_changed:false,
        field_records:[],
        sources:[],
        relationships:[],
        maker_records:[],
        object_passports:[]
      },
      safety:{
        private_researcher_notes_included:false,
        consent_evidence_reference_included:false,
        automatic_registry_ingestion:false,
        automatic_publication:false,
        automatic_commit:false,
        publication_approved:false,
        registry_changed:false
      },
      manual_maintainer_steps:[
        "Re-fetch the latest registry and all full field-record JSON files; repeat the ID-collision check immediately before any manual change.",
        "Review every claim against the actual source text. User-entered claim/source mapping is not proof; candidate claim statuses remain unverified.",
        "Check source rights, dates, authorship, attribution, and whether each source genuinely supports each mapped claim.",
        "Review field evidence, consent scope and withdrawal, personal-data minimisation, cultural framing, and independent editorial review.",
        "Do not add this draft to the public field_records catalogue while its status is draft_requires_editorial_review. A separate authorised publication decision and public record/page preparation are required.",
        "Only after those decisions, a maintainer may manually prepare corresponding registry source and relationship entries. Keep relationship evidence_status unverified until justified by review.",
        "Do not infer maker-to-object authorship, object provenance, current stock, price, sales permission or income."
      ],
      decision:"not_approved",
      automatic_ingestion:false
    };
  }
  return{audit,report,buildHandoff,schemaIssues,graphIssues};
});
