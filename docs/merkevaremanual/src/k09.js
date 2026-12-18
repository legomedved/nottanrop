{
/* Kapittel 9 · Foto. Kilder: nettsidens bildebibliotek (Webflow, lest 18.12.2026), merkevareboka for Nøttanrop (fotostil), kunstretningen punkt 8. */
const g=id=>document.getElementById(id);
const tr=r=>r.map(c=>`<tr>${c.map(x=>`<td>${x}</td>`).join("")}</tr>`).join("");
/* 9.2 Fotoretning. Målt 18.12.2026 av de 61 fotoene (snitt per bilde, skala 0–255). */
g("s9-maal-tab").innerHTML=tr([
 ["<b>Kakepiknikk</b>","91–207","−1 til +39","34–98","Mykt dagslys og ærlig, men ofte for lyst og utvasket."],
 ["<b>Julemarked</b>","93–185","+20 til +52","40–140","God stemning, for oransje og for mettet."],
 ["<b>Om oss</b>","54–198","−28 til +53","11–121","Mobilbilder, ofte mørke, kalde eller rotete."],
 ["<b>Harpreet Bansal Trio</b>","134–135","ca. +50","ca. 90","Hard redigering: mye klarhet, oransje og sprø tekstur."]]);
const REG=[["Ett lys, fra siden.","Dagslys fra et vindu eller ute. Ingen blits, ingen blanding av lampefarger. En grå dag er en gave."],
 ["Livet rundt glasset.","Hender, smuler, en kniv i bruk, glasset åpent. Aldri en hvit fotoboks."],
 ["Hånd- eller bordhøyde.","Der livet skjer. Ikke ovenfra som i en katalog."],
 ["Etiketten skal kunne leses.","Rett vei, skarp. Glasset trenger ikke stå i midten. Det skal være sant."],
 ["Rent, ikke ryddig.","Smuler ja, laptop og ledninger nei. Ta bort det som ikke hører til morgenen."],
 ["Folk gjør noe.","Ansikter er velkomne. Barn bare med foreldrenes ja (spørsmål 3 i 9.10)."]];
g("s9-regler").innerHTML=REG.map(r=>`<li><div>${r[0]}<small>${r[1]}</small></div></li>`).join("");
const RED=[["White Balance","Pipette på den hvite etiketten","Hvitt skal være hvitt. Det holder hele serien sann."],
 ["Exposure","Etiketten lys, men med tegning","Papiret skal ikke brenne ut."],
 ["Contrast","+5 til +10","Litt kropp, ikke hardt."],
 ["Highlights","−30","Henter tilbake vindu og papir."],
 ["Shadows","+20","Ansikter og hender synes, skyggene blir ikke svarte."],
 ["Whites / Blacks","+5 / −5","En ren topp og bunn."],
 ["Texture","0 til +5","Smuler og nøtter får litt tekstur."],
 ["Clarity","0","Klarhet gjør mat sprø og hard."],
 ["Dehaze","0","Gjør himmel og hud skitten."],
 ["Vibrance","+5","Litt liv i de dempede fargene."],
 ["Saturation","0","Fargene skal være som de var."],
 ["Orange: Saturation / Luminance","−10 / +5","Nøttesmør og hud blir ikke oransje."],
 ["Grain","Amount 10–15, Size 25","Et lite korn, som trykket i tegningene (vår lesning)."],
 ["Vignette","0","Ingen mørke hjørner."]];
g("s9-red-tab").innerHTML=tr(RED.map(r=>[`<b>${r[0]}</b>`,r[1],r[2]]));
const ONE="WB: eyedropper on white label · Exposure: label bright, not clipped · Contrast +5..+10 · Highlights -30 · Shadows +20 · Whites +5 · Blacks -5 · Texture 0..+5 · Clarity 0 · Dehaze 0 · Vibrance +5 · Saturation 0 · Orange Sat -10 / Lum +5 · Grain 10-15, size 25 · Vignette 0";
g("s9-oppskrift").textContent=ONE;g("s9-oppskrift").setAttribute("data-copy",ONE);
g("s9-aldri").innerHTML=["HDR","Mørke hjørner (vignett)","Sterk oransje","Svarte, knuste skygger","Glatting av hud","Filtre fra apper","Hvit fotoboks"].map(x=>`<li>${x}</li>`).join("");
const BA=[["jul","Julemarkedet","Mindre oransje og metning, samme varme stemning.",480,720],["jonas","Boden ute","Lysere skygger: ansikter og glass synes.",720,481],["piknik","Kakepiknikken","Litt mindre lys, papiret får tilbake tegningen.",720,480]];
g("s9-ba").innerHTML=BA.map(b=>`<figure><div class="g9-par"><img src="img/fb-${b[0]}-for.webp" width="${b[3]}" height="${b[4]}" alt="${b[1]} før redigering." loading="lazy"><img src="img/fb-${b[0]}-etter.webp" width="${b[3]}" height="${b[4]}" alt="${b[1]} etter redigering etter oppskriften." loading="lazy"></div><figcaption><b>${b[1]}</b> · før, etter · ${b[2]}</figcaption></figure>`).join("");
g("s9-serie-tab").innerHTML=tr([
 ["<b>Kakepiknikk</b>","29.3.2026","21","Marked i vårsol: glass på kraftpapir med kaker og tulipaner, boden, Lego og Barbora med skiltet."],
 ["<b>Julemarked</b> (nottanrop-1 og -2)","16.3.2026","13","Innendørs marked med varmt lys: gaveesker, glass på rad, Lego bak disken."],
 ["<b>Om oss</b> (omoss-01 til 13)","16.11.2026","25","Historien i kapitler: kverna, steinen, nattskiftet, hendene, markedet, fjorden, glasset på bordet."],
 ["<b>Harpreet Bansal Trio</b>","16.3.2026","3","Kake med smør på et fat. Kilden er ukjent."]]);
const G=[["ft-gjengen","Lego og Barbora ved boden med Nøttanrop-skiltet.","Folk"],["ft-glass-kake","Et glass Mandelykke på kraftpapir mellom kaker.","Produkt i bruk"],
 ["ft-tre-glass-jul","Tre glass i julelys.","Produkt"],["ft-kvern","Nøttesmør som går rundt i kverna.","Prosess"],["ft-stein","Steinen som maler nøttene.","Prosess"],
 ["ft-hender","Lego med hansker og forkle i arbeid.","Hender"],["ft-bod-jul","Lego bak disken på julemarkedet.","Folk"],["ft-tulipan","Et glass Sunntella med tulipaner på et bord ute.","Produkt i bruk"],
 ["ft-marked-glass","Glass på rutete duk med blomster.","Marked"],["ft-fjord","Utsikt over fjorden en solfylt dag.","Sted"]];
g("s9-galleri").innerHTML=G.map(x=>`<figure><img src="img/${x[0]}.webp" alt="${x[1]}" loading="lazy"><figcaption>${x[2]}</figcaption></figure>`).join("");
const F='<span class="st f">forslag</span>',B='<span class="st b">bestemt</span>';
g("s9-type-tab").innerHTML=tr([
 ["<b>Produkt</b>","Glasset alene eller i bruk","På tre, lin eller kraftpapir i naturlig lys, aldri hvit boks. Riktig etikett: de nye fra v8.","Produktsider, presse, forhandlere"],
 ["<b>Hender og prosess</b>","Kverna, steinen, fylling, merking","Tett på, tekstur, hender i arbeid. Stedet nevnes ikke.","Om oss, produktsidenes prosess-del, Instagram"],
 ["<b>Folk og marked</b>","Boden, kunder, Lego og Barbora","Ekte øyeblikk, ikke oppstilt. Kan få risograf-behandling.","Om oss, nyhetsbrev, kampanjer"],
 ["<b>Steder</b>","Oslofjorden, frokostbordet","Lyset og tiden på døgnet, gjerne samme time som glasset eier.","Fjordnotater, bakgrunner"]].map(r=>[...r.slice(0,3),r[3]]));
const FUNN=[
 ["To bilder står i hvit fotoboks.","omoss-02-gaven-2 og omoss-03-knekken-2. Det bryter regelen om aldri sterilt hvitt."],
 ["Alle bildene viser de gamle etikettene.","Når v8-etikettene trykkes, må glassene fotograferes på nytt."],
 ["En alt-tekst på nettsiden nevner produksjonsstedet ved navn.","Toppbildet på produktsiden (nan-hero-produkter-kiosken-2x). Bør rettes ved neste publisering."],
 ["Filnavnene sier ikke hva bildet viser.","nottanrop-1-8, kakepiknikk-13. Se 9.9."],
 ["Ingen av de 61 fotoene har alt-tekst i biblioteket.","Den kan være satt der bildet brukes på siden. Det har vi ikke sjekket."],
 ["Mange bilder fra nettsidemalen ligger fortsatt i biblioteket.","Smultringer og modeller som ikke er våre. Se spørsmål 6."]];
g("s9-funn-liste").innerHTML=FUNN.map(f=>`<li><div>${f[0]}<small>${f[1]}</small></div></li>`).join("");
const SJ=["Hvert glass med ny etikett, alene, på tre eller lin, i naturlig lys","Skjeen i glasset, tett på, én per smak, så teksturen synes","Hender som fyller, merker og forsegler","Kverna og steinen i arbeid","Lokket med batch og best før, og forseglingen som brytes",
 "En onsdag morgen: frokostbordet med glasset, hender og hverdagsrot","Hver smak i sin time på døgnet (kapittel 1 og produktsidene)","Gaveesken åpnet og lukket","Boden med de nye etikettene","Lego og Barbora sammen, i arbeid"];
g("s9-liste").innerHTML=SJ.map(s=>`<li><label><input type="checkbox"> ${s}</label></li>`).join("");
const tell=()=>{const n=g("s9-liste").querySelectorAll("input:checked").length;g("s9-teller").textContent=n===SJ.length?`Alle ${n} tatt.`:`${n} av ${SJ.length} tatt`;};
g("s9-liste").addEventListener("change",tell);tell();
}
