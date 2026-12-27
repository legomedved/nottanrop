{
/* Kapittel 17 · Tester. Kilder: manualens egne kapitler, lest 19.12.2026: «Antatt» og «Aldri spurt» i kapittel 0,
   kunden og rekkefølgen i kapittel 1, regelen i 2, Helt Nøtta i 8, foto i 9, stemmen i 10, størrelsene i 12,
   kanalene i 13, boden i 14, kundereisen i 15, allergenene og x-høyden i 16. Ingen tall her er hentet utenfra. */
const g=id=>document.getElementById(id);
const tr=r=>r.map(c=>`<tr>${c.map(x=>`<td>${x}</td>`).join("")}</tr>`).join("");
/* mobil: hver celle får overskriften sin som etikett, så radene kan stables */
const merk=()=>document.querySelectorAll("#kapittel-17 ~ section .g17-tab").forEach(t=>{const h=[...t.querySelectorAll("thead th")].map(x=>x.innerText.split("\n")[0]);t.querySelectorAll("tbody tr").forEach(r=>[...r.children].forEach((td,i)=>td.setAttribute("data-l",h[i]||"")))});
const F='<span class="st f">forslag</span>',B='<span class="st b">bestemt</span>',A='<span class="st a">åpent</span>';

/* 17.1 · det vi tror */
g("s17-tro-tab").innerHTML=tr([
 ["På halvannen meter ser hun hva glasset er, og hvilken smak.","1 · rekkefølgen «Ren» leder<br>0 · antatt: «leses på avstand», ikke testet","A · Fem sekunder","Færre enn 4 av 5 sier både nøttesmør og riktig smak.","Før v8 trykkes i opplag, senest 31.01.2027"],
 ["Helt Nøtta gjør glasset til et familieglass, ikke et barneglass.","1 · behovene<br>8 · Barboras veto: aldri barnslig","A · Fem sekunder, ett spørsmål til: «Hvem er det laget for?»","Flere sier «barn» enn «familien» eller «alle».","31.01.2027"],
 ["Allergenene finnes på ti sekunder, også på det minste glasset.","16 · allergener som ord, x-høyde","G · Ti sekunder","Én person bruker over ti sekunder, eller leser feil nøtt.","Før trykk, senest 31.01.2027"],
 ["Et glimt i teksten koster ikke tillit.","2 · «Sant på glasset. Et smil på kjøpet.»<br>10 · tre lag","C · Lese høyt","To av fem stoler mindre på glasset etter samme tekst. Den teksten byttes.","31.01.2027"],
 ["Glasset skiller seg ut på en ekte butikkhylle.","0 · antatt: emballasjen bygget fra v8-briefen, «ikke en vurdering av hylla»","B · Hylla","Under 2 av 5 husker vårt glass først.","28.02.2027"],
 ["Den som tar glasset først, handler for familien.","1 · Legos svar: «forelderen, kvinne/mor/ung kvinne mellom 25-45»","D · Telleark, to markeder","Under halvparten av kjøpene er «familien» eller med barn. Alder gjetter vi ikke, se 17.4.","Etter to markeder, senest 31.03.2027"],
 ["Prisen virker riktig når hun har holdt glasset.","1 · behovet «verdt prisen»","E · Prisgjetting","Flertallet gjetter mer enn 20 % under prisen.","31.03.2027"],
 ["Folk ringer når de har nøtt-nød.","1 · «Ved nøtt-nød – ring oss»<br>15 · nummeret i hvert steg","F · Telefonloggen","Null henvendelser på tre måneder. Da er løftet pynt, eller nummeret synes ikke. Begge må undersøkes.","31.03.2027"],
 ["Det minste glasset er smaksprøven som fører til et større.","0 · «smaksprøvene i 120 g»<br>12 · hver størrelse sin jobb","D · Telleark: «Smakt før?» ved kjøp av 250 og 400 g","Nesten ingen som kjøper stort, har smakt et lite glass først.","30.06.2027"],
 ["Krem duk lar glassene synes bedre enn den rutete.","14 · én duk som grunn, krem eller lin","A · Fem sekunder, med to bilder av bordet","Den rutete vinner: flere ser riktig smak først på den.","Neste marked"]]);

/* 17.2 · sju tester */
g("s17-test-kort").innerHTML=[
 ["A · Fem sekunder","Fronten skrevet ut i ekte størrelse. Hold den opp i halvannen meters avstand i fem sekunder, snu den. Spør: «Hva var det?» og «Hvilken smak?». Skriv svaret ordrett.","15 minutter · fem personer · én utskrift"],
 ["B · Hylla","Med lov fra en forhandler: still glasset der det skal stå. Fotografer fra halvannen meter. Vis bildet i fem sekunder til fem som ikke kjenner oss: «Hvilket glass husker du?»","30 minutter · bildet deles ikke"],
 ["C · Lese høyt","Les tre tekster høyt, én om gangen. Spør: «Stoler du mer, like mye eller mindre på glasset nå?» Ikke forklar spøken.","10 minutter · fem personer"],
 ["D · Telleark","Én strek per kjøp på markedet (17.4). Ett spørsmål etter betaling: «Hvem er det til?»","Hele markedet · ett ark · en blyant"],
 ["E · Prisgjetting","Før hun ser prisen: «Hva tror du et slikt glass koster?» Skriv tallet. Så pris og takk.","Et halvt minutt per kunde · bare når det er rolig"],
 ["F · Telefonloggen","Ved hver samtale og sms: dato, ring eller sms, hva det gjaldt i tre ord. Ingen navn, ingen nummer.","Fra i dag · ett ark ved telefonen"],
 ["G · Ti sekunder","Etiketten på 250 g og 120 g, skrevet ut på etikettpapir. «Er det hasselnøtter i denne?» Ta tiden.","10 minutter · fem personer · samme økt som A"]
].map(x=>`<article class="ty-kort"><h3>${x[0]}</h3><p>${x[1]}</p><p style="color:var(--soft)">${x[2]}</p></article>`).join("");

/* 17.3 · først */
g("s17-forst-tab").innerHTML=tr([
 ["Fra 19.12.2026","F · Telefonloggen. Koster ingenting og trenger tid. "+B,"Folk ringer"],
 ["Én kveld i januar, før v8 trykkes","A, C og G med de samme fem personene, helst noen som ikke kjenner dere. Omtrent 40 minutter.","Halvannen meter, familieglass, allergener, glimt, duken"],
 ["De to neste markedene","D og E på samme ark.","Hvem kjøper, prisen, smaksprøven"],
 ["Når en forhandler sier ja","B · Hylla.","Hylla"]]);

/* 17.4 · telleark */
g("s17-ark-tab").innerHTML=Array.from({length:12},()=>`<tr>${"<td>&nbsp;</td>".repeat(7)}</tr>`).join("");

/* 17.5 · kortet */
const kort="Vi tror at …\nFordi … (kapittel og avsnitt i manualen)\nVi tester det ved å … (A–G, eller en ny)\nVi har tatt feil hvis … (skrevet før testen)\nSvar senest … (dato)\nHvem gjør det …\nResultat, med dato: …";
g("s17-kortet").innerHTML=`<p class="g8-prompt" data-copy="${kort.replace(/"/g,"&quot;")}" style="white-space:pre-line">${kort}</p>`;

/* 17.6 · regler */
g("s17-regler-liste").innerHTML=[
 "En tro uten dato er en mening, ikke en test. "+F,
 "«Feil hvis» skrives før testen. Den endres ikke etterpå. "+F,
 "Ingen navn, telefonnummer eller bilder av folk lagres. Barn spørres ikke. "+F,
 "Andre merker nevnes ikke i notater, ark eller bilder. Skriv [annet merke]. Bildet fra hylla deles ikke. "+B,
 "Ingen spørsmål om helse, protein eller næring. Vi lover ingenting der, og vi tester det ikke heller. "+B,
 "Fem personer viser et mønster, ikke et bevis. Er svaret delt, testes det igjen før noe endres. "+F,
 "Et resultat endrer manualen først når Lego sier ja. Det føres i endringsloggen med dato og hva som ble endret. "+F
].map(x=>`<li><div>${x}</div></li>`).join("");

/* 17.7 · bare dere */
g("s17-bare-tab").innerHTML=tr([
 ["Hva betyr «family»: deres familie, kundens, eller begge?","7.1","Svart 27.12.2026: «Both (Recommended)». <span class=\"st b\">bestemt</span>"],
 ["Skal regelen «Sant på glasset» stå synlig for kunden, eller bare være intern?","2","Svart 27.12.2026: «Visible, one line (Recommended)». <span class=\"st b\">bestemt</span>"],
 ["Snakker Helt Nøtta? Får han egne replikker, eller lar han bildet tale?","8","Svart 27.12.2026: «Silent (Recommended)». <span class=\"st b\">bestemt</span>"],
 ["Alderen han snakker til: 25–45 (kapittel 1) eller 30–50 (kunstretningen)?","8","Svart 27.12.2026: 25–50, se kapittel 1. <span class=\"st b\">bestemt</span>"],
 ["Barn i bildene: ansikt, eller bare hender og rygg?","9","Svart 22.12.2026: «Our own kids only». <span class=\"st b\">bestemt</span>"],
 ["Skal produksjonen vises i bilder mens den skjer på et midlertidig sted, så lenge stedet ikke nevnes?","9","Svart 27.12.2026: «Hands and jars only (Recommended)». <span class=\"st b\">bestemt</span>"],
 ["Nesodden som motiv: beholde halvøya og båten, eller bare Oslofjorden?","7","Svart 22.12.2026: «both Vinterbro and Oslofjord with a ferry». <span class=\"st b\">bestemt</span>"],
 ["Hvem eier Instagram-kontoen, og hvem poster?","13","Svart 27.12.2026: «Lego owns, both post». <span class=\"st b\">bestemt</span>"],
 ["Skal den engelske versjonen av nettsiden åpnes?","13","Svart 27.12.2026: «Not now (Recommended)». <span class=\"st b\">bestemt</span>"],
 ["Skal anmeldelsene publiseres?","15","Svart 27.12.2026: «Yes, real ones only». <span class=\"st b\">bestemt</span>"]]);

/* 17.8 · åpne spørsmål */
g("s17-sp").innerHTML=[
 "Datoene i 17.1 står som de er. <small>Lego, 19.12.2026</small> "+B,
 "Lego gjør testene. <small>Lego, 19.12.2026</small> "+B,
 "På markedet stilles «Hvem er det til?» etter betaling, og prisgjetting når det er rolig. <small>Lego, 19.12.2026</small> "+B,
 "Resultatene føres i 17.9. Telefonloggen begynner 19.12.2026. <small>Lego, 19.12.2026</small> "+B].map(x=>`<li><div>${x}</div></li>`).join("");

/* 17.9 · logg */
g("s17-logg-tab").innerHTML=tr([
 ["19.12.2026","F · Telefonloggen","Startet. Ingen resultat ennå.","Lego"],
 ["","A, C og G · kvelden i januar","Ikke gjort. Senest 31.01.2027.","Lego"],
 ["","D og E · to markeder","Ikke gjort. Senest 31.03.2027.","Lego"],
 ["","B · Hylla","Venter på en forhandler. Senest 28.02.2027.","Lego"]]);
merk();
}
