{
/* Kapittel 8 · Illustrasjon og Helt Nøtta. Kilder: kunstretningen for Nøttanrop (punkt 5 og 11), produktuniverset 2.12.2026, filmen for Nøtteverden, etiketter-v8 (etiketter.js, lokk.js, gave.js). Lest 18.12.2026. */
const g=id=>document.getElementById(id);
const tr=r=>r.map(c=>`<tr>${c.map(x=>`<td>${x}</td>`).join("")}</tr>`).join("");
const B='<span class="st b">bestemt</span>',F='<span class="st f">forslag</span>',A='<span class="st a">åpent</span>';
g("s8-del-tab").innerHTML=tr([
 ["<b>Kroppen</b>","Oransje ekorn med nokså ekte anatomi. Ikke en tegneseriebaby.",B],
 ["<b>Ansiktet</b>","Mandelformede øyne med tunge lokk, lang voksen snute, øredusker. Referanse: s7myK7Ql8e.",B],
 ["<b>Kappen</b>","Bare logoens farger: rød, oransje, brun og krem. I bildene som striper i den rekkefølgen.",B],
 ["<b>Brystmerket</b>","En nøtt med sirene, som mandelalarmen i logoen.",B],
 ["<b>Nøtteknekkeren</b>","Oransje, fra bruktbutikken. Verktøyet hans: han knekker problemet og gjør det til et frø. Står i beltet på telefonbildet. Bør være med der han handler.",B+" · "+F+" hvor den vises"],
 ["<b>Beltet</b>","Brunt, med merket foran. Står i alle tre bildene, men er ikke skrevet ned som regel.",F+" lest av bildene"],
 ["<b>Masken</b>","Ingen.",B]]);
g("s8-dose-tab").innerHTML=tr([
 ["<b>Glasset</b>","På telefonkortet i skjøten, ikke på fronten. Fronten er for navn, betegnelse, vekt og bilde.",B+" «squirrel should be on all jars»"],
 ["<b>Lokket og gaveesken</b>","Med telefonen. På gaveesken er han navnet: «Helt Nøtta er gaven».",B],
 ["<b>Nøtteverden</b>","Bor i toppbildet for godt og flyr av og til langs en rute.",B+" «he serves the world»"],
 ["<b>Produktsidene</b>","Sparsomt, som en liten opptreden: et kappehjørne i vinduet, eller ham med pakken langt ute over fjorden. Aldri hovedmotivet.",B+" at han kan være der · "+F+" hvor stor"],
 ["<b>Forsiden</b>","Toppbildet: henger i en grein over Oslofjorden i skumring.",B+" retningen"],
 ["<b>404, nyhetsbrev, tom handlekurv, bunnen av siden, kampanjer</b>","Signaturøyeblikk der noen trenger hjelp eller et svar.",F],
 ["<b>Barneting, leker, maskot-drakt</b>","Nei. Han snakker ikke til barn.",B]]);
g("s8-bib-tab").innerHTML=tr([
 ["Figurark","vQGX7Vca47","–"],["Stilreferanser","oviT3IO829, gOhKvwtSXO","–"],
 ["Henger med glass","LwIbTwqswO (forstørret CqY8fFiEEy)","YMg3Ye2WeC"],["Flyr","fHno4a1CDY (forstørret 8a3MoflIrU)","rgBFrO9xtc"],
 ["Står","fHn8uvACDY","SyvrJ9rUb8"],["Telefonen","1lXqhKfr4r","fHntpOSCDY"],["Flyr med pakke","1lXqvjQr4r","UPaLbD3wny"],
 ["Sitter og spiser en nøtt","SyvjH44Ub8","SyvjqpDUb8"],["Toppbilde v2 på nettsiden: ekte glass, merket i logoform (gjeldende)","MBytQSODCm","rgo7R33xtc"],
 ["Toppbilde v1: ansiktsreferansen, henger, ser mot venstre","s7myK7Ql8e","N25zOUl6D9"],["Vinterlandskap, forsiden","rgBKalYxtc","VXO8zvuMMU"],
 ["Julefergen","KLdS9Dhkqp","xS8JZZCjfW"],["Fjorden i skumring, bakgrunn","w4fxgZM7EI (forstørret 9ZqU4GLNYZ)","–"]].map(r=>[r[0],`<code>${r[1]}</code>`,`<code>${r[2]}</code>`]));
for(const id of ["s8-stil","s8-neg"]){const e=g(id);e.dataset.copy=e.textContent;}
const SJ=["Laget fra figurarket og ansiktsreferansen, ikke fra tekst alene","Voksent ansikt: tunge lokk, lang snute, øredusker","Ingen maske, ingen tenner i et flir, ingen store blanke øyne",
 "Kappen bare i rød, oransje, brun og krem","Brystmerket ligner mandelalarmen","Han flyr, henger eller hopper, og ser ovenfra","Ingen AI-bokstaver igjen. Ekte logo der det trengs",
 "Lys fra øvre venstre, skygger ned mot høyre (7.3)","På en produktside: liten, aldri hovedmotivet","Alt-tekst på norsk, én setning, som sier hva han gjør","ID-en skrevet inn i biblioteket"];
g("s8-liste").innerHTML=SJ.map(s=>`<li><label><input type="checkbox"> ${s}</label></li>`).join("");
const tell=()=>{const n=g("s8-liste").querySelectorAll("input:checked").length;g("s8-teller").textContent=n===SJ.length?`Alle ${n} krysset av. Klar.`:`${n} av ${SJ.length} krysset av`;};
g("s8-liste").addEventListener("change",tell);tell();
}
