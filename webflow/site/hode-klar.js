/* Nøttanrop · hode-klar (site header script «nanhodeklar»): the header in its final shape before the first paint, so nothing in it moves.
   The scripts that finish it come seconds later: nanbutikk (top line), nan-meny.js («Nøtteverden», the Kontakt pill), handlekurv.js (basket,
   delivery line). Each skips or repeats what is done here. Sizes are copied from them: change one, change the other.
   Lets go after 15 s if the basket never comes. Webflow takes at most 2000 characters, so register the minified one:
   npx esbuild webflow/site/hode-klar.js --minify --charset=utf8 --target=es2017
   All 15 site script places in Webflow are taken, so nanproduktkort2 (from 1.1.9) writes the tag for it in the head. */
(function(){var d=document,h=d.documentElement,C=window.NAN_SHOP||{},P='.nan-hode:not(.nan-har-navkurv) ',R='.nav-main_links-wrapper>a[href="/',K='.nav-contact_button-wrapper>.inverse_button',N='.nan-hode '+K+':not(.nm-kontakt)',a,o;
if(!C.apen||!C.token)return;
h.classList.add('nan-hode');
d.head.insertAdjacentHTML('beforeend','<style>'+N+'{display:inline-flex!important;align-items:center;gap:.45rem;padding:.45rem 1.1rem .45rem .5rem!important;font:500 .82rem/1 Dmmono,monospace!important;letter-spacing:.1em;text-transform:uppercase;color:#1B1108!important;background:#FBF7F3!important;border:2px solid!important;border-radius:999px!important;box-shadow:3px 4px 0!important;transform:rotate(-1.5deg);transition:none}'+N+'::before{content:"";width:1.55rem;height:1.55rem}'+
P+'.nav-cart_component{display:block!important;visibility:hidden}'+P+'.nav-cart_button{display:inline-flex!important;width:3.4rem;margin-right:1.1rem}.nan-topbar-frakt{margin-left:1.3em!important}@media(max-width:767px){'+P+'.nav-cart_button{width:2.75rem;margin-right:0}}@media(max-width:419px){'+P+K+'{display:none!important}}</style>');
function q(x){return d.querySelector(x)}
function f(){var t=q('.nav-topbar-text'),l=q('.nav-topbar-link'),p=C.fraktfri||[],x,w;
if(!a&&l&&q('.nav-mainbar')){a=1;t.textContent='Nettbutikken er åpen.';l.textContent='Se glassene';
if(p.length==1&&!p[0].til&&p[0].belop>0){x=t.cloneNode();x.className+=' nan-topbar-frakt';x.textContent='Fri frakt over '+p[0].belop.toLocaleString('nb-NO')+' kr'+(p[0].merke?' '+p[0].merke:'');l.after(x)}}
w=q(R+'produkter"]');
if(w&&w.nextSibling&&!q(R+'notteverden"]'))w.insertAdjacentHTML('afterend','<a href="/notteverden" class="nav-main_link'+(location.pathname.indexOf('/notteverden')?'':' w--current" aria-current="page')+'">Nøtteverden</a>');
if(q('.nav-contact_button-wrapper'))o.disconnect()}
o=new MutationObserver(f);o.observe(d,{childList:1,subtree:1});
setTimeout(function(){q('.nan-har-navkurv')||h.classList.remove('nan-hode')},15000)})();
