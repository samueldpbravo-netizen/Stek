/* Wat de intro (welkom.html) en het startscherm (mijn.html) delen: de kleur van het hele scherm, de initialen, "toon dit aan de kassa" en de code voor een vriend. */
(function () {
  "use strict";
  var S = window.STEK_SYS, B = window.STEK_BOLLEN, T = S.T, esc = S.esc, stil = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var html = document.documentElement, thema = document.querySelector('meta[name="theme-color"]'), ROOM = "#efe6d7", KLEI = "#a5522f", GROEN = "#3d4524";
  function $(s, el) { return (el || document).querySelector(s); }
  /* de balk van de browser, de achtergrond en het scherm altijd in dezelfde kleur */
  function kleur(k) { html.style.background = k; document.body.style.background = k; thema.content = k; }
  function initialen(naam) { var d = String(naam || "").trim().split(/\s+/).filter(Boolean); return ((d[0] || "?").charAt(0) + (d.length > 1 ? d[d.length - 1].charAt(0) : "")).toUpperCase(); }
  function avatar(ik, extra) { return "<" + (extra ? 'button type="button" ' + extra : "span") + ' class="avatar av-' + (ik.kleur || 0) + '" data-nl>' + esc(initialen(ik.naam)) + "</" + (extra ? "button" : "span") + ">"; }
  function midden(el) { var r = el ? el.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 }; return [r.left + r.width / 2, r.top + r.height / 2]; }
  /* een cirkel die opengaat vanuit een plek op het scherm, of er weer in verdwijnt */
  function cirkel(el, van, open, duur) {
    if (stil || !el.animate) return Promise.resolve();
    var p = midden(van), r = Math.hypot(Math.max(p[0], innerWidth - p[0]), Math.max(p[1], innerHeight - p[1])) + 20, plek = " at " + p[0] + "px " + p[1] + "px)", k = ["circle(" + (van ? 20 : 0) + "px" + plek, "circle(" + r + "px" + plek];
    var a = el.animate([{ clipPath: open ? k[0] : k[1] }, { clipPath: open ? k[1] : k[0] }], { duration: duur || 720, easing: "cubic-bezier(.6,0,.2,1)", fill: open ? "none" : "forwards" });
    return a.finished.catch(function () { /* onderbroken: dan staat het er gewoon */ });
  }
  function stapVan(zaak, n) { var r = zaak.reis, s = r.stappen, L = s.length; if (!L) return null; if (n <= L) return s[n - 1]; var h = Math.min(Math.max(r.herbegin, 1), L); return s[h - 1 + (n - h) % (L - h + 1)]; }
  /* twaalf bezoeken per blad (js/bollen.js). nu = het eerstvolgende bezoek, dat weet de server het best */
  function blad(zaak, ik) { var af = ik.vandaag && ik.bezoeken && ik.bezoeken % B.blad === 0 ? 1 : 0, na = Math.floor((ik.bezoeken - af) / B.blad) * B.blad, st = []; for (var i = 1; i <= B.blad; i++) st.push(na + i === ik.volgend ? ik.stap : stapVan(zaak, na + i)); return { na: na, st: st, was: ik.bezoeken - na }; }
  function klein(s) { return s.charAt(0).toLowerCase() + s.slice(1); }

  /* wat er in de grote bol staat aan de kassa */
  function inBol(s, bij) {
    var p = s && s.soort === "korting" && /^(\d{1,2}%) (.+)$/.exec(s.titel);
    return B.stek + (s ? p ? '<b class="kb-g">' + p[1] + '</b><b class="kb-k">' + esc(p[2]) + "</b>" : B.svg(B.soort(s)) + '<b class="kb-k">' + esc(s.titel) + "</b>" + (s.uitleg ? '<span class="kb-u">' + esc(s.uitleg) + "</span>" : "") : B.svg("vink") + '<b class="kb-k">Een stempel erbij</b>') +
      (bij ? '<span class="kassa-bij">' + T("en {0}", T(bij.titel)) + "</span>" : "");
  }

  /* Het hele scherm wordt klei. De kassa ziet dezelfde naam op haar scherm en geeft de korting. Daarna wordt alles groen. */
  function kassa(o) {
    var ik = o.ik, zaak = o.zaak, oud = ik.bezoeken, dicht = false, klok = null, was = "", el = S.maak('<div class="kassa" role="dialog" aria-modal="true" aria-label="Toon dit aan de kassa"><div class="kassa-in"></div></div>'), in_ = el.firstChild;
    function anderen(aan) { [].forEach.call(document.body.children, function (x) { if (x !== el && !/^(SCRIPT|svg)$/i.test(x.nodeName) && !x.classList.contains("meld")) x.inert = aan; }); }
    function teken() {
      var k = ik.krijgt || [], sleutel = JSON.stringify([k, ik.samen, ik.open]); if (sleutel === was) return; was = sleutel;
      in_.innerHTML = '<p class="kassa-t" tabindex="-1">Toon dit aan de kassa</p><div class="kassa-vak"><div class="kassa-bol">' + inBol(k[0], k[1]) + '</div></div><div class="kassa-wie"><p class="kassa-naam" data-nl>' + esc(ik.naam) + "</p><p>" + (ik.samen ? k.length === 1 && ik.stap ? T("{0} en {1}% extra, samen met {2}", B.kort(ik.stap), ik.samen.procent, esc(ik.samen.naam)) : T("Samen met {0}", esc(ik.samen.naam)) : ik.open.length ? T("Staat ook klaar: {0}", esc(klein(T(ik.open[0].titel)))) : T("Bezoek {0}", ik.volgend)) + "</p></div>" +
        '<div class="kassa-onder"><button type="button" class="link" data-toch>Toch niet</button>' + (S.demo ? '<div class="demo-doe"><button type="button" class="link" data-speel>Voorbeeld: de kassa zegt ja</button><a class="link" href="beheer.html#bar" target="_blank" rel="noopener">Open de kassa zelf</a></div>' : "") + "</div>";
    }
    function sluit(naar) { dicht = true; clearTimeout(klok); anderen(false); kleur(ROOM); return cirkel(el, naar, false, 560).then(function () { el.remove(); }); }
    function kijk() {
      clearTimeout(klok); if (dicht) return;
      klok = setTimeout(function () {
        if (document.hidden) return kijk();
        S.roep("/api/ik").then(function (u) { if (dicht) return; ik = u; if (u.bezoeken > oud || u.vandaag) return gelukt(); if (!u.aanmelding) { S.meld("De kassa vond je niet. Probeer het nog eens.", true); sluit(o.van).then(function () { o.weg(u); }); return; } teken(); kijk(); }, kijk);
      }, S.demo ? 1200 : 2500);
    }
    function gelukt() {
      dicht = true; clearTimeout(klok); if (navigator.vibrate) navigator.vibrate([60, 60, 120]);
      var groen = S.maak('<div class="kassa gelukt" role="dialog" aria-modal="true" aria-label="Gelukt"><div class="kassa-in"><p class="kassa-t" tabindex="-1">Gelukt</p><div class="kassa-vak"><div class="kassa-bol">' + B.stek + B.svg("vink", "kassa-vink") + '</div></div><div class="kassa-wie"><p class="kassa-naam">' + T("Bezoek {0}", ik.bezoeken) + "</p><p>" + (o.volgende ? o.volgende(ik) : "") + '</p></div><div class="kassa-onder"><button type="button" class="btn app-knop" data-door>Verder</button></div></div></div>');
      document.body.appendChild(groen); cirkel(groen, $(".kassa-bol", el), true, 820).then(function () { kleur(GROEN); el.remove(); el = groen; }); $(".kassa-t", groen).focus({ preventScroll: true });
      $("[data-door]", groen).addEventListener("click", function () { el.remove(); el = groen; o.klaar(ik, function (naar) { anderen(false); kleur(ROOM); return cirkel(groen, naar, false, 620).then(function () { groen.remove(); }); }); });
    }
    el.addEventListener("click", function (e) {
      if (e.target.closest("[data-toch]")) S.roep("/api/ik/hier", { weg: true }).then(function () { return S.roep("/api/ik"); }).then(function (u) { return sluit(o.van).then(function () { o.weg(u); }); }, S.fout);
      if (e.target.closest("[data-speel]")) speel(ik.naam);
    });
    teken(); anderen(true); document.body.appendChild(el); $(".kassa-t", el).focus({ preventScroll: true });
    cirkel(el, o.van, true).then(function () { if (!dicht) kleur(KLEI); }); kijk();
  }
  /* enkel in het voorstel: doe alsof iemand aan de kassa op "Geef" tikt, zo kan je het op één gsm tonen */
  function speel(naam) {
    S.roep("/api/team/bar").catch(function () { return S.roep("/api/demo/in", { naam: "Team", email: "team@example.com", doel: "team" }).then(function () { return S.roep("/api/team/bar"); }); })
      .then(function (d) { var a = d.wacht.filter(function (x) { return x.naam === naam; })[0]; if (a) return S.roep("/api/team/bezoek", { id: a.id }); }).catch(S.fout);
  }

  /* de code voor een vriend: aan tafel scannen, of doorsturen */
  function vriend(zaak) {
    return S.roep("/api/ik/deel", {}).then(function (r) {
      var v = S.venster('<h2 class="vens-t">Laat je vriend dit scannen</h2><div class="vriend-qr" data-nl>' + window.STEK_QR(r.adres) + '</div><p class="vens-p">' + T("Reken samen af. Dan krijgen jullie allebei {0}% korting.", zaak.reis.vriend.procent) + '</p><button type="button" class="btn btn-klei" data-stuur>Stuur de link</button>');
      $("[data-stuur]", v).addEventListener("click", function () {
        var t = T("Ga je mee naar Stek? Met deze link krijgen we allebei {0}% korting.", zaak.reis.vriend.procent);
        if (navigator.share) navigator.share({ title: "Stek", text: t, url: r.adres }).catch(function () { /* de gast stopte ermee */ });
        else navigator.clipboard.writeText(t + " " + r.adres).then(function () { S.meld("Gekopieerd"); }, function () { S.meld("Kopiëren lukt hier niet. Laat de code scannen.", true); });
      });
      return v;
    }, S.fout);
  }
  window.STEK_APP = { $: $, stil: stil, kleur: kleur, avatar: avatar, cirkel: cirkel, stapVan: stapVan, blad: blad, klein: klein, kassa: kassa, vriend: vriend };
})();
