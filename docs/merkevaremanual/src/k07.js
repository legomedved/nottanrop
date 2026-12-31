{
/* Kapittel 7 · Grafisk system. Kilder: kunstretningen (kodeksen) for Nøttanrop, art/etiketter-v8/etiketter.js, src/nottekart.css og .js, docs/overlevering-kart.md, README.md. Lest 18.12.2026. */
const g=id=>document.getElementById(id);
const tr=(rows)=>rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join("")}</tr>`).join("");
const F={b:'<span class="st b">bestemt</span>',f:'<span class="st f">forslag</span>',a:'<span class="st a">åpent</span>'};

/* 7.2 trykkstabelen: en liten fjord i skumring, bygd lag for lag */
const P={hei:"M0 150 C60 128 120 124 180 144 C222 158 252 178 284 198 L0 198 Z",
 oy:"M330 198 C356 180 398 172 440 182 C468 189 488 194 504 198 Z",
 strand:"M350 340 C384 300 436 280 498 276 C540 274 580 283 600 290 L600 340 Z",
 seil:"M226 236 L226 206 L246 232 Z M214 238 L254 238 L248 246 L220 246 Z"};
const NS="http://www.w3.org/2000/svg";
g("s7-svg").innerHTML=`<defs>
 <linearGradient id="s7-himmel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A26D95"/><stop offset=".35" stop-color="#EA766C"/><stop offset=".8" stop-color="#FFA169"/></linearGradient>
 <filter id="s7-korn"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .4  0 0 0 0 .3  0 0 0 0 .2  0 0 0 .5 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
 <pattern id="s7-raster" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="3.5" cy="3.5" r="1.7" fill="#1B1108"/></pattern>
 <clipPath id="s7-skygge"><path d="${P.hei}"/><path d="${P.strand}"/></clipPath>
</defs>
<g data-lag="0"><rect width="600" height="340" fill="#FBF7F3"/></g>
<g data-lag="1"><rect width="600" height="198" fill="url(#s7-himmel)" opacity=".85"/><circle cx="118" cy="78" r="28" fill="#FFE4D4"/><rect width="600" height="198" fill="#FBF7F3" filter="url(#s7-korn)" opacity=".9" style="mix-blend-mode:multiply"/></g>
<g data-lag="2" class="g7-plate"><rect y="198" width="600" height="142" fill="#BEE6DB"/><path d="${P.hei}" fill="#7FA233"/><path d="${P.oy}" fill="#B8BE6E"/><path d="${P.strand}" fill="#C49A6C"/><path d="${P.seil}" fill="#FBF7F3"/></g>
<g data-lag="3" fill="none" stroke="#1B1108" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round">
 <path d="${P.hei}"/><path d="${P.oy}" stroke-width="2.4"/><path d="${P.strand}"/><path d="${P.seil}" stroke-width="2.2"/>
 <path d="M300 222 C330 218 360 222 392 219 M60 262 C96 258 130 262 168 259 M440 236 C470 232 494 236 520 233" stroke-width="1.6"/>
 <g clip-path="url(#s7-skygge)" stroke="none"><rect x="150" y="120" width="140" height="80" fill="url(#s7-raster)" opacity=".55"/><rect x="520" y="270" width="90" height="80" fill="url(#s7-raster)" opacity=".55"/></g>
</g>
<g data-lag="4"><rect width="600" height="340" fill="#FBF7F3" filter="url(#s7-korn)" opacity=".55" style="mix-blend-mode:multiply"/></g>`;
const LAG=[["Papir","Krem #FBF7F3 eller mandel #F5E0C6. Aldri rent hvitt.",F.f],
 ["Lys","Kornet overgang, bare i himmel, lys og vann. Skumring som standard, morgen som variant.",F.b],
 ["Flate farger","Land, vann, ting, ekornets pels og kappe. Flatt, ingen airbrush.",F.f],
 ["Blekk","Penselkontur i mørkeste brun, aldri svart. Raster for skygge, bare på skyggesiden.",F.b+" brunt som mørkeste farge"],
 ["Trykkfeil","Korn over alt, alltid på. Én plate forskjøvet i én retning, aldri tilfeldig.",F.b+" kornet er alltid på"]];
g("s7-lag-tab").innerHTML=tr(LAG.map((l,i)=>[i+1,`<b>${l[0]}</b>`,l[1],l[2]]));
const svg=g("s7-svg"),av=new Set();
const tegn=()=>{svg.querySelectorAll("[data-lag]").forEach(e=>e.style.display=av.has(+e.dataset.lag)?"none":"");
 svg.querySelector(".g7-plate").setAttribute("transform",av.has(4)?"":"translate(3 2)");};
g("s7-knapper").innerHTML=LAG.map((l,i)=>`<button type="button" aria-pressed="true" data-i="${i}">${i+1} · ${l[0]}</button>`).join("");
g("s7-knapper").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const i=+b.dataset.i;
 av.has(i)?av.delete(i):av.add(i);b.setAttribute("aria-pressed",String(!av.has(i)));tegn();});
tegn();

/* 7.3 forskyvningene som står i koden */
g("s7-fors-tab").innerHTML=tr([
 ["Etiketten","Pillen: skygge i aksentfarge","+0,45 / +0,45 mm","etiketter.js"],
 ["Etiketten","Infokortet: rasterskygge bak kortet","+1,1 / +1,1 mm","etiketter.js"],
 ["Etiketten","Navnet: blekkskygge bak metallfargen","+2 % / +2 % av skriftstørrelsen","etiketter.js"],
 ["Globusen","Landplaten, forskjøvet mot blekket","+2,2 / +1,6 px","overlevering-kart.md"],
 ["Globusen","Det innfelte kartet av Oslofjorden","+1,6 / +1,2 px","nottekart.js"],
 ["Globusen","Valgt knapp: skygge i aksentfarge","+3 / +3 px","nottekart.css"],
 ["Ikonene","Fyllfargen mot streken","+1,5 / +1,5 px",F.f+" ikke tegnet ennå"]]);

/* 7.4 blekk */
const BL=[["#FBF7F3","Papir","krem"],["#F5E0C6","Papir","mandel"],["#1B1108","Nøkkelblekk","streker og raster"],["#5A3A1C","Brun","merkets mørke"],
 ["#FF7A2A","Oransje","pels, energi"],["#E23C2E","Rød","alarm, sirene, kappefôr"],["#BEE6DB","Aqua","fjorden"],["#7FA233","Matcha","skog, gress, øyer"],
 ["#B8BE6E","Pistasj","øyer langt unna"],["#C49A6C","Kamel","jord, svaberg, bark"]];
g("s7-blekk").innerHTML=BL.map(b=>`<button type="button" class="g7-farge" data-copy="${b[0]}" title="Kopier ${b[0]}"><i style="background:${b[0]}"></i><b>${b[1]}</b><small>${b[2]}</small><code>${b[0]}</code></button>`).join("");

/* 7.5 parametre */
g("s7-param-tab").innerHTML=tr([
 ["<b>Korn</b>","Monokromt, 6–10 % dekning, multiply, likt på alt i et sett","Fraktal støy (0,9 · 2 oktaver), alfa 0,22, lag 0,55, flis 30 mm, multiply","Flislagt i egen størrelse. Strukket korn ble skyete (rettet 26.11.)"],
 ["<b>Raster</b>","Runde prikker i 45°, 4–6 px ved 1080 px bredde, bare skyggesiden","Runde prikker i rett rutenett, 0,62 mm, opasitet 0,6","45° på skyggesiden"],
 ["<b>Forskyvning</b>","1–3 px ved 1080 px, én plate, én retning","0,45 mm og 1,1 mm, ned mot høyre","2,2 / 1,6 px, ned mot høyre"],
 ["<b>Kontur</b>","0,4–0,6 % av kortsiden, penselstrøk, innvendige linjer halvparten","0,25–0,32 mm på rammer og paneler","Nøkkelblekk #1B1108"],
 ["<b>Blekk</b>","Høyst 4 pluss papir","Blekk, aksent, metall pluss papir","Plate, nøkkel, aksent pluss papir"]]);

/* 7.7 ingrediensene i glassene i dag */
const ING=[["mandel","Mandel"],["hasselnott","Hasselnøtt"],["cashew","Cashew"],["kokos","Kokos"],["kakao","Kakao"],["pistasj","Pistasj"],
 ["matcha","Matcha"],["jordbaer","Jordbær"],["kastanje","Kastanje"],["valnott","Valnøtt"],["mango","Mango"],["solbaer","Solbær"]];
g("s7-ing").innerHTML=ING.map(i=>`<figure><img src="img/ing-${i[0]}.webp" alt="${i[1]}, tegnet i trykkstil" width="160" height="160" loading="lazy"><figcaption>${i[1]}</figcaption></figure>`).join("");

/* 7.8 verdi-ikoner, forslag fra kodeksen */
g("s7-ikon-tab").innerHTML=tr([
 ["Laget ved Oslofjorden","Kystlinjen med en sirene-prikk og en ferje. Vinterbro og Oslofjorden, ikke Nesodden (Lego 22.12.2026)."],
 ["Plantebasert","En nøtt med ett blad som spirer"],["Bare det du trenger","En skje med én nøtt"],
 ["Familiedrevet","Tre skjeer i ett glass, to store og én liten"],["Håndlaget","En hånd som dreier steinkverna"],
 ["Kvernet på stein","To kvernsteiner med en drypp"],["Få ingredienser","Et glass med en kort lapp, 2–4 prikker"]]);

/* 7.10 eksport */
g("s7-eks-tab").innerHTML=tr([
 ["Ikoner på nettsiden","SVG","viewBox 0 0 48 48, blekk som currentColor, med &lt;title&gt;"],
 ["Illustrasjoner på nettsiden","WebP, AVIF der det går","2× tetthet, høyst 200 kB per fil"],
 ["Canva","PNG, gjennomsiktig","2000 px langside"],
 ["Sosiale medier","PNG","1080 × 1440 (3:4) i appen, 1080 × 1350 (4:5) via planleggere"],
 ["Trykk","PDF/X eller TIFF, CMYK","300 dpi i ferdig størrelse. Raster laget for trykk, ikke skalert fra nett. Prøvetrykk før opplag."],
 ["Tekstil","Vektor og Pantone TCX","TCX for mandel og kamel er ikke bekreftet"]]);

/* 7.11 sjekkliste */
const SJ=["Ser trykt ut, ikke rendret: korn, raster og forskjøvet plate er der","Bare merkets blekk, høyst fire pluss papir","Blekket er mørkeste brun, ikke svart. Papiret er krem eller mandel, ikke hvitt",
 "Lyset fra øvre venstre, skygger og forskyvninger ned mot høyre","Voksent: ingen barnslige proporsjoner","Ingen AI-bokstaver igjen. Ekte logo brukt",
 "Produktets aksentfarge bare der produktet er","Tekst på eller ved bildet har nok kontrast (kapittel 5)","Alt-tekst skrevet på norsk","Eksportert og navngitt etter 7.10"];
g("s7-liste").innerHTML=SJ.map((s,i)=>`<li><label><input type="checkbox" data-i="${i}"> ${s}</label></li>`).join("");
const tell=()=>{const n=g("s7-liste").querySelectorAll("input:checked").length;g("s7-teller").textContent=n===SJ.length?"Alle "+n+" krysset av. Klar.":n+" av "+SJ.length+" krysset av";};
g("s7-liste").addEventListener("change",tell);tell();
}
