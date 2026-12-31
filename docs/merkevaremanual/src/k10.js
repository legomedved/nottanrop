{
/* Kapittel 10 · Stemme. Betegnelsene og tidene er kopiert fra art/etiketter-v8/produkter.js 18.12.2026. Eksemplene er tekster som finnes. */
const g=id=>document.getElementById(id);
const esc=t=>t.replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]));
/* [glass, hva det er, glimtet, tid] */
const BET=[["Mandelykke","100% mandelsmør,","0% tull.","Skumring · Tirsdag"],["Sunntella","Hasselnøttpålegg","uten drama.","Morgen · Søndag"],
 ["Cashewdrøm","Cashew-kokoskrem","som redder dagen.","Natt · Klokka to"],["Cashewdrøm jordbær","Cashew-kokoskrem med jordbær","som smaker juli.","Sommer · Oslofjorden"],
 ["Cashewdrøm matcha","Cashew-kokoskrem med matcha","for stille morgener.","Morgen · Morgentåke"],["Pistasjel","Pistasjkrem,","grønn av glede.","Kveld · Gyllen time"],
 ["Kastanjetta","Kastanjekrem","som holder takten.","Kveld · Vinter"],["Hjernetrim","Valnøttsmør","for lange tanker.","Kveld · Hele året"],
 ["Chillimangaro","Mandelkrem med mango og chili","som biter tilbake.","Dag · Sommer · Litt sterk"],["Solbærskyss","Mandelkrem med solbær,","hele veien hjem.","Kveld · Sensommer"]];
g("s10-bet-tab").innerHTML=BET.map(b=>`<tr><td><b>${b[0]}</b></td><td>${b[1]}</td><td><em>${b[2]}</em></td><td class="mono" style="font-size:13px">${b[3]}</td></tr>`).join("");
const ord=BET.map(b=>[b[0],(b[1]+" "+b[2]).split(/\s+/).length]),mn=Math.min(...ord.map(o=>o[1])),mx=Math.max(...ord.map(o=>o[1]));
g("s10-lengde").innerHTML=`Fra ${mn} til ${mx} ord i dag. Lengst er ${ord.filter(o=>o[1]===mx).map(o=>o[0]).join(" og ")}.`;

/* 10.4 telefonspråket: [ord, hvor] */
const TLF=[["Ved nøtt-nød – ring oss","hvert glass"],["Telefonbeskjed · Haster","telefonkortet"],["929 70 305","glass, lokk, forsegling"],["Åpnes ved nøtt-nød.","forseglingen"],["Brutt? Ring 929 70 305","forseglingen"],["FORSEGLET","forseglingen"],["Rrring!","nettsiden"],["Anropsloggen","spleisen"],["Hvert bidrag er et anrop","spleisen"],["De som redder dagen","spleisen"],["som redder dagen","Cashewdrøm"],["Én for hver krise.","gaveesken"]];
g("s10-tlf-ord").innerHTML=TLF.map(t=>`<span class="ord"><b>${t[0]}</b><small>${t[1]}</small></span>`).join("");

/* 10.5 register: [sted, glimt 0–3, eksempel] */
const REG=[["Infokortet: ingredienser, næring",0,"Ristede mandler, havsalt."],["Lokket: batch og best før",0,"BATCH ____ · BEST FØR ____"],["Vilkår, priser, frakt",0,"Fri frakt over 1 000 kr til jul"],["Knapper på nettsiden",1,"Legg i kurven · Se produktene"],["Fronten på glasset",1,"Mandelykke · 100% mandelsmør, 0% tull."],["Forseglingen",2,"Åpnes ved nøtt-nød."],["Gaveesken",2,"Én for hver krise."],["Overskrifter på nettsiden",2,"Null stress. Bare nøtter."],["Telefonkortet og lappene",3,"Ved nøtt-nød ring oss: 929 70 305"]];
const prikk=n=>`<span class="glimt" aria-label="${n} av 3">${[1,2,3].map(i=>`<i class="${i<=n?"p":""}"></i>`).join("")}</span>`;
g("s10-reg-tab").innerHTML=REG.map(r=>`<tr><td>${r[0]}</td><td>${prikk(r[1])}</td><td>«${r[2]}»</td></tr>`).join("");

/* 10.7 nei og ja */
const NJ=[["Proteinrik mandelkrem for aktive dager.","helseløfte","Mandler og en klype salt. Mer trengs ikke.","utkast til produktsiden"],
 ["Økologisk cashewkrem.","ikke sertifisert","Cashew-kokoskrem som redder dagen.","etiketten"],
 ["Det billigste mandelsmøret i Norge.","prissammenligning","100% mandelsmør, 0% tull.","etiketten"],
 ["Laget på Kiosken på Nesset.","midlertidig sted","Laget for hånd ved Oslofjorden.","kapittel 1"],
 ["Ingredienser: mandler og masse kjærlighet.","glimt i lovpålagt tekst","Ristede mandler, havsalt.","etiketten"]];
g("s10-nj").innerHTML=NJ.map(n=>`<div class="nj-rad"><div class="nei"><span class="mono">nei · ${n[1]}</span><p>«${n[0]}»</p></div><div class="ja"><span class="mono">ja · ${n[3]}</span><p>«${n[2]}»</p></div></div>`).join("");

/* 10.8 stemmesjekk */
const W=(alt,fl="giu")=>new RegExp(`(?<![\\p{L}\\-])(?:${alt})(?![\\p{L}])`,fl);
const R=[[W("økologisk\\p{L}*|øko\\p{L}*|organic|bio"),"Ikke før sertifisering."],[W("superfood\\p{L}*|sunn\\p{L}*|proteinrik\\p{L}*|protein\\p{L}*|helse\\p{L}*|slank\\p{L}*"),"Helseløfte? Tabellen snakker, ikke vi."],
 [W("billigst\\p{L}*|billigere"),"Ingen prissammenligning."],[W("NøttAnrop|Nøtt-anrop|Nottanrop|Nøtt anrop","gu"),"Skriv Nøttanrop."],
 [W("Nøtt-Nød|nøttenød|nøtte-nød|Nøtt-nød","gu"),"Skriv nøtt-nød, med liten n midt i setningen."],[/Kiosken på Nesset/giu,"Midlertidig sted, nevnes ikke."],[W("Jordbærdrøm"),"Skriv Cashewdrøm jordbær."]];
const sjekk=()=>{const t=g("s10-inn").value,funn=[];let h=esc(t);
 for(const [re,msg] of R){const m=t.match(re);if(m){funn.push([...new Set(m)].map(x=>`«${esc(x)}»`).join(", ")+" · "+msg);h=h.replace(new RegExp(re.source,re.flags),x=>`<mark>${x}</mark>`);}}
 g("s10-ut").innerHTML=`<div class="sjekk-tekst">${h||"&nbsp;"}</div>`+(funn.length?`<ul>${funn.map(f=>`<li>${f}</li>`).join("")}</ul>`:`<p class="ok">Ingen funn. Les den høyt likevel.</p>`);};
g("s10-inn").addEventListener("input",sjekk);sjekk();
}
