/* Staging only: hides the Consent Pro pop-up on *.webflow.io. Nothing is accepted, so trackers stay blocked.
   The footer's «Endre samtykke» still opens the choices. Does nothing on nottanrop.no. */
(function(){
  if(!/\.webflow\.io$/.test(location.hostname))return;
  var d=document,s=d.createElement('style');
  s.textContent='[fs-consent-element="root"]:not([data-uten-boks]){display:none!important}';
  (d.head||d.documentElement).appendChild(s);
  function fiks(){
    var r=d.querySelector('[fs-consent-element="root"]');
    if(!r||!r.shadowRoot)return false;
    if(!r.hasAttribute('data-uten-boks')){
      var t=d.createElement('style');
      t.textContent='[fs-consent-element="banner"]{display:none!important}';
      r.shadowRoot.appendChild(t);
      r.setAttribute('data-uten-boks','');
    }
    return true;
  }
  // the pop-up attaches at its own pace: look often for 20 s, then let go
  var n=0,i=setInterval(function(){if(fiks()||++n>400)clearInterval(i)},50);
  fiks();
})();
