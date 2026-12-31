{
/* Kapittel 13 · Digitalt. Kilder: Webflow (sider, nettsted, variabelsamlinger, komponenter, egen kode), lest 18.12.2026;
   GitHub: webflow/site/RESPONSIV.md, webflow/produktunivers/mal-kart.md og README.md, README.md, carousel/render.js. */
const g=id=>document.getElementById(id);
const tr=r=>r.map(c=>`<tr>${c.map(x=>`<td>${x}</td>`).join("")}</tr>`).join("");
const F='<span class="st f">forslag</span>',B='<span class="st b">bestemt</span>',A='<span class="st a">åpent</span>';
const dl=r=>r.map(x=>`<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join("");

g("s13-fakta").innerHTML=dl([
 ["Adresser","nottanrop.no og www.nottanrop.no, pluss nøttanrop.no og www.nøttanrop.no"],
 ["Plattform","Webflow, med nettbutikk. Sist publisert til domenet 16.12.2026."],
 ["Språk","Norsk. En engelsk versjon (en-NO) er satt opp, men slått av."],
 ["Tidssone","Europe/Oslo"],
 ["Samtykke","Consent Pro, på alle sider gjennom footer_section"],
 ["Staging","nottanrop-staging.webflow.io. Her testes alt før domenet."]]);
g("s13-sider").innerHTML=tr([
 ["<b>Faste sider</b>","24","Hjem, Produkter, Om oss, Nøtteverden, Nøttekjøkkenet, Fjordnotater, Forhandlere, FAQ, Kontakt oss, Presse, Samarbeid, Investor og B2B, Julemarked, de juridiske sidene, kassen og 404. Og denne manualen, skjult."],
 ["<b>Maler for samlinger</b>","16","Produkter, Produktunivers, Forhandlere, FAQ, Nøttekjøkkenet, Nøtteverden, Fjordnotater, ingredienser, anmeldelser og flere. Pluss tre fra nettbutikken: Products, Categories, SKUs."],
 ["<b>Utkast fra malen</b>","23","Home 01–05, About Us, Why Donutland, Subscribe &amp; Save, Contact Us, Old Home, Style Guide og flere. Ikke publisert, men de ligger der."]]);

g("s13-saml").innerHTML=tr([
 ["<b>Base</b>","1","Paletten: alle rampene, fra white til darkest (<a href=\"#kapittel-5\">5</a>)."],
 ["<b>color modes</b>","11","Én modus per familie: neutral, red, green, brown, grey, matcha, jordbaer, pistasj, mango, solbaer."],
 ["<b>color schemes</b>","7","Fargeoppsett for flater: orange-base, red-base, neutral-base, green-base, brown-base, grey-base."],
 ["<b>verdener</b>","16","Sidenes verdener (butikk, om-notta, kjokken, fjord, samarbeid, noed, praktisk) og smakenes (mandelykke, sunntella, cashewdrom, matcha, jordbaer, pistasj, mango, solbaer)."],
 ["<b>verdenstrinn</b>","4","Hvor sterkt en verden slår gjennom: trinn 1 til 3."],
 ["<b>type</b>","7","Skriftstørrelsene per skjermbredde: tablet, landscape, portrait, 1280+, 1440+, 1920+."],
 ["<b>ux</b>","7","Avstander og mål per skjermbredde, samme sju trinn."]]);
g("s13-kjede").innerHTML=[
 ["Base eier verdiene.","En farge finnes bare ett sted: i Base."],
 ["Modusene peker på Base.","color modes, color schemes og verdener velger fra Base, de lager ikke egne verdier."],
 ["Klassene bruker variablene.","En seksjon får en verden, og alt inni følger. Aldri en fargekode rett i en klasse."],
 ["Egen kode leser variablene.","CSS fra GitHub bruker <code>var(--…)</code>, ikke hex."]].map(x=>`<li><div>${x[0]}<small>${x[1]}</small></div></li>`).join("");

const K=[
 ["footer_section",30,"bærer","Bunnen på hver side. Inneholder samtykket."],
 ["Samtykke (Consent Pro)",30,"bærer","Ligger i footer_section."],
 ["nav",24,"bærer",""],["fullscreen_menu",24,"bærer",""],
 ["Header Navigation - Transparent",11,"bærer",""],
 ["bullet-label",10,"i bruk",""],["section-heading_component",7,"i bruk",""],
 ["Red FAQ",4,"i bruk","Navn fra malen"],["heading-component",3,"i bruk",""],["Blue FAQ",2,"i bruk","Navn fra malen"],
 ["marquee_section",1,"i bruk",""],["insta-feed_section",1,"i bruk",""],["reviews_section",1,"i bruk",""],["product-proof_heading-component",1,"i bruk",""],
 ["Pink FAQ",1,"rest?","Navn fra malen"],["Purple FAQ",1,"rest?","Navn fra malen"],
 ["Red SVG Drip Footer",1,"rest?",""],["Purple Angled Wave Footer",1,"rest?",""],["Hot Pink Wave Footer",1,"rest?",""],["Blue Wave Footer",1,"rest?",""],
 ["Produktkort",0,"ubrukt","Laget for Produkter, én variant per verden. Ikke satt inn noe sted."],
 ["Header Navigation - Pink Background",0,"ubrukt",""],["Red Background No Drip Footer",0,"ubrukt",""],["shop-collections_section",0,"ubrukt",""],["proof-row_section",0,"ubrukt",""]];
g("s13-komp-tab").innerHTML=tr(K.map(k=>[`<b>${k[0]}</b>${k[3]?`<br><small style="color:var(--soft)">${k[3]}</small>`:""}`,k[1],k[2]]));

const FIL=[
 ["<code>webflow/kort/kort.css</code>","Alle sider (head)","1a5a07e","200"],
 ["<code>webflow/site/responsiv.css</code>","Alle sider (head)","37b6b06","200"],
 ["<code>webflow/site/samtykke.css</code>","Alle sider (footer)","0c4481a","200"],
 ["<code>dist/nottekart.min.js</code>","Nøtteverden","fc7c32e","200"],
 ["<code>dist/notteverdenfilm.min.js</code>","Nøtteverden","fc7c32e","200"],
 ["<code>webflow/merkevaremanual/manual.txt</code>","Denne manualen","nyeste","200"]];
g("s13-filer").innerHTML=tr(FIL.map(f=>[f[0],f[1],`<code>${f[2]}</code>`,`<span class="ok">${f[3]}</span>`]));
g("s13-endre").innerHTML=[
 ["Endre filen i GitHub og push.","Aldri rett i Webflow."],
 ["Sjekk at jsDelivr svarer 200 på den nye versjonen.","Adressen er <code>cdn.jsdelivr.net/gh/legomedved/nottanrop@&lt;commit&gt;/&lt;fil&gt;</code>."],
 ["Bytt commit i lenken i Webflow.","Aldri en grein (branch) i lenken, alltid en commit. Da endrer ingenting seg uten at vi vil."],
 ["Publiser til staging, se på siden.","nottanrop-staging.webflow.io."],
 ["Publiser til domenet bare med Legos ja.","Publisering sender alle ventende endringer på hele nettstedet ut samtidig."],
 ["Rull tilbake ved å sette forrige commit inn igjen.","Ingenting annet trenger å endres."]].map(x=>`<li><div>${x[0]}<small>${x[1]}</small></div></li>`).join("");

const RYGG=[
 ["Hero","Navn, kort beskrivelse, pris, «Velg størrelse», «Legg i kurven», «Finn en forhandler». Første bilde er klistremerket med drypp.",B],
 ["Time","Smakens time på døgnet (<a href=\"#kapittel-1\">1</a>).",""],
 ["Felt","Opphavet, med feltplaten. Tittel og tekst med kilde.",""],
 ["Skapning","Tittel og tekst med kilde. Vises bare når kilden er fylt ut.",""],
 ["Ingredienser","Kort per ingrediens, med tegningen og hvorfor den er der.",""],
 ["Prosess","Kverna, med et foto fra «Onsdag morgen» (<a href=\"#s9-retning\">9.2</a>).",""],
 ["Skygge","Tittel og tekst med kilde. Vises bare når kilden er fylt ut.",""],
 ["Oppskrift","Fra Nøttekjøkkenet.",""],
 ["Gave","Bare tekst.",""]];
g("s13-rygg").innerHTML=RYGG.map(r=>`<li><b>${r[0]}</b>${r[1]?` <span>${r[1]}</span>`:""} ${r[2]}</li>`).join("");
g("s13-pregler").innerHTML=[
 `Første bilde er klistremerket med drypp. Trykkplaten-fotoet er bilde nummer to (<a href="#s9-trykk">9.3</a>). ${B}`,
 `Helt Nøtta er en liten cameo, aldri hovedsaken (<a href="#s8-dose">8.4</a>). ${B}`,
 `Ingen fakta uten en kilde vi har lest. En plass uten kilde skjuler seg selv. ${B}`,
 `Ingen helse- eller næringspåstander, ingenting utover etiketten. ${B}`,
 `Ingen «økologisk», «øko» eller «bio». Ingen konkurrenter. Leverandører bare med opphav, aldri navn. ${B}`,
 `Produksjonsstedet nevnes ikke. Vinterbro holder. ${B}`,
 `Betegnelsen følger formelen i <a href="#kapittel-10">10</a>. ${F}`].map(x=>`<li>${x}</li>`).join("");

g("s13-seo-tab").innerHTML=tr([
 ["<b>Tittel</b>","Hva siden er, så «| Nøttanrop». Under 60 tegn.","Om oss – historien bak glasset | Nøttanrop"],
 ["<b>Produkttittel</b>","Navn, så betegnelsen (<a href=\"#kapittel-10\">10</a>), så «| Nøttanrop».","&lt;Navn&gt; – &lt;betegnelse&gt; | Nøttanrop"],
 ["<b>Beskrivelse</b>","Én eller to setninger, 120–155 tegn. Ren først, så et glimt. Ingen helsepåstander.","«Ved nøtt-nød – ring oss.» står allerede i flere."],
 ["<b>Delingsbilde</b>","1200 × 630. Tegning eller Trykkplaten-foto, logo lesbar. Eget bilde per hovedside.",""],
 ["<b>Alt-tekst</b>","Norsk, én setning om hva som skjer i bildet. Aldri produksjonsstedet (<a href=\"#s9-fil\">9.10</a>).",""],
 ["<b>Adresse</b>","Norsk, små bokstaver, bindestrek mellom ord, æøå skrevet uten: <code>/produkt/&lt;navn&gt;</code>.",""]]);

g("s13-insta-fakta").innerHTML=dl([
 ["Format","1080 × 1440 (3:4), slik karusellene lages i dag"],
 ["Kilde","<code>src/notter.json</code>: 20 nøtter, frø og bedragere, med kilder"],
 ["Utkast","Hvert bilde har et rødt «Utkast · ikke publiser» til faktaene er sjekket"],
 ["På nettsiden","insta-feed_section, én gang"]]);
g("s13-insta-typer").innerHTML=tr([
 ["<b>Nøtteverden</b>","Tegning, karusell","Kan fly pakken","notter.json"],
 ["<b>Onsdag morgen</b>","Foto, ett bilde","Nei","Fotoretningen 9.2"],
 ["<b>Trykkplaten</b>","Foto, ett bilde","Nei","Produktsettene 9.3"],
 ["<b>Fjordnotat</b>","Tegning eller foto","Sjelden","Fjordnotater på nettsiden"]]);

g("s13-brev-deler").innerHTML=[
 ["Toppen","Logoen, liten. Datoen."],["Én historie","Ett tema per brev: en smak, et marked, et fjordnotat."],
 ["Ett glass","Bilde og én lenke til produktsiden."],["Neste gang vi står ute","Marked og datoer, hvis det finnes."],
 ["Bunnen","Avsender, adresse, telefon (man–fre 9–17), meld deg av."]].map(x=>`<li><div>${x[0]}<small>${x[1]}</small></div></li>`).join("");

const SJ=["Teksten er lest mot stemmesjekken (kapittel 10)","Ingen helsepåstand, ingen «øko», ingen konkurrent","Produksjonsstedet er ikke nevnt, heller ikke i alt-tekst eller filnavn","Hvert bilde har alt-tekst på norsk","Tittel og beskrivelse er fylt ut","Farger kommer fra variabler, ikke hex","Sett på staging i bredde 390, 1440 og 1920","Tastatur og skjermleser når alt (kapittel 16)","Lenker fra GitHub er låst til en commit som svarer 200","Lego har sagt ja før domenet publiseres"];
g("s13-liste").innerHTML=SJ.map(s=>`<li><label><input type="checkbox"> ${s}</label></li>`).join("");
const tell=()=>{const n=g("s13-liste").querySelectorAll("input:checked").length;g("s13-teller").textContent=n===SJ.length?`Alle ${n} sjekket.`:`${n} av ${SJ.length} sjekket`;};
g("s13-liste").addEventListener("change",tell);tell();

g("s13-funn-liste").innerHTML=[
 ["23 sider fra malen ligger som utkast.","Home 01–05, About Us, Why Donutland og flere. De er ikke publisert, men gjør lista lang og kan publiseres ved et uhell."],
 ["To produktmaler svarer.","<code>/produkt/</code> (samlingen Produkter, seks glass og to gaver) er den som brukes. <code>/product/</code> (den gamle nettbutikkmalen, tre glass) lenkes ikke lenger til, men svarer fortsatt."],
 ["Produktkort har null forekomster.","Komponenten ble laget for Produkter med én variant per verden, men er ikke satt inn."],
 ["Verdener mangler Kastanjetta og Hjernetrim.","Etikettene og produkthero-koden har fargene deres, Webflow har det ikke ennå (<a href=\"#kapittel-5\">5</a>)."],
 ["Komponentnavn fra malen.","«Red FAQ», «Hot Pink Wave Footer». Fargen i navnet stemmer ikke med merkets farger."],
 ["Titlene slutter på to måter.","Både «| Nøttanrop» og «– Nøttanrop»."],
 ["Beskrivelsene nevner tre smaker.","Forsiden, Produkter og Forhandlere nevner Mandelykke, Sunntella og Cashewdrøm. Produkter-samlingen har seks glass."],
 ["jsDelivr og 50 MB.","Se 13.4. Nettsidens filer svarer, men nye JS-filer fra lageret kan bli nektet."],
 ["Den engelske versjonen er satt opp, men av.","Ingen vet om den skal brukes."]].map(f=>`<li><div>${f[0]}<small>${f[1]}</small></div></li>`).join("");

g("s13-sporsmal").innerHTML=[
 ["Skal de 23 utkastene fra malen slettes?","Vi har ikke sjekket om noe lenker til dem. <b>Svar, Lego 27.12.2026:</b> «Delete after a link check (Recommended)» Slettes før den store publiseringen, etter lenkesjekk og en liste som sikkerhetskopi. Kontakt-2 og stilguiden sjekkes hver for seg. <span class=\"st b\">bestemt</span>"],
 ["Skal <code>/product/</code> sende videre til <code>/produkt/</code>, eller slettes?","<b>Svar, Lego 27.12.2026:</b> «Redirect to /produkt/ (Recommended)» 301 per produkt, med den store publiseringen. <span class=\"st b\">bestemt</span>"],
 ["Hvilke smaker selges nå, og skal beskrivelsene nevne flere enn tre?","<small><b>Svar, Lego 27.12.2026:</b> «All on the site, by status» Alle smaker som selges nevnes. Nye merkes «kommer» til de er klare. Hvilke som selges i dag, er ikke sagt ennå. <span class=\"st b\">bestemt</span></small><small><b>Svar, Lego 27.12.2026:</b> Til salgs i dag: «Mandelykke, Sunntella, Cashewdrøm», «Jordbær and Matcha», «Pistasjel». Kastanjetta, Hjernetrim, Chillimangaro og Solbær merkes «kommer». <span class=\"st b\">bestemt</span></small>"],
 ["Hvem eier Instagram-kontoen, og hvem poster?","<small><b>Svar, Lego 27.12.2026:</b> «Lego owns, both post» Kontoen står på Lego. Lego og Barbora poster begge, etter kapittel 10. <span class=\"st b\">bestemt</span></small>"],
 ["Hvilket verktøy sender nyhetsbrevet, og hvor mange er påmeldt?","Vi har ikke sett det. <small><b>Svar, Lego 27.12.2026:</b> «Brevo» Antall påmeldte er ikke sjekket: Brevo-koblingen må logges inn på nytt før Claude kan lese listen. <span class=\"st b\">bestemt</span></small>"],
 ["Skal den engelske versjonen åpnes?","Turister på julemarked, forhandlere utenfor Norge? <b>Svar, Lego 27.12.2026:</b> «Not now (Recommended)» Norsk først. Engelsk når den norske teksten er ferdig. <span class=\"st b\">bestemt</span>"],
 ["Skal store kunstfiler flyttes ut av GitHub-lageret, så jsDelivr kan levere alt igjen?","Det gjelder bevisene i <code>art/etiketter-v8/</code>. <small><b>Svar, Lego 27.12.2026:</b> «Move to Drive (Recommended)» Bevisene flyttes til en mappe i Google Drive. Ikke gjort ennå: Claude viser listen over filer før noe flyttes. <span class=\"st b\">bestemt</span></small>"]].map(q=>`<li><div>${q[0]}${q[1]?`<small>${q[1]}</small>`:""}</div></li>`).join("");
/* mobil: etiketter på cellene i 13.12 */
document.querySelectorAll("#s13-bump .g17-tab").forEach(t=>{const h=[...t.querySelectorAll("thead th")].map(x=>x.textContent);t.querySelectorAll("tbody tr").forEach(r=>[...r.children].forEach((td,i)=>td.setAttribute("data-l",h[i]||"")))});
}
