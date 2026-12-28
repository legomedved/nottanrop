{
/* Kapittelkartet. status: skrevet | ny | kommer. Legg til et kapittel her når det skrives. */
const KAP=[
 [0,"Inngang · hvor vi står","kapittel-0","skrevet","Et speil av de første ukene: hva som er bestemt, antatt og aldri spurt om."],
 [1,"Hvorfor og for hvem","kapittel-1","skrevet","Historien, posisjonen, kunden, egenskapene."],
 [2,"Ideen","kapittel-2","ny","Én regel hele merket følger: «Sant på glasset. Et smil på kjøpet.» Arbeidsmåten, fire prøver, grensen og tre spørsmål før noe nytt går ut."],
 [3,"Symboler og mening","kapittel-3","ny","Hvert tegn i merket: anatomi, mening, jobb, hvor det hører hjemme og hvor aldri."],
 [4,"Logo","kapittel-4","ny","Tre former, filene som finnes, proporsjoner, luft, minstestørrelser i mm og px, bakgrunner, feilbruk."],
 [5,"Farge","kapittel-5","ny","Kjernen, smakene, alle rampene, verdener, proporsjoner, kontrast, trykk."],
 [6,"Typografi","kapittel-6","ny","Recoleta, DM Sans, DM Mono: jobbene, tegnsettet, skalaen på nett og i mm mot EU-kravet, hvor skriftene står i dag, lisens."],
 [7,"Grafisk system","kapittel-7","ny","Familien under alt, trykkstabelen i fem lag, lyset fra øvre venstre, blekket, ingrediensene, ikonene, atlaset og feltguiden, filnavn og sjekkliste."],
 [8,"Illustrasjon og Helt Nøtta","kapittel-8","ny","Hvem han er, med Legos ord. Figuren, karakteren, hvor han dukker opp, feltguiden, oppskriften for nye bilder, biblioteket og sjekklisten."],
 [9,"Foto","kapittel-9","ny","Fotoet er beviset, tegningen er drømmen. Fotoretningen Onsdag morgen med én redigering for alt, Trykkplaten med ti produktsett, de 61 egne bildene, se etter og unngå, fire typer bilder, funn og ønskeliste for fotografering."],
 [10,"Stemme","kapittel-10","ny","Tre lag i fast rekkefølge, betegnelsesformelen, skrivemåten, telefonspråket, hvor mye glimt hvor, ordliste, nei og ja, stemmesjekk."],
 [11,"Merkearkitektur","kapittel-11","skrevet","Hovedmerket, familiene, navnene, størrelsene, gavene, lokket."],
 [12,"Emballasje","kapittel-12","ny","Glassene og etikettmålene, teksten som må stå der, lokk, forsegling, strekkode, gaveeske, trykkfiler og kontroller."],
 [13,"Digitalt","kapittel-13","ny","Nettstedet slik det er bygget, variablene i Webflow, komponentene, koden fra GitHub, produktsidemalen, titler og deling, Instagram, nyhetsbrevet, sjekkliste og funn."],
 [14,"Fysisk","kapittel-14","ny","Det som finnes i dag, tegnene som får være med, boden, gaveesken og tre-pakken, flyplasspakken, klistremerker og stempler, kort, merch, trykkarket, sjekkliste og funn."],
 [15,"Kundereisen","kapittel-15","ny","Hvem som reiser, sju steg fra hun ser glasset til hun kommer tilbake, fire veier inn, telefonen, etter kjøpet, ni steder der glasset og nettsiden er uenige, regler, sjekkliste og funn."],
 [16,"Tilgjengelighet","kapittel-16","ny","Nettsiden skannet, etiketten målt, regelverket, alt-tekst og en ny tekstoransje."],
 [17,"Tester","kapittel-17","ny","Ti ting vi tror, med test, «feil hvis» og dato. Sju billige tester, et telleark og spørsmål bare dere kan svare på."],
 [18,"Forvaltning","kapittel-18","ny","Hvem bestemmer, 19 steg for en ny smak, statusordene, tilstanden talt fra manualen, loggen og versjonene."],
 [19,"Filer og kilder","kapittel-19","ny","Filene til nedlasting, det som ikke deles, og alle kildene, fra det dere har sagt til regelverket."]
];
const LOGG=[
 ["28.12.2026","Navnene rettet til Cashewdrøm Jordbær og Cashewdrøm Matcha i Webflow, koden og manualen. Shopify venter på Lego."],
 ["28.12.2026","Produktsider på staging: jordbær og matcha har heroscene og hele ryggraden (tekst fra CMS). Matcha: tefelt under skyggeduk i morgentåke. Etikettmotorens panoramaer flyttet til Drive; repoet er under 50 MB."],
 ["28.12.2026","Lego godkjente teksten for jordbær og matcha. Neste: heroscene for hver av dem."],
 ["28.12.2026","Produktunivers: utkast til tekst for Cashewdrøm Jordbær og Cashewdrøm Matcha, som kladd i Webflow. Kilder: SNL (jordbær), Wikipedia (matcha), USAs arbeidsdepartement (cashew). Venter på Lego."],
 ["28.12.2026","Pristabellen godkjent. 120 g lagt inn i Shopify for seks smaker, skjult til de har lager. 100 g blir gammel størrelse. Kjøpeboksen 1.7.0 på staging."],
 ["28.12.2026","Produktsider: gamle og nye størrelser så lenge lageret varer, Claude foreslår priser, nye størrelser skjult i Shopify til big bump, alle seks sider samtidig."],
 ["28.12.2026","Varemerkesøk for Solbærskyss forsøkt hos Patentstyret. Søketjenesten lot seg ikke kjøre fra Claudes miljø. Ikke sjekket."],
 ["28.12.2026","Runde 28: seks smaker ved lansering, én produktside per smak med størrelsesvelger, etikettbilder til fotoene kommer, Claude sjekker Solbærskyss hos Patentstyret."],
 ["28.12.2026","Pistasjel: «Pistasjkrem, grønn av glede.» (Lego: «i klove 7»)."],
 ["28.12.2026","Solbærskyss: «Mandelkrem med solbær, hele veien hjem.» (Lego). Pistasjel: flere utkast ønsket."],
 ["28.12.2026","Runde 27: Lego endrer frakten 1. januar. Hjernetrim beholdes som ordlek. Teksten på forseglingen er godkjent. Taglinene for jordbær, matcha og Chillimangaro er godkjent. Pistasjel og Solbærskyss trenger nye."],
 ["28.12.2026","v9 rendret: 70 glassetiketter, 12 gavepakker, lokketikett Ø55 for alle lokk, poststempel C, Solbærskyss på etiketten. Emballasjesystem-lerretet er oppdatert. Strekkoder mangler."],
 ["28.12.2026","Frakt: 99 kr fast per ordre fra januar (Lego)."],
 ["28.12.2026","Frakt: forslag 99 kr fast, ut fra Postens priser for 2027 (Norgespakke liten 78 kr). Lego bestemmer."],
 ["28.12.2026","Runde 26: v9 rendres nå med tomt strekkodefelt, flyplasspakken er 3 × 120 g, Claude regner ut fast frakt, big bump når produktsidene er godkjent."],
 ["28.12.2026","Poststempel C: stedet over, «LAGET FOR HÅND · EST. 2025» under, midtstilt. Ligger i etikettmotoren."],
 ["28.12.2026","EST. 2025: lite, inne i poststempelet, på alle etiketter."],
 ["28.12.2026","Runde 25: navn alene uten kilde, FAQ-videresending trengs ikke, flyplassregler lest (Luftfartstilsynet og Avinor), EST. 2025: plassering åpen."],
 ["28.12.2026","Ukentlig Google-sjekk av anmeldelser satt på vent (trenger Places API-nøkkel)."],
 ["28.12.2026","Nytt CMS-felt «kilde» på anmeldelser. Hedda og Lukas: Google. Resten venter."],
 ["28.12.2026","«Google» tilbake på Heddas anmeldelseskort (bekreftet av Lego)."],
 ["28.12.2026","Anmeldelseskortene på nettbrett: én forskjøvet kolonne, ingen overlapp."],
 ["28.12.2026","Anmeldelseskortene har ikke lenger kursiv: rett DM Sans med brun strek over. Det lange kortet har fått plass."],
 ["28.12.2026","De seks anmeldelseskortene på /produkter er skrevet om med de nyeste ekte anmeldelsene, ordrett, hvert på kortet med riktig glass."],
 ["28.12.2026","Anmeldelsene er nummerert på nytt, nyeste først."],
 ["28.12.2026","Alle fem ekte anmeldelser er fremhevet på staging: Linnea, Elena, Christoffer, Torunn og Elin Maria."],
 ["28.12.2026","Runde 24. Debio i 2027 står som mål. Det rosa QR-kortet var en Spleis-innsamling som er over. Tre ekte anmeldelser er klare på staging, to venter på Legos ja. Spørsmålet om flyplasslinjen står åpent."],
 ["28.12.2026","Runde 23. FAQ-en dekker nå alle seks smaker som selges: vegan- og allergisvaret er skrevet om, og jordbær, matcha og Pistasjel har egne ingredienssvar fra etikettene. Nesodden står bare i grunnhistorien, ellers «rundt Oslofjorden». Veikartet har ikke lenger 2025. Sammendraget sa «glutenfrie», det er fjernet. Ingen merch finnes ennå. Alt på staging."],
 ["28.12.2026","Runde 22. Lego leser inn telefonsvareren, strammet til rundt 14 sekunder. Små tre-pakker blir et mycelrør med mansjett i kraftpapir. Lokketiketter og klistremerket får én felles størrelse, Ø55 hvis lokket tåler det. Næringsverdiene for de fire nye smakene regnes ut fra oppskriften."],
 ["28.12.2026","Solbærskyss betyr skyss: en tur, et løft gjennom dagen. Arbeidsnavnet står."],
 ["28.12.2026","Runde 21. Solbærskyss er nytt arbeidsnavn, sammenlignet med Bærglimt på 250 g-etiketten. Frakt: fri over 1200 kr til nyttår, så fast pris, fri frakt igjen før påske. Alarm og ordmerke heves til minstemålene på 85 g og 120 g. Fargene sjekkes først med utskrift hjemme."],
 ["28.12.2026","Kunstprøvene er flyttet til Drive: 14 prøvebilder, hylletest-PDF og 45 etikett-renders, i 8 zip-filer. Lageret gikk fra 88 til 48,8 MB, under grensen på 50 MB hos jsDelivr. Prøven med poststempelet med det gamle stedsnavnet heter nå «forkastet» i Drive og er slettet her."],
 ["27.12.2026","Runde 20. Solbær er et arbeidsnavn, seks utkast fra Claude ligger i kapittel 1. 250 g får 1,2 mm x-høyde i stedet for måling. Ordmerket er tegnet for hånd, ikke Recoleta. Kunstprøvene flyttes til Drive for å komme under grensen på 50 MB."],
 ["27.12.2026","Runde 19. Til salgs i dag: Mandelykke, Sunntella, Cashewdrøm, jordbær, matcha og Pistasjel. FAQ-en om åpnet glass følger svaret fra runde 3. «100 %» får mellomrom. Recoleta forblir SemiBold 600, lisensen er ikke bekreftet."],
 ["27.12.2026","Runde 18: bare de fire nye størrelsene får strekkode, 46 nummer i stedet for 82 (12). Jordbær er fra EU, og nettsiden rettes (15). Alle smaker som selges vises, med status (13). Det finnes ingen filer utover det manualen har (19)."],
 ["27.12.2026","Runde 17: Instagram står på Lego, og begge poster. Nyhetsbrevet sendes med Brevo. Kunstbevisene flyttes fra GitHub til Google Drive (13). Fraktpris og retur kommer fra Lego (15). Spørsmålslisten i 17 er oppdatert med svarene fra runde 5–17."],
 ["27.12.2026","Runde 16: alarmen tegnes på nytt som vektor (4). Flyplasspakken er for Gardermoen, ingen kontakt ennå (14). Risoverdiene velges fra et ark med tre nivåer, og ikonlisten gås gjennom før noe tegnes (7)."],
 ["27.12.2026","Runde 15: metallrammen og filformatet avgjøres etter pris og prøve fra trykkeriet (5, 12). Gjennomgangen skjer per runde, ikke månedlig (18). Rettighetene til trio-bildene er i orden (9). Boden er et klappbord på 180 × 75 cm (14)."],
 ["27.12.2026","Rampene for Kastanjetta (#9A4A2C) og Hjernetrim (#2F4B6E) er godkjent etter prøvearket (5.4). De legges inn i Webflow når smakene kommer."],
 ["27.12.2026","Runde 14: «sant på glasset» gjelder alt merket lover, også telefonen og nettsiden (2). Alarmen i én farge tegnes nå, til stempelet (4). Helt Nøtta bærer bare nøtteknekkeren (3, 8). Rampene for Kastanjetta og Hjernetrim vises på et prøveark før Lego bestemmer (5)."],
 ["27.12.2026","Runde 13: to nivåer ikoner, Claude tegner utkast (7.8). Ingrediensplatene trykkes om i riso (7.9). Kakepiknik- og julemarkedsbildene er deres egne (9). AI-merking venter på en sjekk av hva som kreves (8)."],
 ["27.12.2026","Runde 12: familien står under regelen, som grunnen til den, og regelen blir én synlig linje på Om oss (2). «EST. 2025» kommer tilbake, lite, ved poststempelet (4). Helt Nøtta får høyst én liten opptreden per produktside (8)."],
 ["27.12.2026","Runde 11: betegnelsesformelen er regelen for nye smaker, høyst åtte ord, og glimtet er det samme overalt (10). «Space Mono»-navnene og Recoleta 700 ryddes med skriftryddingen (6). Uutilsynet skal leses, men siden kunne ikke nås ennå (16)."],
 ["27.12.2026","Runde 10: oppskrift og foto bestemmes av Lego og Barbora sammen, og Barbora tar bildene (18.1). Helt Nøtta kan lastes ned, etter reglene i 8. En presseside kommer etter den store publiseringen, og tilgjengelighetserklæringen går live med den (19, 16)."],
 ["27.12.2026","Runde 9: rød caps og overall er bodens kostyme, og den rutete duken hører til boden. De første trykksakene er visittkortet, takkekortet og QR-kortet, og QR-kortet peker til /produkter (14)."],
 ["27.12.2026","Runde 8: «Ett tegn roper. Resten hvisker.» er en regel. Lydbølgene er pensjonert, og nøtteknekkeren blir både foto og ikon (3). Én rampe per smak, med blekk som niende trinn (5)."],
 ["27.12.2026","Runde 7: «family» er begge, deres og kundens (7). Produksjonen vises bare i hender og glass. Barbora fotograferer de nye glassene før den store publiseringen, og malbildene slettes etter sjekk (9)."],
 ["27.12.2026","Runde 6: malutkastene slettes etter lenkesjekk, /product/ sender videre til /produkt/, anmeldelser bare fra ekte kunder, engelsk venter. Ny liste i 13.12 over alt som går ut med den store publiseringen."],
 ["27.12.2026","Runde 5: Helt Nøtta snakker aldri (8). Kunden er 25–50, med Legos ord i kapittel 1. Rekkefølgen ren, varm, vittig er bestemt (10). Manualen blir utgave 2027.1 når kapittel 0–19 er skrevet (18)."],
 ["22.12.2026","Runde 4: glatt bunn er alarmen (4.3). Faneikonet blir alarmen, nettsiden får ordmerket som SVG i #5A3A1C, og Anton og Plus Jakarta Sans fjernes. Alt dette går live med den store publiseringen. Tre skrifter, ingen fjerde (6)."],
 ["22.12.2026","FAQ-en sier 120 g, med prisene regnet om (15). Fire svar til: bare egne barn viser ansiktet (9), «100%» bare i taglinen, ellers «2 %» (10), et åpnet glass kan stå begge steder (15), og alle endringer i manualen går gjennom Lego (18)."],
 ["22.12.2026","Åtte svar fra Lego. Regelen er bestemt (2.1). Motivene er Vinterbro og Oslofjorden med en ferje (3, 7). Ordmerket får mandel som tredje farge (4.7). Knappene blir brune (5). Telefonsvareren leses inn av Lego, tre utkast i 10.4. Det minste glasset er 120 g (15). Manualen bruker tekstoransje for liten tekst (16). Alt går til nottanrop.no samlet med produktsidene."],
 ["19.12.2026","Kapittel 19 · Filer og kilder. Ordmerket i tre farger som SVG, alarmen og faneikonet som bilder, fotobriefen, fargene som JSON og tolv ingrediensikoner til nedlasting. Det som ikke deles, med grunn. Kildene i seks lag, fra det Lego og Barbora har sagt til regelverket, og det som ikke er lest. Lenken til fotobriefen i 9 peker nå på manualens egen fil, ikke på en grein. Recoleta: Lego mener lisensen gjelder 400, Medium og Bold; merket bruker SemiBold (600). Står som åpent i 19.2."],
 ["19.12.2026","Kapittel 18 · Forvaltning. Hvem foreslår, bestemmer og kan si nei. 19 steg for en ny smak, samlet fra kapittel 2, 5, 9–13 og 16, med henvisning dit regelen står. Statusordene forklart. Tilstanden talt direkte fra statusmerkene i manualen. Regler for loggen og hvor versjonene bor. Rollene er forslag."],
 ["19.12.2026","17.8 Lego har svart: datoene står, Lego gjør testene, kunden spørres «Hvem er det til?» etter betaling og gjetter pris når det er rolig. Resultatene føres i ny 17.9 Logg. Telefonloggen er startet."],
 ["19.12.2026","Kapittel 17 · Tester. Ti ting manualen tror om kunden, glasset og boden, hentet fra kapitlene, hver med en billig test, «feil hvis» skrevet på forhånd og en dato. Sju tester uten verktøy, et telleark for markedet uten navn eller alder, et kort for nye påstander og ti spørsmål bare Lego og Barbora kan svare på. Alt er forslag."],
 ["19.12.2026","16.3 og 16.10 Rettet på staging: navnet på logolenken, tekstoransje #a74a14 på cookie-lenken, km-tallene, avsnittsnumrene og lenkene på Allergeninformasjon, en hopp-lenke på alle sidene, og alt-teksten på toppbildet på Produkter uten produksjonsstedet. Rettingene ligger i sidekoden, webflow/site/tilgjengelighet.html. Funnet «to h1 på Produkter» var feil: den andre står i en skjult seksjon. nottanrop.no er ikke publisert."],
 ["18.12.2026","Kapittel 16 · Tilgjengelighet. Nettsiden er skannet på staging, 10 sider på mobil og PC: oransje som liten tekst, en logolenke uten navn, ingen hopp-lenke og to h1 på Produkter. Etikettene klarer EU-kravet til x-høyde i alle sju størrelser, med 250 g nærmest grensen. Manualen er skannet også, og har samme oransjefeil. Forslag: tekstoransje #a74a14. Norsk lov er ikke lest og står som åpent."],
 ["18.12.2026","15.7 Godkjent av Lego, alle fire gruppene. Ti FAQ-svar er lagt inn i Webflow, svaret om trening er arkivert, og de strukturerte dataene på FAQ-siden er skrevet om til de nye tekstene. Alt ligger på staging. nottanrop.no er ikke publisert. Gamle tekster er lagret i webflow/faq/."],
 ["18.12.2026","15.7 Utkast til ti FAQ-svar i fire grupper: stedet, helse og protein, andre merker, og ordet. Dagens tekst er beholdt der den ikke bryter en regel. Ett svar foreslås tatt ned. Ingenting er lagt inn i Webflow før Lego sier ja."],
 ["18.12.2026","Kapittel 15 · Kundereisen. Sju steg, fire veier inn og telefonen som går gjennom alt. FAQ-en på nettstedet er lest: ni steder der den sier noe annet enn glasset eller manualen, blant dem Nesodden, 100 g mot 120 g, kjølig mot romtemperatur, et svar om trening og protein, et konkurrentnavn og ordet økologisk. Ingenting på nettsiden er endret. Ti funn, sju spørsmål."],
 ["18.12.2026","12.6 Strekkoden: alle 70 glass og 12 gaveesker får GTIN (Legos svar). Lista med alle 82 ligger i art/etiketter-v8/gtin.csv, og motoren leser numrene derfra. 3 finnes, 79 hentes hos GS1 Norge."],
 ["18.12.2026","14.5 Flyplasspakken: selges på flyplassen, etter sikkerhetskontrollen (Legos svar). Da holder glassene vi har. Det som haster nå er strekkoden på gaveesken."],
 ["18.12.2026","Kapittel 14 · Fysisk. Det vi har sett på bodbildene, tegnene kapittel 3 tillater på marked, merch og brev, en skisse av boden, gaveesken og tre-pakken, flyplasspakken med haken i håndbagasjen, fem stempler, tre kortformater, tre ting å bære og et trykkark. Nesten alt nytt er forslag. Ni funn, sju spørsmål."],
 ["18.12.2026","Kapittel 13 · Digitalt. Lest direkte fra Webflow: 63 sider, sju variabelsamlinger, 25 komponenter og filene fra GitHub. Ni funn, blant dem 23 utkast fra malen, to produktmaler som svarer, og at Kastanjetta og Hjernetrim mangler i verdener. Ingenting på nettsiden er endret."],
 ["18.12.2026","9.3 Trykkplaten: produktbildene. Risoen bygges i settet, ikke i filteret. Sju regler, lysskisse, ti sett med vegg, bord og papirsol per smak, handleliste for kartong og fem bilder per smak. Klistremerket med drypp er fortsatt første bilde på produktsiden (Legos ord). Fotobriefen til Barbora har fått side to."],
 ["18.12.2026","9.2 Fotoretning: Onsdag morgen. Seks regler for fotografering, én redigering for alle bilder, hvitsjekken, før og etter på våre egne bilder, og en fotobrief på engelsk for Barbora (PDF). Avsnittene i kapittel 9 er flyttet ett nummer ned."],
 ["18.12.2026","Kapittel 9 · Foto. Alle 61 egne bilder i nettsidens bibliotek er gått gjennom. Funn: alle viser de gamle etikettene, to står i hvit fotoboks, og en alt-tekst på nettsiden nevner produksjonsstedet. Kapittel 8 har fått Legos ord om nøtteknekkeren: han knekker problemet og gjør det til et frø."],
 ["18.12.2026","Kapittel 8 · Helt Nøtta. Han er Lego, og Legos ord om nøden og det som bærer videre åpner kapitlet. Dosen per flate er oppdatert: Lego har sagt ja til at han kan være på produktsidene, sparsomt, og kapittel 3 er rettet etter det."],
 ["18.12.2026","Kapittel 7 · Grafisk system. Legos ord om familie og hverdag står øverst, ordrett. Trykkstabelen kan skrus av og på lag for lag. Funnet: hver forskyvning i koden går ned mot høyre, i tråd med lyset, men etikettene og globusen bruker ulike verdier for korn og raster. Kapittel 2 har fått et spørsmål om hvor familien står."],
 ["18.12.2026","Kapittel 2 · Ideen. Lego heller mot «Sant på glasset. Et smil på kjøpet.» som regelen. «Ren først. Så et glimt.» står under som arbeidsmåten. Fire prøver med nei, ja, nei, og grensen der smilet er null."],
 ["18.12.2026","Kapittel 10 · Stemme. Alle ti betegnelsene delt i hva det er og glimtet, telefonspråket samlet fra glass, lokk, forsegling og nettside, og en stemmesjekk som finner ordene vi ikke bruker."],
 ["18.12.2026","Kapittel 12 · Emballasje. Alle sju glass med etikettmål regnet fra glassets mål, status per smak for næring, opprinnelse og GTIN, lokk og forsegling med det som må måles. Etikettmotoren stopper nå også når et poststempel ligger over tekst: 13 treff rettet."],
 ["18.12.2026","Brødteksten på 400, 350 og 230 g løftet fra 2,45 til 2,5 mm (Legos ja). Infokortet 2 mm bredere. Marginen over EU-kravet til x-høyde er doblet til 0,06 mm. 30 etiketter tegnet på nytt."],
 ["18.12.2026","Kapittel 6 · Typografi. Nettskalaen målt i nettleseren, etikettstørrelsene regnet mot EU-kravet for hvert glass. Funnet: 400, 350 og 230 g lå bare 0,03 mm over kravet, og nettsiden laster to skrifter fra Google som forsiden ikke bruker."],
 ["18.12.2026","Kapittel 4 · Logo. Filene kartlagt: ordmerket finnes som vektor, alarmen bare som bilde, og alarmen finnes i to tegninger. Forslag til proporsjoner, luft og minstestørrelser, med testark for utskrift. Funnet: fanen på nottanrop.no viser malens rosa smultring, ikke merket."],
 ["17.12.2026","Kiosken på Nesset tatt ut av fortellingen i kapittel 0: «Laget for hånd ved Oslofjorden.» Stedet står bare som et faktum i 3.9, merket midlertidig."],
 ["17.12.2026","Poststempelet bestemt av Lego: det sier fortsatt Vinterbro, fordi Kiosken på Nesset er et midlertidig sted. Teksten er tilpasset ringen, så «FOR HÅND» ikke lenger faller av. Etiketter, lokk og gaveesker er tegnet på nytt."],
 ["17.12.2026","Telefonen avklart: Lego svarer på 929 70 305 mandag til fredag kl. 9–17. Nytt forslag: telefonsvarer i merkets stemme utenom."],
 ["17.12.2026","Stedene avklart av Lego: firmaadressen er Nessetveien 75, 1407 Vinterbro; produksjonen skjer på Kiosken på Nesset. Kapittel 1 og 3 rettet. Nytt forslag: poststempelet sier Kiosken på Nesset."],
 ["16.12.2026","Ny oppbygging: sidemeny, søk, kopier-farge, veikart og endringslogg. Kapittel 3 · Symboler og mening og kapittel 5 · Farge skrevet. Merkearkitektur flyttet fra kapittel 2 til 11."],
 ["16.12.2026","Kapittel 1 · Hvorfor og for hvem og merkearkitekturen skrevet. Skjult staging-side på Webflow."],
 ["16.12.2026","Kapittel 0 · Hvor vi står, med svarene på de fem spørsmålene."]
];
const $=id=>document.getElementById(id);
const app=$("app");
const tag={skrevet:"",ny:"ny",kommer:"kommer"};

/* sidemeny: kapitler + underseksjoner fra dokumentet selv */
const kids=id=>{
 const start=$(id);if(!start)return[];
 const out=[];let el=start.nextElementSibling;
 while(el&&!el.classList.contains("kap")&&el.id!=="veikart"){
  if(el.tagName==="SECTION"&&el.id){const h=el.querySelector("h2");if(h)out.push([el.id,h.childNodes[0].textContent.trim()])}
  el=el.nextElementSibling}
 return out};
$("toc").innerHTML=`<details open><summary>Innhold</summary><ol>${KAP.map(k=>{
 const href=k[2]?"#"+k[2]:"#veikart";
 const sub=k[2]?kids(k[2]):[];
 return `<li class="${k[3]}"><a href="${href}" data-kap="${k[2]}"><span class="n">${k[0]}</span><span>${k[1]}</span>${tag[k[3]]?`<i>${tag[k[3]]}</i>`:""}</a>${sub.length?`<ol>${sub.map(s=>`<li><a href="#${s[0]}">${s[1]}</a></li>`).join("")}</ol>`:""}</li>`}).join("")}</ol></details>`;
if(matchMedia("(max-width:1039px)").matches)$("toc").querySelector("details").removeAttribute("open");

/* veikart og logg */
$("road").innerHTML=KAP.map(k=>`<div class="${k[3]==="kommer"?"":"ok"}"><small>${k[0]} · ${k[3]==="kommer"?"kommer":"skrevet"}</small><b>${k[1]}</b>${k[4]}</div>`).join("");
$("logg").innerHTML=LOGG.map(l=>`<li><span>${l[0]}</span><div>${l[1]}</div></li>`).join("");

/* hvor er vi: marker aktiv lenke */
const links=[...$("toc").querySelectorAll("a[href^='#']")];
const byId=new Map(links.map(a=>[a.getAttribute("href").slice(1),a]));
const targets=[...app.querySelectorAll("main [id]")].filter(e=>byId.has(e.id));
let cur=null;
const obs=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){
 const a=byId.get(e.target.id);if(!a||a===cur)continue;
 links.forEach(l=>l.classList.remove("akt"));a.classList.add("akt");cur=a;
 const sub=a.closest("ol ol"),li=sub?sub.parentElement:a.parentElement;
 if(sub)li.querySelector("a").classList.add("akt");
 $("toc").querySelectorAll("li.open").forEach(x=>x!==li&&x.classList.remove("open"));li.classList.add("open");
 const side=a.closest(".side");if(side&&side.scrollHeight>side.clientHeight){const y=a.offsetTop;if(y<side.scrollTop+80||y>side.scrollTop+side.clientHeight-80)side.scrollTo({top:y-side.clientHeight/3,behavior:"smooth"})}
}},{rootMargin:"0px 0px -70% 0px"});
targets.forEach(t=>obs.observe(t));

/* søk i hele manualen */
const idx=[...app.querySelectorAll("main section[id], main header[id]")].map(s=>{
 const h=s.querySelector("h1,h2");
 return{id:s.id,t:h?h.childNodes[0].textContent.trim():s.id,x:(s.innerText||s.textContent).replace(/\s+/g," ")}});
const esc=t=>t.replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]));
const box=$("treff"),inp=$("sok");
inp.addEventListener("input",()=>{
 const q=inp.value.trim().toLowerCase();
 if(q.length<2){box.classList.remove("on");box.innerHTML="";return}
 const hits=idx.map(s=>{const i=s.x.toLowerCase().indexOf(q);return i<0?null:{s,i,n:s.x.toLowerCase().split(q).length-1}}).filter(Boolean).sort((a,b)=>b.n-a.n).slice(0,14);
 box.innerHTML=hits.length?hits.map(h=>{const a=Math.max(0,h.i-40),sn=h.s.x.slice(a,h.i+q.length+60);
  const re=new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),"ig");
  return `<a href="#${h.s.id}"><b>${esc(h.s.t)}</b><span>${a?"… ":""}${esc(sn).replace(re,m=>`<mark>${m}</mark>`)} …</span></a>`}).join(""):`<div class="tom">Ingen treff på «${esc(inp.value)}».</div>`;
 box.classList.add("on")});
box.addEventListener("click",e=>{if(e.target.closest("a")){box.classList.remove("on");inp.value=""}});

/* klikk for å kopiere en verdi */
const toast=$("toast");let tt;
app.addEventListener("click",e=>{const el=e.target.closest("[data-copy]");if(!el)return;
 const v=el.getAttribute("data-copy");
 (navigator.clipboard?navigator.clipboard.writeText(v):Promise.reject()).then(()=>{toast.textContent=`Kopiert: ${v}`},()=>{toast.textContent=v}).finally(()=>{toast.classList.add("on");clearTimeout(tt);tt=setTimeout(()=>toast.classList.remove("on"),1600)})});

/* nedlasting i Claude: der vanlige lenker ikke får laste ned, går filene gjennom downloads.save. På staging er window.claude borte, og lenkene virker som før. */
const vis=(m,ms)=>{toast.textContent=m;toast.classList.add("on");clearTimeout(tt);tt=setTimeout(()=>toast.classList.remove("on"),ms||2400)};
if(window.claude&&typeof window.claude.use==="function"){
 let dl=null;window.claude.use("downloads").then(n=>{dl=n},()=>{});
 app.addEventListener("click",async e=>{
  const a=e.target.closest('a[href^="img/"]');if(!a||!dl)return;
  const href=a.getAttribute("href"),navn=href.split("/").pop();
  if(!/\.(svg|webp|png|pdf|json)$/i.test(navn))return;
  e.preventDefault();
  try{const r=await fetch(href);if(!r.ok)throw{code:"unavailable"};
   await dl.save({filename:navn,data:await r.blob()});vis(`Lagret: ${navn}`)}
  catch(f){const c=f&&f.code;
   if(c==="declined")return;
   vis(c==="rate_limited"?"Vent litt, og prøv igjen.":c==="host_unavailable"?"Denne appen kan ikke lagre filer. Åpne manualen i en nettleser.":`Fikk ikke lagret ${navn}.`,3600)}});
}
}
