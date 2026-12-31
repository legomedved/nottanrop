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
 ["Folk gjør noe.","Ansikter er velkomne. Barn bare med foreldrenes ja (spørsmål 3 i 9.11)."]];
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
/* 9.3 Trykkplaten. Farger fra tokens (kapittel 5) og 7.4. */
g("s9-tp-fam").innerHTML=tr([
 ["<b>Til</b>","Livet: hender, bord, marked","Glasset: produktside, presse, forhandlere"],
 ["<b>Lys</b>","Mykt dagslys fra siden","Hard sol fra øvre venstre"],
 ["<b>Bakgrunn</b>","Tre, lin, kraftpapir","Matt farget kartong, to farger"],
 ["<b>Skarphet</b>","Gjerne myk bakgrunn","Alt skarpt, f/5,6–8"],
 ["<b>Vinkel</b>","Hånd- eller bordhøyde","Rett forfra i etiketthøyde, eller rett ovenfra"],
 ["<b>Rekvisitter</b>","Det som var der","Bare det som er i glasset, pluss én ting fra 60-tallet"]]);
const TPR=[["To blekk og papir.","Vegg i smakens lyse trinn, bord i en partnerfarge, en sol av farget kartong. Som en risograf med to trommer. Aldri flere enn tre flater."],
 ["Sola er papir.","Sirkelen på veggen er samme sol som i fjordtegningene. Den binder foto og tegning uten filter."],
 ["Hard sol fra øvre venstre.","Direkte sol gjennom et vindu. Skyggen faller ned til høyre og er en del av bildet. Ingen blits (9.2)."],
 ["Alt skarpt.","Blendertall f/5,6–8, 50–100 mm. 60-tallets trykk hadde ikke uskarp bakgrunn."],
 ["Rett forfra eller rett ovenfra.","Rett forfra i etiketthøyde, som en plakat. Eller rett ovenfra som flatlegg. Ingen skrå vinkler."],
 ["Sanne rekvisitter.","Bare ingredienser som er i glasset. Pluss én ting fra 60-tallet: emaljert skje, teak, glasert steintøy."],
 ["Matt, ikke blankt.","Kartong, ikke stoff eller plast. Matt papir har samme tørre flate som risoblekk."]];
g("s9-tp-regler").innerHTML=TPR.map(r=>`<li><div>${r[0]}<small>${r[1]}</small></div></li>`).join("");
g("s9-tp-lys").innerHTML=`<svg viewBox="0 0 360 250" role="img" aria-label="Lysskisse ovenfra: vindu øverst til venstre, sola faller skrått inn, glasset i midten, skyggen ned til høyre, kameraet foran glasset.">
<rect x="0" y="0" width="360" height="250" rx="10" fill="#F5E0C6"/>
<rect x="20" y="40" width="320" height="16" fill="#FFE4D4" stroke="#1B1108" stroke-width="2"/><text x="330" y="34" text-anchor="end" font-family="DM Mono,monospace" font-size="11" fill="#5A3A1C">vegg</text>
<rect x="20" y="56" width="320" height="150" fill="#BEE6DB" stroke="#1B1108" stroke-width="2"/><text x="324" y="198" text-anchor="end" font-family="DM Mono,monospace" font-size="11" fill="#5A3A1C">bord</text>
<rect x="4" y="4" width="70" height="20" fill="#FBF7F3" stroke="#1B1108" stroke-width="2" transform="rotate(-35 40 14)"/><text x="4" y="70" font-family="DM Mono,monospace" font-size="11" fill="#5A3A1C">vindu</text>
<g stroke="#FF7A2A" stroke-width="3" stroke-linecap="round"><line x1="58" y1="26" x2="150" y2="104"/><line x1="40" y1="44" x2="132" y2="122"/><line x1="76" y1="10" x2="168" y2="88"/></g>
<path d="M180 122 L262 182 L272 168 L196 106 Z" fill="#1B1108" opacity=".28"/>
<circle cx="180" cy="114" r="20" fill="#efe6da" stroke="#1B1108" stroke-width="2.5"/><circle cx="180" cy="114" r="8" fill="#e0661c"/>
<circle cx="250" cy="48" r="12" fill="#FF7A2A" stroke="#1B1108" stroke-width="2"/><text x="150" y="30" font-family="DM Mono,monospace" font-size="10" fill="#5A3A1C">papirsol på veggen</text>
<rect x="160" y="216" width="40" height="24" rx="4" fill="#5A3A1C"/><circle cx="180" cy="216" r="8" fill="#1B1108" stroke="#FBF7F3" stroke-width="2"/><text x="208" y="234" font-family="DM Mono,monospace" font-size="11" fill="#5A3A1C">kamera, etiketthøyde</text>
<text x="276" y="160" font-family="DM Mono,monospace" font-size="11" fill="#5A3A1C">skygge</text>
</svg>`;
const mixh=(h,p)=>"#"+[1,3,5].map(i=>Math.floor(parseInt(h.substr(i,2),16)*(1-p)+255*p).toString(16).padStart(2,"0")).join("");
const dk=(h,f)=>"#"+[1,3,5].map(i=>Math.floor(parseInt(h.substr(i,2),16)*f).toString(16).padStart(2,"0")).join("");
const SETT=[
 ["Mandelykke","#e0661c","#FFE4D4","#BEE6DB","#FF7A2A","mandler, hele og knekte"],
 ["Sunntella","#d23a2c","#F9D8D5","#C49A6C","#E23C2E","det som står på etiketten"],
 ["Cashewdrøm","#4f8f80","#BEE6DB","#F5E0C6","#FFA169","cashew"],
 ["Cashewdrøm jordbær","#c8385a","#F9DAE1","#E4EBD4","#E2506E","cashew, jordbær"],
 ["Cashewdrøm matcha","#5f8a1f","#E4EBD4","#F5E0C6","#7FA233","cashew, matchapulver"],
 ["Pistasjel","#7f8f2c","#F0F1E1","#C49A6C","#B8BE6E","pistasj"],
 ["Chillimangaro","#d9841a","#FFEED3","#EA766C","#FFB02E","mango, chili"],
 ["Solbær","#7a2e68","#E3D3DF","#CDD29A","#A26D95","solbær"],
 ["Kastanjetta","#9a4a2c",mixh("#9a4a2c",.79).toUpperCase(),"#BEE6DB","#C49A6C","kastanjer"],
 ["Hjernetrim","#2f4b6e",mixh("#2f4b6e",.79).toUpperCase(),"#FFE4D4","#FF7A2A","det som står på etiketten"]];
const kode=h=>`<b class="mono" data-copy="${h}" style="cursor:copy">${h}</b>`;
g("s9-tp-sett").innerHTML=SETT.map(s=>`<figure><svg viewBox="0 0 240 200" role="img" aria-label="Skisse av settet for ${s[0]}.">
<rect width="240" height="122" fill="${s[2]}"/><rect y="122" width="240" height="78" fill="${s[3]}"/><circle cx="78" cy="58" r="34" fill="${s[4]}"/>
<path d="M132 168 L196 196 L240 196 L240 182 L170 150 Z" fill="${dk(s[3],.72)}" opacity=".55"/><path d="M150 122 L182 108 L240 108 L240 122 Z" fill="${dk(s[2],.8)}" opacity=".35"/>
<rect x="100" y="86" width="56" height="84" rx="9" fill="#efe6da" stroke="#1B1108" stroke-width="2"/><rect x="96" y="78" width="64" height="14" rx="3" fill="#5A3A1C" stroke="#1B1108" stroke-width="2"/>
<rect x="100" y="110" width="56" height="40" fill="${s[1]}" stroke="#1B1108" stroke-width="2"/><rect x="110" y="122" width="36" height="9" rx="2" fill="#FBF7F3"/>
<g fill="#C49A6C" stroke="#1B1108" stroke-width="1.5"><circle cx="70" cy="176" r="5"/><circle cx="58" cy="182" r="4"/><circle cx="84" cy="184" r="4.5"/></g></svg>
<figcaption><b>${s[0]}</b><span>vegg ${kode(s[2])}</span><span>bord ${kode(s[3])}</span><span>sol ${kode(s[4])}</span><span>rekvisitt: ${s[5]}</span></figcaption></figure>`).join("");
const NAVN={"#FFE4D4":"Fersken (oransje lys)","#BEE6DB":"Aqua","#FF7A2A":"Oransje","#F9D8D5":"Rosa (rød lys)","#C49A6C":"Kamel","#E23C2E":"Rød","#F5E0C6":"Mandel","#FFA169":"Aprikos","#F9DAE1":"Jordbær lys","#E4EBD4":"Matcha lys","#E2506E":"Jordbær","#7FA233":"Matcha","#F0F1E1":"Pistasj lys","#B8BE6E":"Pistasj","#FFEED3":"Mango lys","#EA766C":"Korall (rød middels)","#FFB02E":"Mango","#E3D3DF":"Solbær lys","#CDD29A":"Pistasj middels","#A26D95":"Solbær middels","#E9D8D2":"Kastanje lys (regnet ut)","#D3D9E0":"Hjernetrim lys (regnet ut)"};
const K={};SETT.forEach(s=>[[2,"vegg"],[3,"bord"],[4,"sol"]].forEach(([i,r])=>{const h=s[i];(K[h]??={r:new Set,s:[]}).r.add(r);K[h].s.push(s[0]);}));
g("s9-tp-kartong").innerHTML=Object.entries(K).sort((a,b)=>b[1].s.length-a[1].s.length).map(([h,v])=>`<tr><td><span class="g9-prove" style="background:${h}"></span> ${NAVN[h]||h}</td><td>${kode(h)}</td><td>${[...v.r].join(", ")}</td><td>${v.s.join(", ")}</td></tr>`).join("");
const TPB=["Helten: rett forfra i etiketthøyde, sola bak, skyggen ned til høyre","Flatlegg rett ovenfra: glasset åpent, ingrediensene rundt","Skjeen løftet av glasset, tett på, så teksturen synes","Lokket og etiketten i detalj","Bred versjon med luft til tekst, til nyhetsbrev og presse"];
g("s9-tp-bilder").innerHTML=TPB.map(s=>`<li><label><input type="checkbox"> ${s}</label></li>`).join("");
const tpt=()=>{const n=g("s9-tp-bilder").querySelectorAll("input:checked").length;g("s9-tp-teller").textContent=`${n} av ${TPB.length} for denne smaken · 50 bilder for alle ti`;};
g("s9-tp-bilder").addEventListener("change",tpt);tpt();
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
 ["Filnavnene sier ikke hva bildet viser.","nottanrop-1-8, kakepiknikk-13. Se 9.10."],
 ["Ingen av de 61 fotoene har alt-tekst i biblioteket.","Den kan være satt der bildet brukes på siden. Det har vi ikke sjekket."],
 ["Mange bilder fra nettsidemalen ligger fortsatt i biblioteket.","Smultringer og modeller som ikke er våre. Se spørsmål 6."]];
g("s9-funn-liste").innerHTML=FUNN.map(f=>`<li><div>${f[0]}<small>${f[1]}</small></div></li>`).join("");
const SJ=["Hvert glass med ny etikett, alene, på tre eller lin, i naturlig lys","Skjeen i glasset, tett på, én per smak, så teksturen synes","Hender som fyller, merker og forsegler","Kverna og steinen i arbeid","Lokket med batch og best før, og forseglingen som brytes",
 "En onsdag morgen: frokostbordet med glasset, hender og hverdagsrot","Hver smak i sin time på døgnet (kapittel 1 og produktsidene)","Gaveesken åpnet og lukket","Boden med de nye etikettene","Lego og Barbora sammen, i arbeid"];
g("s9-liste").innerHTML=SJ.map(s=>`<li><label><input type="checkbox"> ${s}</label></li>`).join("");
const tell=()=>{const n=g("s9-liste").querySelectorAll("input:checked").length;g("s9-teller").textContent=n===SJ.length?`Alle ${n} tatt.`:`${n} av ${SJ.length} tatt`;};
g("s9-liste").addEventListener("change",tell);tell();
}
