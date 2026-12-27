/* Praat met het systeem. In het voorstel draait dat in de browser (js/demo-server.js), op de echte site op de server. */
(function () {
  "use strict";
  var DEMO = !!window.STEK_DEMO, laden = null, T = window.STEK_T;
  function $(s, el) { return (el || document).querySelector(s); }
  function maak(html) { var t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstChild; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function script(src) { return new Promise(function (ok, nee) { var s = document.createElement("script"); s.src = src + (window.STEK_V || ""); s.onload = ok; s.onerror = function () { nee(new Error("Kon niet laden.")); }; document.head.appendChild(s); }); }

  function roep(pad, lijf, vraag) {
    var p = DEMO
      ? (laden = laden || script("js/demo-server.js")).then(function () { return window.STEK_DEMO_SERVER.roep({ pad: pad, lijf: lijf, vraag: vraag }); })
      : fetch(pad + (vraag ? "?" + new URLSearchParams(vraag) : ""), { method: lijf ? "POST" : "GET", credentials: "same-origin", headers: lijf ? { "content-type": "application/json", "x-zaak": "1" } : {}, body: lijf ? JSON.stringify(lijf) : undefined })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { status: r.status, lijf: j }; }); }, function () { throw new Error(T("Geen verbinding. Probeer het zo opnieuw.")); });
    return p.then(function (u) { if (u.status === 200) return u.lijf; var f = new Error(T((u.lijf && u.lijf.fout) || "Er ging iets mis.")); f.status = u.status; throw f; });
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
    bord.textContent = T(t); bord.className = "meld aan" + (fout ? " fout" : ""); clearTimeout(bord.t); bord.t = setTimeout(function () { bord.className = "meld"; }, fout ? 5000 : 2800);
  }

  /* ---------- inloggen ---------- */
  function binnen(u, opKlaar) { if (opKlaar) return opKlaar(u); var d = u.naar.split("#"); if (location.pathname.split("/").pop() === d[0]) { if (d[1]) location.hash = d[1]; location.reload(); } else location.href = u.naar; }
  function google(doel, opKlaar) {
    if (!DEMO) { location.href = "/api/google/start?doel=" + doel; return; }
    var team = doel === "team";
    var wie = team ? [["Eigenaar", "eigenaar@example.com", "ziet en mag alles"], ["Team", "team@example.com", "reservaties en stempels"], ["Samuel", "websitebouwer@example.com", "websitebouwer"]] : [];
    var d = venster('<p class="eyebrow">Voorbeeld</p><h2 class="vens-t">Hier opent straks Google</h2><p class="vens-p">In het echt kies je je Google-account en ben je binnen. ' + (team ? "Nu kies je wie je bent." : "Nu typ je gewoon je naam.") + ' Alles blijft op dit toestel.</p>' +
      (team ? "" : '<form class="demo-nieuw"><label class="veld"><span>Je naam</span><input name="naam" maxlength="50" required autocomplete="off" placeholder="Voornaam en achternaam"></label><button class="btn btn-klei">Log in</button></form>') +
      '<div class="demo-wie">' + wie.map(function (w) { return '<button type="button" data-n="' + esc(w[0]) + '" data-m="' + esc(w[1]) + '"><b>' + esc(w[0]) + "</b><span>" + w[2] + "</span></button>"; }).join("") + "</div>");
    function in_(naam, mail) { roep("/api/demo/in", { naam: naam, email: mail, doel: doel }).then(function (u) { d.close(); binnen(u, opKlaar); }, function (f) { meld(f.message, true); }); }
    d.addEventListener("click", function (e) { var b = e.target.closest("[data-m]"); if (b) in_(b.dataset.n, b.dataset.m); });
    var f = $("form", d); if (f) f.addEventListener("submit", function (e) { e.preventDefault(); var n = f.naam.value.trim(); /* dezelfde naam is dezelfde gast, zo vind je je kaart terug */ in_(n, (n.toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "") || "gast") + "@example.com"); });
  }
  /* een kaart zonder Google: je naam is genoeg. Met een kaartcode open je ze op een andere gsm */
  function zonder() {
    var d = venster('<h2 class="vens-t">Je stempelkaart</h2><p class="vens-p">Je naam is genoeg. Die ziet de bar als je een stempel vraagt.</p><form data-naam><label class="veld"><span>Voornaam en achternaam</span><input name="naam" maxlength="60" required autocomplete="name"></label><label class="lok" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label><p class="fout" role="alert" hidden></p><button class="btn btn-klei">Maak mijn kaart</button></form><p class="vens-p vens-klein">Je kaart staat dan op deze gsm. Later kan je ze aan Google koppelen of een kaartcode bewaren.</p><details class="vens-meer"><summary>Ik heb al een kaartcode</summary><form data-code><label class="veld"><span>Kaartcode</span><input name="code" maxlength="20" required autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCD-EFGH-JKMN"></label><p class="fout" role="alert" hidden></p><button class="btn btn-ink">Open mijn kaart</button></form></details>');
    function stuur(f, pad, wat) { f.addEventListener("submit", function (e) { e.preventDefault(); var w = $(".fout", f), k = $("button", f); w.hidden = true; k.disabled = true; roep(pad, wat()).then(function (u) { d.close(); binnen(u); }, function (x) { k.disabled = false; w.hidden = false; w.textContent = x.message; }); }); }
    var n = $("[data-naam]", d), c = $("[data-code]", d); stuur(n, "/api/klant/nieuw", function () { return { naam: n.naam.value, website: n.website.value }; }); stuur(c, "/api/klant/code", function () { return { code: c.code.value }; }); n.naam.focus();
  }
  var G = '<svg viewBox="0 0 18 18" aria-hidden="true"><path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.62z"/><path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.8.54-1.84.86-3.04.86-2.34 0-4.33-1.58-5.04-3.7H.96v2.33A9 9 0 0 0 9 18z"/><path fill="#FBBC05" d="M3.96 10.71a5.4 5.4 0 0 1 0-3.42V4.96H.96a9 9 0 0 0 0 8.08l3-2.33z"/><path fill="#EA4335" d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.59A9 9 0 0 0 .96 4.96l3 2.33C4.67 5.16 6.66 3.58 9 3.58z"/></svg>';
  document.querySelectorAll("[data-inloggen]").forEach(function (b) {
    var doel = b.dataset.inloggen;
    b.innerHTML = '<button type="button" class="btn-google">' + G + "Doorgaan met Google</button>" + (doel === "klant" ? '<button type="button" class="btn btn-line btn-zonder">Zonder Google, enkel je naam</button>' : "");
    $(".btn-google", b).addEventListener("click", function () { google(doel); });
    if (doel === "klant") $(".btn-zonder", b).addEventListener("click", zonder);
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
    demo: DEMO, roep: roep, venster: venster, meld: meld, maak: maak, esc: esc, script: script, google: google, zonder: zonder, G: G, T: T, vandaag: vandaag,
    fout: function (f) { meld(f.message, true); },
    plus: function (d, n) { var x = dat(d); x.setDate(x.getDate() + n); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); },
    dagnaam: function (d) { return T(DAGEN[dat(d).getDay()]); }, maand: function (d) { return T(MND[+d.slice(5, 7) - 1]); },
    datum: function (d, jaar) { return T(DAGEN[dat(d).getDay()]) + " " + +d.slice(8) + " " + T(MND[+d.slice(5, 7) - 1]) + (jaar ? " " + d.slice(0, 4) : ""); },
    euro: function (c) { return "€ " + (c % 100 ? (c / 100).toFixed(2).replace(".", ",") : c / 100); }
  };
  if (/[?&]bewerk\b/.test(location.search)) script("js/bewerk.js");
})();
