{
/* 14 tegn: [navn, familie, en linje, anker, bilde] */
const T=[
 ["Mandelalarmen","alarmen","Kilden og ropet i én form. Signerer alt.","s3-mandelalarmen","img/logo-mark-hi.webp"],
 ["Ordmerket","alarmen","Nøtt + anrop. Navnet er vitsen.","s3-ordmerket","img/ordmerke-brun.svg"],
 ["«Ved nøtt-nød – ring oss»","alarmen","Hovedlinja, og et ekte nummer.","s3-ringoss",""],
 ["Telefonbeskjeden","alarmen","Kontaktinfo som en lapp som haster.","s3-telefonlapp","img/sym-telefonbeskjed.webp"],
 ["Seglet","alarmen","Ubrutt er uåpnet. Brutt: ring oss.","s3-segl","img/sym-segl.webp"],
 ["Lokket","alarmen","Hele familien i ringen, batchen i midten.","s3-lokket","img/sym-lokk.webp"],
 ["Metallrammen","rammen","Smaken på tre meters avstand.","s3-rammen",""],
 ["Poststempelet","stedet","Ved Oslofjorden · Vinterbro · Laget for hånd.","s3-stempel",""],
 ["Fjorden og lyset","stedet","Oslofjorden i dag, trykt som i 1965.","s3-fjorden",""],
 ["Helt Nøtta","varmen","Helten som gjør nummeret til en person.","s3-heltnotta","img/sym-heltnotta-flyr.webp"],
 ["Kappen","varmen","Sporet hans. Kan stå alene.","s3-kappe",""],
 ["Nøtteknekkeren","varmen","Den oransje fra bruktbutikken.","s3-kappe",""],
 ["Nøttedommene","varmen","Ekte nøtt, ikke nøtt, omstridt.","s3-stempler",""],
 ["Skjeen","varmen","Trøst og hverdag. Venter på en jobb.","s3-skje",""]
];
const pm=`<svg viewBox="0 0 100 100" style="color:#7a4a26;height:96px" aria-hidden="true"><circle cx="50" cy="50" r="47" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="50" cy="50" r="29" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M30 58 q5 -4 10 0 t10 0 t10 0 t10 0 M28 64 q5 -4 10 0 t10 0 t10 0 t10 0" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M36 52 l8 -14 l5 7 l4 -5 l9 12 z" fill="currentColor"/><circle cx="62" cy="37" r="3.4" fill="currentColor"/></svg>`;
const ord={
 "«Ved nøtt-nød – ring oss»":`<span style="font:600 22px/1.05 Recoleta,Georgia,serif;text-align:center">Ved nøtt-nød<br><span style="font:500 17px 'DM Mono',monospace">929 70 305</span></span>`,
 "Metallrammen":`<span style="display:block;width:150px;height:70px;border-radius:6px;border:7px solid transparent;background:linear-gradient(#fbf7f3,#fbf7f3) padding-box,linear-gradient(135deg,#f3a36a,#e0661c 40%,#8a3a0a 60%,#f0b080) border-box"></span>`,
 "Poststempelet":pm,
 "Fjorden og lyset":`<span style="display:block;width:150px;height:80px;border-radius:4px;background:linear-gradient(#ffa169,#ea766c 55%,#98b8af 56%,#4c5c57)"></span>`,
 "Kappen":`<svg viewBox="0 0 120 80" style="height:80px" aria-hidden="true"><path d="M10 20 Q60 0 110 18 L96 72 Q60 56 22 74 Z" fill="#e23c2e"/><path d="M10 20 Q60 0 110 18 L104 30 Q60 14 16 32Z" fill="#ff7a2a"/></svg>`,
 "Nøtteknekkeren":`<svg viewBox="0 0 120 80" style="height:80px" aria-hidden="true"><g fill="#ff7a2a" stroke="#5a3a1c" stroke-width="3"><path d="M20 66 L78 22 l10 8 L32 76Z"/><path d="M26 72 L96 40 l4 11 L34 80Z" transform="rotate(-8 60 60)"/></g><circle cx="88" cy="28" r="6" fill="#5a3a1c"/></svg>`,
 "Nøttedommene":`<span style="font:600 15px 'DM Mono',monospace;color:#b43024;border:2.5px solid currentColor;padding:6px 10px;transform:rotate(-8deg);display:inline-block">IKKE NØTT</span>`,
 "Skjeen":`<svg viewBox="0 0 120 60" style="height:60px" aria-hidden="true"><ellipse cx="30" cy="30" rx="22" ry="14" fill="#c49a6c" stroke="#5a3a1c" stroke-width="3"/><path d="M50 30 L112 26" stroke="#5a3a1c" stroke-width="6" stroke-linecap="round"/></svg>`
};
document.getElementById("s3-kartet").innerHTML=T.map(t=>`<a href="#${t[3]}"><div class="bilde">${t[4]?`<img src="${t[4]}" alt="" loading="lazy">`:(ord[t[0]]||"")}</div><small class="mono" style="color:var(--or)">${t[1]}</small><b>${t[0]}</b><span>${t[2]}</span></a>`).join("");

/* matrise: flater × tegn. f = alltid, k = kan, x = aldri, "" = ikke vurdert. B = bestemt (grått felt) */
const F=["Front","Infoside","Lokk","Segl","Gaveeske","Nettside","Instagram","Marked","Merch","Brev og faktura"];
const M=[
 ["Mandelalarmen","fB k fB fB f f f f f f"],
 ["Ordmerket","fB k fB x f f k f f f"],
 ["Ved nøtt-nød","x fB fB fB k f k f k k"],
 ["Telefonbeskjeden","x fB fB x k k k k x k"],
 ["Seglet","x x x fB k x k x x x"],
 ["Lokkets fargering","x x fB x k k k k k x"],
 ["Metallrammen","fB fB x x k x x x x x"],
 ["Poststempelet","x fB fB x f k k f k f"],
 ["Fjorden og lyset","fB k x x f f f k k x"],
 ["Helt Nøtta","k fB fB x k k k f k k"],
 ["Kappen","x x x x k k k k k x"],
 ["Nøtteknekkeren","x x x x k k k f k x"],
 ["Nøttedommene","x x x x x k f f k x"],
 ["Skjeen","x x x x k k k k k x"]
];
const cell=c=>{const b=c.endsWith("B"),v=c.replace("B","");return `<td class="${b?"b":""}">${v==="f"?'<span class="f" title="alltid"></span>':v==="k"?'<span class="k" title="kan"></span>':v==="x"?'<span class="x" title="aldri">×</span>':""}</td>`};
document.getElementById("s3-mat").innerHTML=`<thead><tr><th>Tegn</th>${F.map(f=>`<th>${f}</th>`).join("")}</tr></thead><tbody>${M.map(r=>`<tr><td>${r[0]}</td>${r[1].split(" ").map(cell).join("")}</tr>`).join("")}</tbody>`;
}
