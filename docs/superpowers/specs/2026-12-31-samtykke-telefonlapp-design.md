# Samtykke som telefonlapp

Approved by Lego 31.12.2026 («Build the phone slip»), from the sketch shown the same day.

**Why.** The cookie panel had a house frame around Consent Pro's default insides (white header, grey footer, grey switches at 1.5:1) and orange buttons, which the ruling of 22.12.2026 retires.

**Approaches.** (a) Only fix the leftovers on today's card: tidy, not more Nøttanrop. (b) The phone-message slip from the lid and label: *picked*. A consent choice is a form, and the brand already owns one.

**Design.** Orange band «TELEFONBESKJED · HASTER IKKE», tape, halftone shadow. Brown «Avvis» and «Godta», always identical. Switches with ink edge, brown when on, «AV»/«PÅ» in words. «Alltid på» is a stamp. Helt Nøtta with the phone on the first banner only, never in the panel, so he never nudges a choice. The blocked-embed frame and the reopen button follow.

**Non-goals.** No change to copy, categories, or what Consent Pro does.

**How.** CSS only (`webflow/site/samtykke.css` v3); new words and pictures are pseudo-elements, so the Webflow component is untouched. Way back: the footer link at commit `0c4481a`.

**My calls.** On phones the buttons stack and he shrinks. The focus ring is key ink, not orange (orange on cream is under 3:1).
