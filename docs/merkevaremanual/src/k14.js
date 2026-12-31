{
/* Kapittel 14 · Fysisk. Kilder: fotoene ft-gjengen, ft-bod-jul, ft-marked-glass (sett 18.12.2026), matrisen i k03.js,
   gaveeskene og lokk/forsegling i k12, minimumsstørrelser i k04, Helt Nøttas dose i k08. Alt annet er merket forslag eller åpent. */
const g=id=>document.getElementById(id);
const tr=r=>r.map(c=>`<tr>${c.map(x=>`<td>${x}</td>`).join("")}</tr>`).join("");
const F='<span class="st f">forslag</span>',B='<span class="st b">bestemt</span>',A='<span class="st a">åpent</span>';
const S='<span class="st a">sett på bilde</span>';
const dl=r=>r.map(x=>`<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join("");

/* 14.1 */
g("s14-finnes-tab").innerHTML=tr([
 ["<b>Glass, lokk, forsegling</b>","7 glass, 10 smaker, lokketiketter Ø50 og Ø64, forseglingen 12 × 60 mm. Alt tegnet av motoren.",B+" <a href=\"#kapittel-12\">12</a>"],
 ["<b>Gaveeskene</b>","Klassikere og Cashew &amp; Kokos, tre glass hver, baketikett 200 × 100 mm.",B+" <a href=\"#s12-gave\">12</a>"],
 ["<b>Skiltet</b>","Et hvitt bord med mandelalarmen og ordmerket i brunt. Holdes opp foran boden.",S],
 ["<b>Dukene</b>","En rød og hvit rutete duk og en lys lin- eller bomullsduk, brukt sammen.",S],
 ["<b>Kassa</b>","Glassene står i en lys trekasse på bordet.",S],
 ["<b>Arbeidstøyet</b>","Lego i overall eller forkle, lyst eller lyseblått, og rød caps. Hansker og forkle i produksjonen.",S],
 ["<b>QR-kortet</b>","Et rosa kort med QR-kode på stolpen bak disken på julemarkedet. Vi kan ikke lese hvor den peker. <small><b>Lego 28.12.2026:</b> «oh, it was spleis campaign, which is over now» Kortet pekte til en Spleis-innsamling som er avsluttet. Det tas ned. Det nye QR-kortet peker til /produkter.</small>",S+" "+B],
 ["<b>Blomster</b>","En bukett i vase eller glass på bordet, både ute og inne.",S],
 ["<b>De gamle lokketikettene</b>","Hvit rund etikett med oransje kant og ordmerket, på sorte lokk. Byttes ut av v8.",S],
 ["<b>Kort, klistremerker, merch</b>","Ingenting sett. Hvis noe finnes, mangler det i manualen. <small><b>Svar, Lego 28.12.2026:</b> «Nothing yet» Det finnes ingen merch. De tre kortene fra runde 9 kommer først.</small>",B]]);

/* 14.2 · kolonnene Marked, Merch, Brev og faktura fra matrisen i k03 */
const M=[["Mandelalarmen","f f f"],["Ordmerket","f f f"],["Ved nøtt-nød","f k k"],["Telefonbeskjeden","k x k"],["Seglet","x x x"],
 ["Lokkets fargering","k k x"],["Metallrammen","x x x"],["Poststempelet","f k f"],["Fjorden og lyset","k k x"],["Helt Nøtta","f k k"],
 ["Kappen","k k x"],["Nøtteknekkeren","f k x"],["Nøttedommene","f k x"],["Skjeen","k k x"]];
const KOL=["Marked","Merch","Brev og faktura"];
g("s14-tegn-tre").innerHTML=KOL.map((k,i)=>{
 const hent=v=>M.filter(r=>r[1].split(" ")[i]===v).map(r=>r[0]).join(", ")||"–";
 return `<article class="ty-kort"><h3>${k}</h3><p><b>Alltid:</b> ${hent("f")}</p><p><b>Kan:</b> ${hent("k")}</p><p style="color:var(--soft)"><b>Aldri:</b> ${hent("x")}</p></article>`}).join("");

/* 14.3 · boden */
const OR="#e0661c",BR="#5a3a1c",KR="#F5E0C6",BG="#FBF7F3",GR="#BEE6DB";
const glass=(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-13" y="-6" width="26" height="8" rx="2" fill="#3a2a1c"/><rect x="-14" y="2" width="28" height="30" rx="4" fill="${KR}" stroke="${BR}" stroke-width="1.5"/><rect x="-14" y="10" width="28" height="12" fill="${c}"/></g>`;
const alarm=(x,y,s)=>`<image href="img/logo-mark-hi.webp" x="${x-14*s}" y="${y-23*s}" width="${28*s}" height="${45.4*s}"/>`;
g("s14-bod-skisse").innerHTML=`<svg viewBox="0 0 720 380" role="img" aria-label="Skisse av boden forfra. Øverst et banner med poststempelet. På bordet står glass i tre trinn sortert etter smak, smaksprøver i skåler, gaveesker og den oransje nøtteknekkeren. Foran bordet henger skiltet med mandelalarmen og ordmerket, og et kort med telefonnummeret.">
 <rect width="720" height="380" fill="${BG}"/>
 <rect x="70" y="24" width="580" height="62" rx="6" fill="${KR}" stroke="${BR}" stroke-width="2"/>
 <g transform="translate(560 55) rotate(-14)" opacity=".78"><circle r="40" fill="none" stroke="#7a4a26" stroke-width="2.4"/><circle r="25" fill="none" stroke="#7a4a26" stroke-width="1.5"/><path d="M-16 6 q4 -3 8 0 t8 0 t8 0 t8 0" fill="none" stroke="#7a4a26" stroke-width="1.6"/></g>
 <text x="110" y="62" font-family="DM Mono,monospace" font-size="15" fill="${BR}">BANNER · ØYEHØYDE · POSTSTEMPELET</text>
 <rect x="60" y="200" width="600" height="14" fill="${BR}"/>
 <path d="M60 214 L660 214 L672 356 L48 356Z" fill="${BG}" stroke="${BR}" stroke-width="2"/>
 <rect x="110" y="168" width="150" height="32" fill="#d9c3a5" stroke="${BR}" stroke-width="1.5"/>
 ${glass(130,128,1,"#e0661c")}${glass(165,128,1,"#d23a2c")}${glass(200,128,1,"#4f8f80")}${glass(235,128,1,"#c8385a")}
 ${glass(300,158,.8,"#5f8a1f")}${glass(328,158,.8,"#7f8f2c")}${glass(356,158,.8,"#d9841a")}${glass(384,158,.8,"#7a2e68")}
 <ellipse cx="455" cy="194" rx="26" ry="7" fill="${KR}" stroke="${BR}" stroke-width="1.5"/><ellipse cx="510" cy="194" rx="26" ry="7" fill="${KR}" stroke="${BR}" stroke-width="1.5"/>
 <rect x="560" y="150" width="70" height="50" rx="3" fill="${GR}" stroke="${BR}" stroke-width="1.5"/>
 <g transform="translate(420 182) rotate(-18)"><rect x="-4" y="-22" width="8" height="30" rx="3" fill="${OR}" stroke="${BR}" stroke-width="1.2"/><rect x="6" y="-22" width="8" height="30" rx="3" fill="${OR}" stroke="${BR}" stroke-width="1.2"/></g>
 <rect x="230" y="240" width="260" height="76" rx="6" fill="#fff" stroke="${BR}" stroke-width="2"/>
 ${alarm(268,278,.9)}<text x="300" y="288" font-family="Recoleta,Georgia,serif" font-weight="700" font-size="30" fill="${BR}">Nøttanrop</text>
 <rect x="530" y="250" width="90" height="56" rx="4" fill="${KR}" stroke="${BR}" stroke-width="1.5"/><text x="575" y="273" text-anchor="middle" font-family="DM Mono,monospace" font-size="10" fill="${BR}">VED NØTT-NØD</text><text x="575" y="291" text-anchor="middle" font-family="DM Mono,monospace" font-size="11" fill="${BR}">929 70 305</text>
 <g font-family="DM Mono,monospace" font-size="12" fill="${OR}">
  <text x="110" y="108">1 · glass i trinn, én smak per rad</text><text x="482" y="226" text-anchor="middle">2 · smak</text><text x="560" y="140">3 · gaveesker</text>
  <text x="410" y="150">4 · knekkeren</text><text x="230" y="334">5 · skiltet, foran duken</text><text x="530" y="324">6 · telefonkortet</text></g>
</svg><figcaption>Skisse, ikke tegning av en ekte bod. Tallene viser rekkefølgen øyet bør gå i. ${F}</figcaption>`;
g("s14-bod-soner").innerHTML=[
 ["Øyehøyde","Det man ser over hodene i en kø.","Banner eller stoffstykke i krem med poststempelet og ordmerket. Ingen tekst om hva vi selger: glassene sier det. "+F],
 ["Bordet","Det man ser når man står foran.","Glass i trinn, én smak per rad, frontene mot kunden. Smaksprøver i skåler med skje, aldri glasset man kjøper. Gaveeskene til høyre, ferdig lukket. "+F],
 ["Foran","Det man ser fra andre siden av plassen.","Skiltet med mandelalarmen og ordmerket foran duken, ikke over den. Telefonkortet «Ved nøtt-nød» ved siden av. "+F]
].map(x=>`<article class="ty-kort"><h3>${x[0]}</h3><p style="color:var(--soft)">${x[1]}</p><p>${x[2]}</p></article>`).join("");
g("s14-kit").innerHTML=["Skiltet, og to klemmer til å feste det","Én krem duk i bunnen. Den rutete oppå, hvis den er med","Trekassa og et trinnbrett for glassene","Den oransje nøtteknekkeren og en kurv med hele nøtter","Skåler, skjeer til smaksprøver og en lapp med ingredienser og allergener for hver smak","Telefonkortet og en bunke visittkort","Klistremerker og poststempelet til posene","Brune papirposer","QR-kortet til nettsiden, med kjent mål for lenken","Blomster fra årstiden"].map(x=>`<li>${x}</li>`).join("");
g("s14-bod-regler").innerHTML=[
 "Én duk som grunn, krem eller lin. Den rutete er et tillegg, ikke grunnen, så etikettene ikke drukner i rødt og hvitt. "+F,
 "Smaksfargene får bare glassene. Bordet, skiltet og banneret er krem og brunt, så ti farger får plass uten å slåss. "+F,
 "Nøtteknekkeren står synlig. Den er det eneste tegnet fra helten som finnes i virkeligheten (<a href=\"#s3-kappe\">3</a>). "+F,
 "Helt Nøtta kan være på boden: på banneret eller et kort, aldri som drakt (<a href=\"#s8-dose\">8</a>). "+B,
 "Ingredienser og allergener står skriftlig ved hver smaksprøve. Nøttesmør på et marked er en allergenrisiko for andre. "+F,
 "Prislapper i DM Mono, brunt på krem. Ingen håndskrevne tilbudslapper i rødt. "+F].map(x=>`<li>${x}</li>`).join("");

/* 14.4 · gaveesken */
g("s14-gave-tab").innerHTML=tr([
 ["<b>Esken</b>","Klassikere og Cashew &amp; Kokos. Én tegning per utgave, bare vektpillen endres. Ingen 700 g-eske.",B+" <a href=\"#s12-gave\">12</a>"],
 ["<b>Helt Nøtta</b>","På gaveesken er han navnet: «Helt Nøtta er gaven».",B+" <a href=\"#s8-dose\">8</a>"],
 ["<b>Lukking</b>","Ett runt klistremerke med poststempelet over kanten, så esken er forseglet som et brev.",F],
 ["<b>Inni, øverst</b>","Takkekortet A6 (14.7), med plass til en håndskrevet hilsen fra giveren.",F],
 ["<b>Inni, rundt glassene</b>","Brunt silkepapir eller papirstrimler. Ingen plast.",F],
 ["<b>Tre-pakken</b>","Gaveesken <i>er</i> tre-pakken. En enklere variant for 3 × 85 eller 3 × 120 g kan være en papirmansjett rundt tre glass i stedet for en eske. <small><b>Svar, Lego 28.12.2026:</b> «it will be made as a mysellium tube with sleeve around in beautiful craft paper» Små tre-pakker: et rør av mycel med en mansjett i kraftpapir rundt. Røret og mansjetten er ikke tegnet ennå, og mansjetten trenger egen strekkode.</small>",B],
 ["<b>Strekkode</b>","Begge utgavene i alle seks størrelser får nummer. Ikke tildelt ennå.",B+" <a href=\"#s12-ean\">12.6</a>"]]);

/* 14.5 · flyplass */
g("s14-fly-tab").innerHTML=tr([
 ["<b>Hvor</b>","I en butikk etter sikkerhetskontrollen. Krever en forhandler på flyplassen. Hvem, er ikke bestemt.",B+" retningen · "+A+" hvem"],
 ["<b>Hva</b>","Tre-pakken i 120 g, som kapittel 1 allerede sier: «120 g er gavestørrelsen: tre-pakninger og flyplasspakker» (<a href=\"#gaver\">1</a>). Ikke et nytt glass under 100 ml.",B+" i kapittel 1"],
 ["<b>Strekkode</b>","En butikk trenger strekkode på alt den selger. Alle glass og begge gaveeskene i alle størrelser får nummer, 82 i alt. Lego henter dem hos GS1 Norge (<a href=\"#s12-ean\">12.6</a>).",B+" at alle får · "+A+" numrene"],
 ["<b>Hyllen</b>","Esken må stå alene på en fremmed hylle: navnet og smakene synlige forfra, ikke bare på baksiden.",F],
 ["<b>Språk</b>","Norsk og engelsk på esken. «From the Oslo fjord», aldri bare engelsk. Den engelske nettsiden er slått av i dag (<a href=\"#s13-sted\">13</a>), så en turist som skanner QR-koden møter norsk.",F],
 ["<b>Bytte av fly</b>","En reisende som bytter fly kan måtte gjennom en ny kontroll. Forseglet pose fra butikken, og en linje om det på esken.",A]]);

/* 14.6 · stempler */
const ST=[["Ekte nøtt","#7a4a26"],["Ikke nøtt","#d23a2c"],["Omstridt","#7a4a26"],["Ingrediens","#7a4a26"]];
const stempel=(t,c,r)=>`<svg viewBox="-76 -34 152 68" role="img" aria-label="Stempel: ${t}"><g transform="rotate(${r})" opacity=".82"><rect x="-70" y="-24" width="140" height="48" rx="6" fill="none" stroke="${c}" stroke-width="3"/><rect x="-64" y="-18" width="128" height="36" rx="3" fill="none" stroke="${c}" stroke-width="1.2"/><text y="7" text-anchor="middle" font-family="DM Mono,monospace" font-weight="500" font-size="17" letter-spacing="1" fill="${c}">${t.toUpperCase()}</text></g></svg>`;
const post=`<svg viewBox="0 0 160 160" role="img" aria-label="Poststempelet: Ved Oslofjorden, Vinterbro, laget for hånd, rundt bølger, et fjell og en sol."><defs><path id="g14-ring" d="M80 80 m-52 0 a52 52 0 1 1 104 0 a52 52 0 1 1 -104 0"/></defs><g transform="rotate(-14 80 80)" opacity=".78" fill="none" stroke="#7a4a26"><circle cx="80" cy="80" r="66" stroke-width="2.6"/><circle cx="80" cy="80" r="40" stroke-width="1.6"/><circle cx="92" cy="70" r="7" stroke-width="1.6"/><path d="M52 88 L70 66 L84 84" stroke-width="1.6"/><path d="M50 96 q5 -4 10 0 t10 0 t10 0 t10 0 t10 0 t10 0" stroke-width="1.6"/><text font-family="DM Mono,monospace" font-size="9.4" fill="#7a4a26" stroke="none"><textPath href="#g14-ring" textLength="318">VED OSLOFJORDEN · VINTERBRO · LAGET FOR HÅND ·</textPath></text></g></svg>`;
g("s14-stempler").innerHTML=`<figure class="plate">${post}<figcaption>Poststempelet ${B}</figcaption></figure>`+ST.map((s,i)=>`<figure class="plate">${stempel(s[0],s[1],[-6,4,-3,7][i])}<figcaption>${s[0]}${i===1?" · rødt":""}</figcaption></figure>`).join("");
g("s14-merke-tab").innerHTML=tr([
 ["<b>Poststempelet, gummi</b>","Ø 40 mm","Brune poser, konvolutter, pakkesedler. Brunt blekk, alltid litt skjevt.",F],
 ["<b>Nøttedommene, gummi</b>","50 × 18 mm","Smaksark på boden, nøttekort, Instagram-bilder av ekte stempler.",F],
 ["<b>Rundt klistremerke, poststempelet</b>","Ø 40 mm","Lukker gaveesken og posen.",F],
 ["<b>Rundt klistremerke, mandelalarmen</b>","Ø 50 mm","Gis bort på boden og i pakker. Samme mål som den lille lokketiketten, så det kan trykkes sammen med den. <small><b>Svar, Lego 28.12.2026:</b> «not sure, i think lid labels were up to 60mm, or 55, but we should make them unified size for all, rework into 55mm if possible then» Lokketikettene er i dag Ø50 og Ø64. Målet er én størrelse, Ø55, for alle lokk og klistremerket. Claudes anslag: den flate toppen på de minste lokkene (T.O. 66) er rundt 55 mm, så Ø55 kan treffe kanten. Mål toppen med linjal. Er den under 57 mm, blir det Ø52 i stedet.</small>",B+" én størrelse · "+A+" Ø55 eller Ø52"],
 ["<b>Klistremerke med drypp</b>","Fri form, ca. 70 mm høyt","Det samme klistremerket som er første bilde på produktsiden (<a href=\"#s9-trykk\">9.3</a>), trykt på ordentlig. Ett per smak.",F]]);

/* 14.7 · kort */
const kort=(x,y,w,h,t1,t2,fill,ink)=>`<g transform="translate(${x} ${y})"><rect width="${w}" height="${h}" rx="3" fill="${fill}" stroke="${BR}" stroke-width="1.5"/><text x="10" y="22" font-family="DM Mono,monospace" font-size="11" fill="${ink}">${t1}</text><text x="10" y="${h-12}" font-family="DM Mono,monospace" font-size="10" fill="${ink}" opacity=".8">${t2}</text></g>`;
const k=2.2;
g("s14-kort-skisse").innerHTML=`<svg viewBox="0 0 720 250" role="img" aria-label="Tre kortformater i samme målestokk: visittkort 85 × 55 mm, bordkort 105 × 74 mm og takkekort 148 × 105 mm.">
 <rect width="720" height="250" fill="${BG}"/>
 ${kort(20,20,85*k,55*k,"VISITTKORT","85 × 55 mm",KR,BR)}${alarm(170,72,1.1)}
 ${kort(230,20,105*k,74*k,"BORDKORT","105 × 74 mm · A7",BG,BR)}
 ${kort(482,20,148*k*0.66,105*k*0.66,"TAKKEKORT","148 × 105 mm · A6 · vist 66 %",BR,KR)}
 <text x="20" y="236" font-family="DM Mono,monospace" font-size="11" fill="${OR}">Visittkort og bordkort i samme målestokk, takkekortet forminsket.</text>
</svg><figcaption>Skisse av mål og farger, ikke ferdige kort. ${F}</figcaption>`;
g("s14-kort-tab").innerHTML=tr([
 ["<b>Visittkort</b>","85 × 55 mm","Krem. Mandelalarmen og ordmerket.","Telefonbeskjeden: «Ved nøtt-nød», 929 70 305, hverdager 9–17, nettsiden. Poststempelet halvt utenfor kanten.",F],
 ["<b>Bordkort</b>","105 × 74 mm (A7), brettet til å stå","Smakens navn, betegnelse og pris. Én smaksfarge.","Ingredienser og allergener. Ingen påstander om helse eller næring.",F],
 ["<b>Takkekort</b>","148 × 105 mm (A6)","Brunt med krem tekst. Helt Nøtta med pakken over fjorden.","Plass til håndskrift. Én linje fra oss, poststempelet, nettsiden.",F],
 ["<b>Brev og faktura</b>","A4","Ordmerket øverst til venstre, poststempelet nederst.","Firmanavn, adresse og org.nr. i bunnen, DM Mono.",F]]);
g("s14-avs").innerHTML=dl([
 ["Firma","Ramen &amp; Pho AS"],["Adresse","Nessetveien 75, 1407 Vinterbro"],["Org.nr.","827 387 932"],
 ["Telefon","929 70 305, mandag til fredag 9–17"],["Nett","nottanrop.no"],
 ["Skrift","Recoleta til navn og overskrifter, DM Sans til tekst, DM Mono til tall og stempler (<a href=\"#kapittel-6\">6</a>). Recoleta er lisensiert og sendes aldri med i en åpen fil."]]);

/* 14.8 · merch */
g("s14-merch-tre").innerHTML=[
 ["Forkleet","Det som allerede bæres i boden og i produksjonen. Brunt eller lin, mandelalarmen på brystet, liten.","Bæres av oss først. Selges senere, hvis folk spør. "+F],
 ["Handlenettet","Lin eller bomull i krem. Ordmerket og poststempelet på én side.","Bærer glassene hjem fra markedet, og markedet videre. "+F],
 ["Skjeen","Tre, med ordmerket brent inn. Skjeen er et tegn som venter på en jobb (<a href=\"#s3-skje\">3</a>).","Følger med gaveesken eller selges ved boden. "+F]
].map(x=>`<article class="ty-kort"><h3>${x[0]}</h3><p>${x[1]}</p><p style="color:var(--soft)">${x[2]}</p></article>`).join("");
g("s14-merch-nei").innerHTML=["Barneting, leker, maskot-drakt (<a href=\"#s8-dose\">8</a>)","Seglet, metallrammen eller telefonbeskjeden (14.2)","Påstander om helse, protein eller næring","Ordene «økologisk», «øko» eller «bio»","Alle ti smaksfarger på én ting","Tekst på engelsk alene"].map(x=>`<li>${x}</li>`).join("");

/* 14.9 · trykk */
g("s14-trykk-tab").innerHTML=tr([
 ["<b>Fil</b>","PDF med tekst gjort om til kurver, så Recoleta aldri følger med fila.",F],
 ["<b>Utfallende</b>","3 mm på kort og trykksaker. Etikettene har 2 mm, satt av motoren.",F+" · "+B+" for etiketter"],
 ["<b>Luft til kant</b>","Minst 4 mm fra tekst til snittet.",F],
 ["<b>Farger</b>","CMYK-verdiene i kapittel 5 er regnet om, ikke prøvetrykt. Første opplag av alt nytt: be om prøvetrykk.",B+" <a href=\"#kapittel-5\">5</a>"],
 ["<b>Bilder</b>","300 ppi i trykt størrelse.",F],
 ["<b>Papir</b>","Matt og ubestrøket, gjerne med farge i massen: krem eller brunt. Aldri blankt. Det er papiret som gjør risograf-følelsen.",F],
 ["<b>Minste merke</b>","Alarmen 5 mm høy, ordmerket 12 mm bredt.",A+" <a href=\"#s4-minst\">4.6</a>"],
 ["<b>Skrift</b>","Ingen tekst som skal leses, mindre enn brødteksten på de middels etikettene, 2,5 mm.",F+" <a href=\"#s6-mm\">6.4</a>"]]);

/* 14.10 */
g("s14-sjekkliste").innerHTML=["Står det Vinterbro, ikke produksjonsstedet?","Er telefonnummeret 929 70 305 og tidene hverdager 9–17?","Er ingen helse-, protein- eller næringspåstand med?","Er ingen av ordene økologisk, øko eller bio med?","Er tegnene lov på denne flaten (14.2)?","Er alarmen minst 5 mm og ordmerket minst 12 mm bredt?","Er Recoleta gjort om til kurver?","Har fila 3 mm utfallende og 4 mm luft til kant?","Er poststempelet skjevt, brunt og ikke sentrert?","Er det bestilt prøvetrykk hvis dette er første opplag?"].map(x=>`<li>${x}</li>`).join("");

/* 14.11 */
g("s14-funn-tab").innerHTML=tr([
 ["Skiltet bruker mandelalarmen og ordmerket, men på hvit bunn.","Etikettene, lokkene og nettsiden står på krem. Forslag: neste skilt i krem, så boden og glasset ser ut som samme familie."],
 ["To duker konkurrerer med etikettene.","Den rutete er varm, men rødt og hvitt slåss med ti smaksfarger. Se regelen i 14.3."],
 ["De gamle lokketikettene står på bildene.","Bodbildene må tas på nytt når v8 er trykt (<a href=\"#s9-onske\">9.9</a>)."],
 ["QR-kortet er rosa og vi vet ikke hvor det peker.","Ett QR-kort, i krem, med lenke vi har bestemt."],
 ["Ingen kort, klistremerker eller stempler finnes, så vidt vi vet.","Det billigste stedet å begynne: poststempelet i gummi."],
 ["85 g-glasset er trolig 125 ml.","Ingen av glassene våre er trolig lov gjennom kontrollen. Derfor selges flyplasspakken etter den (Lego, 18.12.2026). Antakelse fra modellnavnet."],
 ["Flyplassen krever strekkode.","Bestemt 18.12.2026: alle 82 varer får nummer. Lista ligger klar (12.6). Til numrene er inne, kan ingen butikk selge oss."],
 ["Nøtteknekkeren er et tegn som finnes i virkeligheten.","Den er det sterkeste rekvisittet boden har. Den bør alltid være med."],
 ["Ingen allergenlapp sett ved smaksprøvene.","Kan finnes uten å synes på bildene. Bør være skriftlig og synlig."]]);

/* 14.12 */
g("s14-sp").innerHTML=[
 "Hvilken flyplass og hvilken butikk tenker du på for flyplasspakken, og har du kontakt der?<small><b>Svar, Lego 27.12.2026:</b> «Gardermoen, no contact yet» Pakken designes først. Kontakten kommer senere. <span class=\"st b\">bestemt</span></small>",
 "Skal den rutete duken bli en del av boden, eller var den en tilfeldighet?<small><b>Svar, Lego 27.12.2026:</b> «Part of the stall» Duken er en del av boden, hver gang. Farge og mønster skal måles og skrives inn i 14.3. <span class=\"st b\">bestemt</span></small>",
 "Er den røde capsen og overallen et kostyme for boden, eller bare deg?<small><b>Svar, Lego 27.12.2026:</b> «Stall costume» Den som står i boden, bærer rød caps og overall. <span class=\"st b\">bestemt</span></small>",
 "Hvilke tre ting vil du ha først: poststempelet i gummi, visittkortet, takkekortet, eller noe annet?<small><b>Svar, Lego 27.12.2026:</b> «Business card, Thank-you card, QR card at stall» Poststempelet kommer etter de tre. <span class=\"st b\">bestemt</span></small>",
 "Finnes det kort, klistremerker eller merch vi ikke har sett?",
 "Hvor peker QR-kortet i dag, og hvor skal det peke?<small><b>Svar, Lego 27.12.2026:</b> «/produkter (Recommended)» Hvor det peker i dag, vet vi ikke ennå. <span class=\"st b\">bestemt</span></small>",
 "Hvor mange glass er det i en bod, og hvor stort er bordet? Skissen i 14.3 er ikke målt.<small><b>Svar, Lego 27.12.2026:</b> «Standard 180 × 75 cm» Et vanlig klappbord. «Rundt 60 glass» var Claudes anslag i spørsmålet, ikke telt. Skissen tegnes om til målene. <span class=\"st b\">bestemt</span></small>"].map(x=>`<li><div>${x}</div></li>`).join("");
}
