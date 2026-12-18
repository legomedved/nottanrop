{
/* Kapittel 12 · Emballasje. Tallene er kopiert fra art/etiketter-v8/etiketter.js (STR, klasse), oversikt.py (lokk) og produkter.js, 18.12.2026. */
const g=id=>document.getElementById(id);
const fx=(n,d=1)=>(+n).toFixed(d).replace(".",",").replace(/,0$/,"");
const SEGL=16,LUFT=3;
/* gram: [Ø, H, rett felt, anslått, serie, glassmodell, lokk, lokkfinish] */
const STR={85:[59.8,60,40.6,1,"gammel","Kaviár 0.125","T.O. 66 · Ø50-etikett","sort"],120:[69.3,53.2,28.8,0,"ny","Organic 0.136","T.O. 66 · Ø50-etikett","kobber"],
 230:[63.2,113,87.4,0,"gammel","Sturz Rovný 0.277","T.O. 66 · Ø50-etikett","sort"],250:[85.4,68.9,42.9,0,"ny","Organic 0.29","T.O. 82 · Ø64-etikett","kobber"],
 350:[77.3,114.5,93,1,"gammel","Sturz Vysoký Rovný 0.435","T.O. 82 · Ø64-etikett","sort"],400:[85.4,94.5,66,1,"ny","Organic 0.41","T.O. 82 · Ø64-etikett","kobber"],
 700:[85.4,154.8,126.5,0,"ny","Organic 0.72","T.O. 82 · Ø64-etikett","kobber"]};
const KL=h=>h>=100?"høy":h>=60?"middels":h>=40?"lav":"stripe";
g("s12-tab").innerHTML=Object.entries(STR).map(([gr,[d,H,p,a,serie,mod,lokk,fin]])=>{
 const b=Math.round((Math.PI*d-SEGL)*2)/2,h=Math.floor((p-LUFT)*2)/2;
 return `<tr><td>${gr} g</td><td>${serie}</td><td>${mod}</td><td>Ø${fx(d)} × ${fx(H)} mm</td><td>${fx(p)} mm${a?" ≈":""}</td><td>${fx(b)} × ${fx(h)} mm</td><td>${KL(h)}${gr==="250"?" (eget)":""}</td><td>${lokk}, ${fin}</td></tr>`}).join("");
const SM=[["Mandelykke",1,"Mandler fra California",0],["Sunntella",1,"Hasselnøtter fra Tyrkia",0],["Cashewdrøm",1,"Cashewnøtter fra Vietnam",0],["Cashewdrøm jordbær",1,"Cashewnøtter fra Vietnam, jordbær fra EU","120, 250, 400 g"],["Cashewdrøm matcha",1,"Cashewnøtter fra Vietnam, matcha fra Japan",0],["Pistasjel",1,"Pistasjnøtter fra Iran",0],["Kastanjetta",0,0,0],["Hjernetrim",0,"Valnøtter fra Slovakia",0],["Chillimangaro",0,0,0],["Solbær",0,0,0]];
const chip=(ok,t)=>`<span class="st ${ok?"b":"a"}">${t}</span>`;
g("s12-smak").innerHTML=SM.map(([n,na,o,gt])=>`<tr><td>${n}</td><td>${chip(na,na?"på plass":"mangler")}</td><td>${o?o:chip(0,"mangler kilde")}</td><td>${gt?gt:chip(0,"mangler")}</td></tr>`).join("");
}
