// The bow (mašľa): flat shapes as three layers: tone (grey = shade), ink lines, light. komp.py prints them with the jar's own dots.
const {chromium}=require('playwright');const X=+process.argv[2]||490,Y=+process.argv[3]||313,V=+process.argv[4]||-8,K=+process.argv[5]||1.12;
const LL='M-5 -7C-17 -22 -44 -33 -60 -25C-71 -18 -69 3 -59 13C-46 20 -21 14 -5 7Z',RL='M5 -7C16 -21 41 -31 57 -25C69 -19 68 -1 60 10C48 18 22 14 5 7Z';
const LI='M-17 3C-31 -4 -48 -10 -58 -7C-64 -2 -63 8 -57 11C-45 14 -29 10 -17 3Z',RI='M17 3C30 -4 46 -9 56 -7C63 -3 62 6 57 9C46 13 29 10 17 3Z';
const LT='M-6 4C-11 18 -20 33 -32 46L-22 60L-12 53C-4 40 2 24 3 7Z',RT='M-1 6C5 21 14 34 25 45L31 58L43 44C31 32 17 18 7 3Z';
const KN='M-8 -9C-3 -12 4 -12 8 -9C11 -4 11 5 8 9C3 12 -4 12 -8 9C-11 4 -11 -5 -8 -9Z';
const g=(a)=>`<g transform="translate(${X} ${Y}) rotate(${V}) scale(${K})">${a}</g>`;
const f=(d,c)=>`<path d="${d}" fill="${c}"/>`,s=(d,w,c='#fff')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const grad=(id,x1,y1,x2,y2,st)=>`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${st.map(([o,c])=>`<stop offset="${o}" stop-color="rgb(${c},${c},${c})"/>`).join('')}</linearGradient>`;
const defs='<defs>'+grad('a',-66,-20,-5,4,[[0,40],[.55,45],[1,150]])+grad('b',5,0,66,0,[[0,165],[.4,75],[1,125]])+grad('c',0,4,-22,56,[[0,170],[.45,60],[1,40]])+grad('d',2,4,34,52,[[0,185],[.45,95],[1,85]])+grad('e',-10,-8,10,9,[[0,25],[.5,55],[1,140]])+'</defs>';
const lag={
 maske:g([LT,RT,LL,RL,KN].map(d=>f(d,'#fff')+s(d,2.4)).join('')),
 tone:defs+g(f(LT,'url(#c)')+f(RT,'url(#d)')+f(LL,'url(#a)')+f(LI,'rgb(232,232,232)')+f(RL,'url(#b)')+f(RI,'rgb(240,240,240)')+f(KN,'url(#e)')),
 strek:g((()=>{const lag=[[LT,2.3],[RT,2.3],[LL,2.6],[RL,2.6],[KN,2.4]];return lag.map(([d,w],i)=>`<path d="${d}" fill="#000"/>`+(i==2?s(LI,1.2):'')+(i==3?s(RI,1.2):'')+s(d,w)).join('')})()+
  s('M-10 -5C-20 -12 -30 -16 -40 -17M-10 -1C-17 -5 -23 -8 -29 -9',1)+s('M10 -5C19 -12 29 -16 38 -17M10 -1C16 -5 22 -8 28 -9',1)+s('M-3 -9C-4 -3 -4 3 -3 9M3 -9C4 -4 4 3 3.5 9',.9)+s('M-5 12C-9 22 -14 31 -19 38M6 13C11 21 17 28 23 34',.8)),
 lys:g(s('M-60 -17C-50 -24 -36 -21 -26 -16',4.2)+s('M30 -19C38 -23 47 -23 54 -19',2.8)+s('M-24 44L-17 34',2.6)+s('M-5 -7C-6 -3 -6 1 -5 5',1.8))};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:768,height:1024},deviceScaleFactor:3});
for(const n in lag){await p.setContent(`<style>*{margin:0}</style><svg width="768" height="1024" style="display:block;background:#000">${lag[n]}</svg>`);await p.screenshot({path:`${__dirname}/masla-${n}.png`})}await b.close()})()
