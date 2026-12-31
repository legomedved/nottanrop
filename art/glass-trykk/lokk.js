const {chromium}=require('playwright'),fs=require('fs');const u=(f,t)=>`data:${t};base64,${fs.readFileSync(f).toString('base64')}`;
const font=u(__dirname+'/npm/node_modules/@fontsource/nanum-pen-script/files/nanum-pen-script-latin-400-normal.woff2','font/woff2');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1200,height:2400}});
await p.setContent(`<style>@font-face{font-family:H;src:url(${font})}*{margin:0}</style><canvas id=c width=1200 height=2400></canvas>`);
await p.evaluate(async src=>{await document.fonts.load('100px H');const i=new Image;i.src=src;await i.decode();const x=c.getContext('2d');x.drawImage(i,0,0);const d=x.getImageData(0,0,1200,2400),a=d.data;
for(let y=0;y<2400;y++)for(let X=0;X<1200;X++){const k=(y*1200+X)*4,r=a[k],g=a[k+1],b=a[k+2],D=Math.hypot(X-599,y-1798);
 const mark=X>495&&X<710&&y>1355&&y<1705; if(mark){a[k+1]*=253/255;a[k+2]*=250/255;continue}
 let f,col; if(D>540||y<1210){f=Math.min(1,(255-r)/(255-192));col=[255,122,42]}else{f=Math.min(1,(255-r)/(255-78));col=[90,38,20]}
 a[k]=255+(col[0]-255)*f;a[k+1]=253+(col[1]-253)*f;a[k+2]=250+(col[2]-250)*f}
x.putImageData(d,0,0);
// thin black marker, by hand: each glyph sits a little differently
x.fillStyle='#17120f';x.strokeStyle='#17120f';x.lineWidth=.6;x.lineJoin='round';
const skriv=(t,X,y,s,rot)=>{x.save();x.translate(X,y);x.rotate(rot);x.font=s+'px H';let w=0;[...t].forEach((ch,i)=>{const j=Math.sin(i*2.7+y)*.5;x.save();x.translate(w,j*7);x.rotate(j*.05);x.fillText(ch,0,0);x.strokeText(ch,0,0);x.restore();w+=x.measureText(ch).width*(1.02+j*.03)});x.restore()};
skriv('batch 014',392,2140,165,-.035);skriv('31.12.27',440,2262,160,-.025)},u('lokk-ekte.png','image/png'));
fs.writeFileSync('lokk-mandel.png',await (await p.$('#c')).screenshot());await b.close()})()
