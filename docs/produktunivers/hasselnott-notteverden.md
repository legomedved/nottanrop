# Nøtteverden: Hasselnøtt — the Reus story, and fixes

3 December 2026. Lego (3 Dec): "Let's use the story where it matters more." Not Sunntella copy (our hazelnuts are
from Turkey); it goes on hazel's own page, the **Hasselnøtt** item in the Nøtteverden collection
(`69b2b67f92addfb05415c06f`, item `69b50a05632165a5703cef26`, slug `hasselnott`), which Sunntella links to.
Nothing here is in the CMS yet. Lego approves the wording first.

Every fact below comes from a page that was opened and read; the key quotes were re-checked by hand.

## 1. New paragraph for `historie` (after the Stone Age / Turkey paragraph)

> **Da vinen døde i Reus.** Byen Reus i Catalonia levde av vin og brennevin. På 1700-tallet ble brennevinsprisene
> satt der, i Paris og i London. Tidlig på 1860-tallet ødela meldugg vinhøstene, og bøndene begynte å bytte ut
> vinstokkene med hassel. Ti år senere snudde det: vinlusa hadde ødelagt vinmarkene i Frankrike, katalansk vin ble
> dyr, og vinstokkene kom tilbake. I 1890 nådde vinlusa Tarragona, og 111 000 hektar vinmark gikk tapt. I Reus tok
> hasselen over. Byens vinstasjon, bygget rundt 1905, har druer, oliven og hasselnøtter på fasaden. Hasselnøttene
> derfra har egen opprinnelsesbeskyttelse i dag, men tørken tok over en tredjedel av hasselåkrene rundt byen på ett år.

| Claim | Source (read) |
|---|---|
| Reus a price-setting centre for brandy, with Paris and London; 1700s context | ca.wikipedia «Reus»: «D'aquest darrer [l'aiguardent] era el primer centre de cotització, i els altres eren París i Londres, d'on la dita de "Reus, París i Londres"» |
| Early 1860s, mildew (oïdium) ruins harvests; vines replaced by hazel; Reus meeting 1862 | Enciclopèdia Catalana, «La plaga de la fil·loxera»: «als primers anys de la dècada dels seixanta, al Camp de Tarragona es començaren a arrencar ceps, que eren substituïts per avellaners» |
| 1870s: French vineyards hit by phylloxera, Catalan wine sold at high prices, mass replanting (30,000 ha in Tarragona in ten years) | same page: «facilitava l'exportació a elevats preus dels vins catalans … a la província de Tarragona se'n plantaren 30 000 ha en deu anys» |
| 1890 phylloxera in the Camp de Tarragona; 111,000 ha lost in Tarragona province | same page: «el 1890 al Camp de Tarragona» · «111 000 a la de Tarragona» |
| In Reus hazel took over | ca.wikipedia «Reus»: «El 1895 va aparèixer al terme la fil·loxera que va matar les vinyes i va donar pas al cultiu majoritari de l'avellana»; en.wikipedia «Reus» agrees |
| The wine station (Estació Enològica, c. 1905) with grapes, olives and hazelnuts on the façade | Diari de Tarragona, 28 Aug 2022: «levantado hacia 1905 tras la crisis de la filoxera» · «racimos de uvas, olivos o avellanas en la fachada» |
| Protected origin (DOP Avellana de Reus, 1997) | ca.wikipedia «Avellaner» / «Avellana de Reus» (official DOP site blocked by the proxy: unverified there) |
| Drought: Baix Camp hazel 4,651 ha (2022) → 2,923 ha (2023), −37 % | Diari de Tarragona, 22 Apr 2026 |
| "vinlusa" as the Norwegian word | SNL uses «vinlusen phylloxera» |

Sources line for the page (added to the `fun-facts` source list): Enciclopèdia Catalana · Viquipèdia: Reus ·
Diari de Tarragona (2022, 2026).

Notes: the olives on the façade may be where "olive and hazel" in Lego's memory comes from **[inference]**. No source
says olives replaced the vines (hazel now pushes olives out: Enciclopèdia Catalana, «avellaner»), and none explains
the soil. The phylloxera date differs by place (1890 the comarca, 1892 the province per es.wikipedia, 1895 Reus); the
text says 1890 for Tarragona, as the encyclopedia does. Dropped: "the wine traders became hazelnut traders" (it came
from a search summary; the article doesn't say it).

## 2. Found on the same item, live now: breaks the house rules **[for Lego's yes]**

| Field | Now | Problem | Proposal |
|---|---|---|---|
| `metatekst` | «… grunnlaget for Sunntella og det sunneste alternativet til Nutella.» | names a competitor; a health claim | «Alt om hasselnøtten: en ekte botanisk nøtt, og hjertet i Sunntella.» |
| `fun-fact` | «Nutella bruker omtrent 25% av verdens samlede hasselnøttproduksjon …» | names a competitor; no source | «I Reus i Catalonia tok hasselen over vinmarkene da vinlusa kom i 1890-årene.» |
| `beskrivelse-norsk`, last paragraph | «… så får kakaoen og en mørk, karamellaktig kokossukker gjøre resten.» | wrong: Sunntella has cane sugar, not coconut sugar | «… så får litt rørsukker, kakaoen og en klype salt gjøre resten.» |
| Turkey's share | `historie` «over halvparten», `beskrivelse-norsk` «omtrent sju av ti», `topprodusenter` «ca. 70%» | three different figures on one page | settle on one, from the source the Sunntella draft uses (USDA/FAO) |

## 3. Weak spots, researched further (4 Dec)

Lego: "You will research more on the story, of course." What the reachable sources add. The official DOP site, the
Generalitat, BOE and EUR-Lex were not readable from here (blocked by the proxy, or a bot challenge on EUR-Lex), so
everything below is encyclopaedic, not primary.

| Weak spot | What I found | Source (read) |
|---|---|---|
| Olives and hazel | Lego's memory fits today's landscape, not the 1890s: in the Baix Camp hazel is the first crop and olive the second (17 % of the farmed land). Olive spread mainly in the 20th century, mostly in the coastal and southern villages, and is now shrinking. Before the 1700s the plain grew grain, vines and olives. No source says olives replaced the vines after phylloxera. | ca.wikipedia «Baix Camp»: «El segon conreu en importància és l'oliver, que ocupa el 17% … L'oliver es va estendre molt al llarg del segle xx» · «Fins al segle xviii dominaven els conreus de cereals, juntament amb la vinya i l'olivera» |
| "Hazel took over": how fast | Slowly. Hazel was first grown inland; from the mid-1800s it spread onto the plain, "often replacing the vine". The 1862 Reus assembly recommended it because of oïdium; phylloxera "finished imposing the change". Share of farmed land: 16 % in 1900, over 30 % in 1963, almost 50 % now. "In a hundred and fifty years" the Baix Camp went from vine to hazel. | ca.wikipedia «Baix Camp»: «L'arribada de la fil·loxera va acabar d'imposar el canvi … En cent cinquanta anys el camp del Baix Camp va passar del predomini de la vinya al predomini de l'avellaner» · «El 1900 l'avellaner ocupava el 16% … el 1963 n'era més del 30% i actualment gairebé el 50%» |
| The phylloxera date | The sources give different years for different places: 1890 the Camp de Tarragona (Enciclopèdia Catalana), 1892 the province (es.wikipedia, earlier), 1893 the Priorat and the Conca de Barberà, 1899 the Terra Alta (ca.wikipedia «Fil·loxera»), 1895 Reus itself (ca.wikipedia «Reus»). It came in the 1890s, place by place. | as named |
| The soil | Nothing found that ties the soil to hazel. The plain is covered with material washed down from the mountains around it (Quaternary deposits). Too thin to use. | ca.wikipedia «Baix Camp» |
| The DOP | The two Wikipedia articles on Avellana de Reus confirm the DOP, its five varieties (negreta, paueteta, gironella, morella, culplana) and six comarques, with the regulator in Reus. Neither gives the year; "1997" rests on one Wikipedia line only. The live text gives no year, so nothing to fix. | ca/es.wikipedia «Avellana de Reus» |
| A detail worth having | The Baix Camp's coat of arms is a hazel tree, approved 16 December 1994. | ca.wikipedia «Baix Camp»: «L'escut oficial del Baix Camp té blasonament amb … un avellaner de sinople … aprovat el 16 de desembre de 1994» |

Proposals for the live `historie` paragraph **[for Lego's yes; not changed]**:

1. "I 1890 nådde vinlusa Tarragona" → «På 1890-tallet nådde vinlusa Tarragona». One source says 1890, others say later
   for nearby places; the decade is true everywhere.
2. "I Reus tok hasselen over." → «Rundt Reus tok hasselen over, sakte: i 1900 vokste den på en sjettedel av jorda, i dag
   på nesten halvparten.» It is truer, and the numbers tell the story.
3. Optional, for olives: «I dag er hassel og oliven de to store trærne på sletta rundt Reus.» This is where "olive and
   hazel" belongs, if Lego wants it.

Not used: «80 % of Spain's hazelnuts are exported from Reus» (the Baix Camp article says it without a source).
