const {chromium}=require('playwright'),fs=require('fs'),D=__dirname+'/etik/';
const u=f=>`data:image/png;base64,${fs.readFileSync(D+f).toString('base64')}`;
const F=`@font-face{font-family:R;src:url(data:font/otf;base64,${fs.readFileSync(D+'rec.otf').toString('base64')})}`;
const cashew=(x,y,r,s)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M0 0C22-26 66-22 74 12C80 40 52 60 38 46C28 36 44 26 36 18C28 10 14 24 4 18C-3 14-5 6 0 0Z" fill="none" stroke="#a9a39b" stroke-width="2.4"/><path d="M14 4C30-8 54-4 60 14" fill="none" stroke="#a9a39b" stroke-width="1.6"/></g>`;
// coordinates: the 1600-wide label
const J=[['mandelykke','0003.png','#fff','k','#ff7a2a'],['sunntella','0005.png','#fcf7f7','k','#e23c2e'],['cashewdrom','0007.png','#fcfffe','k','#bee6db'],
['matcha-c','nan-etikett-marked-matcha-230g.png','#fdfaf6','c','#7fa233','#668229','Matcha','#26310f'],['cashewdrom-c','0007.png','#fcfffe','c','#bee6db','#98b8af','Original','#394541'],['jordbaer-c','nan-etikett-marked-jordbaer-230g.png','#fdfaf6','c','#e2506e','#d2405e','Jordbær','#441821']];
(async()=>{const b=await chromium.launch();for(const [n,f,bg,t,farge,mork,navn,ink] of J){
const p=await b.newPage({viewport:{width:1600,height:634},deviceScaleFactor:1.675625});
const hv=(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="BG"/>`;
let s='';
s+=hv(188,22,840,40)+hv(188,60,335,540)+hv(188,425,375,175)+hv(980,22,250,210); // clear drips and heart, keep logo
if(t=='k') s+=`<path transform="translate(75 0)" d="M356 20H520C500 34 492 48 488 72C484 96 482 104 474 104C462 104 462 84 456 62C452 46 436 44 430 62C424 84 432 150 428 196C426 222 398 222 396 196C394 150 402 90 390 56C384 36 372 26 356 20Z" fill="${farge}"/>`;
else s+=hv(500,290,540,309)+`<svg x="395" y="137" width="124" height="186" viewBox="343 137 124 186"><image href="IMG" width="1600" height="ALT" /></svg>`+cashew(425,470,-14,1.15)+cashew(490,520,38,1.05)+cashew(400,540,8,1.1)+
`<text x="778" y="366" text-anchor="middle" font-family="R" font-size="60" fill="#b9a48c" letter-spacing="1">CASHEWDRØM</text><text x="778" y="472" text-anchor="middle" font-family="R" font-size="112" stroke="${mork}" stroke-width="3" fill="${mork}">${navn}</text>
<text x="778" y="537" text-anchor="middle" font-family="R" font-size="48" fill="${ink}">350 g</text><text x="778" y="575" text-anchor="middle" font-family="Space Mono,monospace" font-size="21" fill="${ink}">www.nottanrop.no</text>`;
await p.setContent(`<style>${F}body{margin:0}</style><canvas id=c hidden></canvas><div id=d></div>`);
await p.evaluate(async([s,src])=>{await document.fonts.load('20px R');const i=new Image();i.src=src;await i.decode();const c=document.getElementById('c');c.width=i.width;c.height=i.height;const x=c.getContext('2d');x.drawImage(i,0,0);const q=x.getImageData(i.width*.36,i.height*.3,1,1).data;const bg=`rgb(${q[0]},${q[1]},${q[2]})`;
d.innerHTML=`<svg width=1600 height=634 style="display:block;background:${bg}" preserveAspectRatio="none" viewBox="0 0 1600 ${1600*i.height/i.width}"><image href="${src}" width=1600 height="${1600*i.height/i.width}"/>${s.replaceAll('BG',bg).replaceAll('ALT',1600*i.height/i.width).replaceAll('IMG',src)}</svg>`;await Promise.all([...d.querySelectorAll('image')].map(e=>e.decode?e.decode():0))},[s,u(f)]);
await p.screenshot({path:`${__dirname}/gb/out/${n}.png`});await p.close()}await b.close()})()
