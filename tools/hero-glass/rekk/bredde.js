const {chromium}=require('playwright');const D=process.env.ARBEID+'/';
(async()=>{const b=await chromium.launch();
const sjekk=p=>p.evaluate(()=>{const i=document.querySelector('.rom'),r=i.getBoundingClientRect();return {fil:i.src.split('/').pop(),strekk:+((r.width/r.height)/(i.naturalWidth/i.naturalHeight)).toFixed(3),klar:__p().klar,w:innerWidth}});
await Promise.all([['vanlig',false],['uten change-hendelse',true]].map(async([n,stum])=>{const p=await b.newPage({viewport:{width:600,height:800}});
 if(stum)await p.addInitScript(()=>{const f=MediaQueryList.prototype.addEventListener;MediaQueryList.prototype.addEventListener=function(t,...a){if(t!=='change')f.call(this,t,...a)}});
 await p.goto('file://'+D+'skisse2/index.html');await p.waitForFunction(()=>__p().klar);
 for(const [w,h] of [[600,800],[1656,1056],[900,1100],[1000,500],[500,900],[2200,1200]]){await p.setViewportSize({width:w,height:h});await p.waitForTimeout(700);console.log(n,JSON.stringify(await sjekk(p)))}
 await p.setViewportSize({width:1656,height:1056});await p.waitForTimeout(700);await p.hover('.ta');await p.waitForTimeout(2300);await p.screenshot({path:D+(stum?'b1':'b0')+'.png'});console.log(n,'hover',JSON.stringify(await p.evaluate(()=>__p())))}));
await b.close()})()
