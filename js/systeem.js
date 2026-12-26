/* Praat met het systeem. In het voorstel draait dat in de browser (js/demo-server.js), op de echte site op de server. */
(function () {
  "use strict";
  var DEMO = !!window.STEK_DEMO, laden = null;
  function $(s, el) { return (el || document).querySelector(s); }
  function maak(html) { var t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstChild; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function script(src) { return new Promise(function (ok, nee) { var s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = function () { nee(new Error("Kon niet laden.")); }; document.head.appendChild(s); }); }

  function roep(pad, lijf, vraag) {
    var p = DEMO
      ? (laden = laden || script("js/demo-server.js")).then(function () { return window.STEK_DEMO_SERVER.roep({ pad: pad, lijf: lijf, vraag: vraag }); })
      : fetch(pad + (vraag ? "?" + new URLSearchParams(vraag) : ""), { method: lijf ? "POST" : "GET", credentials: "same-origin", headers: lijf ? { "content-type": "application/json", "x-zaak": "1" } : {}, body: lijf ? JSON.stringify(lijf) : undefined })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { status: r.status, lijf: j }; }); }, function () { throw new Error("Geen verbinding. Probeer het zo opnieuw."); });
    return p.then(function (u) { if (u.status === 200) return u.lijf; var f = new Error((u.lijf && u.lijf.fout) || "Er ging iets mis."); f.status = u.status; throw f; });
  }

  /* ---------- venster ---------- */
  function venster(html, klas) {
    var d = maak('<dialog class="vens ' + (klas || "") + '"><button type="button" class="vens-dicht" aria-label="Sluiten">&times;</button><div class="vens-in"></div></dialog>');
    $(".vens-in", d).innerHTML = html; document.body.appendChild(d);
    d.addEventListener("click", function (e) { if (e.target === d || e.target.closest(".vens-dicht")) d.close(); });
    d.addEventListener("close", function () { d.remove(); }); d.showModal(); return d;
  }
  var bord = null;
  function meld(t, fout) {
    if (!bord) { bord = maak('<div class="meld" role="status" aria-live="polite"></div>'); document.body.appendChild(bord); }
    bord.textContent = t; bord.className = "meld aan" + (fout ? " fout" : ""); clearTimeout(bord.t); bord.t = setTimeout(function () { bord.className = "meld"; }, fout ? 5000 : 2800);
  }

  /* ---------- inloggen ---------- */
  function binnen(u, opKlaar) { if (opKlaar) opKlaar(u); else if (location.pathname.split("/").pop() === u.naar.split("#")[0]) location.reload(); else location.href = u.naar; }
  function google(doel, opKlaar) {
    if (!DEMO) { location.href = "/api/google/start?doel=" + doel; return; }
    var team = doel === "team";
    var wie = team ? [["Eigenaar", "eigenaar@example.com", "ziet en mag alles"], ["Team", "team@example.com", "alleen reservaties, de bar en bonnen"]]
      : [["Lotte Maes", "lotte@example.com", "was hier al één keer"], ["Emre Yilmaz", "emre@example.com", "was hier al drie keer"]];
    /* wie net een bon klaarzette, vindt zijn eigen adres terug */
    var net = null; try { net = JSON.parse(localStorage.getItem("stek-demo-gast")); } catch (e) { /* dan niet */ } if (net && !team) wie.unshift([net[0], net[1], "zette net een cadeaubon klaar"]);
    var d = venster('<p class="eyebrow">Voorbeeld</p><h2 class="vens-t">Hier opent straks Google</h2><p class="vens-p">In het echt kies je je Google-account en ben je binnen. Nu kies je een testpersoon. Niets verlaat dit toestel.</p>' +
      (team ? "" : '<form class="demo-nieuw"><label class="veld"><span>Nieuwe gast, met jouw naam</span><input name="naam" maxlength="50" required autocomplete="off" placeholder="Voornaam en achternaam"></label><button class="btn btn-klei">Log in</button></form>') +
      '<div class="demo-wie">' + wie.map(function (w) { return '<button type="button" data-n="' + esc(w[0]) + '" data-m="' + esc(w[1]) + '"><b>' + esc(w[0]) + "</b><span>" + w[2] + "</span></button>"; }).join("") + "</div>");
    function in_(naam, mail) { roep("/api/demo/in", { naam: naam, email: mail, doel: doel }).then(function (u) { d.close(); binnen(u, opKlaar); }, function (f) { meld(f.message, true); }); }
    d.addEventListener("click", function (e) { var b = e.target.closest("[data-m]"); if (b) in_(b.dataset.n, b.dataset.m); });
    var f = $("form", d); if (f) f.addEventListener("submit", function (e) { e.preventDefault(); var n = f.naam.value.trim(); in_(n, (n.toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "") || "gast") + "." + Date.now().toString(36) + "@example.com"); });
  }
  function mail(doel) {
    var d = venster('<p class="eyebrow">Inloggen</p><h2 class="vens-t">Met je e-mailadres</h2><p class="vens-p">Je krijgt een mail met een knop. Eén tik en je bent binnen. Geen wachtwoord.</p><form><label class="veld"><span>E-mail</span><input type="email" name="email" required autocomplete="email" maxlength="160"></label><button class="btn btn-klei">Stuur de mail</button></form>');
    $("form", d).addEventListener("submit", function (e) {
      e.preventDefault(); var m = e.target.email.value;
      roep("/api/mail/start", { email: m, doel: doel }).then(function () {
        $(".vens-in", d).innerHTML = '<p class="eyebrow">Verstuurd</p><h2 class="vens-t">Kijk in je mailbox</h2><p class="vens-p">De mail is onderweg naar ' + esc(m) + ". De knop werkt een kwartier." + (DEMO ? " In dit voorbeeld gaat er geen echte mail weg: kies hieronder een testpersoon." : "") + "</p>" + (DEMO ? '<button type="button" class="btn btn-klei" data-verder>Verder in het voorbeeld</button>' : "");
        var b = $("[data-verder]", d); if (b) b.addEventListener("click", function () { d.close(); google(doel); });
      }, function (f) { meld(f.message, true); });
    });
  }
  var G = '<svg viewBox="0 0 18 18" aria-hidden="true"><path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.62z"/><path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.8.54-1.84.86-3.04.86-2.34 0-4.33-1.58-5.04-3.7H.96v2.33A9 9 0 0 0 9 18z"/><path fill="#FBBC05" d="M3.96 10.71a5.4 5.4 0 0 1 0-3.42V4.96H.96a9 9 0 0 0 0 8.08l3-2.33z"/><path fill="#EA4335" d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.59A9 9 0 0 0 .96 4.96l3 2.33C4.67 5.16 6.66 3.58 9 3.58z"/></svg>';
  document.querySelectorAll("[data-inloggen]").forEach(function (b) {
    var doel = b.dataset.inloggen;
    b.innerHTML = '<button type="button" class="btn-google">' + G + "Doorgaan met Google</button>" + '<button type="button" class="link" data-mailknop>Liever met je e-mailadres</button>';
    $(".btn-google", b).addEventListener("click", function () { google(doel); }); $("[data-mailknop]", b).addEventListener("click", function () { mail(doel); });
  });

  /* ---------- hulpknoppen van het voorstel ---------- */
  var balk = $("#demo"), hulp = balk && balk.hasAttribute("data-hulp");
  if (DEMO && hulp) {
    var h = maak('<span class="demo-hulp"><button type="button" data-dag>Volgende dag</button><button type="button" data-opnieuw>Begin opnieuw</button></span>');
    balk.insertBefore(h, $("[data-close-demo]", balk));
    $("[data-dag]", h).addEventListener("click", function () { localStorage.setItem("stek-demo-dag", 1 + +(localStorage.getItem("stek-demo-dag") || 0)); location.reload(); });
    $("[data-opnieuw]", h).addEventListener("click", function () { roep("/api/zaak").then(function () { return window.STEK_DEMO_SERVER.opnieuw(); }).then(function () { location.href = location.pathname; }); });
  }
  var DAGEN = ["zondag", "maandag", "dinsdag", "woensdag", "donderdag", "vrijdag", "zaterdag"], MND = ["januari", "februari", "maart", "april", "mei", "juni", "juli", "augustus", "september", "oktober", "november", "december"];
  function dat(d) { return new Date(d + "T12:00:00"); }
  function vandaag() { var d = new Date(Date.now() + (DEMO ? +(localStorage.getItem("stek-demo-dag") || 0) * 864e5 : 0)), p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Brussels", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(d).map(function (x) { return [x.type, x.value]; })); return p.year + "-" + p.month + "-" + p.day; }
  window.STEK_SYS = {
    demo: DEMO, roep: roep, venster: venster, meld: meld, maak: maak, esc: esc, script: script, google: google, vandaag: vandaag,
    fout: function (f) { meld(f.message, true); },
    plus: function (d, n) { var x = dat(d); x.setDate(x.getDate() + n); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); },
    dagnaam: function (d) { return DAGEN[dat(d).getDay()]; }, maand: function (d) { return MND[+d.slice(5, 7) - 1]; },
    datum: function (d, jaar) { return DAGEN[dat(d).getDay()] + " " + +d.slice(8) + " " + MND[+d.slice(5, 7) - 1] + (jaar ? " " + d.slice(0, 4) : ""); },
    euro: function (c) { return "€ " + (c % 100 ? (c / 100).toFixed(2).replace(".", ",") : c / 100); }
  };
  if (/[?&]bewerk\b/.test(location.search)) script("js/bewerk.js");
})();
