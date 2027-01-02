const {chromium}=require('playwright'),fs=require('fs');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1100,height:560},deviceScaleFactor:2});
const d='/home/user/nottanrop/webflow/meny/ikoner/';const N=['nan-emb-notteverden','nan-emb-kjokken','nan-emb-fjordnotater'];
function ny(s,i){ // blob -> halftone pool + offset solid core, like the light's pool
  const m=s.match(/<g filter="url\(#([^)]+)\)"><path d="([^"]+)" fill="(#[0-9A-Fa-f]+)"\/>/);const col=m[3];
  const defs=`<pattern id="d${i}" width="3.2" height="3.2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="1.6" cy="1.6" r="1.05" fill="${col}"/></pattern>
  <radialGradient id="r${i}" cx=".42" cy=".42" r=".6"><stop offset=".45" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient>
  <mask id="m${i}"><rect x="-8" y="-8" width="80" height="80" fill="url(#r${i})"/></mask>
  <pattern id="s${i}" width="2.6" height="2.6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="1.3" cy="1.3" r=".62" fill="#24170B"/></pattern>
  <linearGradient id="g${i}" x1=".2" y1=".2" x2=".95" y2=".95"><stop offset=".55" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient>
  <mask id="n${i}"><rect x="-8" y="-8" width="80" height="80" fill="url(#g${i})"/></mask>`;
  const blob=`<g filter="url(#${m[1]})"><circle cx="33" cy="33" r="30" fill="url(#d${i})" mask="url(#m${i})"/><path d="${m[2]}" fill="${col}" transform="translate(32 32) scale(.8) translate(-32 -32)"/><path d="${m[2]}" fill="url(#s${i})" mask="url(#n${i})" opacity=".55" transform="translate(32 32) scale(.8) translate(-32 -32)"/>`;
  return s.replace('</defs>',defs+'</defs>').replace(m[0],blob).replace(/#1B1108/gi,'#24170B');}
const rad=(f)=>N.map((x,i)=>{let s=fs.readFileSync(d+x+'.svg','utf8');if(f)s=ny(s,i);return `<div style="width:150px;height:150px;transform:rotate(${[-4,3,-2][i]}deg)">${s.replace('<svg','<svg style="width:150px;height:150px;overflow:visible"')}</div>`}).join('');
const liten=(f)=>N.map((x,i)=>{let s=fs.readFileSync(d+x+'.svg','utf8');if(f)s=ny(s,i+3).replace(/id="(nm\w+)"/g,'id="$1z"').replace(/url\(#(nm\w+)\)/g,'url(#$1z)');return `<div style="display:flex;gap:14px;align-items:center;margin:6px 0">${s.replace('<svg','<svg style="width:64px;height:64px;overflow:visible"')}<b style="font:600 22px Georgia">${['Nøtteverden','Nøttekjøkkenet','Fjordnotater'][i]}</b></div>`}).join('');
await p.setContent(`<body style="margin:0;background:#E9F4EE;padding:24px;font:13px monospace;color:#24170B"><div style="display:flex;gap:60px"><div>NÅ<div style="display:flex;gap:30px;margin:14px 0">${rad(0)}</div>${liten(0)}</div><div>FORSLAG<div style="display:flex;gap:30px;margin:14px 0">${rad(1)}</div>${liten(1)}</div></div></body>`);
await p.screenshot({path:'ik2.png'});await b.close()})()
