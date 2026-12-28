{
const C="https://claude.ai/artifact/38dDCv6NNFGZxwreDZFCQA#artboard-";
const tl=[
 ["17.11","n","Nøtteglobusen","Første versjon av det interaktive nøttekartet til nettsiden."],
 ["24.–25.11","n","Nordstjerna","«Et norsk trykt tegneserieblad fra ca. 1965 som viser Oslofjorden i dag.» Helt Nøtta får navnet sitt. Barbora: aldri barnslig."],
 ["26.11","e","Emballasjen starter","«Rammen»: ett blekksett, én metallic, børstet ramme med forskjøvet oransje plate."],
 ["30.11","e","Fire nye glass","Kastanjetta, Hjernetrim, Chillimangaro og Solbær får etiketter med helbilde-scener."],
 ["2.–3.12","n","Produktuniverset","Produktsider som små verdener. Regler: aldri «økologisk», ingen konkurrent, alt med kilde."],
 ["26.11–14.12","e","v2–v7 på lerretet","Full informasjon, øyeblikk ved fjorden, rundt glasset, ekte størrelser, trykkmastere, gledespakke."],
 ["15.12","e","v8 · Riso","Nettsidens trykk på glasset: én motor for 7 størrelser og 10 smaker, 70 etiketter."],
 ["16.12","e","v9 · Hele systemet","Rundt glasset, metallramme i smaksfarge, rotert strekkode, 250 g bygget som 400 g."]
];
document.getElementById("tl").innerHTML=tl.map(r=>`<div class="row"><div class="d">${r[0]}</div><div class="t"><span class="tag ${r[1]}">${r[1]=="e"?"emballasje":"nettside"}</span><b>${r[2]}</b>${r[3]}</div></div>`).join("");

const ver=[
 ["v1","Rammen","Main","Én ramme, ett blekksett, én metallic. Blekk #1B1108, aldri svart. Papir krem, aldri hvitt.","Ga fra seg: ingenting ennå. Dette er grunnloven som senere utgaver har bøyd."],
 ["v2","Full informasjon","E2-250","Alt loven krever, i målestokk. Strekkode i 80 %.","Ga fra seg: på 120 g forsvant Helt Nøtta, stempel og verdiikoner."],
 ["v3","Øyeblikk ved Oslofjorden","V3-Fronter","Hvert produkt får sitt sted og sin tid på døgnet. Navnet står på en plate i produktets farge, så det står klart mot himmelen.","Platen forsvant i neste utgave og har ikke kommet tilbake."],
 ["v4","Rundt glasset, hvitt og metallic","V4-Serie","Panorama rundt hele glasset som toner ut i hvitt. Alle titler i folie.","Ga fra seg: fargen bak navnet. Fronten ble hvit."],
 ["v5","Ekte størrelser","V5-Serie","Etikettene tegnet fra Bricols faktiske flater. Informasjonen trappes ned med størrelsen.","Ga fra seg: frihet. Nå styrer millimeterne."],
 ["v6","Trykkmastere","Serie-Master","24 mastere fra samme skript, maskinelt kontrollert. Én kaldfolieplate per etikett.","Ga fra seg: lite synlig. Her handlet alt om trykk."],
 ["v7","Gledespakke desember","Gaver4","Helt Nøtta er gaven. Overskrifter i hel farge.","Ga fra seg: navnet «Beredskap» fra forrige pakkerunde."],
 ["v8","Riso","Riso-Jordbaer","Nettsidens uttrykk på glasset: korn, spotfarger, mono-piller, tegneseriepanel, telefonlapp med Helt Nøtta. «Ingen folie.»","Ga fra seg: metallic, og hylla som målestokk."],
 ["v9","Hele systemet","V9-System","10 smaker × 7 glass, lokk, forseglingsstripe, gavepakker. Rundt glasset. Metallramme i smaksfarge.","Ga fra seg: luft. 14 elementer på en 400 g-front."]
];
document.getElementById("ver").innerHTML=ver.map(v=>`<div class="v"><div class="n">${v[0]}</div><h3>${v[1]}</h3><p>${v[3]}</p><p class="k">${v[4]}</p><a href="${C}${v[2]}">Se på lerretet</a></div>`).join("");

const loops=[
 ["Metallic",["v1: én metallic","v4: alle titler i folie","v6: kaldfolie","v8: «ingen folie»","v9: metallramme"],"Ingen regel sier hva metallet betyr. Er det kvalitet, er det fest, eller er det produktfargen?"],
 ["Gavepakkens navn",["Gledespakke","Beredskap","Nød-familien","Helt Nøtta-hylser","Gledespakke"],"Ingen regel sier om pakkene er humor (nød) eller varme (glede)."],
 ["Navnet mot bildet",["v3: navn på farget plate","v4–v8: navn rett på scenen","v9: metallnavn med skygge"],"Lesbarheten av navnet er løst tre ganger, fordi det aldri ble bestemt hvor langt unna det skal leses."]
];
document.getElementById("loops").innerHTML=loops.map(l=>`<div class="loop"><h3>${l[0]}</h3><div class="steps">${l[1].map((s,i)=>`${i?"<i>→</i>":""}<span class="${i==l[1].length-1?"now":""}">${s}</span>`).join("")}</div><p style="font-size:15.5px;color:var(--soft)">${l[2]}</p></div>`).join("");

const c1=[
 ["Nordstjerna: trykt tegneserie fra ca. 1965, Oslofjorden i dag","24.11, kunstretningen"],
 ["Helt Nøtta heter Helt Nøtta, og er aldri barnslig","25.11, Barboras veto"],
 ["Ekornet skal på alle glass","Lego, 15.12"],
 ["Aldri «økologisk», «øko» eller «bio»; ingen konkurrent nevnes; ingen helsepåstander","Produktuniverset, 3.12"],
 ["Opprinnelse: mandler California, cashew Vietnam, jordbær EU","Lego og leverandører"],
 ["Glass og lokk fra Bricol, etikett = omkrets − 16 mm, 12 mm forseglingsstripe","Lego, 15.12"],
 ["Holdbar 12 mnd. uåpnet, batch og best før på lokket","Lego, 15.12"],
 ["Taglines med vidd: «100% mandler, 0% tull» og to til","Lego"],
 ["Metallramme i smaksfarge på alle etiketter","Lego, 16.12"]
];
const c2=[
 ["Hver smak finnes i hver størrelse","70 etiketter er bygget som om det var planen"],
 ["Emballasjen skal se ut som nettsiden","v8-briefen, ikke en vurdering av hylla"],
 ["Risoscenene leses på avstand i butikk","Ikke testet på en hylle"],
 ["Kunden er «Hedda, 32»","Står i håndboka; Lego beskriver nå familier, delikatesseelskere og veganere"],
 ["Metallic kan trykkes rimelig","Forslag: sølvbunn med overtrykk, ikke avklart med trykkeri"],
 ["Taglines for Jordbær, Matcha, Pistasjel, Chillimangaro, Solbær","Utkast, ikke godkjent"]
];
const c3=[
 ["Hvem tar glasset først?","Forelderen, delikatesseelskeren eller veganeren"],
 ["Hvilken følelse skal treffe på halvannen meters avstand?","Ren, varm eller vittig"],
 ["Hvilke smaker i hvilke størrelser produseres i 2027?","Grunnlaget for hele etikettsystemet"],
 ["Hva gjør Helt Nøtta for kjøperen?","Forteller, signaliserer familie, eller bærer vitsene"],
 ["Hva fra det første merket må aldri gå tapt?","Renheten, oransje, «redder dagen»?"],
 ["Hvor står glassene, og ved siden av hva?","Butikk, hylle og prisnivå for de nye størrelsene"]
];
const li=a=>a.map(x=>`<li>${x[0]}<small>${x[1]}</small></li>`).join("");
document.getElementById("c1").innerHTML=li(c1);document.getElementById("c2").innerHTML=li(c2);document.getElementById("c3").innerHTML=li(c3);

const tb=[
 ["Telefon","980 48 585","929 70 305"],
 ["Størrelser","230 og 350 g","85, 120, 230, 250, 350, 400 og 700 g"],
 ["Serien","3 produkter pluss arbeidsnavn","10 navngitte smaker"],
 ["Kunden","«Hedda, 32», leser ingredienslister","Familier, delikatesseelskere, veganere på jakt etter protein"],
 ["Markedssetning","«Norwegian-made organic nut spreads»","Regel: aldri «økologisk», «øko» eller «bio»"],
 ["Hovedramme","Oransje ramme for alle produkter","Metallramme i hver smaks farge"],
 ["Monofont","Space Mono","DM Mono"],
 ["Ekornet","Ikke nevnt","Helt Nøtta, på hvert glass"],
 ["Etikettens oppbygging","EST. 2025-merke, rotert Nesodden-stripe, tre ikoner","Telefonlapp, poststempler, tidspille, scene"]
];
document.getElementById("tb").innerHTML=tb.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join("");

const bars=[["30.11 · 230 g",8,0],["v9 · 400 g",14,1],["et rent merke",6,0]];
document.getElementById("bars").innerHTML=bars.map(b=>`<div class="bar ${b[2]?"hl":""}"><span>${b[0]}</span><div class="tr"><i style="width:${b[1]/14*100}%"></i></div><b>${b[1]}</b></div>`).join("");
document.getElementById("chips").innerHTML=["metallramme","logo","navn","tagline","tidspille","scene","klistremerke","vektpille","ingredienskort","telefonlapp","Helt Nøtta","poststempel","poststempel","strekkodekort"].map(s=>`<span>${s}</span>`).join("");

const ans=[
 "forelderen, kvinne/mor/ung kvinne mellom 25-45",
 "clean, organic, good food brand - reliable food brand delivering the really good product",
 "2027 - just 120, 250, 400, 700 - only mandelykke and sunntella in 700g, pistasjel only in 120 and 250, cashew-kokos + hjernetrim + chillimangaro + solbær + kastanjetta 120g, 250g and 400g<br><br>120g are smaksprøver, airport bundles, three packs and markets<br>250g and 400g is for the shops and eshop<br>700g are limited amount, doing few jars every now and then, according to the need",
 "jokes, signaling, saving lives, telling stories",
 "almond alarm symbol and logotype are strong as they are, lets keep them playing their role, alrwady an amount of humour that does not attack, but makes fun, naming convention, little details"
];
const qs=[
 ["Hvem tar glasset først: forelderen, delikatesseelskeren eller veganeren?","Velg én som leder. De to andre følger."],
 ["Hvilken følelse skal treffe på halvannen meters avstand: ren, varm eller vittig?","Bare én kan lede."],
 ["Hvilke kombinasjoner av smak og størrelse skal faktisk lages i 2027?","Kanskje halve rutenettet holder."],
 ["Hva gjør Helt Nøtta for kjøperen?","Forteller han, signaliserer han familie, eller bærer han vitsene?"],
 ["Hvilke tre ting fra det første merket må aldri gå tapt?","Det som var der før alt det nye."]
];
document.getElementById("qs").innerHTML=qs.map(q=>`<div class="qq"><div><p>${q[0]}</p><small>${q[1]}</small><blockquote class="ans">${ans[qs.indexOf(q)]}</blockquote></div></div>`).join("");

const S=["120 g","250 g","400 g","700 g"];
const mx=[["Mandelykke","aaay"],["Sunntella","aaay"],["Pistasjel","yyoo"],["Cashewdrøm","yyyo"],["Hjernetrim","yyyo"],["Chillimangaro","yyyo"],["Solbær","yyyo"],["Kastanjetta","yyyo"],["Cashewdrøm matcha","yyyo"],["Cashewdrøm jordbær","yyyo"]];
const lab={y:"✓",a:"✓",q:"?",o:""};
document.getElementById("mx").innerHTML='<div></div>'+S.map(x=>`<div class="h">${x}</div>`).join("")+mx.map(r=>`<div class="f">${r[0]}</div>`+[...r[1]].map(c=>`<div class="c ${c}">${lab[c]}</div>`).join("")).join("");
const roles=[
 ["120 g","Smaksprøve og gave","Smaksprøver, flyplasspakker, tre-pakninger, marked. Glasset vinner ikke hylla alene: pakken rundt bærer historien. Etiketten kan være den enkleste lovlige, ren og gjenkjennelig."],
 ["250 og 400 g","Hylla og nettbutikken","Her møter mor mellom 25 og 45 glasset på halvannen meters avstand. Her gjelder svar 2 fullt ut: clean, reliable, really good product. Dette er etikettene som må vinne."],
 ["700 g","Begrenset opplag","Noen få glass innimellom. Kan være historiefortelleren i serien: hele scenen, Helt Nøtta i aksjon, kanskje nummerert batch. Forslag, ikke bestemt."]
];
document.getElementById("roles").innerHTML=roles.map(r=>`<div><small>${r[0]}</small><b>${r[1]}</b>${r[2]}</div>`).join("");
const hn=[
 ["Front, 250 og 400 g","Signal","Han er der, men stille: et tegn på at dette er familiens glass. Ikke vitsen, ikke historien."],
 ["Lokk og forseglingsstripe","Livredning","«Ved nøtt-nød – ring oss» hører hjemme der glasset åpnes."],
 ["Bakside og telefonlapp","Vitser","De små detaljene, humor som ikke angriper. Leses når glasset står på frokostbordet."],
 ["700 g, gaver, nettside","Historier","Der det er plass og tid: Oslofjorden, nøttene, redningen."]
];
document.getElementById("hn").innerHTML=hn.map(r=>`<div><small>${r[0]}</small><b>${r[1]}</b>${r[2]}</div>`).join("");
const cons=[
 ["Rutenettet krymper fra 70 til 31","Motoren beholdes; 85, 230 og 350 g faller ut av 2027. Mindre å trykke, mindre å holde orden på."],
 ["250 og 400 g får et elementbudsjett","Fronten leder med navn, produktsannhet og bilde. Poststemplene og tidspillen er første kandidater til å gå. Telefonlappen blir ved skjøten: den er livredningen."],
 ["Hylleprøven blir målestokken","30. november-etiketten ropte fra hylla, v9 forklarer seg på nært hold. Neste utkast prøves som utskrift på et ekte glass på halvannen meters avstand."],
 ["Logoen og logotypen står urørt","Mandelalarmen og ordmerket gjør jobben sin. Ingen ny pynt rundt dem."],
 ["Navneregelen og de små detaljene beholdes","Tre stavelser, ordspill som ikke angriper, mikrotekst med glimt i øyet."],
 ["Kunden i håndboka skrives om","«Hedda, 32» blir en mor mellom 25 og 45. Kapittel 1 beskriver henne."]
];
document.getElementById("cons").innerHTML=cons.map(c=>`<li><div><b>${c[0]}</b>${c[1]}</div></li>`).join("");
const fam=[
 ["Klassikerne","Gledespakke Klassikere",[["Mandelykke","","100% mandelsmør, 0% tull.","#e0661c","Lego"],["Sunntella","","Hasselnøttpålegg uten drama.","#d23a2c","Lego"],["Pistasjel","","Pistasjkrem som stjeler showet.","#7f8f2c","utkast, ikke godkjent 28.12"]]],
 ["Cashew-kokos","Gledespakke Cashew & Kokos",[["Cashewdrøm","","Cashew-kokoskrem som redder dagen.","#4f8f80","Lego"],["Cashewdrøm","matcha","Cashew-kokoskrem med matcha for stille morgener.","#5f8a1f","Lego 28.12"],["Cashewdrøm","jordbær","Cashew-kokoskrem med jordbær som smaker juli.","#c8385a","Lego 28.12"]]],
 ["Nye smaker 2026","familienavn åpent",[["Hjernetrim","","Valnøttsmør for lange tanker.","#2f4b6e","Lego 28.12: «Keep it, it's a joke», ordlek, ikke helsepåstand"],["Chillimangaro","","Mandelkrem med mango og chili som biter tilbake.","#d9841a","Lego 28.12"],["Solbærskyss","","Mandelkrem med solbær, hele veien hjem.","#7a2e68","Lego 28.12: «… hele veien hjem»"],["Kastanjetta","","Kastanjekrem som holder takten.","#9a4a2c","fra etiketten"]]]
];
document.getElementById("fam").innerHTML=fam.map(f=>`<div><h3>${f[0]} <small>${f[1]}</small></h3><div class="flav">${f[2].map(x=>`<div class="fl" style="background:${x[3]}"><b>${x[0]}</b>${x[1]?`<i>${x[1]}</i>`:""}<p>${x[2]}</p><small>tagline: ${x[4]}</small></div>`).join("")}</div></div>`).join("");
const jars=[["120 g",25.5,69,0],["250 g",39.5,85.5,1],["400 g",63,85.5,1],["700 g",123.5,85.5,0]];
const k=1.25;
document.getElementById("ladder").innerHTML=jars.map(j=>`<div class="jar"><div class="lid" style="width:${j[2]*k*1.02}px;height:${(j[2]>80?12:10)*k}px"></div><div class="body" style="width:${j[2]*k}px;height:${(j[1]+12)*k}px"><div class="lab" style="height:${j[1]*k}px;${j[3]?"":"opacity:.45"}"></div></div><div class="g">${j[0]}</div></div>`).join("");
const jobs=[["120 g","smaksprøve og gave","Smaksprøver, flyplasspakker, tre-pakninger og marked. Pakken rundt bærer historien."],["250 g","butikk og nettbutikk","Hverdagsglasset. Må vinne hylla på halvannen meter."],["400 g","butikk og nettbutikk","Familieglasset. Samme jobb som 250 g, mer plass til navnet."],["700 g","begrenset opplag","Noen få glass innimellom, etter behov. Bare Mandelykke og Sunntella."]];
document.getElementById("jobs").innerHTML=jobs.map(j=>`<div><b>${j[0]}</b><small>${j[1]}</small>${j[2]}</div>`).join("");
}
