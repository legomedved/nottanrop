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
 ["<b>Utenom</b>","Telefonsvarer i merkets stemme. Utkast under.",A],
 ["<b>Allergi</b>","Alltid et alvorlig svar, aldri en spøk. Telefonspråket stopper der (<a href=\"#s10-tlf\">10.4</a>).",F],
 ["<b>Etter samtalen</b>","En linje i en enkel liste: dato, hvorfor hun ringte, hva som ble gjort. Etter et år vet vi hva reisen mangler. Spleisen gjorde allerede hvert bidrag til et «anrop».",F],
 ["<b>Når nummeret står</b>","På glasset, lokket, gaveesken, visittkortet, nettsidens bunn og i FAQ-en. Ett nummer, alltid skrevet 929 70 305.",B]]);
const svarer="Hei, du har ringt Nøttanrop. Vi står ved kverna, eller så er det etter fem. Legg igjen navn og nummer, så ringer vi deg tilbake på en hverdag mellom ni og fem. Gjelder det allergi, si det først. Og er det en ekte nødsituasjon: ring 113.";
g("s15-svarer").textContent=svarer;g("s15-svarer").dataset.copy=svarer;

/* 15.5 · etter kjøpet */
g("s15-etter-tre").innerHTML=[
 ["Oljen på toppen","FAQ-en sier at et lag olje er «et godt tegn» og at man rører fra bunnen. Glasset sier det ikke. Det er det første som kan se ut som en feil.","Én linje på telefonkortet eller lokket. "+F],
 ["Glasset etterpå","Glasset kan brukes igjen, og metallokket kildesorteres (FAQ).","Et glass som står fremme og blir et krydderglass, er reklame i et år. "+F],
 ["Anmeldelser","11 i Webflow. De tre nyeste vi leste ligger som utkast, ikke publisert.","Publiser de ekte, med fornavn, nær produktet de handler om. "+A],
 ["Nyhetsbrevet","Fem deler, beskrevet i <a href=\"#s13-brev\">13.8</a>.","Grunnen til å komme tilbake mellom markedene. "+F],
 ["Spleisen","«Nødanrop for Nøttanrop»: 5 050 kr fra 15 givere, sluttet 14.12.2026. Hvert bidrag ble logget som et anrop.","De som ga, er de første som skal høre nytt. "+F],
 ["Gaven videre","Gledespakken, tre glass. FAQ-en kaller den «vår innebygde volumrabatt».","Den tredje veien tilbake: hun kjøper til noen andre. "+FI]
].map(x=>`<article class="ty-kort"><h3>${x[0]}</h3><p>${x[1]}</p><p style="color:var(--soft)">${x[2]}</p></article>`).join("");

/* 15.6 · sprik */
g("s15-sprik-tab").innerHTML=tr([
 ["<b>Hvor det lages</b>","FAQ: «På Nesodden», i tre svar.","Manualen: Vinterbro, ved Oslofjorden (<a href=\"#s3-stempel\">3.9</a>). Firmaadressen er Vinterbro.","«Ved Oslofjorden» i alle tre svarene."],
 ["<b>Den minste nye størrelsen</b>","FAQ: «100 g, 250 g, 400 g og 700 g», med priser for 100 g.","Etikettmotoren og kapittel 1: 120 g.","Lego bekrefter vekten. Så rettes den andre."],
 ["<b>De gamle størrelsene</b>","FAQ: 85, 230 og 350 g selges «til de gamle glassene er tomme».","Kapittel 1: de går ut av 2027-serien. Strekkodene 18.12.2026: nummer til alle sju.","Avklares: trenger 85, 230 og 350 g strekkode, hvis de ikke trykkes igjen?"],
 ["<b>Åpnet glass</b>","FAQ: «bruk innen 3 måneder og oppbevar kjølig».","Etiketten: romtemperatur, helst 18–22 °C. Kaldt bare hvis man vil ha den fastere.","Ett svar, det samme på glasset og nettsiden."],
 ["<b>Jordbær</b>","FAQ: jordbær fra Slovakia.","Etiketten: «jordbær fra EU», Legos valg.","FAQ-en følger etiketten."],
 ["<b>Helse og protein</b>","FAQ: et eget svar om trening og muskler, protein per 100 g, og vitaminer og mineraler i næringssvaret.","Manualen: ingen løfter om helse eller protein. Tabellen snakker (<a href=\"#kunden\">1</a>, <a href=\"#s10-aldri\">10</a>).","Svaret om trening tas ned. Næringssvaret viser tabellen, uten ord rundt."],
 ["<b>Konkurrenter</b>","FAQ: et annet merke nevnes ved navn i to svar om Sunntella.","Manualen: vi nevner aldri andre merker.","Svarene skrives om uten navnet."],
 ["<b>Ordet økologisk</b>","FAQ: i spørsmålet «Er produktene økologiske?» og i veikartet for 2027.","Manualen: ordet brukes ikke, heller ikke kortformene.","Lego avgjør om spørsmålet skal besvares på nettsiden i det hele tatt."],
 ["<b>Navnet på gaven</b>","FAQ og kapittel 1: Gledespakken.","Kapittel 12 og 14: gaveesken. Esken selv: Helt Nøtta.","Ett navn til kunden. Gledespakken, hvis det låses (<a href=\"#gaver\">1</a>)."]]);

/* 15.7 · regler */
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
 ["FAQ-en sier Nesodden.","Kunden får to steder. Manualen sier Vinterbro og ved Oslofjorden."],
 ["FAQ-en har et svar om trening og protein.","Det bryter regelen om ingen helseløfter. Bør tas ned først."],
 ["FAQ-en nevner et annet merke ved navn.","Bryter regelen om aldri å nevne konkurrenter."],
 ["FAQ-en bruker ordet økologisk.","Bryter ordregelen, selv om svaret er ærlig om at vi ikke er det."],
 ["FAQ-en sier 100 g, etiketten 120 g.","Det minste glasset har to vekter. Priser står på 100 g."],
 ["Åpnet glass: kjølig eller romtemperatur?","Glasset og nettsiden gir motsatte råd."],
 ["Jordbær: Slovakia eller EU?","Nettsiden er mer presis enn etiketten Lego valgte."],
 ["Ingen svar om frakt, levering eller retur.","Det første spørsmålet før et kjøp på nett har ikke noe svar i FAQ-en."],
 ["Anmeldelsene ligger som utkast.","Ekte ord fra kunder brukes ikke, så vidt vi så."],
 ["Gaven har tre navn.","Gledespakke, gaveeske og Helt Nøtta. Kunden trenger ett."]]);

/* 15.10 · spørsmål */
g("s15-sp").innerHTML=[
 "Er det minste nye glasset 100 g eller 120 g?",
 "Selges 85, 230 og 350 g bare til lageret er tomt? Da trenger de kanskje ikke strekkode.",
 "Skal et åpnet glass stå kjølig eller i romtemperatur?",
 "Får jeg lov å skrive om de fire FAQ-svarene som bryter reglene (Nesodden, trening, konkurrent, økologisk), som utkast du godkjenner?",
 "Hva koster frakten, og hva sier vi om retur?",
 "Skal anmeldelsene publiseres?",
 "Skal telefonsvareren lages, og hvem leser den inn?"].map(x=>`<li><div>${x}</div></li>`).join("");
}
