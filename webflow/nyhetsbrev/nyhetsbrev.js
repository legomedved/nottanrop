/*
 * Nyhetsbrev-broen: Webflow newsletter form → Brevo (double opt-in).
 *
 * The footer form keeps its Webflow design and its Webflow submission (a backup copy
 * stays in Webflow → Forms). In parallel, the address is posted to a Brevo subscription
 * form, which sends the confirmation email and, once confirmed, adds the contact to
 * the list "Nøttanrop – nyhetsbrev". That list starts the welcome automation.
 *
 * Load it in the site footer (pin a commit, as with the globe):
 *   <script src="https://cdn.jsdelivr.net/gh/legomedved/nottanrop@<commit>/webflow/nyhetsbrev/nyhetsbrev.js"
 *           data-brevo-form="https://XXXX.sibforms.com/serve/YYYY" defer></script>
 *
 * data-brevo-form  the form's action URL from Brevo (Forms → your form → Share → HTML code: <form action="…">)
 * data-forms       optional CSS selector for the forms to bridge (default: Webflow forms named "Email Form")
 */
(function () {
  var me = document.currentScript;
  var url = me && me.getAttribute("data-brevo-form");
  var selector = (me && me.getAttribute("data-forms")) || 'form[data-name="Email Form"]';
  if (!url || !/^https:\/\/[a-z0-9.-]+\.sibforms\.com\/serve\//i.test(url)) {
    if (window.console) console.warn("[nyhetsbrev] data-brevo-form mangler eller er ikke en Brevo-skjema-URL");
    return;
  }

  function send(email) {
    var body = new FormData();
    body.append("EMAIL", email);
    body.append("email_address_check", ""); // Brevo's honeypot: must stay empty
    body.append("locale", "nb");
    // no-cors: Brevo answers without CORS headers, so the reply can't be read;
    // keepalive lets the request finish even if Webflow redirects right after submit.
    return fetch(url, { method: "POST", mode: "no-cors", body: body, keepalive: true });
  }

  document.addEventListener(
    "submit",
    function (e) {
      var form = e.target;
      if (!form.matches || !form.matches(selector)) return;
      var input = form.querySelector('input[type="email"], input[name="Email"], input[name="email"]');
      var email = input && input.value.trim();
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return;
      // A bot-trap field Webflow forms may carry: skip filled ones.
      var trap = form.querySelector('input[name="website"], input[name="url"]');
      if (trap && trap.value) return;
      send(email).catch(function () {});
    },
    true // capture: runs before Webflow's own handler
  );
})();
