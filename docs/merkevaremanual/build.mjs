// Setter sammen merkevaremanualen fra src/ til index.html.
// Kjør: node docs/merkevaremanual/build.mjs   (og så webflow/merkevaremanual/build.mjs for staging-siden)
// Nytt kapittel: lag src/kNN.html (+ kNN.js), legg det i KAPITLER under, og i KAP-lista i src/shell.js.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const src = f => fs.readFileSync(path.join(here, "src", f), "utf8");

// k00-02.html holder kapittel 0, 1 og 11. Nye kapitler settes inn i nummerrekkefølge.
const gamle = src("k00-02.html");
const delpunkt = gamle.indexOf('<section class="kap" id="kapittel-11">');
const KAPITLER = [
  gamle.slice(0, delpunkt),   // 0, 1
  src("k02.html"),            // 2
  src("k03.html"),            // 3
  src("k04.html"),            // 4
  src("k05.html"),            // 5
  src("k06.html"),            // 6
  src("k07.html"),            // 7
  src("k08.html"),            // 8
  src("k09.html"),            // 9
  src("k10.html"),            // 10
  gamle.slice(delpunkt),      // 11
  src("k12.html"),            // 12
  src("k13.html"),            // 13
  src("k14.html"),            // 14
  src("k15.html"),            // 15
  src("k16.html"),            // 16
  src("k17.html"),            // 17
  src("k18.html"),            // 18
  src("k19.html"),            // 19
];
const SKRIPT = [src("k00-02.js"), src("k02.js"), src("k03.js"), src("k04.js"), src("k05.js").replace("{", "{const TOK=" + JSON.stringify(JSON.parse(src("tokens.json"))) + ";"), src("k06.js"), src("k07.js"), src("k08.js"), src("k09.js"), src("k10.js"), src("k12.js"), src("k13.js"), src("k14.js"), src("k15.js"), src("k16.js"), src("k17.js"), src("k18.js"), src("k19.js"), src("shell.js")];

const html = `<!DOCTYPE html>
<html lang="nb">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Nøttanrop · Merkevaremanual</title>
<meta name="claude:search" content="Merkevaremanual og designsystem for et norsk nøttesmørmerke, bygget som et levende oppslagsverk med sidemeny, søk og kopierbare fargeverdier. Kapittel 0 speiler arbeidet så langt, kapittel 1 beskriver historien og kunden, kapittel 2 er den ene regelen merket følger med prøver på nei og ja, kapittel 3 er en ordbok over merkets symboler med mening og bruk, kapittel 4 er logoens former, filer, luft, minstestørrelser og feilbruk, kapittel 5 er fargesystemet med ramper og kontrast regnet live, kapittel 6 er typografien med skala på nett og i mm mot EU-kravet, kapittel 7 er det grafiske systemet med trykkstabelen, lysretningen, blekket, ingrediensene og ikonene, kapittel 8 er Helt Nøtta: hvem han er, figuren, dosen per flate og hvordan nye bilder lages, kapittel 9 er foto: det som finnes, se etter og unngå, typer bilder, funn og en ønskeliste for fotografering, kapittel 10 er stemmen med betegnelsesformelen, telefonspråket, ordlisten og en stemmesjekk, kapittel 11 er merkearkitekturen, kapittel 12 er emballasjen: glass, etikettmål, lovpålagt tekst, lokk, forsegling, strekkode og gaveeske, og kapittel 13 er det digitale: nettstedet slik det er bygget, variablene, komponentene, koden fra GitHub, produktsidemalen, titler og deling, Instagram og nyhetsbrevet, og kapittel 14 er det fysiske: boden, gaveesken, stempler, kort, merch og trykkarket, og kapittel 15 er kundereisen: sju steg, fire veier inn, telefonen og stedene der glasset og nettsiden sier forskjellige ting, kapittel 16 er tilgjengelighet: nettsiden skannet, x-høyden på etiketten, regelverket og en ny tekstoransje, og kapittel 17 er tester: ti ting vi tror med en dato, sju billige tester, et telleark for markedet og spørsmålene bare grunnleggerne kan svare på, og kapittel 18 er forvaltning: hvem bestemmer, 19 steg for en ny smak, statusordene, tilstanden talt fra manualen, endringsloggen og hvor versjonene bor, og kapittel 19 er filer og kilder: logoene og fotobriefen til nedlasting, det som ikke deles, og alle kildene manualen bygger på, ordnet fra sterkest til svakest. Status er merket som bestemt, forslag eller åpent.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,700&display=swap">
<style>
@font-face{font-family:"Recoleta";font-weight:600;src:url(fonts/recoleta.otf) format("opentype");font-display:swap}
${src("base.css")}
${src("shell.css")}
</style>
<script>${src("stack.js")}</script>
</head>
<body>
<div class="app" id="app">
<aside class="side" aria-label="Innhold">
 <div class="brand"><img src="img/logo-mark.png" width="108" height="176" alt=""><div><b>Nøttanrop</b><small>merkevaremanual · utkast</small></div></div>
 <div class="sok"><label for="sok" class="mono" style="display:block;color:var(--soft);font-size:12px;margin-bottom:4px">Søk i manualen</label><input id="sok" type="search" autocomplete="off" placeholder="farge, ekorn, lokk …"><div class="treff" id="treff" role="listbox"></div></div>
 <nav class="toc" id="toc"></nav>
 <div class="legend"><span><span class="st b">bestemt</span></span><span><span class="st f">forslag</span></span><span><span class="st a">åpent</span></span></div>
</aside>
<main>
<div class="bruk"><div class="w"><p><b>Slik leses manualen.</b> Hver regel har en status: <span class="st b">bestemt</span> av dere, <span class="st f">forslag</span> fra oss, eller <span class="st a">åpent</span>. Klikk på en fargeverdi for å kopiere den. Søket finner alt.</p></div></div>
${KAPITLER.join("\n")}
<section id="veikart"><div class="w">
 <h2>Veikart: alle 20 kapitler</h2>
 <p class="ingress">Manualen bygges kapittel for kapittel. Hvert nytt kapittel følger samme mønster: mening, regler med status, eksempler med ja og nei, og åpne spørsmål til slutt.</p>
 <div class="road" id="road"></div>
</div></section>
<section id="endringer"><div class="w">
 <h2>Endringslogg</h2>
 <ul class="log" id="logg"></ul>
</div></section>
<footer><div class="w">Nøttanrop · merkevaremanual · utkast · laget av Ampers&amp; house · kilder: prosjektets git-historikk, etikettmotoren v9, Webflow-stilarket, lerretet «Emballasjesystem 2027», den første merkevarehåndboka og kunstretningen for Nøttanrop</div></footer>
</main>
</div>
<div class="toast" id="toast" role="status" aria-live="polite"></div>
${SKRIPT.map(s => `<script>\n${s}</script>`).join("\n")}
</body>
</html>
`;
fs.writeFileSync(path.join(here, "index.html"), html);
// 19.1: fargene som nedlasting, alltid i takt med tokens.json
fs.copyFileSync(path.join(here, "src", "tokens.json"), path.join(here, "img", "nottanrop-farger.json"));
console.log("index.html", html.length, "bytes");
