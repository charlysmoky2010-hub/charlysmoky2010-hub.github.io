"use strict";
(() => {
 const search=document.getElementById("reg-search");
 const kind=document.getElementById("reg-kind");
 const clear=document.getElementById("reg-clear");
 const grid=document.getElementById("reg-grid");
 const count=document.getElementById("reg-count");
 const empty=document.getElementById("reg-empty");
 if(!search||!kind||!clear||!grid||!count||!empty)return;
 const cards=[...grid.querySelectorAll(".reg-card")];
 const suffix=count.textContent.replace(/^\s*\d+\s*\/\s*\d+\s*/,"");
 function apply(){
  const q=search.value.trim().toLocaleLowerCase(document.documentElement.lang==="tr"?"tr":document.documentElement.lang);
  const k=kind.value;
  let visible=0;
  cards.forEach(card=>{
   const matchKind=!k||card.dataset.kind===k;
   const matchText=!q||(card.dataset.search||"").toLocaleLowerCase(document.documentElement.lang==="tr"?"tr":document.documentElement.lang).includes(q);
   const show=matchKind&&matchText;
   card.hidden=!show;
   if(show)visible++;
  });
  count.textContent=visible+" / "+cards.length+" "+suffix;
  empty.hidden=visible!==0;
 }
 search.addEventListener("input",apply);
 kind.addEventListener("change",apply);
 clear.addEventListener("click",()=>{search.value="";kind.value="";apply();});
})();
