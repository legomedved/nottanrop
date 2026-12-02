"""Builds the three welcome emails (email/out/*.html) from one shell.
Images are served from jsDelivr pinned to IMG_REF, so emails never change by surprise."""
import os, sys
IMG_REF = sys.argv[1] if len(sys.argv) > 1 else "main"
IMG = f"https://cdn.jsdelivr.net/gh/legomedved/nottanrop@{IMG_REF}/email/img"
SITE = "https://www.nottanrop.no"
BROWN, CREAM, ALMOND, ORANGE, CAMEL = "#5A3A1C", "#FBF7F3", "#F5E0C6", "#FF7A2A", "#C49A6C"
SERIF = "Georgia, 'Times New Roman', serif"
SANS = "'DM Sans', Arial, Helvetica, sans-serif"
P = f"margin:0 0 16px;font-family:{SANS};font-size:16px;line-height:1.6;color:{BROWN};"
H1 = f"margin:0 0 16px;font-family:{SERIF};font-size:32px;line-height:1.2;font-weight:bold;color:{BROWN};"
H2 = f"margin:0 0 12px;font-family:{SERIF};font-size:22px;line-height:1.3;font-weight:bold;color:{BROWN};"
GREET = 'Hei{% if contact.FIRSTNAME %} {{ contact.FIRSTNAME }}{% endif %},'

def button(label, href):
    return (f'<table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center" style="margin:8px auto 0;width:70%;">'
            f'<tr><td data-role="cta-primary" align="center" style="background-color:{BROWN};border-radius:999px;padding:14px 24px;width:70%;white-space:nowrap;">'
            f'<a href="{href}" style="color:#FFFFFF;font-family:{SANS};font-size:16px;font-weight:bold;text-decoration:none;">{label}</a>'
            f'</td></tr></table>')

def header():
    return (f'<tr><td style="padding:32px 40px 8px 40px;border-top:6px solid {ORANGE};" align="center">'
            f'<img data-role="logo" src="{IMG}/logo-wordmark.png" alt="Nøttanrop" width="180" style="width:180px;height:auto;display:block;margin:0 auto;"></td></tr>')

def image(name, alt, width=360):
    return (f'<tr><td align="center" style="padding:16px 40px 0px 40px;">'
            f'<img src="{IMG}/{name}" alt="{alt}" width="{width}" style="width:{width}px;max-width:100%;height:auto;display:block;margin:0 auto;"></td></tr>')

def section(inner, bg=None, pad="24px 40px 24px 40px"):
    b = f"background-color:{bg};" if bg else ""
    return f'<tr><td style="{b}padding:{pad};">{inner}</td></tr>'

def footer():
    s = f"margin:0 0 8px;font-family:{SANS};font-size:12px;line-height:1.6;color:#6B5A4A;text-align:center;"
    return (f'<tr><td style="background-color:#F1ECE6;padding:32px 40px 32px 40px;text-align:center;">'
            f'<p style="{s}">Ved nøtt-nød – ring oss: 980 48 585 · <a href="{SITE}" style="text-decoration:none;"><span style="color:#6B5A4A;text-decoration:underline;">nottanrop.no</span></a></p>'
            f'<p data-role="address" style="{s}">Nøttanrop · Ramen &amp; Pho AS, Nessetveien 75, 1407 Vinterbro</p>'
            f'<p data-role="copyright" style="{s}">&copy; 2026 Nøttanrop. Du får denne e-posten fordi du meldte deg på nyhetsbrevet vårt.</p>'
            f'<p data-role="unsubscribe" style="margin:0;font-family:{SANS};font-size:12px;line-height:1.6;color:#6B5A4A;text-align:center;">'
            f'<a href="{{{{ unsubscribe }}}}" style="text-decoration:none;"><span style="color:#6B5A4A;text-decoration:underline;">Meld deg av</span></a></p>'
            f'</td></tr>')

def page(subject, preview, rows):
    return ("<!DOCTYPE html>\n"
            f'<html lang="nb"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{subject}</title>'
            '<style>body{margin:0;padding:0;-webkit-text-size-adjust:100%}table{border-collapse:collapse}img{border:0;display:block}'
            '@media (max-width:600px){.col-50{display:block!important;width:100%!important;max-width:100%!important}}</style></head>'
            f'<body style="margin:0;padding:0;background-color:{ALMOND};font-family:{SANS};">'
            f'<div style="display:none;max-height:0;overflow:hidden;">{preview}</div>'
            '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"><tr><td align="center" style="padding:0px 10px 0px 10px;">'
            f'<table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;width:100%;background-color:{CREAM};">'
            + "".join(rows) +
            "</table></td></tr></table></body></html>\n")

def two_col(left, right):
    cell = 'valign="top" style="padding:0px 12px 0px 12px;"'
    return (f'<tr><td style="padding:1px 28px 24px 28px;"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"><tr>'
            f'<td width="50%" class="col-50" {cell}>{left}</td><td width="50%" class="col-50" {cell}>{right}</td>'
            '</tr></table></td></tr>')

def sign():
    return (f'<p style="{P}">Svar gjerne på denne e-posten. Den havner rett hos oss, og vi leser alt.</p>'
            f'<p style="{P}margin:0;">Varm hilsen fra fjorden,<br>Barbora og Lubomir</p>')

EMAILS = {}

# 1. Day 0: welcome
s1 = "Anropet er mottatt. Velkommen til Nøttanrop"
p1 = "Takk for at du meldte deg på. Her er hvem vi er, og hva du kan vente deg fra oss."
EMAILS["01-velkommen"] = (s1, p1, page(s1, p1, [
    header(),
    image("heltnotta-telefon.jpg", "Helt nøtta, ekornet vårt, tar telefonen", 300),
    section(
        f'<h1 data-role="headline" style="{H1}">Anropet er mottatt</h1>'
        f'<p data-role="body-text" style="{P}">{GREET}</p>'
        f'<p style="{P}">takk for at du ringte inn. Du står nå på lista til Nøttanrop, et lite verksted for nøttepålegg ved Oslofjorden. Vi er Barbora og Lubomir.</p>'
        f'<p style="{P}">Det hele startet med et hjemmelaget mandelsmør som Barbora ga bort i gave. Folk sa «dette redder dagen». Så vi fortsatte. I dag lager vi Mandelykke, Sunntella og Cashewdrøm for hånd, av ekte nøtter, uten palmeolje og uten tull.</p>'
        f'<p style="{P}">Fra oss får du nye glass før alle andre, oppskrifter fra Nøttekjøkkenet og en og annen historie fra fjorden. Ikke for ofte. Bare når vi har noe å si.</p>'
        + button("Se glassene", f"{SITE}/produkter")),
    section(
        f'<p style="{P}margin:0;"><strong>P.S.</strong> Akkurat nå kjører vi «Nødanrop for Nøttanrop» på Spleis, fram til 14. desember. Hvert bidrag er et anrop, og vi hører alle sammen. '
        f'<a href="https://www.spleis.no/project/513075" style="color:{BROWN};text-decoration:underline;">Se kampanjen</a></p>',
        bg="#FFF1E9", pad="20px 40px 20px 40px"),
    section(sign()),
    footer(),
]))

# 2. Day 3: what's in the jar
s2 = "Tre glass, få ingredienser og null tull"
p2 = "Mandelykke er mandler og salt. Det er hele oppskriften. Her er hva som er i de to andre."
def jar(name, color, line, ingr):
    return (f'<p style="{P}margin:0 0 4px;"><strong style="font-family:{SERIF};font-size:20px;color:{color};">{name}</strong></p>'
            f'<p style="{P}margin:0 0 4px;">{line}</p>'
            f'<p style="{P}font-size:14px;color:#6B5A4A;">{ingr}</p>')
EMAILS["02-i-glasset"] = (s2, p2, page(s2, p2, [
    header(),
    image("mandel-panel.jpg", "Illustrasjon av mandler, hele og i skall", 320),
    section(
        f'<h1 data-role="headline" style="{H1}">Hva er egentlig i glasset?</h1>'
        f'<p data-role="body-text" style="{P}">{GREET}</p>'
        f'<p style="{P}">vi får ofte spørsmålet, så her er svaret, uten finskrift. Vi bruker så få ingredienser som mulig, og vi sier det som det er.</p>'),
    section(
        jar("Mandelykke", "#CC6121", "100% mandelsmør, 0% tull.", "Ristede mandler, salt.")
        + jar("Sunntella", "#B43024", "Hasselnøttpålegg uten drama.", "Hasselnøtter, kakao, rørsukker, salt.")
        + jar("Cashewdrøm", "#4C5C57", "Cashew og kokos som redder dagen.", "Cashew, kokos, rørsukker, salt.")
        + f'<p style="{P}margin:0;font-size:14px;">Alle glassene inneholder nøtter. <a href="{SITE}/allergeninformasjon" style="color:{BROWN};text-decoration:underline;">Se allergeninformasjon</a>.</p>',
        bg="#FFFFFF", pad="24px 40px 24px 40px"),
    section(
        f'<h2 data-role="headline" style="{H2}">Hvor kommer nøttene fra?</h2>'
        f'<p style="{P}">I Nøtteverden har vi laget et lite leksikon over nøtter, frø og bedragere, med en globus du kan snurre. Der ser du også hvilke nøtter som faktisk havner i glassene våre.</p>'
        + button("Utforsk Nøtteverden", f"{SITE}/notteverden")),
    section(sign()),
    footer(),
]))

# 3. Day 7: kitchen + find us
s3 = "Én skje, mange muligheter: fra Nøttekjøkkenet"
p3 = "Frokost, baking, dessert og det du spiser rett fra glasset. Og hvor du finner oss i butikk."
EMAILS["03-kjokkenet"] = (s3, p3, page(s3, p3, [
    header(),
    image("heltnotta-flyr.jpg", "Helt nøtta flyr ut med en nøtt", 340),
    section(
        f'<h1 data-role="headline" style="{H1}">Mer enn en skje rett fra glasset</h1>'
        f'<p data-role="body-text" style="{P}">{GREET}</p>'
        f'<p style="{P}">det er helt greit å spise det rett fra glasset. Vi gjør det selv. Men hvis du vil mer, har vi samlet oppskrifter der nøttepålegget gjør jobben: frokost, baking, dessert og alt imellom.</p>'
        + button("Til Nøttekjøkkenet", f"{SITE}/nottekjokkenet")),
    two_col(
        f'<h2 style="{H2}font-size:20px;">Finn oss i butikk</h2>'
        f'<p style="{P}">Gårdsbutikker, bakerier og delikatesser fører glassene våre. Se om det finnes en nær deg.</p>'
        f'<p style="{P}margin:0 0 24px;"><a href="{SITE}/forhandlere" style="color:{BROWN};text-decoration:underline;">Se forhandlere</a></p>',
        f'<h2 style="{H2}font-size:20px;">Ved nøtt-nød</h2>'
        f'<p style="{P}">Spørsmål om en bestilling, et samarbeid eller noe helt annet? Ring 980 48 585, eller send oss en melding.</p>'
        f'<p style="{P}margin:0;"><a href="{SITE}/kontakt-oss" style="color:{BROWN};text-decoration:underline;">Kontakt oss</a></p>'),
    section(sign()),
    footer(),
]))

os.makedirs("email/out", exist_ok=True)
import json
meta = {}
for k, (s, p, h) in EMAILS.items():
    open(f"email/out/{k}.html", "w").write(h)
    meta[k] = {"subject": s, "preview": p, "bytes": len(h.encode())}
json.dump(meta, open("email/out/meta.json", "w"), ensure_ascii=False, indent=1)
print(json.dumps(meta, ensure_ascii=False, indent=1))

# 0. Double opt-in confirmation (Brevo form). {{ doubleoptin }} is Brevo's confirmation link.
s0 = "Bekreft påmeldingen til Nøttanrop"
p0 = "Ett klikk til, så er du med. Lenken bekrefter at det var du som meldte deg på."
doi = page(s0, p0, [
    header(),
    section(
        f'<h1 data-role="headline" style="{H1}">Ett klikk til</h1>'
        f'<p data-role="body-text" style="{P}">Hei,</p>'
        f'<p style="{P}">noen, forhåpentligvis du, meldte seg på nyhetsbrevet til Nøttanrop med denne adressen. Trykk på knappen for å bekrefte, så er du med.</p>'
        + button("Ja, meld meg på", "{{ doubleoptin }}")
        + f'<p style="{P}margin:24px 0 0;font-size:14px;color:#6B5A4A;">Var det ikke deg? Da kan du se bort fra denne e-posten. Du blir ikke lagt til uten å bekrefte.</p>'),
    section(f'<p style="{P}margin:0;">Varm hilsen fra fjorden,<br>Barbora og Lubomir</p>'),
    f'<tr><td style="background-color:#F1ECE6;padding:24px 40px 24px 40px;text-align:center;"><p style="margin:0;font-family:{SANS};font-size:12px;line-height:1.6;color:#6B5A4A;text-align:center;">Nøttanrop · Ramen &amp; Pho AS, Nessetveien 75, 1407 Vinterbro</p></td></tr>',
])
open("email/out/00-bekreft.html", "w").write(doi)
