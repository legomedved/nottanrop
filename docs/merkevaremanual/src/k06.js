{
/* Kapittel 6 · Typografi. Tallene er målt: nettskalaen i nettleseren på staging 18.12.2026, etikettallene fra art/etiketter-v8/etiketter.js. */
const g=id=>document.getElementById(id);
const fx=(n,d=2)=>n.toFixed(d).replace(".",",");
const F={rec:"'Recoleta',Georgia,serif",sans:"'DM Sans',system-ui,sans-serif",mono:"'DM Mono',ui-monospace,monospace"};

/* 6.2 tegnsett */
const TEGN="ABCDEFGHIJKLMNOPQRSTUVWXYZÆØÅ abcdefghijklmnopqrstuvwxyzæøå 0123456789 «» – · % & @ Nº";
g("s6-tegn-grid").innerHTML=[["Recoleta SemiBold",F.rec,600],["DM Sans",F.sans,400],["DM Mono",F.mono,500]]
 .map(([n,f,w])=>`<div class="ty-rad"><span class="mono">${n}</span><p style="font-family:${f};font-weight:${w}">${TEGN}</p></div>`).join("");

/* prøv selv */
const esc=t=>t.replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]));
const prov=()=>{const t=esc(g("s6-tekst").value||" "),s=g("s6-str").value;g("s6-str-v").textContent=s;
 g("s6-prov-ut").innerHTML=[["Recoleta",F.rec,600],["DM Sans",F.sans,400],["DM Mono",F.mono,500]]
  .map(([n,f,w])=>`<div class="ty-rad"><span class="mono">${n}</span><p style="font:${w} ${s}px/1.15 ${f}">${t}</p></div>`).join("");};
g("s6-tekst").addEventListener("input",prov);g("s6-str").addEventListener("input",prov);prov();

/* 6.3 nettskalaen: [nivå, skrift, px ved 1440, px ved 390, linjehøyde/str, sperring em] */
const NETT=[["H1","Recoleta",98.78,70.10,1,-.04],["H2","Recoleta",61.06,43.32,1,-.04],["H3","Recoleta",37.73,26.77,1.13,-.04],
 ["H4","Recoleta",26.35,null,1.13,-.04],["H5","Recoleta",20.59,null,1.24,-.04],["H6","Recoleta",18.86,null,1.24,-.04],["Avsnitt","DM Sans 325",14.4,10.22,1.43,0]];
g("s6-tabell").innerHTML=NETT.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td><td>${fx(r[2],1)} px</td><td>${r[3]?fx(r[3],1)+" px":"ikke målt"}</td><td>${fx(r[4])}</td><td>${r[5]?fx(r[5])+" em":"0"}</td></tr>`).join("");
g("s6-stige").innerHTML=NETT.slice(0,6).map(r=>`<div class="ty-trinn" style="--d:${r[2]}px;letter-spacing:${r[5]}em;line-height:${r[4]}"><span class="mono">${r[0]}</span><b>Nøtta</b></div>`).join("");

/* 6.4 etiketten: T fra etiketter.js, x-høyde = størrelse × 0,504 (DM Sans) */
const T={hoy:{body:2.75,navn:18,smak:10,mono:2.0,h:"≥ 100 mm"},mid:{body:2.45,navn:12.5,smak:7,mono:1.8,h:"60–100 mm"},
 lav:{body:2.3,navn:7.6,smak:4.8,mono:1.6,h:"40–60 mm"},stripe:{body:1.95,navn:5.6,smak:3.6,mono:1.4,h:"< 40 mm"}};
const NAVN={hoy:"høy",mid:"middels",lav:"lav",stripe:"stripe"};
g("s6-klasser").innerHTML=Object.entries(T).map(([k,t])=>`<tr><td>${NAVN[k]}</td><td>${t.h}</td><td>${fx(t.body)} mm</td><td>${fx(t.body*.504)} mm</td><td>${fx(t.navn,1)} mm</td><td>${fx(t.smak,1)} mm</td><td>${fx(t.mono,1)} mm</td></tr>`).join("");
const STR={700:[85.4,154.8,126.5],400:[85.4,94.5,66],350:[77.3,114.5,93],230:[63.2,113,87.4],250:[85.4,68.9,42.9],120:[69.3,53.2,28.8],85:[59.8,60,40.6]};
const klasse=h=>h>=100?"hoy":h>=60?"mid":h>=40?"lav":"stripe";
let minSkala=0;
g("s6-glass").innerHTML=Object.entries(STR).map(([gram,[d,H,panel]])=>{
 const flate=.4*H*Math.PI*d,krav=flate>=8000?1.2:.9,h=Math.floor((panel-3)*2)/2,k=klasse(h),x=T[k].body*.504,m=x-krav;
 if(m<.05)minSkala=Math.max(minSkala,krav/x);
 return `<tr><td>${gram} g</td><td>${fx(flate/100,0)} cm²</td><td>${fx(krav,1)} mm</td><td>${NAVN[k]}</td><td>${fx(x)} mm</td><td>+${fx(m)} mm</td><td><span class="st ${m<.05?"f":"b"}">${m<.05?"tett":"ok"}</span></td></tr>`;}).join("");
g("s6-skala").textContent=fx(minSkala*100,1)+" %";
g("s6-ekte").innerHTML=Object.entries(T).filter(([k])=>k!=="lav").map(([k,t])=>
 `<div class="ty-rad"><span class="mono">${NAVN[k]} · ${fx(t.body)} mm</span><p style="font:400 ${t.body}mm/1.32 ${F.sans}">Ingredienser: <b>mandler</b>. Batch og best før: se lokket.</p></div>`).join("");

/* x-høydekalkulator */
const kalk=()=>{const mm=+g("s6-k-mm").value||0,r=+g("s6-k-f").value,x=mm*r;
 g("s6-k-ut").innerHTML=`x-høyde ${fx(x)} mm · ${x>=1.2?"holder for alle glass":x>=.9?"holder bare under 80 cm²":"for lite for all lovpålagt tekst"}`;};
g("s6-k-mm").addEventListener("input",kalk);g("s6-k-f").addEventListener("change",kalk);kalk();
}
