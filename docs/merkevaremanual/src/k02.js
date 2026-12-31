{
/* Kapittel 2 · Ideen. Ordlydene er våre forslag fra 18.12.2026. Hvert «ja» i prøvene finnes i dag (etiketter v8, produkter.js, nettsiden). */
const g=id=>document.getElementById(id);
/* [bokstav, ordlyd, merknad, valgt] */
const ALT=[["A","Ren først. Så et glimt.","Kort og presis om rekkefølgen. Brukes nå som arbeidsmåten under regelen.",0],
 ["B","Sant på glasset. Et smil på kjøpet.","Varmere og lengre. Rekkefølgen ligger i «på kjøpet». Lego heller mot denne.",1],
 ["C","Redder dagen, uten tull.","Bygger på historien og Mandelykke-taglinen. Sterk, men sier mindre om rekkefølgen.",0]];
g("s2-alt").innerHTML=ALT.map(a=>`<div${a[3]?' class="valgt"':""}><span class="mono">${a[0]}${a[3]?" · Lego heller hit":""}</span><b>${a[1]}</b><p>${a[2]}</p></div>`).join("");
/* [hva, hvor, [nei-etikett, tekst, hvorfor], [ja-tekst, kilde], [nei-etikett, tekst, hvorfor]], q = sitat */
const P=[["Betegnelsen","kapittel 10.2",["bare sant","«Mandelsmør.»","Sant, men ingen grunn til å huske det."],["«100% mandelsmør, 0% tull.»","Står på Mandelykke i dag."],["smilet alene","«0% tull!»","Sier ikke hva som er i glasset."]],
 ["Fronten på glasset","kapittel 12",["bare sant","Navn og vekt på hvit flate.","Ryddig, men kunne vært hvem som helst."],["Navn, betegnelse og vekt leder. Oslofjorden bærer bildet. Ett poststempel i hjørnet.","Slik v8-etikettene er bygd."],["smilet først","Helt Nøtta, klistremerker og stempler foran navnet.","Hun ser ikke hva det er på halvannen meter."]],
 ["Telefonen","kapittel 10.4",["bare sant","«Kundeservice: 929 70 305»","Nyttig, men ingen husker det."],["«Ved nøtt-nød – ring oss: 929 70 305»","Står på hvert glass. Lego svarer."],["smilet alene","«Ved nøtt-nød – du vet hva du skal gjøre.»","Spøken uten det den lover."]],
 ["Skriften","kapittel 6",["bare sant","Alt i DM Sans.","Lesbart, men uten stemme."],["Navnet i Recoleta, teksten i DM Sans, beskjeden i DM Mono.","Slik etikettene og nettsiden står."],["smil der det skal stoles på","Ingredienslisten i Recoleta.","Pyntet der hun skal lese nøye."]]];
g("s2-prove").innerHTML=P.map((p,i)=>`<div class="id-prove"><span class="mono">Prøve ${i+1} · ${p[1]}</span><h3>${p[0]}</h3><div class="id-rad">
 <div class="nei"><span class="mono">nei · ${p[2][0]}</span><p>${p[2][1]}</p><small>${p[2][2]}</small></div>
 <div class="ja"><span class="mono">ja</span><p>${p[3][0]}</p><small>${p[3][1]}</small></div>
 <div class="nei"><span class="mono">nei · ${p[4][0]}</span><p>${p[4][1]}</p><small>${p[4][2]}</small></div></div></div>`).join("");
}
