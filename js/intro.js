/* Na het scannen, één scherm per keer: wat je krijgt, inloggen, claimen, tonen aan de kassa, een vriend. Daarna nooit meer. */
(function () {
  "use strict";
  var S = window.STEK_SYS, A = window.STEK_APP, B = window.STEK_BOLLEN, T = S.T, esc = S.esc, $ = A.$, W = "stek-vriend";
  var zaak, ik = null, nodigt = null, nu = null, code = new URLSearchParams(location.search).get("v") || "", hash = location.hash;
  function lees() { try { return localStorage.getItem(W) || ""; } catch (e) { return ""; } }
  function schrijf(v) { try { if (v) localStorage.setItem(W, v); else localStorage.removeItem(W); } catch (e) { /* dan zonder vriend */ } }
  if (/^[A-Za-z2-9]{8}$/.test(code)) schrijf(code.toUpperCase());
  code = lees(); if (location.search || hash) history.replaceState(null, "", location.pathname);

  S.roep("/api/ik").then(function (u) { ik = u; }, function (f) { if (f.status !== 401) throw f; }).then(function () {
    /* wie al eens gestempeld is, kent dit al */
    if (ik && ik.bezoeken) { schrijf(""); location.replace("mijn.html"); return; }
    return Promise.all([S.roep("/api/zaak"), code ? S.roep("/api/vriend", { code: code }).catch(function () { return null; }) : null]).then(function (r) {
      zaak = r[0]; nodigt = r[1] && r[1].naam ? r[1] : null; if (!nodigt) schrijf("");
      if (!zaak.reis.aan) { location.replace("index.html"); return; }
      $("[data-intro]").hidden = false; bouw();
      if (ik) binnen(ik, true); else { kaart(false); toon("kaart"); }
    });
  }).catch(S.fout);

  function bouw() {
    var z = zaak, kan = z.reis.zonder, g = $("[data-google]"), n = $("[data-zonder]");
    $("[data-grotebol]").innerHTML = '<span class="bol-in">' + B.stek + midden(z.reis.stappen[0]) + "</span>";
    if (!z.google) { g.hidden = true; n.hidden = true; } if (!kan) n.hidden = true;
    if (nodigt) { var v = $("[data-nodigt]"); v.hidden = false; v.innerHTML = '<span class="avatar av-1" data-nl>' + esc(nodigt.naam.charAt(0).toUpperCase()) + "</span><span>" + T("{0}% extra, samen met {1}", nodigt.procent, esc(nodigt.naam)) + "</span>"; }
  }
  function midden(s) { var k = s ? B.kort(s) : ""; return s ? /^\d/.test(k) ? '<b class="bol-groot">' + k + "</b>" : B.svg(B.soort(s)) + "<span>" + T(k) + "</span>" : B.svg("vink"); }

  /* de bolletjes, met vandaag in kleur. Na het inloggen kan je claimen */
  function kaart(claim) {
    var st = zaak.reis.stappen, b = [], s = ik ? ik.stap : st[0], i; for (i = 1; i <= B.blad; i++) b.push(i === 1 ? s : A.stapVan(zaak, i));
    var wat = s ? s.titel.replace(/ van ons$/, "") : "";
    $("[data-titel]").textContent = claim ? s ? "Je korting staat klaar" : T("Dag {0}", ik.naam.split(" ")[0]) : s ? /^\d/.test(wat) ? T("Krijg {0}", T(wat)) : T("Krijg {0}", A.klein(T(wat))) : T("Spaar bij Stek");
    if (claim && s && s.soort !== "korting") $("[data-titel]").textContent = "Je cadeautje staat klaar";
    $("[data-sub]").textContent = claim ? s ? "Tik erop als je afrekent." : "Je welkomstkorting kreeg je al. Je spaart gewoon verder." : "Vandaag al. En kom je terug, dan krijg je meer.";
    $("[data-bollen]").innerHTML = B(b, { nu: 1, vandaag: true, in: !A.stil });
    var k = $("[data-verder]"); k.textContent = claim ? s ? "Claim het nu" : "Ik sta aan de kassa" : "Volgende";
    $(".stap-kaart").classList.toggle("klaar", claim); k.dataset.claim = claim ? "1" : "";
  }

  /* van scherm naar scherm. Het bolletje van vandaag rolt mee, de andere vallen weg */
  function toon(naar) {
    var weg = nu && $('[data-stap="' + nu + '"]'), er = $('[data-stap="' + naar + '"]'), van = null; if (nu === naar) return;
    $("[data-terug]").hidden = naar !== "login"; $("[data-merk]").hidden = naar === "login";
    if (weg && !A.stil && nu === "kaart" && naar === "login") {
      van = $(".bol.nu .bol-in", weg).getBoundingClientRect();
      [].forEach.call(weg.querySelectorAll(".bol:not(.nu) .bol-in"), function (x, i) { x.style.animation = "none"; x.animate([{ transform: "none", opacity: 1 }, { transform: "translateY(" + (140 + i * 9) + "px) scale(.4)", opacity: 0 }], { duration: 420, delay: i * 14, easing: "cubic-bezier(.5,0,.9,.5)", fill: "forwards" }); });
      $(".bol.nu .bol-in", weg).style.visibility = "hidden"; weg.style.zIndex = 0;
      $(".stap-t", weg).animate([{ opacity: 1 }, { opacity: 0, transform: "translateY(-16px)" }], { duration: 260, fill: "forwards" }); $(".stap-doe", weg).animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: "forwards" });
      setTimeout(function () { weg.hidden = true; }, 620);
    } else if (weg) weg.hidden = true;
    /* wat vorige keer weggleed, staat er weer */
    er.getAnimations({ subtree: true }).forEach(function (x) { if (!x.animationName) x.cancel(); }); 
    er.hidden = false; nu = naar; [].forEach.call(er.getElementsByClassName("kom"), function (x) { x.style.animation = "none"; void x.offsetWidth; x.style.animation = ""; });
    if (van) { var d = $("[data-grotebol] .bol-in"), r = d.getBoundingClientRect(); d.animate([{ transform: "translate(" + (van.left + van.width / 2 - r.left - r.width / 2) + "px," + (van.top + van.height / 2 - r.top - r.height / 2) + "px) rotate(-200deg) scale(" + van.width / r.width + ")" }, { transform: "none" }], { duration: 820, easing: "cubic-bezier(.3,.9,.3,1)" }); }
    var h = $(".app-h", er); h.tabIndex = -1; h.focus({ preventScroll: true });
  }
  function vorm(welke) {
    /* knoppen, naam of kaartcode */
    [["knoppen", "[data-knoppen]"], ["naam", "[data-naam]"], ["code", "[data-code]"]].forEach(function (x) { $(x[1]).hidden = x[0] !== welke; });
    $(".stap-login").classList.toggle("typt", welke !== "knoppen"); $("[data-login-t]").textContent = welke === "code" ? "Je kaartcode" : welke === "naam" ? "Hoe heet je?" : "Eerst inloggen";
    $("[data-login-p]").textContent = welke === "knoppen" ? "Dan staat je korting op jouw naam." : welke === "naam" ? "Zo herkent de kassa je." : "Dan staat je kaart ook op deze gsm.";
    var i = welke !== "knoppen" && $(welke === "naam" ? "[data-naam] input" : "[data-code] input"); if (i) i.focus();
  }

  /* ingelogd: eerst de vriend vastmaken, dan terug naar de bolletjes */
  function binnen(u, stil) {
    var klaar = function () {
      if (ik.bezoeken) { location.href = "mijn.html"; return; }
      if (!ik.naam) { nu = null; toon("login"); vorm("naam"); return; }
      kaart(true); $('[data-stap="login"]').hidden = true; nu = null; toon("kaart"); if (ik.aanmelding) naarKassa();
    };
    ik = u; if (!nodigt || stil && ik.aanmelding) return klaar();
    S.roep("/api/ik/via", { code: code }).catch(function () { return null; }).then(function (r) { if (r && !r.ok) $("[data-nodigt]").hidden = !ik.samen; klaar(); });
  }
  function haal() { return S.roep("/api/ik").then(function (u) { binnen(u); }, S.fout); }

  function naarKassa() {
    A.kassa({ ik: ik, zaak: zaak, van: $(".bol.nu .bol-in"), volgende: function (u) { var s = A.stapVan(zaak, u.volgend); return s ? T("De volgende keer: {0}", esc(A.klein(T(s.titel)))) : ""; },
      weg: function (u) { ik = u; },
      klaar: function (u, dicht) { schrijf(""); ik = u; if (!zaak.reis.vriend || !zaak.reis.vriend.aan) { location.href = "mijn.html"; return; } vriend(); dicht($("[data-duo] .duo-jij")); } });
  }
  function vriend() {
    var p = zaak.reis.vriend.procent; $("[data-duo]").innerHTML = A.avatar(ik) + '<span class="duo-jij">' + B.svg("plus") + "</span>";
    $("[data-vriend-p]").innerHTML = T("Dan krijgen jullie allebei {0} korting.", "<b>" + p + "%</b>"); toon("vriend");
  }

  function stuur(f, pad, wat) {
    f.addEventListener("submit", function (e) {
      e.preventDefault(); var w = $(".fout", f), k = $("button", f); w.hidden = true; k.disabled = true;
      S.roep(pad(), wat()).then(function () { k.disabled = false; document.activeElement.blur(); haal(); }, function (x) { k.disabled = false; w.hidden = false; w.textContent = x.message; });
    });
  }
  var n = $("[data-naam]"), c = $("[data-code]");
  stuur(n, function () { return ik ? "/api/ik" : "/api/klant/nieuw"; }, function () { return ik ? { naam: n.naam.value, jarig: ik.jarig } : { naam: n.naam.value, website: n.website.value }; });
  stuur(c, function () { return "/api/klant/code"; }, function () { return { code: c.code.value }; });
  document.addEventListener("click", function (e) {
    var b = e.target.closest("button, a"); if (!b) return;
    if (b.matches("[data-verder]")) { if (b.dataset.claim) claim(); else { vorm(zaak.google ? "knoppen" : "naam"); toon("login"); } }
    if (b.matches("[data-bol]")) { if (+b.dataset.bol === 1 && $(".stap-kaart").classList.contains("klaar")) return claim(); S.meld(b.getAttribute("aria-label") + (zegt(+b.dataset.bol) || "")); }
    if (b.matches("[data-google]")) S.google("klant", haal);
    if (b.matches("[data-zonder]")) vorm("naam"); if (b.matches("[data-heeft-code]")) vorm("code");
    if (b.matches("[data-terug]")) { if (zaak.google && !$("[data-naam]").hidden || !$("[data-code]").hidden) vorm(zaak.google ? "knoppen" : "naam"); else { kaart(false); $('[data-stap="login"]').hidden = true; nu = null; toon("kaart"); } }
    if (b.matches("[data-nodig]")) A.vriend(zaak);
  });
  function zegt(n) { var s = A.stapVan(zaak, n); return s && s.uitleg ? ", " + T(s.uitleg) : ""; }
  function claim() { var k = $("[data-verder]"); k.disabled = true; S.roep("/api/ik/hier", {}).then(function () { return S.roep("/api/ik"); }).then(function (u) { k.disabled = false; ik = u; naarKassa(); }, function (f) { k.disabled = false; S.fout(f); }); }
})();
