/* Nøttanrop · markedspresentasjon
   Tap or swipe forward. M = innhold, A = utstillingsmodus, F = fullskjerm.
   Product texts are copied from the Webflow CMS (Produkter), quiz texts from src/notter.json. */
(() => {
  "use strict";

  // ---- the jars (Webflow CMS "Produkter", Nov 2026) -------------------------------------------
  // world = [topp, midt, bunn, tekst] from the brand's product worlds
  const JARS = [
    { id: "mandelykke", navn: "Mandelykke", img: "art/stk-mandelykke.webp", world: ["#ffa169", "#ff7a2a", "#cc6121", "#fffcfb"],
      kort: "100% mandelsmør, 0% tull.",
      ingr: "Ristede mandler, salt",
      telling: "To ingredienser. Det er alt.",
      smak: "Ristet, rund og litt salt. Smaker mandel. Ikke mer, ikke mindre.",
      tre: "På grova før jobb. I smoothien etter trening. Rett fra skjeen når kvelden blir lang.",
      stein: "9 til 11 timer på stein, om natten, i en gammel iskiosk ved Oslofjorden. En klype salt, ingenting annet.",
      allergen: "Inneholder mandler." },
    { id: "sunntella", navn: "Sunntella", img: "art/stk-sunntella.webp", world: ["#ea766c", "#e23c2e", "#b43024", "#fffcfb"],
      kort: "Hasselnøtt pålegg uten drama.",
      ingr: "Hasselnøtter, kakao, rørsukker, salt",
      telling: "Ingen palmeolje, ingen melkepulver, ingen snarveier.",
      smak: "Mørk kakao først, så hasselnøtt som smaker hasselnøtt. Søt nok, aldri kvalm.",
      tre: "På vafler en søndag. I kakedeigen. Med en skje, stående ved kjøleskapet, når ingen ser.",
      stein: "Sunntella er den tålmodige: rundt 24 timer på stein, til hasselnøtt og kakao ikke lenger er to ting.",
      allergen: "Inneholder hasselnøtter." },
    { id: "cashewdrom", navn: "Cashewdrøm", img: "art/stk-cashewdrom.webp", world: ["#f2faf7", "#d1ede5", "#bee6db", "#394541"],
      kort: "Cashew-kokos pålegg som redder dagen.",
      ingr: "Cashewnøtter, kokosnøtt, rørsukker, salt",
      telling: "Fire ingredienser. Ingen palmeolje. Ingen E-stoffer. Bare nøtter.",
      smak: "Mykt, rundt og tropisk. Som en ferie du kan smøre på brødet.",
      tre: "På knekkebrød med banan. Over grøten. Til dessert, rett fra glasset, sent på kvelden.",
      stein: "Rundt 14 timer på stein med kokos, litt rørsukker og en klype salt. Kokosen gjør det mykt og tropisk. Tiden gjør det silkeaktig.",
      allergen: "Inneholder cashewnøtter." },
    { id: "jordbaer", navn: "Cashewdrøm med jordbær", img: "art/stk-jordbaer.webp", world: ["#eb849a", "#e2506e", "#b54058", "#fefafb"],
      kort: "Cashewdrøm, med sommer i.",
      ingr: "Tørristede cashewnøtter, kokos, frysetørkede jordbær (10 %), rørsukker, havsalt",
      telling: "Den rosa fargen er bæret, ikke fargestoff.",
      smak: "Først cashew og kokos, rundt og rolig. Så et lyst stikk av jordbær.",
      tre: "På vafler en lørdag. Over yoghurt med friske bær. Rett fra skjeen når du savner juli.",
      stein: "Rundt 14 timer på stein, som vanlig Cashewdrøm. Jordbærene går inn helt til slutt, så varmen ikke tar fra dem friskheten.",
      allergen: "Inneholder cashewnøtter. Kan inneholde spor av andre nøtter, peanøtter og sesam." },
    { id: "matcha", navn: "Cashewdrøm med matcha", img: "art/stk-matcha.webp", world: ["#e4ebd4", "#a5be70", "#7fa233", "#26310f"],
      kort: "Grønn te møter kokos.",
      ingr: "Tørristede cashewnøtter, kokos, rørsukker, matcha (2 %), havsalt",
      telling: "Der vanlig te trekkes og kastes, spiser du bladet.",
      smak: "Rund sødme fra cashew og kokos, så et tørt, grønt lag av te. Rolig, ikke bitter.",
      tre: "På surdeig om morgenen. I grøten. Rett fra skjeen i tre-tiden, når dagen trenger en pause.",
      stein: "Rundt 14 timer på stein, som vanlig Cashewdrøm. Matchaen kverner vi inn til slutt, så den grønne fargen og smaken holder seg.",
      allergen: "Inneholder cashewnøtter. Kan inneholde spor av andre nøtter, peanøtter og sesam. Matcha inneholder litt koffein." },
    { id: "pistasjel", navn: "Pistasjel", img: "art/stk-pistasjel.webp", world: ["#f0f1e1", "#cdd29a", "#b8be6e", "#373921"], snart: true,
      kort: "Pistasjkrem med sjel. Kommer snart.",
      ingr: "Planlagt, ikke endelig: pistasjnøtter (ca. 70 %), kakaosmør, rørsukker, jaggery, olivenolje, havsalt",
      telling: "Vi tester fortsatt. Når oppskriften sitter, kommer den her først.",
      smak: "Ristet pistasj først, så en mørk sødme fra jaggery og en grønn ettersmak av olivenolje.",
      tre: "På croissant en søndag. Over vaniljeis. Rett fra glasset, med lukket dør.",
      stein: "Steinkverna skal få tid, som med alt vi lager. Hvor lenge vet vi når oppskriften er ferdig testet.",
      allergen: "Inneholder pistasjnøtter." },
  ];

  // ---- nøtt eller ikke? (src/notter.json) ----------------------------------------------------
  const STEMPEL = { ekte: "Ekte nøtt", bedrager: "Ikke nøtt", ingrediens: "Ingrediens" };
  const QUIZ = [
    { id: "mandel", navn: "Mandel", latin: "Prunus dulcis", stempel: "bedrager", c: "#ff7a2a",
      botanikk: "Frøet i en steinfrukt. Nær slekt av fersken og plomme.", vits: "Fersken i forkledning. Vi elsker den likevel." },
    { id: "hasselnott", navn: "Hasselnøtt", latin: "Corylus avellana", stempel: "ekte", c: "#e23c2e",
      botanikk: "En ekte nøtt: hardt skall som ikke åpner seg selv, ett frø inni.", vits: "Vokser vilt i Norge. Dro likevel til Tyrkia for å gjøre karriere." },
    { id: "cashew", navn: "Cashew", latin: "Anacardium occidentale", stempel: "bedrager", c: "#98b8af",
      botanikk: "Et frø i en nyreformet frukt som henger under en falsk frukt, «cashew-eplet».", vits: "Henger utenpå sin egen falske frukt. Ingen skam i det." },
    { id: "kokos", navn: "Kokos", latin: "Cocos nucifera", stempel: "bedrager", c: "#c49a6c",
      botanikk: "En steinfrukt, i samme kategori som oliven og fersken.", vits: "I samme kategori som oliven. Det har ingen fortalt den." },
    { id: "pistasj", navn: "Pistasj", latin: "Pistacia vera", stempel: "bedrager", c: "#b8be6e",
      botanikk: "Frøet i en steinfrukt, i familie med cashew og mango.", vits: "Åpner seg av seg selv. Mer enn man kan si om de fleste." },
    { id: "kakao", navn: "Kakao", latin: "Theobroma cacao", stempel: "ingrediens", c: "#5a3a1c",
      botanikk: "Frø (bønner) fra en stor frukt som vokser rett ut av stammen.", vits: "Ikke en nøtt. Men i Sunntella oppfører den seg som en." },
  ];
  // ---- Nøttekjøkkenet (Webflow CMS "nøttekjøkkenet", Nov 2026; julekringla er utelatt til Pistasjel er i salg) ----
  const OPPSKRIFTER = [
    { id: "vafler", navn: "Norske vafler med Sunntella", produkt: "Sunntella", c: "#e23c2e", tid: "35 min", porsjoner: "ca. 10 vafler",
      kort: "Hjertevafler med kardemomme, slik de har vært stekt i norske kjøkken i generasjoner. Sunntella smelter rett på den varme plata.",
      ingr: "<p><strong>Ca. 10 hjertevafler · 15 minutter + 20 minutter hvile</strong></p><ul><li>3 egg</li><li>0,5 dl sukker</li><li>5 dl hvetemel</li><li>1 ts bakepulver</li><li>1 ts malt kardemomme</li><li>5 dl melk</li><li>75 g smør, smeltet</li></ul><h4>Til servering</h4><ul><li>Sunntella</li></ul>",
      steg: "<ol><li>Visp egg og sukker luftig.</li><li>Bland mel, bakepulver og kardemomme, og rør det inn vekselvis med melken til røra er glatt.</li><li>Rør inn det smeltede smøret.</li><li>La røra hvile i 20 minutter. Da blir vaflene møre.</li><li>Stek vaflene gylne i varmt vaffeljern.</li><li>Smør Sunntella på mens vaffelen fortsatt er varm.</li></ol>",
      tips: "Sunntella på en varm vaffel blir blank og myk, nesten som en saus. Vil du ha glutenfrie vafler, bytt hvetemelet med en glutenfri melblanding og la røra hvile litt lenger." },
    { id: "riskrem", navn: "Riskrem med Cashewdrøm jordbær", produkt: "Cashewdrøm med jordbær", c: "#e2506e", tid: "1 t + natten", porsjoner: "4–6 porsjoner",
      kort: "Julaftens eldste dessert, med jordbær rørt gjennom kremen. Og ja: mandelen gjemmer seg fortsatt et sted i bollen.",
      ingr: "<p><strong>4–6 porsjoner · grøten lages dagen før</strong></p><h4>Risengrynsgrøt</h4><ul><li>1 dl grøtris</li><li>1,5 dl vann</li><li>5 dl melk</li><li>1 klype salt</li></ul><h4>Riskremen</h4><ul><li>3 dl kremfløte</li><li>1 ss sukker</li><li>1 ts vaniljesukker</li><li>3 ss Cashewdrøm jordbær</li><li>1 hel mandel</li></ul><h4>Til servering</h4><ul><li>Rød saus eller friske bær</li></ul>",
      steg: "<ol><li>Kok opp ris og vann, og la det koke til vannet er nesten borte.</li><li>Tilsett melk og salt. La grøten småkoke under lokk i ca. 45 minutter, og rør innimellom så den ikke svir seg.</li><li>Avkjøl grøten helt, gjerne over natten.</li><li>Pisk fløten med sukker og vaniljesukker til myk krem.</li><li>Rør den kalde grøten løs og vend den inn i kremen.</li><li>Klatt Cashewdrøm jordbær over og dra den gjennom kremen med en skje, så det blir rosa striper. Ikke rør den helt inn.</li><li>Gjem mandelen i bollen og server med rød saus.</li></ol>",
      tips: "Striper, ikke rosa grøt: vend Cashewdrøm jordbær inn med tre-fire bevegelser helt til slutt. Vil du ha riskremen plantebasert, bruk havredrikk i grøten og plantebasert kremfløte." },
    { id: "grot", navn: "Bestemors havregrøt med Mandelykke", produkt: "Mandelykke", c: "#ff7a2a", tid: "10 min", porsjoner: "2 porsjoner",
      kort: "Den stille grøten fra vintermorgenene, med en skje ristet mandel rørt inn til slutt.",
      ingr: "<p><strong>2 porsjoner · ca. 10 minutter</strong></p><ul><li>2 dl havregryn</li><li>4 dl vann (eller halvt vann, halvt havredrikk)</li><li>1 klype salt</li><li>2 ss Mandelykke</li></ul><h4>Til servering</h4><ul><li>Kanel</li><li>Revet eple eller bær</li><li>En skvett havredrikk eller melk</li></ul>",
      steg: "<ol><li>Ha havregryn, væske og salt i en kjele.</li><li>Kok opp under omrøring, og la grøten småkoke i 3–5 minutter til den er tykk og blank.</li><li>Ta kjelen av varmen og rør inn 1 ss Mandelykke.</li><li>Fordel grøten i skåler. Legg resten av Mandelykke som en klatt på toppen, og strø over kanel og frukt.</li></ol>",
      tips: "Rør inn Mandelykke etter kokingen, ikke under. Da beholder den den ristede smaken, og klatten på toppen smelter sakte ned i grøten." },
    { id: "karri", navn: "Rød karri med kikerter og Cashewdrøm", produkt: "Cashewdrøm", c: "#98b8af", tid: "35 min", porsjoner: "4 porsjoner",
      kort: "En gammel traver på middagsbordet. Kokos møter kokos, og karrien blir rundere med en skje Cashewdrøm.",
      ingr: "<p><strong>4 porsjoner · ca. 35 minutter</strong></p><ul><li>1 ss olje</li><li>1 løk, finhakket</li><li>2 fedd hvitløk, finhakket</li><li>1 ss revet ingefær</li><li>2–3 ss rød karripasta</li><li>1 søtpotet (ca. 400 g), i terninger</li><li>1 boks kokosmelk (400 ml)</li><li>2 dl vann</li><li>1 boks kikerter (400 g), avrent</li><li>2 ss Cashewdrøm</li><li>1 ss soyasaus</li><li>Saft av ½ lime</li><li>2 never spinat</li></ul><h4>Til servering</h4><ul><li>Ris</li><li>Frisk koriander</li></ul>",
      steg: "<ol><li>Varm oljen i en vid kjele og fres løken myk i ca. 5 minutter.</li><li>Tilsett hvitløk, ingefær og karripasta, og fres i 1 minutt til det dufter.</li><li>Ha i søtpotet, kokosmelk og vann. La det småkoke under lokk i ca. 15 minutter.</li><li>Ha i kikertene og la karrien koke 5 minutter til.</li><li>Rør inn Cashewdrøm, soyasaus og limesaft. Vend inn spinaten til slutt.</li><li>Smak til og server med ris og koriander.</li></ol>",
      tips: "Cashewdrøm har litt rørsukker i seg, så du trenger ikke tilsette sukker i karrien. Sjekk at karripastaen er uten reker hvis du vil ha retten helt plantebasert." },
    { id: "bananbrod", navn: "Bananbrød i to etasjer", produkt: "Mandelykke og Sunntella", c: "#cc6121", tid: "1 t 10 min", porsjoner: "1 brød",
      kort: "Det gamle bananbrødet for de brune bananene, bakt i to lag: Mandelykke i bunnen, Sunntella på toppen.",
      ingr: "<p><strong>1 brødform (ca. 1,5 liter) · 15 minutter + ca. 55 minutter i ovnen</strong></p><ul><li>3 godt modne bananer</li><li>2 egg</li><li>1 dl brunt sukker</li><li>75 g smør, smeltet</li><li>4 dl hvetemel</li><li>1 ts bakepulver</li><li>½ ts natron</li><li>1 ts kanel</li><li>1 klype salt</li></ul><h4>De to etasjene</h4><ul><li>3 ss Mandelykke</li><li>3 ss Sunntella</li></ul>",
      steg: "<ol><li>Sett ovnen på 175 °C og kle brødformen med bakepapir.</li><li>Mos bananene med en gaffel. Rør inn egg, sukker og smeltet smør.</li><li>Bland mel, bakepulver, natron, kanel og salt, og vend det inn i bananrøra. Ikke rør mer enn nødvendig.</li><li>Del røra i to. Rør Mandelykke inn i den ene halvdelen og Sunntella inn i den andre.</li><li>Ha Mandelykke-røra i bunnen av formen og Sunntella-røra over.</li><li>Stek i 50–60 minutter, til en pinne stukket i midten kommer ut tørr.</li><li>La brødet kjølne 15 minutter i formen før du tar det ut.</li></ol>",
      tips: "Jo brunere bananene er, jo bedre blir brødet. Legg dem i fryseren når de blir for modne, og tin dem når du skal bake." },
    { id: "bircher", navn: "Birchermüsli med Cashewdrøm matcha", produkt: "Cashewdrøm med matcha", c: "#7fa233", tid: "5 min + natten", porsjoner: "2 porsjoner",
      kort: "Frokosten fra et sveitsisk sanatorium rundt år 1900: havre og eple som står over natten. Om morgenen venter den på deg.",
      ingr: "<p><strong>2 porsjoner · 5 minutter + en natt i kjøleskapet</strong></p><ul><li>1,5 dl havregryn</li><li>2 dl havredrikk eller melk</li><li>1 dl yoghurt (gjerne plantebasert)</li><li>1 eple, grovt revet med skall</li><li>Saft av ½ sitron</li><li>2 ss Cashewdrøm matcha</li></ul><h4>Til topping</h4><ul><li>Bær</li><li>Ristede gresskarkjerner</li></ul>",
      steg: "<ol><li>Bland havregryn, havredrikk og yoghurt i en bolle eller to glass.</li><li>Riv eplet rett oppi og rør inn sitronsaften, så eplet holder fargen.</li><li>Sett blandingen i kjøleskapet over natten.</li><li>Rør om om morgenen. Legg Cashewdrøm matcha på toppen sammen med bær og kjerner.</li></ol>",
      tips: "Legg Cashewdrøm matcha på toppen om morgenen, ikke i blandingen kvelden før. Da holder matchaen den friske, grønne smaken." },
    { id: "dressing", navn: "Salatdressing med soya og lønnesirup", produkt: "Mandelykke", c: "#ff7a2a", tid: "5 min", porsjoner: "ca. 2 dl",
      kort: "Mandelykke, soyasaus, risvineddik og lønnesirup. Ett minutt i blenderen.",
      ingr: "<p><strong>Ca. 2 dl, nok til en stor salat · 5 minutter</strong></p><ul><li>3 ss Mandelykke</li><li>2 ss soyasaus</li><li>2 ss risvineddik</li><li>1 ss lønnesirup</li><li>1 ts revet ingefær (kan sløyfes)</li><li>3–4 ss lunkent vann</li></ul>",
      steg: "<ol><li>Ha Mandelykke, soyasaus, risvineddik, lønnesirup og ingefær i en blender, eller i et glass med lokk.</li><li>Kjør i et minutt, eller rist godt.</li><li>Spe med lunkent vann, en skje om gangen, til dressingen renner.</li><li>Smak til med mer soya eller lønnesirup.</li></ol>",
      tips: "Dressingen tykner i kjøleskapet. Rør inn en skvett vann før servering. Den holder seg i fire–fem dager i et lukket glass." },
    { id: "energibiter", navn: "Frosne energibiter", produkt: "Cashewdrøm", c: "#98b8af", tid: "10 min + 2 t", porsjoner: "ca. 15 biter",
      kort: "Smelt Cashewdrøm, fyll isbitformen, frys. Det er hele oppskriften.",
      ingr: "<p><strong>Ca. 15 biter · 10 minutter + 2 timer i fryseren</strong></p><ul><li>200 g Cashewdrøm</li></ul><h4>Hvis du vil</h4><ul><li>50 g mørk sjokolade til toppen</li><li>Litt flaksalt</li></ul>",
      steg: "<ol><li>Sett glasset med Cashewdrøm i varmt vann i noen minutter, eller rør det godt, så det blir flytende.</li><li>Fyll en isbitform av silikon, nesten helt opp.</li><li>Vil du ha sjokoladetopp: smelt sjokoladen og legg en tynn skje over hver bit. Dryss over litt flaksalt.</li><li>Frys i minst 2 timer.</li><li>Trykk bitene ut og ha dem i en boks i fryseren.</li></ol>",
      tips: "Ta bitene ut fem minutter før du skal spise dem. Da blir de myke i midten og holder fortsatt formen." },
  ];

  // ---- alt som er i glassene (src/notter.json → ingredienser; land bekreftet) -----------------------------------
  const INGREDIENSER = [
    { id: "mandel", navn: "Mandler", land: "California, USA", c: "#ff7a2a", tekst: "Mandlene i Mandelykke kommer fra California.", fakta: "Ville mandler er giftige. Den søte kom trolig av én mutasjon." },
    { id: "hasselnott", navn: "Hasselnøtter", land: "Tyrkia", c: "#e23c2e", tekst: "Hasselnøttene i Sunntella kommer fra Tyrkia. De vokser vilt i Norge også, men Tyrkia gjør jobben.", fakta: "Den eneste ekte nøtta i glassene våre." },
    { id: "kakao", navn: "Kakao", land: "Brasil", c: "#e23c2e", tekst: "Kakaopulveret i Sunntella er dyrket i Brasil.", fakta: "Hos aztekerne var kakaobønner penger. Hundre bønner kjøpte en kalkunhøne." },
    { id: "rorsukker", navn: "Rørsukker", land: "Brasil", c: "#c49a6c", tekst: "Rørsukkeret kommer fra Brasil, samme land som kakaoen. I Sunntella møtes de igjen.", fakta: "Verdens største avling i tonn. Brasil dyrker nesten 40 prosent." },
    { id: "cashew", navn: "Cashew", land: "India", c: "#98b8af", tekst: "Portugiserne tok cashewen fra Brasil til India på 1500-tallet. Derfra kommer vår.", fakta: "I familie med giftsumak. Derfor selges den nesten aldri med skall." },
    { id: "kokos", navn: "Kokos", land: "Sri Lanka", c: "#98b8af", tekst: "Kokosen i Cashewdrøm kommer fra Sri Lanka.", fakta: "Botanisk en steinfrukt, i samme kategori som oliven." },
    { id: "matcha", navn: "Matcha", land: "Japan", c: "#7fa233", tekst: "Grønne teblader fra Japan, malt til pulver.", fakta: "Kom til Japan i 1191, med zen-munken Eisai." },
    { id: "jordbaer", navn: "Jordbær", land: "Slovakia", c: "#e2506e", tekst: "Dyrket i Slovakia. Pakket i Tsjekkia. Smurt på brød ved Oslofjorden.", fakta: "Prikkene utenpå er de egentlige fruktene." },
    { id: "pistasj", navn: "Pistasj", land: "Tyrkia", c: "#b8be6e", tekst: "Pistasjene i de første glassene av pistasjkremen kommer fra Tyrkia.", fakta: "I store mengder kan pistasj varme seg selv opp. I verste fall tar den fyr." },
    { id: "kakaosmor", navn: "Kakaosmør", land: "Peru", c: "#5a3a1c", tekst: "Kakaosmøret i pistasjkremen kommer fra Peru.", fakta: "Smelter ved 34–38 grader. Rett under kroppstemperatur." },
    { id: "olivenolje", navn: "Olivenolje", land: "Hellas", c: "#b8be6e", tekst: "Økologisk extra virgin olivenolje fra Hellas.", fakta: "Extra virgin: kaldt og mekanisk presset, uten løsemidler." },
    { id: "salt", navn: "Salt", land: "Italia", c: "#c49a6c", tekst: "Havsaltet kommer fra Italia. Én klype, i alle seks glass.", fakta: "Havsalt er sjøvann minus vannet." },
  ];

  // ---- forhandlere (Webflow CMS "Forhandlere", Nov 2026; sortert som på nettsiden) ----------------------------------
  const FORHANDLERE = [
    { navn: "Fager Bakst", sted: "Fagerstrand, Nesodden", kat: "Bakeri", status: "", lat: 59.7473, lon: 10.6129, kort: "Håndverksbakeriet på Fagerstrand — og kjøkkenet der Nøttanrop blir til, om natta.", adr: "Kløftaveien, 1454 Fagerstrand", tider: "Tir–fre 10–17 · Lør–søn 10–16 · Man stengt" },
    { navn: "Gårdsbutikken på Schrader Gartneri", sted: "Nesoddtangen", kat: "Gårdsbutikk", status: "", lat: 59.8262, lon: 10.6746, kort: "Gartneri med gamle drivhus, egne tomater og blomster, kaffe og lokalmat — en kort tur fra Oslo.", adr: "Toveien 35, 1459 Nesodden", tider: "Man–fre 10–17 · Lør–søn 10–16" },
    { navn: "Hokholt Gård", sted: "Nesodden", kat: "Selvbetjent bod", status: "Prøveperiode", lat: 59.7704, lon: 10.6694, kort: "Vår egen selvbetjente salgsbod på gården. Ta et glass, betal med Vipps.", adr: "Fundingrudveien 150, 1459 Nesodden", tider: "Selvbetjent. Betaling med Vipps." },
    { navn: "Haneborg Gård", sted: "Drøbak", kat: "Gårdsbutikk", status: "", lat: 59.6876, lon: 10.6755, kort: "Tomtermais-gården ved Drøbak. Over 50 egne grønnsaker, selvplukk i sesong og lokalmat hele året.", adr: "Osloveien 160, 1449 Drøbak", tider: "Man–fre 10–17 · Lør–søn 10–16" },
    { navn: "Øverland Andelslandbruk", sted: "Haslum, Bærum", kat: "Andelslandbruk", status: "", lat: 59.9315, lon: 10.5628, kort: "Norges første andelslandbruk, midt i Bærum, der andelshaverne høster sin egen mat.", adr: "Gamle Ringeriksvei 123, 1356 Bekkestua", tider: "Ta kontakt med Øverland for henting og tider." },
    { navn: "Romeriksmat", sted: "Jessheim", kat: "Lokalmatbutikk", status: "", lat: 60.1425, lon: 11.1691, kort: "Lokalmatbutikk og kafé drevet av et nettverk av gårder og matprodusenter på Romerike.", adr: "Sundbytunet 5, 2050 Jessheim", tider: "Man–fre 10–19 · Lør 10–17 · Søn stengt" },
    { navn: "Matfatet", sted: "Brumunddal", kat: "Kafé", status: "", lat: 60.885, lon: 10.9415, kort: "Kafé og delikatessebutikk på torget i Brumunddal, med lokalmat fra Ringsaker og omegn.", adr: "Brugata 8, 2380 Brumunddal", tider: "Man–lør 10–16 · Søn stengt" },
    { navn: "Fredheim Gårdsutsalg", sted: "Stange Vestbygd", kat: "Gårdsbutikk", status: "", lat: 60.7145, lon: 11.1263, kort: "Gårdsutsalg i Stange med grønnsaker, egg og kjøtt fra gården og bygda rundt.", adr: "Gillundvegen 25, 2335 Stange", tider: "Tir, tor–fre 12–17 · Lør 10–15" },
    { navn: "Røeds Delikatesse", sted: "Jeløy, Moss", kat: "Delikatesse", status: "", lat: 59.4269, lon: 10.5986, kort: "Delikatessebutikk i låven på Røed Gård, blant kunstnere og håndverkere på Jeløy.", adr: "Røed Gård, Røedalléen 26, 1519 Moss", tider: "Følger åpningstidene på Røed Gård." },
    { navn: "Møyland Gårdsbutikk", sted: "Andebu", kat: "Gårdsbutikk", status: "", lat: 59.3034, lon: 10.1681, kort: "En liten matskatt i Andebu: egg fra gården, pølser fra frittgående gris og smaker fra Vestfold.", adr: "Møylandveien 11, 3158 Andebu", tider: "Alle dager 9–21 (selvbetjent)" },
    { navn: "Torghandleriet", sted: "Kragerø", kat: "Gårdsbutikk", status: "", lat: 58.8704, lon: 9.412, kort: "Kragerøs selvbetjente gårdsbutikk, midt i sentrum og åpen fra tidlig morgen til sen kveld.", adr: "Kirkegata 5, 3770 Kragerø", tider: "Alle dager 06–23" },
    { navn: "Søndeled Gårdsbakeri", sted: "Søndeled, Risør", kat: "Bakeri", status: "Ny", lat: 58.7628, lon: 9.0851, kort: "Lite, helårsåpent gårdsbakeri med selvbetjening, dyr på tunet og boller som går fort.", adr: "4990 Søndeled", tider: "Alle dager 11–20 (selvbetjent)" },
    { navn: "Lindesnes Gård", sted: "Vigeland", kat: "Gårdsbutikk", status: "Ny", lat: 58.0685, lon: 7.283, kort: "Døgnåpen, selvbetjent gårdsbutikk på Rødberg ved Vigeland — lengst sør vi har kommet.", adr: "Rødbergsveien 100, 4520 Lindesnes", tider: "Døgnåpent (selvbetjent)" },
    { navn: "Hole Gardsutsalg", sted: "Voll, Jæren", kat: "Gårdsbutikk", status: "Ny", lat: 58.7984, lon: 5.5979, kort: "Jærens gårdsutsalg med melk rett fra gården — nummer to i Norges beste gårdsbutikk 2026.", adr: "Solavegen 362, 4354 Voll", tider: "Man–fre 9–18 · Lør 9–17 · Søn 11–17" },
  ];

  // A(): asset path → itself, or → inlined data when running as the single-file build
  const A = (p) => (window.__NAN && window.__NAN[p]) || p;
  const ILL = (id) => A(`../carousel/art/notter/nan-ill-${id}-512.webp`);
  const GLOBE_TOUR = ["mandel", "hasselnott", "kakao", "cashew", "kokos", "rorsukker", "matcha", "jordbaer", "salt"];

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  const slides = $$(".slide");
  const N = slides.length;
  let cur = -1;

  // ---- build: jars, quiz cards, contents ----------------------------------------------------------
  $("#jars").innerHTML = JARS.map((j, i) => `
    <button class="jar reg" style="--i:${i + 2}" data-jar="${i}" aria-label="${esc(j.navn)}: se hva som er i glasset">
      <img src="${A(j.img)}" alt="">
      <span class="name">${esc(j.navn)}</span>
      ${j.snart ? '<span class="soon">Kommer snart</span>' : ""}
    </button>`).join("");

  $("#cards").innerHTML = QUIZ.map((q, i) => `
    <button class="qcard reg" style="--i:${i + 2}; --c:${q.c}" data-q="${i}" aria-expanded="false">
      <img src="${ILL(q.id)}" alt="">
      <h3>${esc(q.navn)}<br><span class="latin">${esc(q.latin)}</span></h3>
      <span class="ask">Nøtt? Trykk ↓</span>
      <p class="reveal">${esc(q.botanikk)}<b>${esc(q.vits)}</b></p>
      <span class="stamp ${q.stempel}">${STEMPEL[q.stempel]}</span>
    </button>`).join("");

  $("#recipes").innerHTML = OPPSKRIFTER.map((r, i) => `
    <button class="rcard reg" style="--i:${i + 2}; --c:${r.c}" data-recipe="${i}" aria-label="${esc(r.navn)}: se oppskriften">
      <img src="${A(`art/kjokken/${r.id}.webp`)}" alt="">
      <span class="rname">${esc(r.navn)}</span>
      <span class="rmeta">${esc(r.tid)} · ${esc(r.produkt)}</span>
    </button>`).join("");

  $("#ingr").innerHTML = INGREDIENSER.map((g, i) => `
    <button class="itile reg" style="--i:${(i % 6) + 2}; --c:${g.c}" aria-expanded="false">
      <img src="${ILL(g.id)}" alt="">
      <span class="iname">${esc(g.navn)}</span>
      <span class="iland">${esc(g.land)}</span>
      <span class="itekst">${esc(g.tekst)}</span>
      <span class="ifakta"><b>Visste du?</b> ${esc(g.fakta)}</span>
    </button>`).join("");

  // the stockist map: same Mercator as tools/sornorge.js (numbers from the data-* on art/sor-norge.svg)
  const MAP = { w: 560, h: 600, s: 4018.146, tx: -319.61, ty: 5535.704 };
  const rad = Math.PI / 180;
  const proj = (lat, lon) => [MAP.s * lon * rad + MAP.tx, MAP.ty - MAP.s * Math.log(Math.tan(Math.PI / 4 + (lat * rad) / 2))];
  const pct = (lat, lon) => { const [x, y] = proj(lat, lon); return `left:${(x / MAP.w * 100).toFixed(2)}%; top:${(y / MAP.h * 100).toFixed(2)}%`; };
  $("#map").innerHTML = `<img src="${A("art/sor-norge.svg")}" alt="Kart over Sør-Norge med stedene som fører Nøttanrop">` +
    FORHANDLERE.map((f, i) => `<button class="pin" data-shop="${i}" style="${pct(f.lat, f.lon)}" aria-label="${esc(f.navn)}"><span>${esc(f.navn)}</span></button>`).join("") +
    `<span class="home" style="${pct(59.74, 10.77)}" aria-hidden="true"></span>`;
  $("#shops").innerHTML = FORHANDLERE.map((f, i) => `
    <li><button data-shop="${i}"><b>${esc(f.navn)}</b><span>${esc(f.sted)}${f.status ? ` · <em>${esc(f.status)}</em>` : ""}</span></button></li>`).join("");
  function selectShop(i) {
    const f = FORHANDLERE[i];
    $$("[data-shop]").forEach((b) => b.classList.toggle("is-on", +b.dataset.shop === i));
    $("#shop-card").innerHTML = `<span class="mono">${esc(f.kat)} · ${esc(f.sted)}</span><h3>${esc(f.navn)}</h3><p>${esc(f.kort)}</p><p class="mono">${esc(f.adr)} · ${esc(f.tider)}</p>`;
  }
  selectShop(0);

  $("#toc-list").innerHTML = slides.map((s, i) => `
    <li data-i="${i}"><button data-go="${i}"><b>${esc(s.dataset.tid || "")}</b><span>${esc(s.dataset.tittel || "")}</span></button></li>`).join("");

  // ---- navigation ------------------------------------------------------------------------------------
  function go(i, { from = "user" } = {}) {
    i = Math.max(0, Math.min(N - 1, i));
    if (i === cur) return;
    const back = i < cur;
    closeSheet();
    if (cur >= 0) slides[cur].classList.remove("is-active", "is-back");
    const s = slides[i];
    s.classList.toggle("is-back", back);
    s.classList.add("is-active");
    cur = i;
    const p = N > 1 ? i / (N - 1) : 1;
    document.documentElement.style.setProperty("--p", p.toFixed(4));
    const tid = s.dataset.tid || "";
    $("#clock-t").textContent = /^\d\d:\d\d$/.test(tid) ? `Maletid ${tid}` : tid;
    $("#clock-n").textContent = `${i + 1}/${N}`;
    $$("#toc-list li").forEach((li) => li.classList.toggle("is-here", +li.dataset.i === i));
    try { history.replaceState(null, "", `#${i + 1}`); } catch (e) { /* file:// in some browsers */ }
    onEnter(s);
    if (from === "user") userActed();
    scheduleAuto();
  }
  const next = () => go(cur + 1);
  const prev = () => go(cur - 1);

  function onEnter(s) {
    // the 5 000 counter
    const n = $("[data-count]", s);
    if (n) countUp(n, +n.dataset.count);
    // quiz: fresh cards each visit
    $$(".qcard", s).forEach((c) => { c.classList.remove("is-open"); c.setAttribute("aria-expanded", "false"); });
    $$(".itile", s).forEach((c) => { c.classList.remove("is-open"); c.setAttribute("aria-expanded", "false"); });
    if (s.classList.contains("s-forh")) selectShop(0);
    // the globe: nudge it so it measures itself after display:none
    if (s.hasAttribute("data-globe")) window.dispatchEvent(new Event("resize"));
  }

  function countUp(el, to) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { el.textContent = fmt(to); return; }
    const t0 = performance.now(), dur = 1600;
    const step = (now) => {
      const t = Math.min(1, (now - t0) / dur), k = 1 - Math.pow(1 - t, 3);
      el.textContent = fmt(Math.round(to * k));
      if (t < 1 && el.isConnected) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  const fmt = (x) => x.toLocaleString("nb-NO").replace(/\s/g, "\u00a0");

  // ---- product sheet --------------------------------------------------------------------------------
  const sheet = $("#sheet"), card = $("#sheet-card");
  let sheetAt = -1, sheetKind = "jar";
  const stepSheet = (d) => (sheetKind === "recipe" ? openRecipe(sheetAt + d) : openSheet(sheetAt + d));
  function openRecipe(i) {
    i = (i + OPPSKRIFTER.length) % OPPSKRIFTER.length;
    const r = OPPSKRIFTER[i];
    sheetAt = i; sheetKind = "recipe";
    card.className = "sheet-card recipe";
    card.style.cssText = `--c:${r.c}`;
    card.innerHTML = `
      <button class="sheet-close" data-act="close" aria-label="Lukk">✕</button>
      <div class="r-head">
        <img src="${A(`art/kjokken/${r.id}.webp`)}" alt="">
        <span class="tag">Nøttekjøkkenet <i>· ${esc(r.produkt)}</i></span>
        <h2 id="sheet-h">${esc(r.navn)}</h2>
        <p class="kort">${esc(r.kort)}</p>
        <p class="mono">${esc(r.tid)} · ${esc(r.porsjoner)}</p>
      </div>
      <div class="r-ingr"><h3 class="mono">Dette trenger du</h3>${r.ingr}</div>
      <div class="r-steg"><h3 class="mono">Slik gjør du</h3>${r.steg}<p class="r-tips"><b>Tips:</b> ${esc(r.tips)}</p>
        <div class="sheet-nav">
          <button data-act="sheet-prev">← ${esc(OPPSKRIFTER[(i - 1 + OPPSKRIFTER.length) % OPPSKRIFTER.length].navn)}</button>
          <button data-act="sheet-next">${esc(OPPSKRIFTER[(i + 1) % OPPSKRIFTER.length].navn)} →</button>
        </div>
      </div>`;
    sheet.classList.add("is-open");
    card.scrollTop = 0;
    card.style.animation = "none"; void card.offsetWidth; card.style.animation = "";
  }
  function openSheet(i) {
    sheetKind = "jar";
    card.className = "sheet-card";
    i = (i + JARS.length) % JARS.length;
    const j = JARS[i];
    sheetAt = i;
    const [top, mid, bot, ink] = j.world;
    card.style.cssText = `--w-top:${top};--w-mid:${mid};--w-bot:${bot};--w-ink:${ink}`;
    card.innerHTML = `
      <button class="sheet-close" data-act="close" aria-label="Lukk">✕</button>
      <img src="${A(j.img)}" alt="${esc(j.navn)}">
      <div class="sheet-text">
        ${j.snart ? '<span class="tag" style="background:var(--red)">Kommer snart</span>' : ""}
        <h2 id="sheet-h">${esc(j.navn)}</h2>
        <p class="kort">${esc(j.kort)}</p>
        <dl>
          <dt>Ingredienser</dt><dd class="ingr">${esc(j.ingr)}</dd>
          <dt></dt><dd>${esc(j.telling)}</dd>
          <dt>Smak</dt><dd>${esc(j.smak)}</dd>
          <dt>Tre øyeblikk</dt><dd>${esc(j.tre)}</dd>
          <dt>På stein</dt><dd>${esc(j.stein)}</dd>
          <dt>Allergener</dt><dd>${esc(j.allergen)}</dd>
        </dl>
        <div class="sheet-nav">
          <button data-act="sheet-prev">← ${esc(JARS[(i - 1 + JARS.length) % JARS.length].navn)}</button>
          <button data-act="sheet-next">${esc(JARS[(i + 1) % JARS.length].navn)} →</button>
        </div>
      </div>`;
    sheet.classList.add("is-open");
    card.style.animation = "none"; void card.offsetWidth; card.style.animation = "";
  }
  function closeSheet() { sheet.classList.remove("is-open"); sheetAt = -1; }

  // ---- contents / settings --------------------------------------------------------------------------
  const toc = $("#toc");
  const toggleToc = (open = !toc.classList.contains("is-open")) => toc.classList.toggle("is-open", open);

  // ---- utstillingsmodus: the deck turns its own pages, and steps aside when someone touches it --------
  let auto = false, autoTimer = 0, idleTimer = 0, paused = false, tourTimer = 0;
  const IDLE_RESUME = 45000;
  function dwell(s) {
    if (s.hasAttribute("data-globe")) return 30000;
    if (s.classList.contains("s-quiz")) return 14000;
    if (s.classList.contains("s-cover")) return 8000;
    if (s.classList.contains("s-forh")) return 30000;
    if (s.classList.contains("s-ingr")) return 22000;
    if (s.classList.contains("s-kjokken")) return 26000;
    return 10000;
  }
  function scheduleAuto() {
    clearTimeout(autoTimer); clearInterval(tourTimer);
    if (!auto || paused) return;
    const s = slides[cur];
    if (s.classList.contains("s-quiz")) {           // reveal the stamps one by one
      $$(".qcard", s).forEach((c, k) => setTimeout(() => { if (slides[cur] === s && auto && !paused) reveal(c, true); }, 1500 + k * 1600));
    }
    if (s.classList.contains("s-ingr")) {           // turn the tiles over: «visste du?»
      $$(".itile", s).forEach((c, k) => setTimeout(() => { if (slides[cur] === s && auto && !paused) reveal(c, true); }, 1500 + k * 1500));
    }
    if (s.classList.contains("s-forh")) {           // visit every shop on the map
      let k = 0; tourTimer = setInterval(() => selectShop(++k % FORHANDLERE.length), 2000);
    }
    if (s.classList.contains("s-kjokken")) {        // open three recipes, a few seconds each
      [0, 1, 4].forEach((r, k) => setTimeout(() => { if (slides[cur] === s && auto && !paused) openRecipe(r); }, 3000 + k * 7000));
      setTimeout(() => { if (slides[cur] === s && auto && !paused) closeSheet(); }, 23500);
    }
    if (s.hasAttribute("data-globe")) {             // fly the parcel home from each place, one after another
      let k = 0;
      const fly = () => { const g = window.Nottekart && window.Nottekart.instances[0]; if (g) g.goTo(GLOBE_TOUR[k++ % GLOBE_TOUR.length]); };
      fly(); tourTimer = setInterval(fly, 6000);
    }
    autoTimer = setTimeout(() => go(cur + 1 >= N ? 0 : cur + 1, { from: "auto" }), dwell(s));
  }
  function setAuto(on) {
    auto = on; paused = false;
    $("#auto-btn").classList.toggle("on", on);
    $("#auto-pill").classList.toggle("on", on);
    $("#auto-pill").textContent = `Utstillingsmodus: ${on ? "på" : "av"}`;
    try { localStorage.setItem("nan-auto", on ? "1" : "0"); } catch (e) { /* private mode */ }
    scheduleAuto();
  }
  function userActed() {
    if (!auto) return;
    paused = true;
    clearTimeout(autoTimer); clearInterval(tourTimer); clearTimeout(idleTimer);
    idleTimer = setTimeout(() => { paused = false; closeSheet(); toggleToc(false); scheduleAuto(); }, IDLE_RESUME);
  }

  function reveal(c, open = !c.classList.contains("is-open")) {
    c.classList.toggle("is-open", open);
    c.setAttribute("aria-expanded", String(open));
  }

  // ---- fullscreen + keep the screen awake -------------------------------------------------------------
  const root = document.documentElement;
  const fsSupported = !!(root.requestFullscreen || root.webkitRequestFullscreen);
  const standalone = matchMedia("(display-mode: standalone), (display-mode: fullscreen)").matches || navigator.standalone;
  if (!fsSupported || standalone) $("#fs-pill").hidden = true;
  function toggleFullscreen() {
    const d = document;
    if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d);
    else (root.requestFullscreen || root.webkitRequestFullscreen).call(root);
  }
  let lock = null;
  async function wake() {
    try { if ("wakeLock" in navigator && !lock && document.visibilityState === "visible") { lock = await navigator.wakeLock.request("screen"); lock.addEventListener("release", () => { lock = null; }); } }
    catch (e) { /* not allowed yet: try again on the next tap */ }
  }
  document.addEventListener("visibilitychange", wake);

  // ---- input --------------------------------------------------------------------------------------------
  const ACT = {
    next, prev,
    toc: () => toggleToc(),
    auto: () => setAuto(!auto),
    fullscreen: toggleFullscreen,
    first: () => { toggleToc(false); go(0); },
    close: closeSheet,
    "sheet-prev": () => stepSheet(-1),
    "sheet-next": () => stepSheet(1),
  };
  document.addEventListener("click", (e) => {
    wake();
    const a = e.target.closest("[data-act]");
    if (a && ACT[a.dataset.act]) { e.preventDefault(); if (a.dataset.act !== "auto") userActed(); ACT[a.dataset.act](); return; }
    const g = e.target.closest("[data-go]");
    if (g) { toggleToc(false); go(+g.dataset.go); return; }
    const j = e.target.closest("[data-jar]");
    if (j) { userActed(); openSheet(+j.dataset.jar); return; }
    const r = e.target.closest("[data-recipe]");
    if (r) { userActed(); openRecipe(+r.dataset.recipe); return; }
    const t = e.target.closest(".itile");
    if (t) { userActed(); reveal(t); return; }
    const sh = e.target.closest("[data-shop]");
    if (sh) { userActed(); selectShop(+sh.dataset.shop); return; }
    const q = e.target.closest(".qcard");
    if (q) { userActed(); reveal(q); return; }
    if (e.target === sheet) { closeSheet(); return; }
    if (e.target === toc) { toggleToc(false); return; }
    if (e.target.closest(".nk")) userActed();
  });

  document.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key;
    if (k === "Escape") { if (sheet.classList.contains("is-open")) closeSheet(); else toggleToc(false); return; }
    if (sheet.classList.contains("is-open") && (k === "ArrowRight" || k === "ArrowLeft")) { userActed(); stepSheet(k === "ArrowRight" ? 1 : -1); e.preventDefault(); return; }
    if (["ArrowRight", "ArrowDown", "PageDown", " ", "Enter"].includes(k)) { if (k === "Enter" && e.target.closest("button")) return; e.preventDefault(); next(); }
    else if (["ArrowLeft", "ArrowUp", "PageUp", "Backspace"].includes(k)) { e.preventDefault(); prev(); }
    else if (k === "Home") go(0);
    else if (k === "End") go(N - 1);
    else if (k === "m" || k === "M") toggleToc();
    else if (k === "a" || k === "A") setAuto(!auto);
    else if (k === "f" || k === "F") toggleFullscreen();
  });

  // swipe: anywhere except the globe (it has its own drag) and scrolling panels
  let sx = 0, sy = 0, st = 0, track = false;
  document.addEventListener("pointerdown", (e) => {
    if (!e.target.closest('[data-act="auto"]')) userActed();   // a person is here: let them look
    track = !e.target.closest(".nk-globe, .nk-card, .nk-nav, .sheet-card, .toc-card") && e.isPrimary;
    sx = e.clientX; sy = e.clientY; st = performance.now();
  }, { passive: true });
  document.addEventListener("pointerup", (e) => {
    if (!track) return;
    track = false;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (performance.now() - st < 800 && Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (sheet.classList.contains("is-open")) { userActed(); stepSheet(dx < 0 ? 1 : -1); }
      else if (dx < 0) next(); else prev();
    }
  }, { passive: true });
  // stop iOS from rubber-banding the whole page
  document.addEventListener("touchmove", (e) => { if (!e.target.closest(".nk-card, .sheet-card, .toc-card, .nk-globe")) e.preventDefault(); }, { passive: false });

  // ---- start ----------------------------------------------------------------------------------------------
  const startAt = Math.max(0, (parseInt(location.hash.slice(1), 10) || 1) - 1);
  go(startAt, { from: "start" });
  let savedAuto = false;
  try { savedAuto = localStorage.getItem("nan-auto") === "1"; } catch (e) { /* private mode */ }
  if (savedAuto) setAuto(true);
  wake();

  // offline: once opened from a web address, everything is kept on the device
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  }

  // for bygg.js (PDF snapshots) and for poking around in the console
  window.deck = {
    go: (i) => go(i, { from: "api" }), get n() { return N; }, get at() { return cur; },
    revealAll: () => $$(".qcard").forEach((c) => reveal(c, true)),
    openRecipe, selectShop,
    flipAll: () => $$(".itile").forEach((c) => reveal(c, true)),
    openSheet, closeSheet, setAuto,
  };
})();
