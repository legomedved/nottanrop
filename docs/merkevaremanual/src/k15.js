{
/* Kapittel 15 · Kundereisen. Kilder: kapittel 1 (kunden, størrelser, gaver), 3, 8, 9, 10.4, 12, 13, 14;
   FAQ-samlingen i Webflow (26 publiserte svar, lest 18.12.2026); anmeldelser i Webflow (11, lest 18.12.2026);
   src/butikker.json (forhandlere, 3.12.2026); data/spleis.json (sist oppdatert 13.12.2026); art/etiketter-v8/produkter.js. */
const g=id=>document.getElementById(id);
const tr=r=>r.map(c=>`<tr>${c.map(x=>`<td>${x}</td>`).join("")}</tr>`).join("");
const F='<span class="st f">forslag</span>',B='<span class="st b">bestemt</span>',A='<span class="st a">åpent</span>';
const FI='<span class="st b">finnes</span>';

/* 15.1 · behov */
const BEH={s:["Stole","Å stole på det med ett blikk.","#4f8f80"],f:["Alle vil ha","At hele familien vil ha det.","#e0661c"],v:["Verdt det","At det er verdt prisen.","#7a2e68"],e:["Enkelt","At det ikke blir et prosjekt.","#5f8a1f"]};
const merke=k=>`<span class="g15-b" style="--b:${BEH[k][2]}">${BEH[k][0]}</span>`;
g("s15-behov").innerHTML=Object.entries(BEH).map(([k,b])=>`<div>${merke(k)}<p>${b[1]}</p></div>`).join("");

/* 15.2 · sju steg: [navn, sted, gjør, gir, tegn, behov] */
const STEG=[
 ["Ser","Boden, hylla i en butikk, Instagram, et glass hun får i gave","Legger merke til noe hun ikke kjenner","Glasset på halvannen meter: navn, betegnelse, vekt, bilde (<a href=\"#kapittel-12\">12</a>). Boden (<a href=\"#s14-bod\">14.3</a>). "+FI,"Mandelalarmen, metallrammen","s"],
 ["Velger","Foran hylla, ved bordet, på produktsiden","Leser fronten, så baksiden","Betegnelsen («100% mandelsmør, 0% tull.»), kort ingrediensliste, smaksprøve på markedet. 120 g som første glass. "+FI,"Ordmerket og navnet","se"],
 ["Kjøper","Boden, nettbutikken, butikken, telefonen","Betaler, eller kjøper tre som gave","Gledespakken, tre glass med volumrabatt (FAQ). "+FI,"«Ved nøtt-nød – ring oss»","v"],
 ["Åpner","Kjøkkenbenken","Bryter seglet, skrur av lokket","«FORSEGLET» på seglet, batch og best før på lokket, telefonkortet med Helt Nøtta (<a href=\"#s8-dose\">8</a>). "+FI,"Seglet, lokket, Helt Nøtta","s"],
 ["Bruker","Frokostbordet en onsdag morgen","Smører, deler, gjemmer glasset","At oljen på toppen er et godt tegn, og at man rører fra bunnen. Står i FAQ-en, ikke på glasset. "+F,"Skjeen","f"],
 ["Utforsker","Nettsiden: Nøtteverden, globusen, Nøttekjøkkenet, butikkartet","Leter etter mer, eller etter hvor hun får tak i det","Globusen der hver nøtt kommer fra, oppskrifter, kartet over butikkene. "+FI,"Fjorden og lyset, Helt Nøtta","f"],
 ["Kommer tilbake","Tomt glass i skapet","Kjøper samme smak, prøver en ny, gir bort tre","En grunn til å ringe, skrive eller handle igjen: nyhetsbrevet (<a href=\"#s13-brev\">13.8</a>), neste smak i samme familie. "+F,"Telefonbeskjeden, poststempelet","ve"]];
g("s15-bane").innerHTML=STEG.map((s,i)=>`<li><b>${s[0]}</b><small>${s[1].split(",")[0]}</small></li>`).join("");
g("s15-reise-tab").innerHTML=tr(STEG.map((s,i)=>[`<b>${i+1} · ${s[0]}</b>`,s[1],s[2],s[3],s[4],[...s[5]].map(merke).join(" ")]));

/* 15.3 · veier inn */
g("s15-veier-tab").innerHTML=tr([
 ["<b>Markedet</b>","«Utvalgte markeder rundt Nesodden og Drøbak» (FAQ). Kakepiknikken og julemarkedet er fotografert (<a href=\"#s9-finnes\">9.4</a>).","Lego bak disken, smaksprøver, skiltet (<a href=\"#s14-bod\">14.3</a>).",FI],
 ["<b>Nettbutikken</b>","Webflow med kasse på nottanrop.no (<a href=\"#s13-sted\">13.1</a>). FAQ-en svarer ikke på frakt, levering eller retur.","Toppbildet med Helt Nøtta over fjorden, så produktsiden med klistremerket først (<a href=\"#s9-trykk\">9.3</a>).",FI+" · "+A+" frakt"],
 ["<b>Butikkene</b>","13 forhandlere i lista fra 3.12.2026: 10 aktive, 3 nye. FAQ-en: helsekost, delikatesse, kaffebarer og lokale matmarkeder. Prøveordre 12–24 glass per produkt.","Glasset alene på en fremmed hylle, uten oss ved siden av. Ingen hyllemateriell i dag (<a href=\"#kapittel-14\">14</a>).",FI],
 ["<b>Telefonen</b>","929 70 305. Lego svarer mandag til fredag 9–17 (<a href=\"#s10-tlf\">10.4</a>).","En person. Det er hele poenget.",B]]);

/* 15.4 · telefonen */
g("s15-tlf-tab").innerHTML=tr([
 ["<b>Hverdager 9–17</b>","Lego svarer.",B],
 ["<b>Utenom</b>","Telefonsvarer i merkets stemme. Utkast under. <small><b>Svar, Lego 28.12.2026:</b> «Lego records it» Strammet versjon til innlesing, rundt 14 sekunder: «Hei, du har ringt Nøttanrop. Vi står ved kverna, eller så er det etter fem. Legg igjen navn og nummer, så ringer vi tilbake neste hverdag. Gjelder det allergi, si det først. Ekte nødsituasjon? Ring 113.»</small>",B],
 ["<b>Allergi</b>","Alltid et alvorlig svar, aldri en spøk. Telefonspråket stopper der (<a href=\"#s10-tlf\">10.4</a>).",F],
 ["<b>Etter samtalen</b>","En linje i en enkel liste: dato, hvorfor hun ringte, hva som ble gjort. Etter et år vet vi hva reisen mangler. Spleisen gjorde allerede hvert bidrag til et «anrop».",F],
 ["<b>Når nummeret står</b>","På glasset, lokket, gaveesken, visittkortet, nettsidens bunn og i FAQ-en. Ett nummer, alltid skrevet 929 70 305.",B]]);
const svarer="Hei, du har ringt Nøttanrop. Vi står ved kverna, eller så er det etter fem. Legg igjen navn og nummer, så ringer vi deg tilbake på en hverdag mellom ni og fem. Gjelder det allergi, si det først. Og er det en ekte nødsituasjon: ring 113.";
g("s15-svarer").textContent=svarer;g("s15-svarer").dataset.copy=svarer;

/* 15.5 · etter kjøpet */
g("s15-etter-tre").innerHTML=[
 ["Oljen på toppen","FAQ-en sier at et lag olje er «et godt tegn» og at man rører fra bunnen. Glasset sier det ikke. Det er det første som kan se ut som en feil.","Én linje på telefonkortet eller lokket. "+F],
 ["Glasset etterpå","Glasset kan brukes igjen, og metallokket kildesorteres (FAQ).","Et glass som står fremme og blir et krydderglass, er reklame i et år. "+F],
 ["Anmeldelser","11 i Webflow. De tre nyeste vi leste ligger som utkast, ikke publisert.","Publiser de ekte, med fornavn, nær produktet de handler om. <small><b>Svar, Lego 28.12.2026:</b> «Real, publish them» Spørsmålet sa tre utkast, men samlingen har fem. De tre nyeste (Linnea, Elena, Christoffer) er klare på staging, uredigert. Torunn og Elin Maria er fortsatt utkast til Lego sier ja.</small><small><b>Svar, Lego 28.12.2026:</b> «Feature all five» Alle fem er klare og fremhevet på staging, uredigert. <span class=\"st b\">bestemt</span></small><small><b>Svar, Lego 28.12.2026:</b> «Newest reviews first» Rekkefølgen er nummerert på nytt: de fem nyeste først, de eldre beholder sin innbyrdes rekkefølge. /produkter viser bare to anmeldelser. Å vise flere er en Designer-endring til produktsidene. <span class=\"st b\">bestemt</span></small><small><b>Funn 28.12.2026:</b> Anmeldelsene på /produkter er seks faste kort i komponenten reviews_section, ikke koblet til CMS. <b>Svar, Lego:</b> «Rewrite the six cards» Kortene viser nå Elin Maria, Linnea, Torunn, Elena, Christoffer og Hedda, ordrett og med fornavn. Hvert sitat står på kortet med riktig glass. «Google» er fjernet: ingen av de seks har Google som kilde i CMS. Peggy, Mina, Ragnhild og Helene sto bare i komponenten, ikke i CMS. Ved produktsidene bør listen kobles til CMS. <span class=\"st b\">bestemt</span></small><small><b>Lego 28.12.2026:</b> «ive realized i dont like the cursives in the anmeldelser cards, lets find them a better standard - maybe let dm mono go cursive? or in some other way show its a quote?» Fire stiler ble prøvd (prove/anmeldelser-sitatstil.jpg). <b>Svar:</b> «D: DM Sans + rule» og «Move the cards apart». Sitatene står nå i rett DM Sans med en kort brun strek over, og Elin Marias lange kort er bredere, med kortet under flyttet ned. Satt som stil i sidekoden på /produkter, fordi kursiven kom fra produktside-v3-stilarket. Ingen overlapp på 1280 og 1440 px. På nettbrett overlappet kortene som før. <span class=\"st b\">bestemt</span></small><small><b>Svar, Lego 28.12.2026:</b> «Fix tablet overlap» Mellom 480 og 991 px står alle seks kortene nå i én forskjøvet kolonne, som på mobil. Bare de skrå hjørnene møtes. <span class=\"st b\">bestemt</span></small><small><b>Svar, Lego 28.12.2026:</b> «its correct yeah» (om «Google» på Heddas anmeldelse). Kortet viser igjen «Hedda · Google». CMS-samlingen har ikke noe felt for kilde, så kilden står foreløpig bare på kortet. Når listen kobles til CMS, trengs et kildefelt. <span class=\"st b\">bestemt</span></small><small><b>Svar, Lego 28.12.2026:</b> «Add it now» og «add it for others as well». Samlingen «anmeldelser» har fått valgfeltet «kilde» (Google, Facebook, Instagram, E-post, På boden, Annet). Hedda: Google (bekreftet av Lego). Lukas Stefko: Google (står «5/5 · Google Review» i posten). De ni andre står tomme til Lego sier hvor de kom fra. Torunn skriver at hun kjøpte glasset på Haneborg Gård, men det sier ikke hvor anmeldelsen ble skrevet. <span class=\"st a\">venter på Lego</span></small><small><b>Lego 28.12.2026:</b> «there was something that came into sms or was shared as a story on fb». Valget «SMS» må legges til i «kilde» i Webflow (CMS-verktøyet kan ikke endre valgene). <b>Ukentlig Google-sjekk:</b> Lego ba om en ukentlig agent som henter nye Google-anmeldelser til CMS. Det krever en nøkkel til Google Places API. <b>Svar:</b> «Skip Google for now». <span class=\"st a\">venter</span></small><small><b>Svar, Lego 28.12.2026:</b> «Name only (Recommended)» Når stripen kobles til CMS, vises anmeldelser uten kilde med navnet alene, for eksempel «— LINNEA». <span class=\"st b\">bestemt</span></small>"],
 ["Nyhetsbrevet","Fem deler, beskrevet i <a href=\"#s13-brev\">13.8</a>.","Grunnen til å komme tilbake mellom markedene. "+F],
 ["Spleisen","«Nødanrop for Nøttanrop»: 5 050 kr fra 15 givere, sluttet 14.12.2026. Hvert bidrag ble logget som et anrop.","De som ga, er de første som skal høre nytt. "+F],
 ["Gaven videre","Gledespakken, tre glass. FAQ-en kaller den «vår innebygde volumrabatt».","Den tredje veien tilbake: hun kjøper til noen andre. "+FI]
].map(x=>`<article class="ty-kort"><h3>${x[0]}</h3><p>${x[1]}</p><p style="color:var(--soft)">${x[2]}</p></article>`).join("");

/* 15.6 · sprik */
g("s15-sprik-tab").innerHTML=tr([
 ["<b>Hvor det lages</b>","FAQ: produsert «På Nesodden» (to svar), og «Vi er på Nesodden» (to til). At merket startet der, står fast.","Manualen: Vinterbro, ved Oslofjorden (<a href=\"#s3-stempel\">3.9</a>). Firmaadressen er Vinterbro.","Lagt inn: «ved Oslofjorden» i alle fire svarene. "+B],
 ["<b>Den minste nye størrelsen</b>","FAQ: «100 g, 250 g, 400 g og 700 g», med priser for 100 g.","Etikettmotoren og kapittel 1: 120 g.","Lego, 22.12.2026: «120 g». FAQ-en rettes. <span class=\"st b\">bestemt</span>"],
 ["<b>De gamle størrelsene</b>","FAQ: 85, 230 og 350 g selges «til de gamle glassene er tomme».","Kapittel 1: de går ut av 2027-serien. Strekkodene 18.12.2026: nummer til alle sju.","Avklares: trenger 85, 230 og 350 g strekkode, hvis de ikke trykkes igjen?"],
 ["<b>Åpnet glass</b>","FAQ: «bruk innen 3 måneder og oppbevar kjølig».","Etiketten: romtemperatur, helst 18–22 °C. Kaldt bare hvis man vil ha den fastere.","Ett svar, det samme på glasset og nettsiden."],
 ["<b>Jordbær</b>","FAQ: jordbær fra Slovakia.","Etiketten: «jordbær fra EU», Legos valg.","FAQ-en følger etiketten. Lego 27.12.2026: «EU». <span class=\"st b\">bestemt</span>"],
 ["<b>Helse og protein</b>","FAQ: et eget svar om trening og muskler, protein per 100 g, og vitaminer og mineraler i næringssvaret.","Manualen: ingen løfter om helse eller protein. Tabellen snakker (<a href=\"#kunden\">1</a>, <a href=\"#s10-aldri\">10</a>).","Lagt inn: svaret om trening er arkivert, næringssvaret viser bare tabellen. "+B],
 ["<b>Konkurrenter</b>","FAQ: et annet merke nevnes ved navn i to svar om Sunntella.","Manualen: vi nevner aldri andre merker.","Lagt inn: begge svarene uten navnet. "+B],
 ["<b>Ordet økologisk</b>","FAQ: i spørsmålet «Er produktene økologiske?» og i veikartet for 2027.","Manualen: ordet brukes ikke, heller ikke kortformene.","Lagt inn: «Er produktene sertifisert?», og ordet er ute av veikartet. "+B],
 ["<b>Navnet på gaven</b>","FAQ og kapittel 1: Gledespakken.","Kapittel 12 og 14: gaveesken. Esken selv: Helt Nøtta.","Ett navn til kunden. Gledespakken, hvis det låses (<a href=\"#gaver\">1</a>)."]]);


/* 15.7 · utkast til FAQ-svar. Dagens tekst er lest fra Webflow 18.12.2026; konkurrentnavnet er erstattet med [annet merke]. */
const UT=[
 ["Stedet","Produksjonen står som Nesodden. Manualen: ved Oslofjorden, Vinterbro (3.9). At merket startet på Nesodden, står fast (kapittel 1).",[
  {q:"Hvor produseres Nøttanrop?",id:"69cbfacabcc7ea6393b92be3",gjor:"endre",
   idag:"På Nesodden, utenfor Oslo. Det er ikke et stort produksjonslokale. Det er et kjøkken med intensjon, nøye utstyr og to mennesker som vet hva de vil ha ut av en nøtt. Vi skalerer gradvis — men vi skalerer ikke bort det som gjør produktet godt.",
   ny:"Ved Oslofjorden, i Vinterbro. Det er ikke et stort produksjonslokale. Det er et kjøkken med intensjon, nøye utstyr og to mennesker som vet hva de vil ha ut av en nøtt. Vi skalerer gradvis — men vi skalerer ikke bort det som gjør produktet godt.",
   sam:"Laget for hånd ved Oslofjorden — små batcher, full håndverkskontroll.",hva:"Første setning. Resten er uendret."},
  {q:"Hvem lager Nøttanrop — og hvor?",id:"69cbfa8e971ae0886f98f17b",gjor:"endre",
   idag:"Nøttanrop er laget av Lego og Barbora, på Nesodden. Det startet med Barbaras mandelsmør — laget hjemme, delt som gaver. Folk begynte å si «dette redder dagen». Vi tok dem på ordet. Nøttanrop ble til. Vi lager fremdeles alt for hånd, i små batcher, med full kontroll på hvert eneste steg.",
   ny:"Nøttanrop er laget av Lego og Barbora, ved Oslofjorden. Det startet på Nesodden, med Barboras mandelsmør — laget hjemme, delt som gaver. Folk begynte å si «dette redder dagen». Vi tok dem på ordet. Nøttanrop ble til. Vi lager fremdeles alt for hånd, i små batcher, med full kontroll på hvert eneste steg.",
   sam:"Nøttanrop er laget av Lego og Barbora ved Oslofjorden — startet på Nesodden med hjemmelaget mandelsmør delt som gaver.",hva:"«På Nesodden» blir «ved Oslofjorden», og Nesodden flyttes til der det startet. «Barbaras» rettet til «Barboras»."},
  {q:"Hvor kommer nøttene fra — og velger dere leverandører bevisst?",id:"69cbfb1d7611149a499b1ff1",gjor:"endre",
   idag:"Vi kan ikke dyrke mandler på Nesodden. Det vet vi. …",
   ny:"Vi kan ikke dyrke mandler ved Oslofjorden. Det vet vi. …",
   sam:"",hva:"Bare første setning. Lista og resten er uendret. (Jordbær fra Slovakia mot «EU» på etiketten er et eget spørsmål, 15.6.)"},
  {q:"Tilbyr dere eksklusivitetsavtaler?",id:"69cbfb1d7611149a499b1fe8",gjor:"endre",
   idag:"… Vi er på Nesodden. En Drøbak-butikk og en Ski-butikk er ulike markeder. …",
   ny:"… Vi er ved Oslofjorden. En Drøbak-butikk og en Ski-butikk er ulike markeder. …",
   sam:"",hva:"Én setning. Resten er uendret."}]],
 ["Helse og protein","Manualen: ingen løfter om helse, protein eller næring. Tabellen snakker (kapittel 1, 10.7).",[
  {q:"Er Mandelykke bra for trening og muskler?",id:"69cbfae72e34689add0019b8",gjor:"ta ned",
   idag:"Mandler er blant nøttene med høyest proteininnhold — 21g per 100g — og et gunstig fettmønster for vedvarende energi. …",
   ny:"",sam:"",hva:"Hele svaret handler om protein og trening. Det kan ikke skrives om uten å bli et nytt helseløfte. Avpubliseres. Spørsmålet om hva Mandelykke er laget av, finnes allerede."},
  {q:"Hva er næringsinnholdet per 100g for hvert produkt?",id:"69cbfae72e34689add0019b5",gjor:"endre",
   idag:"… Høy vitamin E, kalsium og magnesium. … Vitamin E, mangan og flavonoider fra kakao. … Kobber, sink, magnesium og MCT fra kokos.",
   ny:"Samme tabell for alle tre, uten setningen om vitaminer og mineraler etter hver av dem. Linja om at tallene er beregnet og at analysen kommer, står.",
   sam:"",hva:"Tre setninger tas ut. Tallene er de samme som på etikettene."}]],
 ["Andre merker","Manualen: vi nevner aldri andre merker, heller ikke i sammenligninger.",[
  {q:"Inneholder Sunntella mye sukker?",id:"69cbfae72e34689add0019bb",gjor:"endre",
   idag:"Sunntella inneholder rørsukker — omtrent 10g per 100g. Det er langt under [annet merke] (57g/100g), men det er ikke null. Vi bruker den mengden kakao krever for å ikke smake medisin. Vi skjuler det ikke. En porsjon på 20g gir ca. 2g sukker — om det er dramatisk avgjør du selv.",
   ny:"Sunntella inneholder rørsukker — omtrent 10 g per 100 g. Det er ikke null. Vi bruker den mengden kakao krever for å ikke smake medisin. Vi skjuler det ikke. En porsjon på 20 g gir ca. 2 g sukker — om det er dramatisk avgjør du selv.",
   sam:"Sunntella har omtrent 10 g sukker per 100 g — ærlig oppgitt og begrunnet.",hva:"Sammenligningen tas ut, også i sammendraget."},
  {q:"Er Sunntella det samme som [annet merke]?",id:"69cbfa68995343de6522c66e",gjor:"endre",
   idag:"Nei — men vi forstår spørsmålet. Sunntella er et håndlaget hasselnøtt- og kakao-pålegg. … [annet merke] er industrimat. Sunntella er mat.",
   ny:"Hva er Sunntella laget av?\nSunntella er et håndlaget pålegg av hasselnøtter og kakao. Den inneholder hasselnøtter, kakao, rørsukker og havsalt. Ingen palmeolje, ingen kunstige smaker, ingen melk. Sunntella er mat.",
   sam:"Sunntella er hasselnøtter, kakao, rørsukker og havsalt — ingen palmeolje, ingen melk.",hva:"Nytt spørsmål, samme form som «Hva er Mandelykke laget av?». Ingredienser som på etiketten (havsalt, ikke salt). Adressen har også merkenavnet: ny adresse hva-er-sunntella-laget-av, med omdirigering fra den gamle."}]],
 ["Ordet","Manualen: ordet og kortformene brukes ikke. Svarene er ærlige om at vi ikke er sertifisert, men ordet står der likevel.",[
  {q:"Er produktene økologiske?",id:"69cbfa68995343de6522c674",gjor:"endre",
   idag:"Ikke ennå, og vi sier det rett ut. … Debio-sertifisering er målet for 2027. …",
   ny:"Er produktene sertifisert?\nIkke ennå, og vi sier det rett ut. Vi bruker 100% plantebaserte ingredienser uten tilsetningsstoffer, og Debio-sertifisering er målet for 2027. Sertifisering koster, og vi er en liten håndverksprodusent i vekst. Det vi kan garantere allerede nå: ingen palmeolje, ingen E-stoffer, ingen lureri.",
   sam:"Plantebasert uten tilsetninger. Ikke sertifisert ennå, Debio er målet for 2027.",hva:"Bare spørsmålet og sammendraget. Svaret var allerede uten ordet. Ny adresse er-produktene-sertifisert. Alternativ: ta svaret ned, hvis 2027 ikke skal stå som et løfte."},
  {q:"Hva er Nøttanrops plan for bærekraft fremover?",id:"69cbfb1d7611149a499b1feb",gjor:"endre",
   idag:"… 2027: Debio-sertifisering. Økologisk, med merket på glasset …",
   ny:"… 2027: Debio-sertifisering, med merket på glasset …",
   sam:"",hva:"Ett ord tas ut. (Linja «2025: Glassbeholder som standard …» står i fortid og bør også ses på.)"}]]];
const kopi=t=>t.replace(/"/g,"&quot;");
g("s15-utkast-liste").innerHTML=UT.map((gr,i)=>`<article class="g15-gruppe"><h3><span class="mono" style="color:var(--or)">${"ABCD"[i]}</span> ${gr[0]}</h3><p style="color:var(--soft)">${gr[1]}</p>${gr[2].map(u=>`<div class="g15-svar"><h4>${u.q} <span class="st b">${u.gjor==="ta ned"?"arkivert":"godkjent"}</span></h4>
<div class="g15-par"><div><small class="mono">I dag</small><p class="g15-idag">${u.idag}</p></div><div><small class="mono">Utkast</small>${u.ny?`<p class="g8-prompt" data-copy="${kopi(u.ny)}">${u.ny.replace(/\n/g,"<br>")}</p>`:`<p class="g15-idag">Avpubliseres. Ingen ny tekst.</p>`}${u.sam?`<p class="mono" style="font-size:12px;margin-top:6px">Sammendrag: ${u.sam}</p>`:""}</div></div>
<p style="font-size:14px;margin-top:6px"><b>Hva endres:</b> ${u.hva}</p><p class="mono" style="font-size:11px;color:var(--soft)">Webflow-id ${u.id}</p></div>`).join("")}</article>`).join("");

/* 15.8 · regler */
g("s15-regler-liste").innerHTML=[
 "Hvert steg svarer på minst ett av de fire behovene. Et steg som ikke gjør det, tas bort. "+F,
 "Nummeret står i hvert steg, og det er alltid det samme: 929 70 305. "+B,
 "Glasset og nettsiden sier det samme. Når de er uenige, vinner etiketten, og nettsiden rettes. "+F,
 "Ingen blindvei: utsolgt, tom handlekurv og feilsiden får en vei videre og gjerne Helt Nøtta (<a href=\"#s8-dose\">8</a>). "+F,
 "Allergi og ingredienser er alltid alvorlige, på alle steg, også i boden. "+F,
 "Én ting har ett navn hele veien, fra boden til kassen til esken. "+F].map(x=>`<li>${x}</li>`).join("");

/* 15.8 · sjekkliste */
g("s15-sjekkliste").innerHTML=["Finn oss på Instagram og klikk deg til nettsiden","Les forsiden på mobil: vet du hva vi selger på fem sekunder?","Finn den billigste veien til ett glass, og til tre","Legg et glass i kurven og gå til kassen: står frakten før siste steg?","Les FAQ-en: sier den det samme som glasset?","Finn nærmeste butikk på kartet","Ring 929 70 305 utenom åpningstiden: hva hører du?","Åpne et glass: er seglet, lokket og datoen der?","Se etter anmeldelser på produktsiden","Meld deg på nyhetsbrevet: hva kommer, og når?"].map(x=>`<li>${x}</li>`).join("");

/* 15.9 · funn */
g("s15-funn-tab").innerHTML=tr([
 ["FAQ-en sa Nesodden.","Rettet til ved Oslofjorden 18.12.2026. Ligger på staging, ikke live ennå."],
 ["FAQ-en hadde et svar om trening og protein.","Arkivert 18.12.2026. Borte fra staging, fortsatt live til neste publisering."],
 ["FAQ-en nevnte et annet merke ved navn.","Rettet 18.12.2026, også i de strukturerte dataene for søkemotorer. Ikke live ennå."],
 ["FAQ-en brukte ordet økologisk.","Rettet 18.12.2026. Ikke live ennå."],
 ["FAQ-en sa 100 g, etiketten 120 g.","Rettet til 120 g på staging 22.12.2026, i svaret og i JSON-LD. Prisene regnet om samme dag på Legos ord «calculate prices accordingly»: prisen per gram fra 100 g × 1,2, rundet til nærmeste pris som ender på 9. Mandelykke 109, Sunntella 129, Cashewdrøm 119, jordbær/matcha 139, Pistasjel 229. <span class=\"st b\">bestemt</span>"],
 ["Åpnet glass: kjølig eller romtemperatur?","Glasset og nettsiden gir motsatte råd."],
 ["Jordbær: Slovakia eller EU?","Nettsiden er mer presis enn etiketten Lego valgte. <small><b>Svar, Lego 27.12.2026:</b> «EU» Etikettene sier EU. Rettet til EU på staging 27.12.2026, i FAQ-en og JSON-LD. <span class=\"st b\">bestemt</span></small>"],
 ["Ingen svar om frakt, levering eller retur.","Det første spørsmålet før et kjøp på nett har ikke noe svar i FAQ-en."],
 ["Anmeldelsene ligger som utkast.","Ekte ord fra kunder brukes ikke, så vidt vi så."],
 ["Gaven har tre navn.","Gledespakke, gaveeske og Helt Nøtta. Kunden trenger ett."]]);

/* 15.10 · spørsmål */
g("s15-sp").innerHTML=[
 "Er det minste nye glasset 100 g eller 120 g?<small><b>Svar, Lego 22.12.2026:</b> «120 g» FAQ-en er rettet til 120 g på staging 22.12.2026, med prisene regnet om. <span class=\"st b\">bestemt</span></small>",
 "Selges 85, 230 og 350 g bare til lageret er tomt? Da trenger de kanskje ikke strekkode.<small><b>Svar, Lego 27.12.2026:</b> «Only the new four» De gamle selges til de er tomme, uten strekkode. 46 nummer i stedet for 82 (12.6). <span class=\"st b\">bestemt</span></small>",
 "Skal et åpnet glass stå kjølig eller i romtemperatur?<small><b>Svar, Lego 22.12.2026:</b> «Either works» Romtemperatur til daglig bruk, kjølig hvis glasset varer mer enn noen uker. «Noen uker» er vår formulering i spørsmålet, ikke målt holdbarhet. <span class=\"st b\">bestemt</span></small><small><b>Svar, Lego 27.12.2026:</b> «Yes, match the answer» FAQ-en sier nå: bruk innen 3 måneder, romtemperatur til daglig, kjølig hvis det går sakte. Endret på staging. <span class=\"st b\">bestemt</span></small>",
 "Når skal FAQ-endringene ut på nottanrop.no? En full publisering tar med alt som venter i Webflow, ikke bare FAQ-en.<small><b>Svar, Lego 22.12.2026:</b> «With the big bump (Recommended)» Alt går ut samlet når produktsidene er ferdige. <span class=\"st b\">bestemt</span></small><small><b>Svar, Lego 28.12.2026:</b> «When product pages are done (Recommended)» Ingen dato. Big bump går når produktsidene er godkjent, etter en siste sjekk med Lego. <span class=\"st b\">bestemt</span></small>",
 "Hva koster frakten, og hva sier vi om retur?<small><b>Svar, Lego 27.12.2026:</b> «I'll give the numbers» Lego gir fraktpris og returvilkår. Skrives inn ordrett når de kommer. <span class=\"st a\">åpent</span></small><small><b>Svar, Lego 28.12.2026:</b> «1200kr free delivery was for up the end of the year, then we go flat price and activate free delivery somewhere before easter» Fri frakt over 1200 kr til nyttår. Fra januar: fast pris per ordre. Fri frakt kommer tilbake før påske, grensen er ikke satt. Fastprisen og returvilkårene mangler fortsatt. <span class=\"st a\">åpent</span></small><small><b>Svar, Lego 28.12.2026:</b> «Claude calculates (Recommended)» Claude leser Posten/Brings offentlige prisliste for 1–3 glass og foreslår en fast pris med begrunnelse. Lego bestemmer. <span class=\"st a\">venter på Claude</span></small><small><b>Lest 28.12.2026:</b> <a href=\"https://www.posten.no/priser-2027\">Posten, priser fra 1. januar 2027</a>. Norgespakke liten (maks 35 × 25 × 12 cm, «Inntil 5 kg»): 78 kr kjøpt på posten.no, 87 kr sendt fra egen postkasse. Norgespakke stor («0 - 10 kg»): 140 kr. <b>Forslag: 99 kr fast per ordre.</b> 78 kr porto pluss omtrent 20 kr til eske og fyll <span class=\"st a\">antakelse, ikke målt</span> gjør at én til tre glass i en liten pakke går omtrent i null. 700 g-glasset er rundt 12,4 cm høyt (etiketten er 123,5 mm). Det må ligge ned i liten pakke, ellers blir det stor pakke til 140 kr, og da taper vi omtrent 60 kr på ordren. 99 kr er under prisen på stor pakke og et rundt tall. Usikkert: dette er Postens privatpriser. Om prisene er med mva, er ikke sjekket. Hvis Nøttanrop sender via en avtale, kan prisene være lavere. Lego bestemmer. <span class=\"st f\">forslag</span></small><small><b>Svar, Lego 28.12.2026:</b> «99 kr flat» Fra januar koster frakten 99 kr per ordre. Fri frakt kommer tilbake før påske, med en grense som ikke er satt ennå. <span class=\"st b\">bestemt</span></small><small><b>Svar, Lego 28.12.2026:</b> «I change it 1 January (Recommended)» Lego setter selv 99 kr i Webflows nettbutikkinnstillinger 1. januar, uavhengig av big bump. <span class=\"st b\">bestemt</span></small>",
 "Skal anmeldelsene publiseres?<small><b>Svar, Lego 27.12.2026:</b> «Yes, real ones only» Bare ekte kunder, med samtykke og fornavn, aldri redigert. Samlingen sjekkes først. <span class=\"st b\">bestemt</span></small>",
 "Skal telefonsvareren lages, og hvem leser den inn?<small><b>Svar, Lego 22.12.2026:</b> «Yes, Lego reads it» Tre utkast i 10.4. <span class=\"st b\">bestemt</span></small>"].map(x=>`<li><div>${x}</div></li>`).join("");
}
