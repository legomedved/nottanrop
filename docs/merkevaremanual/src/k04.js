{
/* Kapittel 4 · Logo. Bildene er de ekte filene: img/logo-mark-hi.webp (alarmen, 501 × 813) og img/ordmerke-*.svg (1272 × 184). */
const g=id=>document.getElementById(id);
const ALARM="img/logo-mark-hi.webp",ORD=f=>`img/ordmerke-${f}.svg`;
const KREM="#fbf7f3",BRUN="#5a3a1c";
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const lum=h=>{const c=rgb(h).map(v=>{v/=255;return v<=0.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*c[0]+.7152*c[1]+.0722*c[2]};
const cr=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const fx=n=>n.toFixed(1).replace(".",",");

/* 4.6 skjerm */
g("s4-px").innerHTML=
 `<div class="lg-rad"><span class="mono">alarmen, høyde</span>${[16,24,32,48,96].map(h=>`<figure class="${h<24?"under":""}"><img src="${ALARM}" alt="" style="height:${h}px;width:auto"><figcaption>${h} px${h<24?" · for lite":""}</figcaption></figure>`).join("")}</div>`+
 `<div class="lg-rad"><span class="mono">ordmerket, bredde</span>${[48,64,96,128,200].map(w=>`<figure class="${w<96?"under":""}"><img src="${ORD("brun")}" alt="" style="width:${w}px;height:auto"><figcaption>${w} px${w<96?" · for lite":""}</figcaption></figure>`).join("")}</div>`;

/* 4.6 papir: høyder i bruk i dag på v9 */
const MM=[[3.6,1.3,"85 g (120 g: bare ordet)"],[4.6,1.7,"250 g · lokk Ø50"],[5.9,2.2,"lokk Ø64"],[7.5,2.4,"400 g"],[12,3.6,"700 g"]];
const mmRad=()=>`<div class="lg-rad"><span class="mono">alarmen</span>${MM.map(m=>`<figure class="${m[0]<5?"under":""}"><img src="${ALARM}" alt="" style="height:${m[0]}mm;width:auto"><figcaption>${fx(m[0])} mm<br>${m[2]}</figcaption></figure>`).join("")}</div>`+
 `<div class="lg-rad"><span class="mono">ordmerket</span>${MM.map(m=>`<figure class="${m[1]<1.7?"under":""}"><img src="${ORD("brun")}" alt="" style="height:${m[1]}mm;width:auto"><figcaption>${fx(m[1])} mm<br>${m[2]}</figcaption></figure>`).join("")}</div>`;
g("s4-mm").innerHTML=mmRad();
g("s4-skriv").addEventListener("click",()=>{
 const host=g("s4-mm"),a=host.querySelector("img").src,o=host.querySelectorAll("img")[MM.length].src;
 const html=`<!doctype html><meta charset="utf-8"><title>Nøttanrop · minstestørrelser</title><style>body{font:12px system-ui,sans-serif;color:#5a3a1c;margin:15mm}h1{font-size:16px}.lg-rad{display:flex;align-items:flex-end;gap:10mm;margin:10mm 0}.lg-rad>span{width:22mm}figure{margin:0;text-align:center}figcaption{margin-top:2mm;font:10px monospace}</style><h1>Minstestørrelser · skriv ut på 100 %, ikke «tilpass til side»</h1><p>Hold arket i en armlengdes avstand og på hyllehøyde. Kryss av den minste som fortsatt er tydelig.</p>${mmRad().split(ALARM).join(a).split(ORD("brun")).join(o)}<p>Kontroll: denne streken skal være 50 mm.</p><div style="width:50mm;border-top:1px solid #5a3a1c"></div>`;
 const w=window.open(URL.createObjectURL(new Blob([html],{type:"text/html"})),"_blank");
 if(w)w.addEventListener("load",()=>w.print());
});

/* 4.7 bakgrunner */
const ring="filter:drop-shadow(1.5px 0 0 #fbf7f3) drop-shadow(-1.5px 0 0 #fbf7f3) drop-shadow(0 1.5px 0 #fbf7f3) drop-shadow(0 -1.5px 0 #fbf7f3)";
const BG=[["Krem","#fbf7f3","primær"],["Mandel","#f5e0c6",""],["Hvit","#ffffff","bare når hvitt ikke kan unngås"],["Brun","#5a3a1c","alarmen får kremring"],
 ["Mandelykke","#e0661c",""],["Sunntella","#d23a2c",""],["Cashewdrøm","#4f8f80",""],["Jordbær","#c8385a",""],["Matcha","#5f8a1f",""],["Pistasjel","#7f8f2c",""],["Chillimangaro","#cb7c18",""],["Solbær","#7a2e68",""],["Kastanjetta","#9a4a2c",""],["Hjernetrim","#2f4b6e",""]];
g("s4-bg").innerHTML=BG.map(([n,h,note],i)=>{
 const kb=cr(KREM,h),bb=cr(BRUN,h),lys=bb>=kb,ord=lys?"brun":"krem",r=lys?bb:kb,trengerRing=i>=3;
 return `<figure style="background:${h};color:${lys?BRUN:KREM}"><div class="lg-stablet" style="--h:64px"><img src="${ALARM}" alt="" class="m" style="${trengerRing?ring:""}"><img src="${ORD(ord)}" alt="" class="o"></div><figcaption><b>${n}</b> ${h}<br>ordmerket ${ord} · ${fx(r)}:1${r<3?" · for svakt":""}${note?"<br>"+note:""}</figcaption></figure>`}).join("");

/* 4.8 aldri */
const F=[
 ["Strukket","Aldri bredere eller smalere. Skaler alltid begge veier.",`<img src="${ALARM}" alt="" style="height:110px;width:110px">`],
 ["Rotert","Merket står rett. Det skjeve hører stempelet til.",`<img src="${ALARM}" alt="" style="height:110px;transform:rotate(-20deg)">`],
 ["Ny farge","Alarmen har fire farger, alltid de samme.",`<img src="${ALARM}" alt="" style="height:110px;filter:hue-rotate(150deg)">`],
 ["Glød og skygge","Ingen glød, ingen skygge, ingen farget ramme. Tegnet står flatt, som trykk.",`<img src="${ORD("brun")}" alt="" style="width:170px;filter:drop-shadow(0 0 6px #ff7a2a) drop-shadow(3px 3px 0 #e0661c)">`],
 ["Skrevet på nytt","Ordmerket er tegnet. Det settes aldri med en skrift, og AI-tekst byttes alltid ut.",`<span style="font:600 30px Recoleta,Georgia,serif;color:#5a3a1c">Nottanrop</span>`],
 ["Urolig bakgrunn","På en scene uten rolig flate drukner merket. Bruk en kremflate.",`<div style="width:100%;height:120px;position:relative;display:flex;align-items:center;justify-content:center;overflow:hidden"><img src="img/sym-etikett-mandelykke-400.webp" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:62% 80%;transform:scale(2.2)"><img src="${ALARM}" alt="" style="height:72px;position:relative"></div>`],
 ["Ny pynt","Ingen stjerner, sirkler, merker eller rammer rundt. Alarmen er allerede en ramme.",`<div style="border:3px solid #e0661c;border-radius:50%;padding:14px 26px;position:relative"><img src="${ALARM}" alt="" style="height:80px;display:block"><span style="position:absolute;top:-6px;right:-4px;color:#e0661c;font-size:22px">✦</span><span style="position:absolute;bottom:2px;left:-6px;color:#e0661c;font-size:16px">✦</span></div>`],
 ["For tett","Tekst og bilder holder x avstand. Her er luften borte.",`<div style="display:flex;align-items:center;gap:2px"><img src="${ALARM}" alt="" style="height:70px"><span style="font:700 15px 'DM Sans',sans-serif;color:#5a3a1c;line-height:1.1">100% mandler<br>0% tull</span></div>`]
];
g("s4-feil-g").innerHTML=F.map(f=>`<figure><div class="v">${f[2]}<i aria-hidden="true">✕</i></div><figcaption><b>${f[0]}</b>${f[1]}</figcaption></figure>`).join("");
}
