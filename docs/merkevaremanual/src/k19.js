{
/* Kapittel 19 · Filer og kilder. Filene er de i docs/merkevaremanual/img, målt 19.12.2026 (størrelser med PIL,
   fontene i PDF-en med pdffonts: bare DM Sans og DM Mono). Kildene er samlet fra kildenotatene øverst i hvert
   kapittels skript (k02.js–k18.js) og sjekket mot lageret 19.12.2026. */
const g=id=>document.getElementById(id);
const tr=r=>r.map(c=>`<tr>${c.map(x=>`<td>${x}</td>`).join("")}</tr>`).join("");
const F='<span class="st f">forslag</span>',B='<span class="st b">bestemt</span>',A='<span class="st a">åpent</span>';
const m=x=>`<span class="mono">${x}</span>`;

/* 19.2 · ikke delt */
g("s19-ikke-tab").innerHTML=tr([
 ["Recoleta, fonten","Lisensiert. Ligger aldri i det offentlige lageret og legges aldri inn i en PDF som går ut av manualen. "+B,"Hos den som har lisensen. Lego, 19.12.2026: «license for medium bold and 400 i guess». Og etterpå: «or 500 is it? 400, 500 and 700». Det er Regular (400), Medium (500) og Bold (700). Fila vi har, og som hele merket bruker, er SemiBold (600), målt i fila. Dekker lisensen 600? "+A],
 ["Etiketter og trykkfiler","Lages i etikettmotoren og sendes til trykkeriet når fargene, teksten og strekkodene er bestemt. Ingen gamle trykkfiler skal ut ved et uhell.",m("art/etiketter-v8/")+" i lageret"],
 ["Fotoene fra markeder og piknik","Hvem som tok dem og om de skal krediteres, er åpent (9.11). Barn: bare egne barn viser ansiktet (9.11, Lego 22.12.2026).","Bildebiblioteket i Webflow"],
 ["Sikkerhetskopier av Webflow-tekst","For å kunne rulle tilbake, ikke for bruk.",m("webflow/faq/")+" og "+m("webflow/site/")]]);

/* 19.3 · kilder, fra sterkest til svakest */
const GR=[
 ["1 · Det dere har sagt","Legos og Barboras egne ord i samtalene, ordrett med dato. Det sterkeste i manualen: bestemt betyr at en av dere sa ja.",[
  ["Legos svar på de fem spørsmålene","16.12.2026","0, 1"],
  ["Barboras veto: Helt Nøtta er aldri barnslig","25.11.2026","8"],
  ["Ekornet på alle glass, glass og lokk fra Bricol, holdbarhet 12 måneder","15.12.2026","0, 12"],
  ["Metallramme i smaksfarge på alle etiketter","16.12.2026","0, 5"],
  ["Firmaadresse, telefontider, Vinterbro i stedet for produksjonsstedet","Desember 2026","1, 10, 15"],
  ["Svarene i kapittel 17 og 18","19.12.2026","17"]]],
 ["2 · Merkets egne dokumenter","Skrevet før manualen. Var riktige da de ble skrevet, og sier ikke alltid det samme (0).",[
  ["Merkevarehåndboka fra lanseringen","2025","0, 1, 9"],
  ["Kunstretningen (kodeksen): trykt tegneserie fra ca. 1965, Oslofjorden i dag","24.11.2026","7, 8, 9"],
  ["Produktuniverset: produktsider som små verdener, reglene om ord og konkurrenter","2.–3.12.2026","0, 8"]]],
 ["3 · Lageret på GitHub","Filer som er lest. Tallene i manualen er kopiert herfra, ikke skrevet av.",[
  [m("art/etiketter-v8/etiketter.js")+", "+m("produkter.js")+", "+m("lokk.js")+", "+m("gave.js")+", "+m("oversikt.py")+", "+m("gtin.js"),"18.12.2026","6, 8, 10, 12, 16"],
  [m("docs/merkevaremanual/src/tokens.json")+" (fargene fra Webflow) og "+m("base.css"),"16.–18.12.2026","5, 16"],
  [m("src/nottekart.css")+", "+m("src/nottekart.js")+", "+m("docs/overlevering-kart.md")+", "+m("README.md"),"18.12.2026","7, 13"],
  [m("webflow/site/RESPONSIV.md")+", "+m("webflow/produktunivers/mal-kart.md")+", "+m("carousel/render.js"),"18.12.2026","13"],
  [m("src/butikker.json")+" (forhandlere) og "+m("data/spleis.json"),"3.12 og 13.12.2026","15"]]],
 ["4 · Webflow","Nettstedet slik det er bygget, lest gjennom Webflow.",[
  ["Sider, variabelsamlinger, komponenter og egen kode","18.12.2026","5, 13"],
  ["FAQ-samlingen (26 publiserte svar) og anmeldelsene (11)","18.12.2026","15"],
  ["Bildebiblioteket (61 fotoer)","18.12.2026","9"]]],
 ["5 · Målinger","Gjort av Claude, med verktøy, på datoen som står. Kan gjøres om.",[
  ["axe-core 4 på staging, 10 sider på 390 og 1440 px","18. og 19.12.2026","16"],
  ["Lys, farge og metning i de 61 fotoene","18.12.2026","9"],
  ["Skriftskalaen i nettleseren på staging","18.12.2026","6"],
  ["X-høyden på etiketten, i motoren, sju størrelser","18.12.2026","16"],
  ["Elementene på 400 g-fronten, talt","Desember 2026","0"]]],
 ["6 · Regelverk og standarder utenfra","Lest der det står lest. Delvis lest er merket.",[
  ["WCAG 2.2, W3C (gjennom reglene i axe-core)","18.12.2026","16"],
  ["Forordning (EU) 1169/2011 om matinformasjon, EUR-Lex","18.12.2026, delvis som sammendrag","12, 16"],
  ["Direktiv (EU) 2019/882, tilgjengelighetsdirektivet, EUR-Lex","18.12.2026, delvis som sammendrag","16"]]]];
g("s19-kilde-grupper").innerHTML=GR.map(([t,ing,r])=>`<h3 class="g18-h">${t}</h3><p style="color:var(--soft);margin:4px 0 0">${ing}</p><div class="mat" style="margin-top:10px"><table class="ty-venstre g17-tab"><thead><tr><th>Kilde</th><th>Lest eller sagt</th><th>Brukt i kapittel</th></tr></thead><tbody>${tr(r)}</tbody></table></div>`).join("");

/* 19.4 · ikke lest */
g("s19-ikke-lest-liste").innerHTML=[
 "Norsk lov om universell utforming for nettbutikker. Uutilsynets sider lot seg ikke åpne. "+A,
 "Ordlyden i EU-tekstene i sin helhet. Noe er lest som sammendrag. "+A,
 "GS1 Norge: hvor mange nummer serien gir. Lego logger inn (12.6). "+A,
 "Hva som kreves for å merke bilder laget med KI (8). "+A,
 "Næringsanalysene for Kastanjetta, Hjernetrim, Chillimangaro og Solbær, og opprinnelsen for tre av dem (12). "+A+" <small><b>Svar, Lego 28.12.2026:</b> «Calculate from the recipe» Verdiene regnes ut fra oppskriften og kjente gjennomsnittsverdier for råvarene. Lego sender oppskriftene i gram per batch.</small>",
 "Instagram-feeden og sider bak Cloudflare-sjekken. De lastet ikke i testen (16.3). "+A
].map(x=>`<li><div>${x}</div></li>`).join("");

/* 19.5 · åpne spørsmål */
g("s19-sp").innerHTML=[
 "Finnes det filer vi ikke har sett: alarmen som vektor, de originale tegningene av Helt Nøtta, trykkfiler fra lanseringen?<small><b>Svar, Lego 27.12.2026:</b> «No, that's everything» Det som står i manualen, er alt. Alarmen tegnes derfor på nytt som vektor (4). <span class=\"st b\">bestemt</span></small>",
 "Recoleta: Lego husker en lisens for 400, Medium og Bold. Merket bruker SemiBold (600). Kan dere finne kvitteringen eller lisensen og se om 600 er med, og om den gjelder nett?",
 "Ordmerket i mandel finnes som fil, men 4.7 sier bare brunt eller krem. Skal den slettes, eller skal regelen få en tredje farge?<small><b>Svar, Lego 22.12.2026:</b> «Add as third colour» <span class=\"st b\">bestemt</span></small>",
 "Skal Helt Nøtta-bildene kunne lastes ned her, eller bare brukes av dere?<small><b>Svar, Lego 27.12.2026:</b> «Downloadable» Med reglene i kapittel 8. Filene er ikke lagt inn i 19.1 ennå. <span class=\"st b\">bestemt</span></small>",
 "Skal manualen få en enkel side for forhandlere og presse, med bare logoen, et produktbilde og kontakt?<small><b>Svar, Lego 27.12.2026:</b> «Yes, after the bump» En liten offentlig side når produktbildene finnes. Hele manualen forblir skjult. <span class=\"st b\">bestemt</span></small>"].map(x=>`<li><div>${x}</div></li>`).join("");

/* mobil: etiketter på cellene */
document.querySelectorAll("#kapittel-19 ~ section .g17-tab").forEach(t=>{const h=[...t.querySelectorAll("thead th")].map(x=>x.innerText.split("\n")[0]);t.querySelectorAll("tbody tr").forEach(r=>[...r.children].forEach((td,i)=>td.setAttribute("data-l",h[i]||"")))});
}
