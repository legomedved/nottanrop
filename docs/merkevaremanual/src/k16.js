{
/* Kapittel 16 · Tilgjengelighet. Kilder: axe-core 4 på nottanrop-staging.webflow.io 18.12.2026 (10 sider, 390 og 1440 px);
   art/etiketter-v8/etiketter.js (STR, klasse, T, xMin, x-høydesjekk), kjørt for matcha i 7 størrelser 18.12.2026;
   EUR-Lex: forordning (EU) 1169/2011 og direktiv (EU) 2019/882, lest 18.12.2026 (delvis som sammendrag, merket under);
   src/tokens.json (Webflow-paletten); src/base.css (manualens egne farger). */
const g=id=>document.getElementById(id);
const tr=r=>r.map(c=>`<tr>${c.map(x=>`<td>${x}</td>`).join("")}</tr>`).join("");
const F='<span class="st f">forslag</span>',B='<span class="st b">bestemt</span>',A='<span class="st a">åpent</span>';
const L=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(x=>x<=.03928?x/12.92:((x+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]};
const cr=(a,b)=>{const[x,y]=[L(a),L(b)].sort((p,q)=>q-p);return(x+.05)/(y+.05)};
const n2=x=>x.toFixed(2).replace(".",",");

/* 16.1 · for hvem */
g("s16-hvem-kort").innerHTML=[
 ["Allergi","Nøtter er hele produktet. Den som har en allergi i familien, leter etter allergenlinja før noe annet. Den må finnes, leses og forstås, på glasset og på nettet.","Det alvorligste i kapitlet."],
 ["En hånd, sterkt lys","Mobil på markedet, glass i den andre hånda, sol på skjermen. Liten, blek tekst forsvinner først.","Antakelse fra kunden i kapittel 1, ikke målt."],
 ["Svakt syn, skjermleser, tastatur","Noen zoomer, noen får siden lest opp, noen bruker ikke mus. Alt som bare er farge, bilde eller hover, når dem ikke.","WCAG 2.2 AA dekker dette."]
].map(x=>`<article class="ty-kort"><h3>${x[0]}</h3><p>${x[1]}</p><p style="color:var(--soft)">${x[2]}</p></article>`).join("");

/* 16.2 · regelverk */
g("s16-lov-tab").innerHTML=tr([
 ["<b>Matinformasjon</b><br>forordning (EU) 1169/2011","Obligatorisk tekst med x-høyde minst 1,2 mm. På emballasje der største flate er under 80 cm²: minst 0,9 mm. Allergener i ingredienslista skal skille seg tydelig ut, for eksempel med skrift, stil eller bakgrunnsfarge.","Artikkel 13 og 21 på EUR-Lex, men som sammendrag fra leseverktøyet, ikke ordrett. Definisjonen i vedlegg IV er en tegning og ble ikke lest.",B+" tallene brukes alt i motoren"],
 ["<b>Tilgjengelighetsdirektivet</b><br>direktiv (EU) 2019/882","Netthandel er med. Svært små foretak som leverer tjenester, er unntatt fra kravene. Gjelder i EU fra 28. juni 2025.","EUR-Lex, som sammendrag. Grensene for «svært lite foretak» er ikke lest ordrett.",A+" om og når det gjelder i Norge"],
 ["<b>Norske regler for nettsider</b><br>likestillings- og diskrimineringsloven og forskriften om universell utforming av IKT","Ikke lest. Uutilsynet.no kunne ikke åpnes fra arbeidsmiljøet.","Ingenting.",A+" hva som gjelder for en nettbutikk som vår"],
 ["<b>WCAG 2.2</b><br>W3C","Kontrast 4,5 for vanlig tekst og 3 for stor tekst og grafikk. Klikkflater minst 24 × 24 px. Alt kan nås med tastatur, alt har et navn.","Reglene ligger i axe-core, som er brukt til målingene i 16.3.",F+" vår standard"]]);

/* 16.3 · nettsiden */
g("s16-nett-tab").innerHTML=tr([
 ["Alle 10 sidene","Lenken til personvern i cookie-banneret: oransje <span class=\"mono\">#cc6121</span> på hvitt, 10 px, kontrast 3,96.","Banneret er det første alle møter, og lenken er der man finner ut hva man sier ja til.","Brun tekst, eller tekstoransje fra 16.4, og minst 12 px."+'<br><span class=\"st b\">rettet på staging 19.12.2026</span>'],
 ["Alle 10 sidene","Logolenken i bunnen har ikke noe navn. En skjermleser sier bare «lenke».","Hun vet ikke hvor lenken går.","aria-label «Nøttanrop, til forsiden»."+'<br><span class=\"st b\">rettet på staging 19.12.2026</span>'],
 ["Forsiden","Små monotekster i brun lys <span class=\"mono\">#c49a6c</span> på krem, 13 px, kontrast 2,51.","Nesten usynlig i sol.","Brun base <span class=\"mono\">#5a3a1c</span>. Brun lys er aldri tekst."+'<br><span class=\"st b\">rettet på staging 19.12.2026</span>'],
 ["Produkter","En lenke i produktkortene uten navn. En knapp der teksten ikke står i navnet. Én alt-tekst nevner produksjonsstedet.","Navnløse lenker er blindveier. Alt-teksten bryter regelen fra kapittel 9.","Den navnløse lenken skjules for skjermleser, fordi kortet har en annen lenke til samme side. Alt-teksten er skrevet om (16.6).<br><span class=\"st b\">rettet på staging 19.12.2026</span><br>Knappen «Skru opp!»: navnet bør begynne med det synlige ordet. Ikke rettet. "+A],
 ["Forhandlere","Avstanden i km er oransje på krem, kontrast 3,71. Kortknappene har navn som ikke stemmer med teksten.","Taleprogram styres med ordet man ser. Står det et annet ord i navnet, virker det ikke.","Tekstoransje: <span class=\"st b\">rettet på staging 19.12.2026</span>. Navnet på kortknappene: ikke rettet, det ligger i koden til kartet. "+A],
 ["Allergeninformasjon","Avsnittsnumrene og lenkene i teksten er oransje på krem, kontrast 3,88.","Det er siden der lesbarhet betyr mest.","Tekstoransje.<br><span class=\"st b\">rettet på staging 19.12.2026</span>"],
 ["Om oss","Toppteksten måles til 1,05.","Trolig falsk alarm: teksten står over et bilde, og skanneren ser feil bakgrunn. Ikke sjekket med øyet.","Se på siden og avgjør. "+A],
 ["Alle sidene","Ingen hopp-lenke til innholdet.","Med tastatur må hun gjennom hele menyen på hver side.","En «Hopp til innhold» som vises ved fokus. Enter flytter fokus til innholdet."+'<br><span class=\"st b\">rettet på staging 19.12.2026</span>']]);
g("s16-bra").innerHTML=["Språket er satt på alle sidene (no-NO)","Alle bilder har alt-attributt, ingen mangler helt","Én synlig h1 på alle sidene. Produkter har en gammel h1 i en skjult seksjon, den leses ikke opp","Ingen feil om skjemaer, knapper eller tabeller utover det som står over"].map(x=>`<li>${x}</li>`).join("");
g("s16-ikke").innerHTML=["Tastatur og synlig fokus, side for side","Skjermleser (VoiceOver, TalkBack)","Handlekurv og kasse","Instagram-feeden og sider bak Cloudflare-sjekk: de lastet ikke i testen","Om alt-tekstene faktisk beskriver bildene (skanneren ser bare at de finnes)","Zoom til 200 % og 400 %"].map(x=>`<li>${x}</li>`).join("");

/* 16.4 · oransje som tekst */
const KREM="#fbf7f3",SAND="#f5e0c6",HVIT="#ffffff";
const FARGER=[["Signaloransje","#e0661c","Flater, ikoner, stor tekst"],["Webflow orange dark","#cc6121","Brukt som liten tekst på nettsiden i dag"],["Manualens oransje","#d9601a","Brukt som liten tekst i denne manualen"],["Tekstoransje","#a74a14","Ny: liten oransje tekst og lenker. Samme tone, mørkere"],["Brun base","#5a3a1c","Brødtekst"],["Brun lys","#c49a6c","Aldri tekst"]];
g("s16-farger").innerHTML=FARGER.map(f=>{const v=[KREM,SAND,HVIT].map(b=>cr(f[1],b));const ok=x=>x>=4.5?"ok":x>=3?"kun stor":"nei";
 return `<div class="g16-f"><div class="g16-prove" style="color:${f[1]}">Aa 14 px <b>Ved nøtt-nød</b></div><h4>${f[0]} <span class="mono" data-copy="${f[1]}" style="cursor:pointer">${f[1]}</span></h4><p>${f[2]}</p><table class="g16-kt"><tr><td>krem</td><td>${n2(v[0])}</td><td class="${ok(v[0]).split(" ").pop()}">${ok(v[0])}</td></tr><tr><td>sand</td><td>${n2(v[1])}</td><td class="${ok(v[1]).split(" ").pop()}">${ok(v[1])}</td></tr><tr><td>hvit</td><td>${n2(v[2])}</td><td class="${ok(v[2]).split(" ").pop()}">${ok(v[2])}</td></tr></table></div>`}).join("");

/* 16.5 · etiketten. Tallene er hentet fra motoren 18.12.2026. */
const XT=[[85,"172 × 37,5","stripe",1.95,45,.9],[120,"201,5 × 25,5","stripe",1.95,46,.9],[230,"182,5 × 84","mid",2.5,90,1.2],[250,"252,5 × 39,5","stripe",1.95,74,.9],[350,"227 × 90","mid",2.5,111,1.2],[400,"252,5 × 63","mid",2.5,101,1.2],[700,"252,5 × 123,5","høy",2.75,166,1.2]];
g("s16-x-tab").innerHTML=tr(XT.map(r=>{const x=r[3]*.504;const nar=r[4]>=70&&r[4]<80;
 return [`<b>${r[0]} g</b>`,r[1]+" mm",r[2],String(r[3]).replace(".",",")+" mm",n2(x)+" mm",r[4]+" cm²",String(r[5]).replace(".",",")+" mm",x>=r[5]?(nar?`<span class="st a">nær grensen</span>`:`<span class="st b">ok</span>`):`<span class="st a">for lite</span>`]}));
g("s16-etikett-regler").innerHTML=[
 "Allergenene står i fet skrift i ingredienslista og i sporlinja, på alle ti smakene. Det er måten forordningen nevner. "+B,
 "250 g er anslått til 74 cm². Hvis den største flaten måles til 80 cm² eller mer, er kravet 1,2 mm, og brødteksten må opp fra 1,95 til minst 2,4 mm. <small><b>Svar, Lego 27.12.2026:</b> «Use bigger text instead» Vi måler ikke. 250 g bruker 1,2 mm x-høyde (brødtekst minst 2,4 mm), som om flaten var over 80 cm². <span class=\"st b\">bestemt</span></small>",
 "Kontrasten på etiketten følger tabellen i 5.7. Brun tekst på kremfarget papir, aldri tekst på scenen uten egen flate. "+B,
 "Ingen opplysning står bare som farge. «Ikke nøtt» og de andre stemplene har ordet på seg (<a href=\"#s14-stempel\">14.6</a>). "+B,
 "Telefonnummeret er det største tallet på baksiden, fordi det er det man skal kunne lese i en fart. "+B].map(x=>`<li>${x}</li>`).join("");

/* 16.6 · alt-tekst */
g("s16-alt-tab").innerHTML=tr([
 ["Produktfoto, ett glass","<p class=\"g8-prompt\" data-copy=\"Mandelykke 250 g, et glass med kremfarget etikett og kobberramme, på et kjøkkenbord.\">Mandelykke 250 g, et glass med kremfarget etikett og kobberramme, på et kjøkkenbord.</p>","Smak og størrelse først. Det er det hun leter etter."],
 ["Toppbildet på Produkter","<p class=\"g8-prompt\" data-copy=\"Utsikt gjennom et vindu over snø, et piknikbord og fjorden i vintersol.\">Utsikt gjennom et vindu over snø, et piknikbord og fjorden i vintersol.</p>","Lagt inn på staging 19.12.2026, i stedet for teksten som nevnte produksjonsstedet. Bygger bare på det den gamle teksten sa om bildet. Barbora eller Lego bør se på bildet og si om noe mangler. "+A],
 ["Logoen i bunnen","<p class=\"g8-prompt\" data-copy=\"Nøttanrop, til forsiden\">Nøttanrop, til forsiden</p>","En lenke sier hvor den går, ikke hva den ser ut som."],
 ["Helt Nøtta som pynt","<p class=\"g8-prompt\" data-copy=\"\">(tom: alt=\"\")</p>","Pynt som ikke sier noe nytt, hoppes over. Står han i en historie, beskrives det han gjør."],
 ["Ingrediensillustrasjon","<p class=\"g8-prompt\" data-copy=\"Mandler, tegnet i trykkstil\">Mandler, tegnet i trykkstil</p>","Mønsteret fra kapittel 7."]]);

/* 16.7 · klart språk */
g("s16-klart-liste").innerHTML=[
 "Allergener står alltid som ord, aldri bare som ikon eller farge. "+B,
 "Telefonnummeret er en ekte telefonlenke på nettsiden: trykk og ring. "+F,
 "Korte setninger. Tall som tall: 250 g, ikke tohundreogfemti gram. "+F,
 "Ingen viktig tekst bare i et bilde. Står den i bildet, står den også i teksten ved siden av. "+F,
 "Lenketekst sier hvor den går: «Se alle allergener», ikke «Les mer». "+F,
 "Ingen ting blinker eller beveger seg av seg selv uten at det kan stoppes. Animasjoner stopper når telefonen er satt til mindre bevegelse. "+F].map(x=>`<li>${x}</li>`).join("");

/* 16.8 · regler */
g("s16-regler-liste").innerHTML=[
 "WCAG 2.2 AA er minstekravet for alt digitalt. "+F,
 "Liten tekst har kontrast minst 4,5. Signaloransje er aldri liten tekst; da brukes tekstoransje "+'<span class="mono">#a74a14</span> eller brun. '+F,
 "Obligatorisk tekst på etiketten har x-høyde minst 1,2 mm, eller 0,9 mm under 80 cm². Motoren stopper når den ikke har det. "+B,
 "Allergenene er fete og står som ord. "+B,
 "Alle bilder har alt-tekst på norsk, eller alt=\"\" hvis de er pynt. Produksjonsstedet nevnes aldri, heller ikke her. "+B,
 "Alt som kan klikkes, har et navn og er minst 24 × 24 px. "+F,
 "Alt kan brukes med tastatur, og fokus synes. "+F,
 "Én h1 per side. "+F].map(x=>`<li>${x}</li>`).join("");

/* 16.9 · sjekkliste */
g("s16-sjekkliste").innerHTML=["Gå gjennom siden med Tab: ser du alltid hvor du er?","Kommer du til kassen uten mus?","Zoom til 200 %: står alt fortsatt, uten å skrolle sidelengs?","Har hvert bilde en alt-tekst som sier noe, eller alt=\"\"?","Er det én h1, og kommer overskriftene i rekkefølge?","Er det liten oransje tekst? Bytt til tekstoransje eller brun","Står allergenene som ord, også på mobil?","Har hver lenke og knapp et navn som stemmer med teksten?","Er klikkflatene store nok for en tommel?","Kjør axe eller WAVE én gang, og les det den finner"].map(x=>`<li>${x}</li>`).join("");

/* 16.10 · funn */
g("s16-funn-tab").innerHTML=tr([
 ["Oransje er brukt som liten tekst på nettsiden.","Cookie-lenken, avstand i km, avsnittsnumre og lenker. Alle under 4,5. Rettet på staging 19.12.2026 med tekstoransje."],
 ["Logolenken i bunnen har ikke noe navn.","På alle 10 sidene. Rettet på staging 19.12.2026."],
 ["Ingen hopp-lenke.","Lagt inn på staging 19.12.2026, på alle sidene."],
 ["Alt-teksten som nevner produksjonsstedet, står fortsatt.","Funnet i kapittel 9. Skrevet om på staging 19.12.2026. Filnavnet på bildet har fortsatt ordet, og det kan ikke endres uten å laste opp bildet på nytt."],
 ["Rettingene på nettsiden ligger i sidekoden i bunnteksten, i webflow/site/tilgjengelighet.html.","Det er en lapp. Den rene løsningen er å rette komponentene i Webflow Designer: navnet på logolenken, en ekte hopp-lenke, fargene i klassene. Gjøres når noen er inne i Designer uansett."],
 ["Etikettene klarer EU-kravet i alle sju størrelser.","Motoren måler det selv. 250 g ligger nærmest grensen."],
 ["Allergenene er fete på alle ti smakene.","Det oppfyller kravet om at de skal skille seg ut."],
 ["Manualen selv har 556 kontrastfeil.","Nesten alle er den samme: oransje <span class=\"mono\">#d9601a</span> som liten tekst på krem, 3,49. Rettet 22.12.2026: lenker og små tall i manualen bruker nå tekstoransje. Store tall beholder den lyse oransjen."],
 ["Manualen har 9 statusbrikker med ugyldig aria-label og 7 for små lenker i ett fagregister.","Små feil, men manualen bør følge sine egne regler."],
 ["Norsk lov for nettbutikker er ikke lest.","Kapitlet bygger på WCAG og EU-tekstene. Norsk status står som åpent."]]);

/* 16.11 · spørsmål */
g("s16-sp").innerHTML=[
 "Tar vi i bruk tekstoransje <span class=\"mono\">#a74a14</span> for liten oransje tekst, på nettsiden og i manualen?<small><b>Svar, Lego 22.12.2026:</b> «Site and manual (Recommended)» Manualen er rettet samme dag. <span class=\"st b\">bestemt</span></small>",
 "Rettet på staging 19.12.2026: navnet på logolenken, tekstoransje på cookie-lenken, km-tallene, avsnittsnumrene og lenkene, hopp-lenken og alt-teksten med produksjonsstedet. Den doble h1 var feil i skanningen, den andre står i en skjult seksjon. Når skal dette ut på nottanrop.no? En full publisering tar med FAQ-en og alt annet som venter.<small><b>Svar, Lego 22.12.2026:</b> «With the big bump (Recommended)» Alt går ut samlet når produktsidene er ferdige. <span class=\"st b\">bestemt</span></small>",
 "Kan dere måle den største flaten på 250 g-glasset? Under 80 cm² holder 0,9 mm, ellers må brødteksten opp.<small><b>Svar, Lego 27.12.2026:</b> «Use bigger text instead» Ingen måling. 250 g får 1,2 mm. <span class=\"st b\">bestemt</span></small>",
 "Skal noen sjekke hva norsk lov krever av en nettbutikk på vår størrelse, for eksempel hos Uutilsynet?<small><b>Svar, Lego 27.12.2026:</b> «Claude reads Uutilsynet» Claude leser Uutilsynets egne sider og skriver ned hva de sier, med lenker. Lego bekrefter. Ikke lest ennå: uutilsynet.no kunne ikke nås fra Claudes miljø 27.12.2026. Ingen påstand om loven før sidene er lest. <span class=\"st a\">åpent</span> <span class=\"st b\">bestemt</span></small>",
 "Har dere en tilgjengelighetserklæring på nettsiden, eller skal vi skrive en?<small><b>Svar, Lego 27.12.2026:</b> «Yes, with the bump (Recommended)» Kort og ærlig: hva som virker, hva vi vet mangler, og hvordan man når dere. Går live med den store publiseringen. <span class=\"st b\">bestemt</span></small>"].map(x=>`<li><div>${x}</div></li>`).join("");
}
