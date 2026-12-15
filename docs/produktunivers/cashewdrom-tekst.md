# Cashewdrøm: tekst og kilder (utkast)

Every line of copy for the Cashewdrøm world (`/produkt/cashewdrom`), with its slot and its source. Same rules and format
as `sunntella-tekst.md`. Status of every line: **utkast** until Lego approves it. A sourced slot without an approved
line stays hidden (`data-nan-kilde=""`). Written 4 Dec 2026; every quote below was read on the page it cites, the same
day.

Rules applied: no fact without a source; nothing beyond the label (no protein, nutrition or health claims, no health
statistics, and none of the "filling" or fat talk from Lego's 2 Dec story); no "økologisk"; no competitor, named or
hinted (the sweets Lego named as inspiration stay out); suppliers by origin only.

Source labels: **[Lego]** said or confirmed by Lego · **[etikett]** the jar's label · **[side]** the current live page
(Lego's earlier copy) · **[KILDE MANGLER]** needs a source not yet read · **[bekreft]** a company fact only Lego can
confirm.

**The jar's idea, in Lego's words (2 Dec):** not a statement but permission; "not so guilty pleasure"; "you can find
yourself guilty standing close to your snack shelf 2 a.m."; white, "flawless … the best design of the thing that you
barely notice because they just work"; the geography as "serenity of an evening … a traveller's dream destination".

---

## 1. Hero (`hero`)

| Line | Text | Source |
|---|---|---|
| Eyebrow | Håndlaget ved Oslofjorden | [side] |
| Name | Cashewdrøm | — |
| Line | Cashew-kokos krem for de små timer. | [Lego, 5 Dec]: his wording. Live in the CMS since 5 Dec |
| Alt text | Et kjøkken klokka to om natta: skapdøra står på gløtt, et halvtomt glass Cashewdrøm med skjeen i. I vinduet er det allerede morgen i cashewlundene i Vietnam, med Oslofjorden over. Helt Nøtta sover på øverste hylle med en cashew i potene. | describes the final art (direction A, Lego 5 Dec) |

## 2. Timen (`time`): Lego's 2 a.m., his voice

| Line | Text | Source |
|---|---|---|
| Eyebrow | Klokka to om natta | the spine (`src/timer.js`) |
| Heading | Lyst på natta | [Lego, 5 Dec]: his proposal, **approved** ("lyst på natta works great"). "Lyst" is both craving and bright: the white jar is the lightest thing in the dark kitchen |
| Text | Klokka to om natta, foran skapet. Du trenger ikke noe, du har bare lyst. Ta skjeen. Cashew, kokos, litt rørsukker og en klype salt. Mildt og rundt, ingenting å skamme seg over. | [Lego, 2 Dec]: the snack shelf at 2 a.m., "being okay with your pleasures"; ingredients [etikett]. **Draft words, for Lego to rewrite in his own** |
| Optional | Når klokka er to her, er den åtte om morgenen i Vietnam. Der har dagen begynt. | Vietnam: «ICT is used all year round as Vietnam does not observe daylight saving time» (UTC+7, en.wikipedia «Time in Vietnam») · Norway: «the standard time is the Central European Time (CET). Norway observes Summer Time» (en.wikipedia «Time in Norway»): UTC+1 in winter, so 02:00 in Oslo is 08:00 in Vietnam. **True only in winter time (late Oct to late Mar); in summer it is 07:00.** Proposal: say "om vinteren", or leave the exact hour out. |

Left out on purpose: the half jar eaten "like a real munchie type" and how it compares with other snacks (a hinted
comparison), and the "filling you up" and saturated-fat parts (nutrition talk).

## 3. Feltet (`felt`): the cashew tree

| Line | Text | Source |
|---|---|---|
| Eyebrow | Feltet | — |
| Heading | Vietnam | origin, grown there [Lego, 4 and 5 Dec] |
| Text 1 | Cashewtreet er alltidgrønt og hører hjemme i tropisk Sør-Amerika. Portugiserne tok det med seg på 1500-tallet, og derfra spredte det seg til Asia og Afrika. Vår cashew er dyrket i Vietnam. | SNL «kasjutre» (Finn Ervik): «Kasjutre er et opptil 12 meter høyt alltidgrønt tre» · «Arten hører hjemme i Trinidad og tropisk Sør-Amerika» · en.wikipedia «Cashew» (edited 26 Nov 2026): «The Portuguese took it to Goa … between 1560 and 1565. From there, it spread throughout Southeast Asia and eventually Africa.» (that last sentence is marked *citation needed* on Wikipedia; Goa and the 1500s are cited) |
| Text 2 | Det vi kaller nøtta, henger under en frukt, cashew-eplet. Én nøtt per frukt. | SNL «kasjutre»: «Når kasjunøtten er moden, svulmer fruktstilken opp og blir saftig. Denne er spiselig og kalles kasjueple.» · Wikipedia: «a kidney … shaped drupe that grows at the end of the cashew apple» · [side] already says "én nøtt per frukt" |
| Text 3 | Skallet er fullt av en etsende olje. Derfor får du aldri kjøpt cashew med skall. | SNL «kasjutre»: «Fruktveggen, nøtteskallet, har tallrike, små oljerom med en olje som blir svart i luft, og som er etsende og allergen.» · Wikipedia: «Because it can cause dermatitis, cashews are typically not sold in the shell to consumers.» |
| Optional | Vietnam dyrket rundt 306 000 tonn cashew med skall i 2024. Bare Elfenbenskysten, India og Tanzania dyrket mer. | Wikipedia «Cashew», table «Cashew production 2024, tonnes» (source FAOSTAT): Ivory Coast 944,673 · India 794,910 · Tanzania 528,262 · Vietnam 306,185 |

`data-nan-kilde`: https://snl.no/kasjutre

**Answered [Lego, 5 Dec]: our cashews are grown in Vietnam.** So the window can show a Vietnamese cashew orchard,
and the labour listing below is about our kind of nut. The region stays unnamed: `notter.json` has «Sørøst-Vietnam
(antatt)», which is assumed, not confirmed.

## 4. Skapningen (`skapning`): hidden for now [KILDE MANGLER]

No sourced creature yet. Cashew flowers are pollinated by insects (bees, flies; search results point to ICAR and
Brazilian studies), but every page that could be read about it was blocked or behind a bot check, which this session
does not get past. Candidates, once a source opens: a native bee on cashew flowers, or the bats that eat cashew apples.
The slot stays hidden; Helt Nøtta asleep on the shelf is the creature of this page for now.

## 5. Ingredienser (`ingredienser`)

| Ingredient | Why (one line) | Source |
|---|---|---|
| Cashewnøtter | Den myke, runde smaken. Vi rister dem lett. | [side] ("Vi rister den lett, så den blir myk og rund heller enn skarp") · [etikett]: «Tørristede cashewnøtter», so the roasting is on the label; "lett" is still a company fact |
| Kokosnøtt | Den milde, tropiske sødmen. Fra Sri Lanka. | [side] |
| Rørsukker | Litt. Ikke mer. | [side] ("En liten mengde uraffinert rørsukker fra Brasil") |
| Havsalt | En klype, så du kjenner nøtta. | [side] |

Notes for Lego:
1. The page's "Cashewdrøm er ikke en ekte nøtt, men kjernen i en steinfrukt": sources say the nut is the seed of a
   drupe (Wikipedia) and "kasjunøtten" is «frøet» (SNL). The line holds.
2. "uraffinert" and "lett" (how lightly) are company facts **[bekreft]**; that the nuts are roasted is on the label («Tørristede cashewnøtter»).
3. Lego (2 Dec): "the only processing is just cracking and baking". Lovely, but "baking" here means roasting, and the
   stone grinding is processing too. Keep it out unless Lego wants it phrased as the steps themselves.

## 6. Slik lages det (`prosess`)

| Line | Text | Source |
|---|---|---|
| Eyebrow | Slik lages det | — |
| Heading | Fjorten timer, til den blir hvit | utkast |
| Text 1 | Vi rister cashewen lett. Så går den på stein med kokosen i rundt 14 timer, til den er glatt som pisket krem. | 14 hours [side: "Rundt 14 timer på stein"]; "pisket krem" is Lego's image (2 Dec, whisked egg whites, whipped cream) |
| Text 2 | Den er så hvit at det ikke er noe å se på. Det er meningen. | [Lego, 2 Dec]: "since it's so white, there's nothing to look at … the flawless is the best design" |

## 7. Skyggesiden (`skygge`): kept [Lego, 5 Dec: "good with shadow"]

| Line | Text | Source |
|---|---|---|
| Eyebrow | Skyggesiden | — |
| Heading | Hvem dyrker cashewen? | utkast |
| Text 1 | Cashewen vår er dyrket i Vietnam. USAs arbeidsdepartement fører cashew fra Vietnam på listen over varer laget med barnearbeid. Tallene bak er fra Vietnams egen undersøkelse i 2012: rundt 14 500 barn arbeidet med å dyrke cashew. | grown in Vietnam [Lego, 5 Dec] · US DOL ILAB, *List of Goods Produced by Child Labor or Forced Labor* (read 4 Dec 2026): «There is evidence that children ages 5 to 17 grow cashews in Vietnam. According to the Government of Vietnam's National Child Labor Survey 2012, the results of which were published in 2014, an estimated 14,469 child laborers work to grow cashews.» Listed for **child labor** (not forced labour). |
| What we do | Hva gjør vi med det? Foreløpig ingenting. Men vi bryr oss, og vi vil ikke late som det ikke finnes. | [Lego]'s Mandelykke line, approved for that page |

`data-nan-kilde`: https://www.dol.gov/agencies/ilab/reports/child-labor/list-of-goods

Notes:
- The year is in the text on purpose: the listing stands today, but the count is from 2012.
- Dropped: the line about the shell oil burning shellers' hands. The oil being corrosive is sourced (SNL), what it does
  to workers' hands is not (the study page was blocked). It can come back with a source.
- Rørsukker from Brazil: the same list names Brazil for sugarcane (as on Sunntella). Same decision as there.

## 8. Oppskrift (`oppskrift`)

| Line | Text | Source |
|---|---|---|
| Eyebrow | Oppskrift | — |
| Heading | Rett fra glasset | [side]: "Til dessert, rett fra glasset, sent på kvelden." |
| Text | Du trenger en skje. Det er hele oppskriften. Vil du gjøre det skikkelig: knekkebrød, banan i skiver, Cashewdrøm på toppen. | [side]: "På knekkebrød med banan." |

## 9. Gave (`gave`)

| Line | Text | Source |
|---|---|---|
| Heading | Ta med et glass | as Mandelykke |
| Text | Til den som også er våken klokka to. | utkast |

---

## Lego's answers (5 Dec)

1. Grown in Vietnam. 2. Shadow kept. 3. Timen heading: "Lyst på natta" (his), text still a placeholder for his words.
4. Hero line, his words: «Cashew-kokos krem for de små timer.» 5. Direction **A** (Natt). 6. The wall was "too dark
and … not resembling the brand color": recoloured; of teal and aqua he chose "cashewdrøm aqua, like coconut" (staging, 5 Dec).

## Found in passing (not Cashewdrøm copy)

- «Nettbutikken åpner 1. desember.» and «Si ifra når vi åpner» are still in the product template's HTML, but visitors
  never see them: on all three live pages a script hides the button and swaps the note for «Gavekort kan du kjøpe på
  Spleis.» (checked in a browser, 5 Dec). Search engines and no-script readers still get the old line. The shop is open
  [Lego, 5 Dec]; the template's static text can be updated with the next site publish.

## Sources read

- SNL «kasjutre», https://snl.no/kasjutre
- en.wikipedia «Cashew» (last edited 26 Nov 2026), «Time in Vietnam», «Time in Norway»
- US DOL ILAB, List of Goods (print view of the full list), read 4 Dec 2026
- Tried and blocked from this session (not used): Vietnamese trade press and agencies (itpc.hochiminhcity.gov.vn,
  vietnamnews.vn, vov.vn, vietnamnet.vn), ijdvl.com, ICAR (krishi.icar.gov.in, cashew.icar.gov.in), vi.wikipedia;
  PMC answered with a bot check, not passed.

## In the CMS (15 Dec 2026, staging only)

Update, same day: the collection now has a time heading field (time-tittel), bound to the Timen heading. This jar\'s heading is «Lyst på natta»; the note below about the template heading is out of date.

Lego (15 Dec): «yes go on with first». Draft copy put in the Produktunivers item `cashewdrom` (published; shows on
staging, hidden on the live domains by aktiv()). Every line is still **utkast**. Calls made, for Lego to check:
- Timen: the draft text; the heading shown is the template's «Hvert glass har sin time», because the collection has
  no time heading field. «Lyst på natta» (approved) is therefore not on the page yet.
- Feltet: SNL facts only (the linked source). The Portuguese sentence (Wikipedia, partly *citation needed*) and the
  production figure left out. Text 3 reworded from «Derfor får du aldri kjøpt cashew med skall» to «derfor selges
  cashew nesten aldri med skall», because the source says «typically not sold in the shell».
- Skapningen: empty, so the section stays hidden (no source yet).
- Optional Vietnam-time line left out (true only in winter).
- Ornaments: the 14 hours on stone in the jar's aqua, loose cashews on the recipe sheet.
