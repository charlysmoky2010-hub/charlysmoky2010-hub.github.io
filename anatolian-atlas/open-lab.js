(() => {
"use strict";
const params = new URLSearchParams(location.search);
const requested = (params.get("lang") || document.documentElement.lang || "tr").toLowerCase();
const lang = ["tr","en","de"].includes(requested) ? requested : "tr";
document.documentElement.lang = lang;

const TEXT = {
tr:{
navCrafts:"El sanatları",navHome:"Atlas ana sayfa",
heroTitle:"Açık kültür<br><em>laboratuvarı.</em>",
heroText:"Ücretsiz yapay zekâ konsept üretimi, açık lisanslı kültür görselleri ve uluslararası bilgi kayıtları. Yeni sunucu veya ücretli API anahtarı olmadan, doğrudan internet üzerinden.",
topline:"Kültürel araştırma için üç açık kaynak",
aiTitle:"Yapay zekâ görsel atölyesi",aiText:"Anadolu zanaatlarından esinlenen yeni bir görsel fikir üret. Bu bir konsept çizimidir; gerçek tarihî eser veya doğrulanmış ürün değildir.",
promptLabel:"Nasıl bir görsel oluşturalım?",promptPlaceholder:"Örn. Ebru tekniğinden esinlenen mavi ve bakır tonlarında çağdaş bir desen...",
presetEbru:"Ebru",presetCini:"Çini",presetTelkari:"Telkari",presetWeaving:"Dokuma",generateButton:"Konsept görsel üret ↗",
aiImageNote:"Yapay zekâ konsepti · tarihî belge veya satış ürünü değildir.",
aiPrivacy:"Görsel üretmek için yazdığın istem Pollinations hizmetine gönderilir. Özel isim, kişisel bilgi veya gizli belge yazma. Ücretsiz Classic uç nokta IP başına 45 saniyede bir görsel sınırına sahiptir.",
archiveTitle:"Açık kültür arşivini keşfet",archiveText:"Commons üzerinden gerçek fotoğraf, obje ve atölye görselleri ara. Yalnızca açıkça tanımlanmış lisansları önizle; sanatçı ve kullanım koşullarını kaynağından kontrol et.",
searchLabel:"Zanaat, teknik, malzeme veya yer ara",searchPlaceholder:"Örn. Ebru marbling, İznik tile, Telkari filigree",
searchButton:"Açık arşivde ara",loadMore:"Daha fazla sonuç",knowledgeTitle:"Kültür bilgisini çapraz kontrol et",
knowledgeText:"Aynı arama terimi için Wikidata'nın çok dilli açık bilgi kayıtlarını göster. Bir eşleşme, tarihî köken veya üretici doğrulaması anlamına gelmez.",
guardTitle:"Kültür ve telif ilkesi",guardText:"AI görselleri çağdaş konsept çalışmaları olarak etiketlenir. Commons medyası sanatçı, dosya sayfası ve lisans bilgisiyle gösterilir. Açık arşiv kaydı; eserin Anadolu kökenini, tarihî doğruluğunu veya üreticisini tek başına kanıtlamaz. Ticari yeniden kullanım öncesinde her dosyanın lisansı ayrıca incelenmelidir.",
backAtlas:"Anatolian Atlas ana sayfasına dön ↗",noBackend:"Bu laboratuvar kullanıcı girdilerini kendi sunucusunda saklamaz.",
aiWorking:"Görsel hazırlanıyor. Bu birkaç dakika sürebilir…",aiDone:"Görsel hazır. Yeni görsel isteği için 45 saniyelik ücretsiz servis sınırını bekle.",
aiError:"Görsel üretilemedi. Ücretsiz servis meşgul olabilir veya geçici olarak erişilemiyor.",
aiWait:"Yeni görsel isteği için {s} saniye bekle.",promptRequired:"Önce bir görsel açıklaması yaz.",searching:"Açık arşiv ve bilgi kayıtları aranıyor…",
archiveCount:"{n} dosya sonucu bulundu. Yalnızca açıkça lisanslı fotoğraf önizlemeleri gösteriliyor.",
archiveEmpty:"Bu terim için uygun lisans bilgisi içeren görsel bulunamadı. Başka bir teknik veya bölge adı dene.",
archiveError:"Commons araması şu anda tamamlanamadı. Biraz sonra tekrar dene.",
commonsOpen:"Commons dosya sayfası",license:"Lisans",artist:"Sanatçı / üretici",noArtist:"Sanatçı bilgisi belirtilmemiş",
notPrecleared:"Bu dosyanın lisansı otomatik önizleme ölçütlerimize uymuyor. Kullanım koşullarını dosya sayfasında kendin kontrol et.",
precleared:"Açık lisanslı önizleme · yeniden kullanım için atıf koşullarını kontrol et.",
description:"Dosya açıklaması",noDescription:"Dosya açıklaması sağlanmamış.",
wikidataEmpty:"Bu terim için Wikidata eşleşmesi bulunamadı.",wikidataError:"Wikidata şu anda yanıt vermiyor.",
wikidataOpen:"Wikidata kaydını aç",unverified:"Açık veri kaydı; bağımsız tarihî doğrulama değildir."
},
en:{
navCrafts:"Craft index",navHome:"Atlas homepage",
heroTitle:"Open culture<br><em>laboratory.</em>",
heroText:"Free AI concept images, openly licensed cultural media and international knowledge records — directly from the internet, with no new server or paid API key.",
topline:"Three open sources for cultural research",
aiTitle:"AI visual studio",aiText:"Generate a new visual idea inspired by Anatolian crafts. This is a concept image, not a genuine historical artefact or verified product.",
promptLabel:"What should the image explore?",promptPlaceholder:"E.g. a contemporary pattern inspired by Ebru, in blue and copper tones…",
presetEbru:"Ebru",presetCini:"Çini",presetTelkari:"Telkari",presetWeaving:"Weaving",generateButton:"Generate concept image ↗",
aiImageNote:"AI-generated concept · not historical evidence or an item for sale.",
aiPrivacy:"Your prompt is sent to Pollinations to generate the image. Do not enter personal names, private information or confidential documents. The free Classic endpoint allows one image per IP every 45 seconds.",
archiveTitle:"Explore the open cultural archive",archiveText:"Search real photographs, objects and workshop images on Commons. Preview only files with recognised open licences; check artist and reuse terms at the source.",
searchLabel:"Search a craft, technique, material or place",searchPlaceholder:"E.g. Ebru marbling, İznik tile, Telkari filigree",
searchButton:"Search open archive",loadMore:"Load more results",knowledgeTitle:"Cross-check cultural knowledge",
knowledgeText:"Show multilingual open Wikidata records for the same term. A match does not establish historical provenance or verify a maker.",
guardTitle:"Cultural and copyright rules",guardText:"AI images are labelled as contemporary concepts. Commons media is shown with its creator, file page and licence. An open archive entry does not by itself prove Anatolian origin, historical accuracy or maker identity. Check each file's licence before commercial reuse.",
backAtlas:"Return to Anatolian Atlas ↗",noBackend:"This lab does not store user input on an Atlas server.",
aiWorking:"Generating the image. This can take a few minutes…",aiDone:"Image ready. Wait for the 45-second free-service limit before requesting another.",
aiError:"The image could not be generated. The free service may be busy or temporarily unavailable.",
aiWait:"Wait {s} seconds before the next image request.",promptRequired:"Enter an image description first.",searching:"Searching open archive and knowledge records…",
archiveCount:"Found {n} file results. Only previews with recognised open licences are displayed.",
archiveEmpty:"No image with suitable licence metadata was found for this term. Try another craft or region.",
archiveError:"The Commons search could not be completed. Please try again later.",
commonsOpen:"Open Commons file page",license:"Licence",artist:"Artist / creator",noArtist:"Creator not stated",
notPrecleared:"This file's licence does not meet the automatic preview criteria. Check reuse terms on the source file page.",
precleared:"Open-licence preview · check attribution terms before reuse.",
description:"File description",noDescription:"No file description supplied.",
wikidataEmpty:"No Wikidata match found for this term.",wikidataError:"Wikidata is not responding right now.",
wikidataOpen:"Open Wikidata record",unverified:"Open data record; not independent historical verification."
},
de:{
navCrafts:"Handwerksindex",navHome:"Atlas-Startseite",
heroTitle:"Offenes Kultur-<br><em>labor.</em>",
heroText:"Kostenlose KI-Konzeptbilder, offen lizenzierte Kulturmedien und internationale Wissensdatensätze — direkt aus dem Internet, ohne neuen Server oder kostenpflichtigen API-Schlüssel.",
topline:"Drei offene Quellen für Kulturrecherche",
aiTitle:"KI-Visualstudio",aiText:"Erzeuge eine neue Bildidee, inspiriert von anatolischem Handwerk. Dies ist ein Konzeptbild, kein echtes historisches Objekt und kein bestätigtes Produkt.",
promptLabel:"Was soll das Bild zeigen?",promptPlaceholder:"Zum Beispiel ein zeitgenössisches Muster, inspiriert von Ebru, in Blau- und Kupfertönen…",
presetEbru:"Ebru",presetCini:"Çini",presetTelkari:"Telkari",presetWeaving:"Webkunst",generateButton:"Konzeptbild erzeugen ↗",
aiImageNote:"KI-generiertes Konzept · kein historischer Beleg und kein Verkaufsartikel.",
aiPrivacy:"Dein Prompt wird zur Bilderzeugung an Pollinations gesendet. Gib keine persönlichen Namen, privaten Informationen oder vertraulichen Dokumente ein. Der kostenlose Classic-Endpunkt erlaubt ein Bild pro IP alle 45 Sekunden.",
archiveTitle:"Offenes Kulturarchiv entdecken",archiveText:"Suche echte Fotos, Objekte und Werkstattbilder auf Commons. Vorschau gibt es nur für Dateien mit erkennbaren freien Lizenzen; Künstler und Nutzungsbedingungen bitte an der Quelle prüfen.",
searchLabel:"Handwerk, Technik, Material oder Ort suchen",searchPlaceholder:"Zum Beispiel Ebru, İznik-Fliesen, Telkari-Filigran",
searchButton:"Offenes Archiv durchsuchen",loadMore:"Weitere Ergebnisse",knowledgeTitle:"Kulturwissen abgleichen",
knowledgeText:"Zeige mehrsprachige offene Wikidata-Datensätze zum selben Begriff. Ein Treffer belegt weder historische Herkunft noch die Identität eines Herstellers.",
guardTitle:"Kultur- und Urheberrechtsgrundsätze",guardText:"KI-Bilder werden als zeitgenössische Konzepte gekennzeichnet. Commons-Medien zeigen Urheber, Dateiseite und Lizenz. Ein offener Archiveintrag beweist für sich genommen weder anatolische Herkunft noch historische Authentizität oder Herstelleridentität. Vor kommerzieller Wiederverwendung ist jede Dateilizenz einzeln zu prüfen.",
backAtlas:"Zurück zu Anatolian Atlas ↗",noBackend:"Dieses Labor speichert keine Benutzereingaben auf einem Atlas-Server.",
aiWorking:"Das Bild wird erstellt. Dies kann einige Minuten dauern…",aiDone:"Bild fertig. Vor der nächsten Anfrage die kostenlose 45-Sekunden-Grenze abwarten.",
aiError:"Das Bild konnte nicht erstellt werden. Der kostenlose Dienst ist möglicherweise ausgelastet oder vorübergehend nicht verfügbar.",
aiWait:"Vor dem nächsten Bild {s} Sekunden warten.",promptRequired:"Bitte zuerst eine Bildbeschreibung eingeben.",searching:"Offenes Archiv und Wissensdatenbank werden durchsucht…",
archiveCount:"{n} Dateiergebnisse gefunden. Angezeigt werden nur Vorschauen mit erkennbaren freien Lizenzen.",
archiveEmpty:"Für diesen Begriff wurde kein Bild mit passenden Lizenzangaben gefunden. Versuche ein anderes Handwerk oder eine andere Region.",
archiveError:"Die Commons-Suche konnte nicht abgeschlossen werden. Bitte später erneut versuchen.",
commonsOpen:"Commons-Dateiseite öffnen",license:"Lizenz",artist:"Künstler / Urheber",noArtist:"Urheber nicht angegeben",
notPrecleared:"Die Lizenz dieser Datei erfüllt die Kriterien für eine automatische Vorschau nicht. Nutzungsbedingungen auf der Quelldatei prüfen.",
precleared:"Vorschau mit freier Lizenz · Namensnennung vor Wiederverwendung prüfen.",
description:"Dateibeschreibung",noDescription:"Keine Dateibeschreibung vorhanden.",
wikidataEmpty:"Kein Wikidata-Treffer für diesen Begriff gefunden.",wikidataError:"Wikidata antwortet derzeit nicht.",
wikidataOpen:"Wikidata-Datensatz öffnen",unverified:"Offener Datensatz; keine unabhängige historische Verifizierung."
}
};
const t=TEXT[lang];

function setI18n(){
 document.querySelectorAll("[data-i18n]").forEach(el=>{
  const key=el.dataset.i18n;if(t[key])el.innerHTML=t[key];
 });
 document.querySelectorAll("[data-i18n-placeholder]").forEach(el=>{
  const key=el.dataset.i18nPlaceholder;if(t[key])el.placeholder=t[key];
 });
 const craftLink=document.querySelector('[data-i18n="navCrafts"]');
 if(craftLink)craftLink.href="./crafts.html?lang="+lang;
 const homeLink=document.querySelector('[data-i18n="navHome"]');
 if(homeLink)homeLink.href="./"+(lang==="en"?"?":"?lang="+lang);
}
setI18n();

const $=id=>document.getElementById(id);
const promptInput=$("ai-prompt");
const generateButton=$("generate-ai");
const aiStatus=$("ai-status");
const aiResult=$("ai-result");
const aiImage=$("ai-image");
let nextImageAt=0;
let cooldownTimer=null;

const presets={
 ebru:{
  tr:"Su üzerinde açılan Ebru desenlerinden esinlenen, mavi, turkuaz ve bakır tonlarında çağdaş soyut kompozisyon",
  en:"A contemporary abstract composition inspired by Ebru marbling on water, in cobalt blue, turquoise and copper tones",
  de:"Eine zeitgenössische abstrakte Komposition, inspiriert von Ebru-Marmorierung auf Wasser, in Kobaltblau, Türkis und Kupfer"
 },
 cini:{
  tr:"Anadolu çini bezemesinden esinlenen, kobalt mavi ve beyaz bitkisel motifler, çağdaş seramik yüzey tasarımı",
  en:"A contemporary ceramic surface design inspired by Anatolian Çini ornament, cobalt blue and white botanical motifs",
  de:"Ein zeitgenössisches Keramikoberflächendesign, inspiriert von anatolischer Çini-Ornamentik, kobaltblaue und weiße Pflanzenmotive"
 },
 telkari:{
  tr:"Telkari gümüş tel işçiliğinden esinlenen, ince metal çizgiler ve geometrik ağ yapılarıyla çağdaş mücevher konsepti",
  en:"A contemporary jewellery concept inspired by Telkari silver filigree, fine metal threads and geometric lattice structures",
  de:"Ein zeitgenössisches Schmuckkonzept, inspiriert von Telkari-Silberfiligran, feinen Metalldrähten und geometrischen Gitterstrukturen"
 },
 weaving:{
  tr:"Anadolu kilim ve dokuma ritimlerinden esinlenen, doğal lif dokuları ve geometrik tekrarlarla çağdaş tekstil tasarımı",
  en:"A contemporary textile design inspired by Anatolian kilim weaving rhythms, natural fibre textures and geometric repetition",
  de:"Ein zeitgenössisches Textildesign, inspiriert von anatolischen Kelim-Webrhythmen, Naturfasern und geometrischer Wiederholung"
 }
};
document.querySelectorAll("[data-preset]").forEach(button=>{
 button.addEventListener("click",()=>{
  const key=button.dataset.preset;
  promptInput.value=presets[key]?.[lang]||presets[key]?.en||"";
  promptInput.focus();
 });
});
function showCountdown(){
 if(cooldownTimer)clearInterval(cooldownTimer);
 const tick=()=>{
  const left=Math.max(0,Math.ceil((nextImageAt-Date.now())/1000));
  if(left>0){generateButton.disabled=true;generateButton.textContent=t.generateButton+" ("+left+"s)";}
  else{generateButton.disabled=false;generateButton.textContent=t.generateButton;clearInterval(cooldownTimer);cooldownTimer=null;}
 };
 tick();cooldownTimer=setInterval(tick,1000);
}
generateButton.addEventListener("click",()=>{
 const idea=promptInput.value.trim();
 if(!idea){aiStatus.textContent=t.promptRequired;return;}
 const wait=Math.ceil((nextImageAt-Date.now())/1000);
 if(wait>0){aiStatus.textContent=t.aiWait.replace("{s}",String(wait));return;}
 const fullPrompt="Create an original contemporary editorial concept illustration inspired by Anatolian craft. Theme: "+idea+". This is imaginative concept art, not a historical artefact, not a documentary photograph and not a real maker's product. Respect cultural context. Do not copy any specific living artist's style. No typography, letters, logos, watermarks or fake provenance. High craft detail, sophisticated materials, editorial museum-quality visual.";
 const seed=Math.floor(Math.random()*2147483646);
 const src="https://image.pollinations.ai/prompt/"+encodeURIComponent(fullPrompt)+"?width=768&height=768&nologo=true&seed="+seed;
 aiResult.hidden=false;aiImage.removeAttribute("src");aiStatus.textContent=t.aiWorking;
 generateButton.disabled=true;nextImageAt=Date.now()+45000;showCountdown();
 aiImage.onload=()=>{aiStatus.textContent=t.aiDone;};
 aiImage.onerror=()=>{aiStatus.textContent=t.aiError;};
 aiImage.src=src;
});

const searchButton=$("search-open");
const moreButton=$("load-more");
const queryInput=$("commons-query");
const archiveStatus=$("archive-status");
const commonsResults=$("commons-results");
const wikidataStatus=$("wikidata-status");
const wikidataResults=$("wikidata-results");
let lastQuery="",nextCommonsParams=null,searchBusy=false;
let latestCommons=[],latestWikidata=[];
function publishAssistantContext(){
 window.AtlasOpenCultureContext={
  snapshot:()=>JSON.parse(JSON.stringify({
   query:lastQuery,
   commons:latestCommons.slice(0,6),
   wikidata:latestWikidata.slice(0,6)
  }))
 };
 document.dispatchEvent(new Event("atlas-open-culture-context-updated"));
}

function cleanText(value){
 return String(value||"").replace(/<[^>]*>/g," ").replace(/&nbsp;/gi," ")
  .replace(/&amp;/gi,"&").replace(/&quot;/gi,'"').replace(/&#39;|&apos;/gi,"'")
  .replace(/&lt;/gi,"<").replace(/&gt;/gi,">").replace(/\s+/g," ").trim();
}
function safeExternal(url){
 try{const u=new URL(url);return u.protocol==="https:"?u.href:null;}catch(_){return null;}
}
function safeLicense(url){
 try{
  const u=new URL(url);
  const knownCreativeCommons=u.hostname==="creativecommons.org"||u.hostname.endsWith(".creativecommons.org");
  if(u.protocol==="http:"&&knownCreativeCommons)u.protocol="https:";
  return u.protocol==="https:"?u.href:null;
 }catch(_){return null;}
}
function allowedLicence(name){
 const value=String(name||"").trim();
 return /^CC0\b/i.test(value)||/^Public domain\b/i.test(value)||/^CC BY(?:-SA)?(?:\s|$|\d)/i.test(value);
}
function makeLink(label,url){
 const href=safeExternal(url);if(!href)return null;
 const a=document.createElement("a");a.href=href;a.target="_blank";a.rel="noopener noreferrer";a.textContent=label;return a;
}
function makeText(className,value){
 const node=document.createElement("p");node.className=className;node.textContent=value;return node;
}
function renderCommons(pages,append=false){
 if(!append){commonsResults.replaceChildren();latestCommons=[];}
 let displayed=0;
 for(const p of pages){
  const info=p.imageinfo?.[0];if(!info)continue;
  const meta=info.extmetadata||{};
  const license=cleanText(meta.LicenseShortName?.value);
  const licenseUrl=safeLicense(meta.LicenseUrl?.value||"");
  const descriptionUrl=safeExternal(info.descriptionurl||"");
  const thumbUrl=safeExternal(info.thumburl||"");
  const isImage=String(info.mime||"").startsWith("image/");
  if(!isImage)continue;
  const artist=cleanText(meta.Artist?.value)||cleanText(meta.Credit?.value)||t.noArtist;
  const attributionRequired=String(meta.AttributionRequired?.value||"").toLowerCase()==="true";
  const creatorKnown=artist!==t.noArtist;
  const precleared=isImage&&allowedLicence(license)&&!!licenseUrl&&!!descriptionUrl&&(!attributionRequired||creatorKnown);
  if(precleared){
   latestCommons.push({
    title:cleanText(p.title?.replace(/^File:/,"")),
    description:cleanText(meta.ImageDescription?.value)||cleanText(meta.ObjectName?.value)||"",
    artist:artist, licence:license, source:descriptionUrl, licenceUrl:licenseUrl
   });
  }
  const title=cleanText(p.title?.replace(/^File:/,""))||"Untitled Commons file";
  const description=cleanText(meta.ImageDescription?.value)||cleanText(meta.ObjectName?.value)||t.noDescription;
  const card=document.createElement("article");card.className="lab-file";
  if(precleared&&thumbUrl){
   const img=document.createElement("img");img.src=thumbUrl;img.alt=title;img.loading="lazy";img.decoding="async";card.append(img);
  }
  const body=document.createElement("div");body.className="lab-file-body";
  const heading=document.createElement("h3");heading.className="lab-file-title";heading.textContent=title;body.append(heading);
  body.append(makeText("lab-file-desc",description.slice(0,360)));
  const credit=document.createElement("div");credit.className="lab-credit";
  const artistLine=document.createElement("div");artistLine.textContent=t.artist+": "+artist;credit.append(artistLine);
  const licenseLine=document.createElement("div");licenseLine.textContent=t.license+": "+(license||"Not specified");credit.append(licenseLine);
  const status=document.createElement("div");status.style.marginTop="5px";status.textContent=precleared?t.precleared:t.notPrecleared;credit.append(status);
  body.append(credit);
  const links=document.createElement("div");links.className="lab-links";
  const sourceLink=makeLink(t.commonsOpen,descriptionUrl);if(sourceLink)links.append(sourceLink);
  if(precleared){const licenceLink=makeLink(license,licenseUrl);if(licenceLink)links.append(licenceLink);}
  body.append(links);card.append(body);commonsResults.append(card);displayed++;
 }
 if(!displayed&&!append){
  commonsResults.append(makeText("lab-file-desc",t.archiveEmpty));
 }
 return displayed;
}
async function searchWikidata(query){
 wikidataStatus.textContent=t.searching;wikidataResults.replaceChildren();
 const url=new URL("https://www.wikidata.org/w/api.php");
 url.search=new URLSearchParams({action:"wbsearchentities",search:query,language:lang,uselang:lang,type:"item",limit:"6",format:"json",origin:"*"}).toString();
 try{
  const response=await fetch(url,{headers:{Accept:"application/json"}});
  if(!response.ok)throw new Error("Wikidata HTTP "+response.status);
  const data=await response.json();const entries=data.search||[];
  latestWikidata=entries.map(entry=>({
   id:entry.id, label:entry.label||entry.id, description:entry.description||"",
   source:"https://www.wikidata.org/wiki/"+encodeURIComponent(entry.id)
  }));
  publishAssistantContext();
  if(!entries.length){wikidataStatus.textContent=t.wikidataEmpty;return;}
  wikidataStatus.textContent="";
  entries.forEach(entry=>{
   const wrap=document.createElement("div");wrap.className="lab-entity";
   const title=document.createElement("strong");title.textContent=(entry.label||entry.id)+" · "+entry.id;wrap.append(title);
   if(entry.description)wrap.append(makeText("",entry.description));
   const a=makeLink(t.wikidataOpen,"https://www.wikidata.org/wiki/"+encodeURIComponent(entry.id));
   if(a)wrap.append(a);
   const note=document.createElement("p");note.textContent=t.unverified;wrap.append(note);
   wikidataResults.append(wrap);
  });
 }catch(error){latestWikidata=[];publishAssistantContext();wikidataStatus.textContent=t.wikidataError;}
}
async function searchCommons(query,append=false){
 if(searchBusy)return;
 searchBusy=true;searchButton.disabled=true;moreButton.disabled=true;
 archiveStatus.textContent=t.searching;
 if(!append){commonsResults.replaceChildren();wikidataResults.replaceChildren();wikidataStatus.textContent="";nextCommonsParams=null;lastQuery=query;latestCommons=[];latestWikidata=[];publishAssistantContext();}
 try{
  const url=new URL("https://commons.wikimedia.org/w/api.php");
  const params=new URLSearchParams({action:"query",generator:"search",gsrsearch:query,gsrnamespace:"6",gsrlimit:"8",prop:"imageinfo",iiprop:"url|extmetadata|mime",iiurlwidth:"700",format:"json",origin:"*"});
  if(append&&nextCommonsParams){for(const [k,v] of Object.entries(nextCommonsParams))params.set(k,String(v));}
  url.search=params.toString();
  const response=await fetch(url,{headers:{Accept:"application/json"}});
  if(!response.ok)throw new Error("Commons HTTP "+response.status);
  const data=await response.json();
  if(data.error)throw new Error(data.error.info||"Commons API error");
  const queryPages=data.query?.pages||{};
  const pages=Array.isArray(queryPages)?queryPages:Object.values(queryPages);
  pages.sort((a,b)=>(a.index||0)-(b.index||0));
  const shown=renderCommons(pages,append);
  publishAssistantContext();
  if(!append){archiveStatus.textContent=shown?t.archiveCount.replace("{n}",String(shown)):t.archiveEmpty;searchWikidata(query);}
  else archiveStatus.textContent=t.archiveCount.replace("{n}",String(commonsResults.children.length));
  nextCommonsParams=data.continue||null;
  moreButton.hidden=!nextCommonsParams;
 }catch(error){
  archiveStatus.textContent=t.archiveError;moreButton.hidden=true;
 }finally{
  searchBusy=false;searchButton.disabled=false;moreButton.disabled=false;
 }
}
searchButton.addEventListener("click",()=>{
 const q=queryInput.value.trim();if(!q){archiveStatus.textContent=t.searchLabel;return;}searchCommons(q,false);
});
queryInput.addEventListener("keydown",event=>{if(event.key==="Enter"){event.preventDefault();searchButton.click();}});
moreButton.addEventListener("click",()=>{if(lastQuery&&nextCommonsParams)searchCommons(lastQuery,true);});
})();