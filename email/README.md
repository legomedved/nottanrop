# Nyhetsbrev: from the Webflow footer to a welcome series in Brevo

```
Webflow footer form ("Email Form", every page)
   │  webflow/nyhetsbrev/nyhetsbrev.js (also keeps Webflow's own copy of the submission)
   ▼
Brevo subscription form  ──►  confirmation email (double opt-in)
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
| `webflow/nyhetsbrev/nyhetsbrev.js` | The bridge: posts the footer form's address to the Brevo form |

## Change an email

Edit `email/build.py`, run it, commit, push, then update the template in Brevo
(Templates → the template → edit code, or have Claude update it from the new jsDelivr URL).
The automation keeps **its own copy** of each template. After changing a template, re-pick it in the automation's
email step, or the old text keeps going out.

**Date-bound text:** the P.S. about Spleis in email 1 mentions 14 December. Remove it after the campaign ends.

## Still to do by hand in Brevo (no API for these)

1. **Authenticate nottanrop.no** (Senders, domains & IPs → Domains → Add domain), and put the DKIM, Brevo-code and DMARC records in DNS. Without this, mail from hei@nottanrop.no goes to spam or gets rewritten.
2. **Create the subscription form** (Contacts → Forms → Create a subscription form): only the email field, list «Nøttanrop – nyhetsbrev», **double opt-in** on with a Norwegian confirmation email, reCAPTCHA **off** (the bridge can't solve one). Copy the `action` URL from Share → HTML code.
3. Add to the Webflow site footer (Site settings → Custom code → Footer), pinned to a commit:
   ```html
   <script src="https://cdn.jsdelivr.net/gh/legomedved/nottanrop@<commit>/webflow/nyhetsbrev/nyhetsbrev.js"
           data-brevo-form="https://XXXX.sibforms.com/serve/YYYY" defer></script>
   ```
4. Sign up with a test address, confirm it, check that the address lands on list 3 and that email 1 arrives. Then activate the automation.
