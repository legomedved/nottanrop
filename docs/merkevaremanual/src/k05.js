{
/* TOK settes inn av build.mjs fra src/tokens.json (Webflow-stilarket). */
const P=TOK.palett;
const $=id=>document.getElementById(id);
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const hex=a=>"#"+a.map(v=>Math.max(0,Math.min(255,v)).toString(16).padStart(2,"0")).join("");
const lum=h=>{const c=rgb(h).map(v=>{v/=255;return v<=0.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*c[0]+.7152*c[1]+.0722*c[2]};
const cr=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const lab=h=>{let[r,g,b]=rgb(h).map(v=>{v/=255;return v>0.04045?((v+.055)/1.055)**2.4:v/12.92});
 const X=(r*.4124+g*.3576+b*.1805)/.95047,Y=r*.2126+g*.7152+b*.0722,Z=(r*.0193+g*.1192+b*.9505)/1.08883;
 const t=v=>v>0.008856?Math.cbrt(v):7.787*v+16/116;return[116*t(Y)-16,500*(t(X)-t(Y)),200*(t(Y)-t(Z))]};
const dE=(a,b)=>{const p=lab(a),q=lab(b);return Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])};
const cmyk=h=>{const[r,g,b]=rgb(h).map(v=>v/255),k=1-Math.max(r,g,b);if(k===1)return"0,0,0,100";return[r,g,b].map(v=>Math.round((1-v-k)/(1-k)*100)).concat(Math.round(k*100)).join(",")};
const KREM="#fbf7f3",BRUN="#5a3a1c";
const fx=(n,d=2)=>n.toFixed(d).replace(".",",");
const sw=(h,t)=>`<span class="sw" data-copy="${h}" title="Kopier ${h}"><i style="background:${h}"></i>${t||h}</span>`;
const dom=(r,ok,stor)=>r>=4.5?`<span class="ok">${fx(r)} AA</span>`:r>=3?`<span class="mid">${fx(r)} stor tekst</span>`:`<span class="bad">${fx(r)} aldri tekst</span>`;

/* 5.2 kjernen: [navn, token, hex, mening, jobb, cmyk fra første håndbok eller utregnet] */
const K=[
 ["Krem","grey · nan-cream","#fbf7f3","Papiret. Varmt, aldri klinisk.","Bakgrunn på alt. Erstatter rent hvitt overalt.","0,1,3,1"],
 ["Mandel","brown-lighter · nan-almond","#f5e0c6","Den blancherte mandelen. Grunnfargen i merket.","Kort, flater, felt bak informasjon.","0,8,19,3"],
 ["Kamel","brown-light · nan-camel","#c49a6c","Skall, bark, berg.","Sekundære flater, illustrasjon. Aldri tekst på krem.","0,21,44,23"],
 ["Brun","brown · nan-brown","#5a3a1c","Blekket. Dybde, sjokolade, jord.","All tekst. Merkets eneste mørke.","0,35,68,64"],
 ["Nøkkelblekk","brown-darkest","#1b1108","Penselstreken i illustrasjonene.","Konturer og rasterpunkter. Mørkeste mørke, aldri #000.",""],
 ["Oransje","orange · nan-orange","#ff7a2a","Feltet i mandelalarmen. Energi, redning.","Mandelykke og alarmen. Ikke knapper: de er brune (Lego 22.12.2026). Aldri liten tekst på krem.","0,52,83,0"],
 ["Rød","red · nan-red","#e23c2e","Varsellyset. Det haster.","Sunntella. Alarm. Aldri pynt.","0,73,79,11"]
];
$("s5-kjernen").innerHTML=K.map(k=>{const lys=lum(k[2])>.4,ink=lys?BRUN:KREM;
 return `<div class="kf"><div class="flate" style="background:${k[2]};color:${ink};${k[2]===KREM?"box-shadow:inset 0 -1px 0 var(--line)":""}"><b>${k[0]}</b><span data-copy="${k[2]}">${k[2].toUpperCase()}</span></div>
 <div class="info"><p><b>${k[3]}</b></p><p>${k[4]}</p>
 <div class="verdi"><span>token</span><b>${k[1]}</b><span>hex</span><b data-copy="${k[2]}">${k[2].toUpperCase()}</b><span>rgb</span><b data-copy="${rgb(k[2]).join(", ")}">${rgb(k[2]).join(", ")}</b><span>cmyk</span><b>${k[5]||cmyk(k[2])}${k[5]?"":" *"}</b><span>på krem</span><b>${fx(cr(k[2],KREM))}:1</b></div></div></div>`}).join("");

/* 5.3 smakene: [smak, familie i Webflow, etikettfarge v9, foreslått blekk] */
const S=[
 ["Mandelykke","orange","#e0661c","#e0661c"],
 ["Sunntella","red","#d23a2c","#d23a2c"],
 ["Cashewdrøm","green","#4f8f80","#4f8f80"],
 ["Cashewdrøm jordbær","jordbaer","#c8385a","#c8385a"],
 ["Cashewdrøm matcha","matcha","#5f8a1f","#5f8a1f"],
 ["Pistasjel","pistasj","#7f8f2c","#7f8f2c"],
 ["Chillimangaro","mango","#d9841a","#cb7c18"],
 ["Solbær","solbaer","#7a2e68","#7a2e68"],
 ["Kastanjetta","","#9a4a2c","#9a4a2c"],
 ["Hjernetrim","","#2f4b6e","#2f4b6e"]
];
$("s5-drift").innerHTML=`<thead><tr><th>Smak</th><th>Nettsiden (Webflow)</th><th>Glasset (v9)</th><th>ΔE</th><th>Nett på krem</th><th>Glass på krem</th><th>Forslag: blekk</th></tr></thead><tbody>${S.map(s=>{
 const w=s[1]?P[s[1]].base:null,d=w?dE(w,s[2]):null;
 return `<tr><td>${s[0]}</td><td>${w?sw(w,`${s[1]} ${w}`):'<span class="bad">mangler</span>'}</td><td>${sw(s[2])}</td><td>${d===null?"–":`<span class="${d<5?"ok":d<15?"mid":"bad"}">${fx(d,1)}</span>`}</td><td>${w?dom(cr(w,KREM)):"–"}</td><td>${dom(cr(s[2],KREM))}</td><td>${sw(s[3])}${s[3]!==s[2]?'<br><small class="mono" style="color:var(--or)">mørknet til 3:1</small>':""}</td></tr>`}).join("")}</tbody>`;

/* 5.4 ramper */
const STEG=["white","lightest","lighter","light","base","dark","darker","darkest"];
const mix=(h,p)=>hex(rgb(h).map(v=>Math.floor(v*(1-p)+255*p)));
const mul=(h,f)=>hex(rgb(h).map(v=>Math.floor(v*f)));
const ramp=b=>({white:mix(b,.97),lightest:mix(b,.89),lighter:mix(b,.79),light:mix(b,.30),base:b,dark:mul(b,.8),darker:mul(b,.4),darkest:mul(b,.3)});
const R=[
 ["orange","Mandelykke"],["red","Sunntella"],["green","Cashewdrøm · aqua"],["jordbaer","Jordbær"],["matcha","Matcha"],["pistasj","Pistasjel"],["mango","Chillimangaro"],["solbaer","Solbær"],
 ["kastanje","Kastanjetta","ny"],["valnott","Hjernetrim","ny"],
 ["brown","Brun · blekk"],["grey","Krem · papir"],["neutral","Nøytral"]
];
const BLEKK=Object.fromEntries(S.map(s=>[s[1]||(s[0]==="Kastanjetta"?"kastanje":"valnott"),s[3]]));
const NY={kastanje:ramp("#9a4a2c"),valnott:ramp("#2f4b6e")};
const knapp=(h,steg,fam)=>{const ink=lum(h)>.35?"#1b1108":"#fbf7f3";return `<button type="button" data-copy="${h}" style="background:${h};color:${ink}" title="${fam}-${steg} ${h}" aria-label="${fam}-${steg} ${h}">${h.slice(1)}</button>`};
$("s5-rampene").innerHTML=`<div class="rampe"><span></span><div class="trinn hode">${STEG.concat("blekk").map(s=>`<span>${s}</span>`).join("")}</div></div>`+R.map(r=>{
 const fam=r[0],t=P[fam]||NY[fam];
 return `<div class="rampe ${r[2]||""}"><b>${r[1]}<small>${fam}${r[2]?" · bestemt 27.12.2026":""}</small></b><div class="trinn">${STEG.map(s=>t[s]?knapp(t[s],s,fam):'<span class="tomt" title="finnes ikke"></span>').join("")}${BLEKK[fam]?knapp(BLEKK[fam],"blekk",fam):'<span class="tomt"></span>'}</div></div>`}).join("");
$("s5-kilde").textContent=`Kilde: ${TOK.kilde}. Kastanje og valnøtt er regnet her fra v9-fargene med samme regel, og kan avvike med 1 i siste siffer fra slik Webflow runder. Blekk er v9-etikettfargen.`;

/* 5.5 verdener: [smak, familie, topp, midt, bunn, tekst] */
const V=[
 ["Mandelykke","orange","light","base","dark","white"],["Sunntella","red","light","base","dark","orange.white"],["Cashewdrøm","green","lighter","light","base","darkest"],
 ["Matcha","matcha","lighter","light","base","darkest"],["Jordbær","jordbaer","light","base","dark","white"],["Pistasjel","pistasj","lighter","light","base","darkest"],
 ["Chillimangaro","mango","lighter","light","base","darkest"],["Solbær","solbaer","light","base","dark","white"]
];
const tok=(fam,s)=>s.includes(".")?P[s.split(".")[0]][s.split(".")[1]]:P[fam][s];
$("s5-verdenene").innerHTML=V.map(v=>{const a=tok(v[1],v[2]),b=tok(v[1],v[3]),c=tok(v[1],v[4]),t=tok(v[1],v[5]);
 return `<div style="background:linear-gradient(${a},${b} 55%,${c});color:${t}"><b>${v[0]}</b><span>${v[1]}-${v[2]} → ${v[3]} → ${v[4]} · tekst ${v[5].replace("."," ")}</span><span>tekst mot midt ${fx(cr(t,b))}:1</span></div>`}).join("");

/* 5.6 proporsjon */
const PR=[["Krem",55,"#fbf7f3",BRUN],["Brun",18,"#5a3a1c",KREM],["Mandel",15,"#f5e0c6",BRUN],["Smaken",9,"#e0661c",KREM],["Alarm",3,"#e23c2e",KREM]];
$("s5-prop").innerHTML=PR.map(p=>`<div style="flex:${p[1]};background:${p[2]};color:${p[3]}" title="${p[0]} ${p[1]} %">${p[1]>5?`${p[0]} ${p[1]} %`:p[1]+"%"}</div>`).join("");

/* 5.7 kontrast */
const KP=[
 ["Brun på krem",BRUN,KREM,"Brødtekst overalt"],["Brun på mandel",BRUN,"#f5e0c6","Tekst i kort og infofelt"],["Krem på brun",KREM,BRUN,"Mørke seksjoner"],
 ["Nøkkelblekk på krem","#1b1108",KREM,"Illustrasjonskontur"],["Kamel på krem","#c49a6c",KREM,"Bare flate, aldri tekst"],
 ["Oransje på krem","#ff7a2a",KREM,"Bare stor tekst og grafikk"],["Rød på krem","#e23c2e",KREM,"Alarm, stor tekst"],
 ["Krem på oransje",KREM,"#ff7a2a","Knappetekst på oransje"],["Brun på oransje",BRUN,"#ff7a2a","Knappetekst, alternativ"],
 ["Krem på rød",KREM,"#e23c2e","Sunntella-flater"],["Brun på aqua",BRUN,"#bee6db","Cashewdrøm-flater"]
].concat(S.map(s=>[`${s[0]}: blekk på krem`,s[3],KREM,"Navnet og rammen"]));
$("s5-kontrasten").innerHTML=`<thead><tr><th>Par</th><th>Prøve</th><th>Forhold</th><th>Brødtekst 4,5</th><th>Stor tekst 3</th><th>Bruk</th></tr></thead><tbody>${KP.map(k=>{const r=cr(k[1],k[2]);
 return `<tr><td>${k[0]}</td><td><span class="prove" style="color:${k[1]};background:${k[2]};box-shadow:inset 0 0 0 1px var(--line)">Nøtt-nød</span></td><td>${fx(r)}:1</td><td>${r>=4.5?'<span class="ok">ja</span>':'<span class="bad">nei</span>'}</td><td>${r>=3?'<span class="ok">ja</span>':'<span class="bad">nei</span>'}</td><td style="font-family:inherit">${k[3]}</td></tr>`}).join("")}</tbody>`;
}
