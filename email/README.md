# Nyhetsbrev: from the Webflow footer to a welcome series in Brevo

```
Webflow footer form ("Email Form", every page)
   │  webflow/nyhetsbrev/nanbrevo.js = Webflow site script «nanbrevo3» (footer)
   ▼
Brevo form «Nyhetsbrev – nettsiden»  ──►  template 8, Norwegian confirmation (double opt-in)
   │ confirmed
   ▼
List 3 «Nøttanrop – nyhetsbrev»  ──►  automation «Nyhetsbrev – velkomstserie (3 e-poster)»
                                       day 0  template 5  Anropet er mottatt
                                       day 3  template 6  Tre glass, få ingredienser og null tull
                                       day 7  template 7  Én skje, mange muligheter: fra Nøttekjøkkenet
```

Days 3 and 7 wait for 08:00–20:00 (09:00 at weekends), Oslo time.

## Files

| File | What it is |
|---|---|
| `email/build.py` | All three emails in one place: copy, colours, links. `python3 email/build.py <commit>` writes `email/out/*.html` with images pinned to that commit |
| `email/img/` | Email-safe JPG/PNG (email clients don't show WebP): logo, Helt nøtta on the phone and in flight, almond panel |
| `email/out/` | The built HTML. Brevo templates 5, 6 and 7 were created from these files via jsDelivr |
| `webflow/nyhetsbrev/nanbrevo.js` | The bridge (`#Footer-Contact-Form` → Brevo form, Norwegian success/error text, consent line). Registered in Webflow as inline site script `nanbrevo3`, which replaced the earlier, never-finished `nanbrevo2`. Max 2000 characters |

## Change an email

Edit `email/build.py`, run it, commit, push, then update the template in Brevo
(Templates → the template → edit code, or have Claude update it from the new jsDelivr URL).
The automation keeps **its own copy** of each template. After changing a template, re-pick it in the automation's
email step, or the old text keeps going out.

**Date-bound text:** the P.S. about Spleis in email 1 mentions 14 December. Remove it after the campaign ends.

## Status (2 Dec 2026)

- Done: nottanrop.no authenticated in Brevo (DKIM via GoDaddy, branded links on em.nottanrop.no); form with double opt-in to list 3; templates 0-3 (ids 8, 5, 6, 7); `nanbrevo3` on the site.
- Automation: Brevo's API refused to create it (503), so it is built by hand in Brevo: list 3 → template 5 → 3 days → template 6 → 4 days → template 7.
- Old Brevo form (the one `nanbrevo2` used) can be deleted in Brevo → Forms.
