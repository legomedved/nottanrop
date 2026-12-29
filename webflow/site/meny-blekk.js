/* Runs inside the Webflow site script «nanshopcfg» (header, from 1.2.1), after the shop config line: the site has no free script slot (max 15). Wordmark and links in an ink that reads on every page top, and the review jars
   as 80 KB WebP instead of 750 KB PNG. Product heroes set their own ink (data-nan-meny); the homepage has its own (nt-js). */
(function(){var d=document,B='brightness(0) invert(11%) sepia(38%) saturate(1900%) hue-rotate(352deg)',N='html:not(.nt-js):not([data-nan-meny])',
K='https://cdn.prod.website-files.com/693eb2bc3e42b68a1bb2070e/6b086e27af8603712b0c0',W='.review-rectangle-box-wrapper',
s=d.createElement('style');s.textContent=
N+' body .nav-main_brand-link img{filter:'+B+'!important}'+
N+'.nan-meny-lys body .nav-main_brand-link img{filter:none!important}'+
N+'.nan-meny-lys body :is(.nav-main_link,.nav-link_dropdown-text){color:#fbf7f3!important}'+
N+'.nan-meny-lys:not(.nan-scrolled) body .nav-main_hamburger-line{background-color:#fbf7f3!important}'+
N+':not(.nan-meny-lys) body .nav-dropdown_icon-wrapper img{filter:none!important}'+
'html '+W+'{--r-jar:url('+K+'3fb_6b086ddd4f39a731ff8aa3c0_nan-mandelykke-klistremerke-820.webp)}'+
'html '+W+'.sunntella{--r-jar:url('+K+'401_6b086ddc4f39a731ff8aa379_nan-sunntella-klistremerke-820.webp)}'+
'html '+W+'.cashewdrom{--r-jar:url('+K+'404_6b086ddc4f39a731ff8aa33d_nan-cashewdrom-klistremerke-820.webp)}';
d.head.appendChild(s);
// a dark page top takes the cream menu: the «Om oss» cover, and articles whose own world measures dark
function l(c){var x=d.createElement('canvas').getContext('2d');x.fillStyle=c;x.fillRect(0,0,1,1);var p=x.getImageData(0,0,1,1).data;return(.2126*p[0]+.7152*p[1]+.0722*p[2])/255}
function m(){var e=d.querySelector('.legal_hero'),t=e&&getComputedStyle(e).getPropertyValue('--w-top').trim();
var k=e&&d.querySelector('.nav-main_link');
if(d.querySelector('.oo-cover')||(t&&/^#/.test(t)&&l(t)<.46)||(k&&l(getComputedStyle(k).color)>.7))d.documentElement.classList.add('nan-meny-lys')}
d.readyState=='loading'?d.addEventListener('DOMContentLoaded',m):m();addEventListener('load',m)/* the link colour may still be fading in at DOMContentLoaded */})();
