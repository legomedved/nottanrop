/* Nøttanrop · apen.js (2 Dec 2026). Registered inline as «nanbutikk» (Webflow head). Replaces «nanprelaunch».
   1. Keeps Webflow's own (unused) e-commerce cart and add-to-cart forms hidden: the shop is Shopify, via handlekurv.js.
   2. Top bar: «Nettbutikken er åpen.» + «Se glassene» → /produkter.
   3. /produkt/…: the hero note (written by nanspleis) loses «Nettbutikken åpner 1. desember.»; the Spleis gift card line stays.
   4. /product/… (old template, the one Google indexes): puts the Shopify buy box where Webflow's form was. */
(function(){var d=document;d.head.insertAdjacentHTML('beforeend','<style>.w-commerce-commercecartwrapper,.w-commerce-commerceaddtocartform,.w-commerce-commerceaddtocartoutofstock,.w-commerce-commerceaddtocarterror,.product-options_label-wrapper{display:none!important}</style>');
function note(){var n=d.querySelector('.section-produkt-hero_note');if(n)for(var c=n.firstChild;c;c=c.nextSibling)if(c.nodeType===3)c.nodeValue=c.nodeValue.replace(/Nettbutikken åpner.*?desember\.\s*/,'').replace('allerede nå, ','');}
// nanspleis (footer) rewrites the note on DOMContentLoaded too, so note() runs after it
function run(){var t=d.querySelector('.nav-topbar-text'),l=d.querySelector('.nav-topbar-link');
if(t)t.textContent='Nettbutikken er åpen.';if(l){l.textContent='Se glassene';l.setAttribute('href','/produkter')}
setTimeout(note,0);
var m=location.pathname.match(/^\/product\/([^\/?#]+)/),f=d.querySelector('.w-commerce-commerceaddtocartform');
if(m&&f&&!d.querySelector('[data-nan-kjop]')){var x=d.createElement('div');x.setAttribute('data-nan-kjop',m[1].toLowerCase());f.parentNode.insertBefore(x,f)}}
d.readyState=='loading'?d.addEventListener('DOMContentLoaded',run):run()})();
