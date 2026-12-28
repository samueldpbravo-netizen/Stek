/* Het startscherm van de gast: hoe vaak je al kwam, wat je de volgende keer krijgt, en je profiel. Alles past op één scherm. */
(function () {
  "use strict";
  var S = window.STEK_SYS, A = window.STEK_APP, B = window.STEK_BOLLEN, T = S.T, esc = S.esc, $ = A.$, hash = location.hash, zaak, ik;
  if (hash) history.replaceState(null, "", location.pathname);
  function haal() { return S.roep("/api/ik").then(function (u) { ik = u; return u; }); }
  function mislukt(t) { document.body.appendChild(S.maak('<main class="app-in"><div class="stap-vriend stap"><span></span><div><h1 class="app-h">Dat lukte niet</h1><p class="app-p">' + esc(t) + '</p></div><div class="stap-doe"><a class="btn btn-klei app-knop" href="mijn.html">Probeer opnieuw</a></div></div></main>')); }

  Promise.all([S.roep("/api/zaak"), haal()]).then(function (r) {
    zaak = r[0];
    /* nog nooit gestempeld? Dan hoort eerst de uitleg */
    if (!ik.bezoeken) { location.replace("welkom.html"); return; }
    $("[data-mijn]").hidden = false; teken(true);
    if (hash === "#gekoppeld") S.meld("Je kaart hangt nu aan je Google-account."); else if (hash === "#bestond") S.meld("Je had al een kaart met dit account. Die zie je nu.");
    if (ik.aanmelding) kassa(); else if (window.STEK_BEWAAR) window.STEK_BEWAAR.melding();
  }, function (f) { if (f.status === 401) location.replace("welkom.html"); else mislukt(f.message); });

  /* de tafels van dit account, en die je op dit toestel reserveerde voor je een kaart had */
  function tafels() {
    var u = ik.reservaties.map(function (r) { return { id: r.id, dag: r.dag, uur: r.uur, personen: r.personen }; });
    window.STEK_TAFELS.lees().forEach(function (t) { if (!u.some(function (r) { return r.dag === t.dag && r.uur === t.uur; })) u.push({ code: t.code, dag: t.dag, uur: t.uur, personen: t.personen }); });
    return u.sort(function (a, b) { return (a.dag + a.uur).localeCompare(b.dag + b.uur); });
  }
  function straks() {
    for (var i = 0; i < B.blad; i++) {
      var s = i ? A.stapVan(zaak, ik.volgend + i) : ik.stap; if (!s) continue; var wat = "<b>" + esc(A.klein(T(s.titel))) + "</b>";
      return i ? T("Nog {0} keer tot {1}", i + 1, wat) : T("Volgende keer: {0}", wat);
    }
    return "";
  }
  function teken(in_, vers) {
    var n = ik.bezoeken, b = A.blad(zaak, ik), l = tafels(), v = zaak.reis.vriend, o = ik.open[0];
    $("[data-avatar]").innerHTML = A.avatar(ik, 'data-profiel aria-label="Je profiel"');
    $("[data-aantal]").innerHTML = "<b>" + n + "</b> <span>" + (n === 1 ? "bezoek" : "bezoeken") + "</span>";
    $("[data-straks]").innerHTML = straks();
    $("[data-staat]").innerHTML = o ? '<button type="button" class="staat" data-kreeg>' + B.svg("iets", "") + "<span>" + T("Staat klaar: {0}", "<b>" + esc(A.klein(T(o.titel))) + "</b>") + "</span></button>" : "";
    $("[data-bollen]").innerHTML = B(b.st, { na: b.na, was: b.was, nu: ik.vandaag ? 0 : ik.volgend, in: in_ && !A.stil, vers: vers ? n : 0 });
    $("[data-kassaknop]").innerHTML = ik.vandaag ? '<p class="thuis-klaar">Tot de volgende keer</p>' : '<button type="button" class="btn btn-klei app-knop" data-hier>Ik sta aan de kassa</button>';
    var k = $("[data-vriend]"); k.hidden = !(v && v.aan); if (v) k.innerHTML = B.svg("vriend", "") + "<span>" + T("Vriend mee") + "</span>";
    $("[data-tafel]").outerHTML = l.length ? '<button type="button" class="pil pil-tafel" data-tafel>' + B.svg("tafel", "") + "<span>" + T("{0}, {1}", kort(l[0].dag), l[0].uur) + "</span></button>" : '<a class="pil pil-tafel" data-tafel href="reserveren.html">' + B.svg("tafel", "") + "<span>Reserveer een tafel</span></a>";
  }
  function kort(d) { return d === S.vandaag() ? T("Vandaag") : S.dagnaam(d).slice(0, S.T === T && window.STEK_TAAL === "en" ? 3 : 2) + " " + +d.slice(8) + " " + S.maand(d).slice(0, 3); }

  function kassa() {
    A.kassa({ ik: ik, zaak: zaak, van: $(".bol.nu .bol-in"), volgende: function (u) { var s = A.stapVan(zaak, u.volgend); return s ? T("De volgende keer: {0}", esc(A.klein(T(s.titel)))) : ""; },
      weg: function (u) { ik = u; teken(); }, klaar: function (u, dicht) { ik = u; teken(); dicht($(".bol.was:nth-child(" + A.blad(zaak, ik).was + ") .bol-in")).then(function () { teken(false, true); }); } });
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    if (b.matches("[data-hier]")) { b.disabled = true; S.roep("/api/ik/hier", {}).then(haal).then(function () { b.disabled = false; kassa(); }, function (f) { b.disabled = false; S.fout(f); }); }
    if (b.matches("[data-bol]")) { var n = +b.dataset.bol, s = A.stapVan(zaak, n); S.meld(b.getAttribute("aria-label") + (s && s.uitleg ? ", " + T(s.uitleg) : "")); }
    if (b.matches("[data-vriend]")) A.vriend(zaak);
    if (b.matches("button[data-tafel]")) mijnTafels();
    if (b.matches("[data-profiel]")) profiel(b); if (b.matches("[data-kreeg]")) profiel($("[data-profiel]"), "kreeg");
  });

  function mijnTafels() {
    var v = S.venster('<h2 class="vens-t">Je tafels</h2><ul class="tafels">' + tafels().map(function (t) { return "<li><div><b>" + S.T("{0} om {1}", S.datum(t.dag), t.uur) + "</b><span>" + t.personen + (t.personen === 1 ? " persoon" : " personen") + "</span></div>" + (t.id ? '<button type="button" class="link" data-weg="' + t.id + '">Annuleer</button>' : '<a class="link" href="reserveren.html#' + t.code + '">Bekijk</a>') + "</li>"; }).join("") + '</ul><a class="btn btn-ink" href="reserveren.html">Nog een tafel</a>');
    v.addEventListener("click", function (e) {
      var b = e.target.closest("[data-weg]"); if (!b) return; if (!b.dataset.zeker) { b.dataset.zeker = 1; b.textContent = "Zeker?"; return; }
      S.roep("/api/ik/reservatie-weg", { id: b.dataset.weg }).then(haal).then(function () { v.close(); teken(); S.meld("Geannuleerd. Dankjewel om het te laten weten."); }, S.fout);
    });
  }

  /* ---------- profiel: gaat open vanuit je initialen ---------- */
  function rij(t, teken_, actie, waarde) { return '<li><button type="button" data-doe="' + actie + '">' + B.svg(teken_, "") + (actie === "taal" ? '<b data-nl>' + t + "</b>" : t) + (waarde ? "<span" + (actie === "google" || actie === "naam" ? " data-nl" : "") + ">" + waarde + "</span>" : "") + B.svg("pijl", "pijl") + "</button></li>"; }
  function profiel(knop, meteen) {
    var d = document.createElement("dialog"); d.className = "prof"; d.setAttribute("aria-label", "Je profiel");
    d.innerHTML = '<div class="prof-in"><div class="prof-blad" data-hoofd></div><div class="prof-blad prof-sub rechts" data-sub-blad></div></div>'; document.body.appendChild(d);
    var hoofd = $("[data-hoofd]", d), sub = $("[data-sub-blad]", d);
    function dicht() { var brede = innerWidth > 700; A.cirkel(d, brede ? null : knop, false, 420).then(function () { d.close(); }); }
    function vul() {
      var s = ik.sinds, bew = window.STEK_BEWAAR;
      hoofd.innerHTML = '<div class="prof-kop"><h2>Je profiel</h2><button type="button" class="prof-x" data-dicht aria-label="Sluiten">&times;</button></div><div class="prof-wie">' + A.avatar(ik) + "<h3 data-nl>" + esc(ik.naam) + "</h3><p" + (ik.email ? " data-nl" : "") + ">" + (ik.email ? esc(ik.email) : "Kaart zonder Google, op deze gsm") + '</p></div><div class="prof-midden"><dl class="prof-tel"><div><dt>' + (ik.bezoeken === 1 ? "bezoek" : "bezoeken") + "</dt><dd>" + ik.bezoeken + "</dd></div><div><dt>" + "gekregen" + "</dt><dd>" + ik.gekregen.length + '</dd></div><div><dt>klant sinds</dt><dd class="lang" data-nl>' + +s.slice(8) + " " + S.maand(s).slice(0, 3) + " " + s.slice(0, 4) + '</dd></div></dl><ul class="prof-rij">' +
        rij("Naam en verjaardag", "pen", "gegevens") + rij("Wat je kreeg", "iets", "kreeg", ik.open.length ? T("{0} staat klaar", ik.open.length) : "") +
        (ik.email ? "" : (zaak.google ? rij("Koppel aan je e-mail", "mail", "koppel") : "") + rij("Kaartcode", "gsm", "code")) + (bew && bew.kan ? rij(bew.naam, "blad", "bewaar") : "") + rij(window.STEK_TAAL === "en" ? "Nederlands" : "English", "taal", "taal") +
        '</ul></div><div class="prof-voet"><button type="button" class="link" data-doe="regels">Spelregels en privacy</button><button type="button" class="link" data-doe="uit">Uitloggen</button></div>';
    }
    function open(titel, inhoud) {
      sub.innerHTML = '<div class="prof-kop"><button type="button" class="app-terug" data-terug aria-label="Terug">' + B.svg("terug", "") + "</button><h2>" + titel + '</h2><button type="button" class="prof-x" data-dicht aria-label="Sluiten">&times;</button></div><div class="prof-sub-in">' + inhoud + "</div>";
      sub.classList.remove("rechts"); hoofd.classList.add("links"); hoofd.inert = true; sub.inert = false; $("[data-terug]", sub).focus({ preventScroll: true });
    }
    function terug() { sub.classList.add("rechts"); hoofd.classList.remove("links"); hoofd.inert = false; sub.inert = true; }
    var DOE = {
      kreeg: function () {
        open("Wat je kreeg", ik.open.length || ik.gekregen.length ? '<ul class="kreeg">' + ik.open.map(function (o) { return '<li class="open">' + B.svg("iets", "") + "<b>" + esc(o.titel) + "</b><span>" + T("Staat klaar tot {0}", S.datum(o.geldig_tot)) + "</span></li>"; }).join("") + ik.gekregen.map(function (g) { return "<li>" + B.svg(g.vriend ? "vriend" : /korting/i.test(g.titel) ? "korting" : /drank/i.test(g.titel) ? "drank" : /zoet/i.test(g.titel) ? "zoet" : "iets", "") + "<b>" + esc(g.titel) + "</b><span>" + (g.vriend ? T("{0}, met een vriend", S.datum(g.dag)) : S.datum(g.dag)) + "</span></li>"; }).join("") + "</ul>" : "<p>Nog niets.</p>");
      },
      gegevens: function () {
        var i, o = '<option value="">Dag</option>', m = '<option value="">Maand</option>'; for (i = 1; i < 32; i++) o += "<option>" + i + "</option>"; for (i = 1; i < 13; i++) m += '<option value="' + i + '">' + S.maand("2028-" + String(i).padStart(2, "0") + "-01") + "</option>";
        open("Naam en verjaardag", '<form data-gegevens><label class="veld"><span>Voornaam en achternaam</span><input name="naam" maxlength="60" required autocomplete="name"></label><fieldset class="veld"><legend>Verjaardag, als je wil</legend><div class="jarig"><select name="dag" aria-label="Dag">' + o + '</select><select name="maand" aria-label="Maand">' + m + "</select></div><small>Dan staat er die week een drankje klaar.</small></fieldset><button class=\"btn btn-klei\">Bewaar</button></form>");
        var f = $("form", sub); f.naam.value = ik.naam; if (ik.jarig) { f.maand.value = +ik.jarig.slice(0, 2); f.dag.value = +ik.jarig.slice(3); }
        f.addEventListener("submit", function (e) {
          e.preventDefault(); if (!f.dag.value !== !f.maand.value) return S.meld("Kies een dag en een maand.", true);
          S.roep("/api/ik", { naam: f.naam.value, jarig: f.dag.value ? f.maand.value.padStart(2, "0") + "-" + f.dag.value.padStart(2, "0") : "" }).then(haal).then(function () { vul(); teken(); terug(); S.meld("Bewaard"); }, S.fout);
        });
      },
      regels: function () {
        open("Spelregels en privacy", "<p>" + esc(T(zaak.reis.regel)) + "</p><p>Je krijgt één stempel per dag, als de kassa hem geeft.</p><p>" + T("Is de kaart vol, dan begint ze opnieuw vanaf bezoek {0}.", zaak.reis.herbegin) + '</p><p>We bewaren je naam, je e-mail en wanneer je komt. <a href="privacy.html">Privacy</a></p><button type="button" class="link" data-doe="alles">Download wat jullie van me hebben</button><button type="button" class="link" data-doe="wis">Wis mijn account</button>');
      },
      koppel: function () { S.google("koppel"); }, bewaar: function () { window.STEK_BEWAAR.open(); }, taal: function () { location.href = "mijn.html?lang=" + (window.STEK_TAAL === "en" ? "nl" : "en"); },
      code: function () {
        S.roep("/api/ik/code", {}).then(function (r) {
          ik.code = true; open("Je kaartcode", '<p class="kaartcode" data-nl>' + esc(r.code) + '</p><p>Neem een schermafdruk. Op een andere gsm kies je Liever zonder Google en dan Ik heb al een kaartcode.</p><p>Vraag je later een nieuwe code, dan werkt deze niet meer.</p><button type="button" class="btn btn-klei" data-kopie>Kopieer de code</button>');
          $("[data-kopie]", sub).addEventListener("click", function () { navigator.clipboard.writeText(r.code).then(function () { S.meld("Gekopieerd"); }, function () { S.meld("Kopiëren lukt hier niet. Neem een schermafdruk.", true); }); });
        }, S.fout);
      },
      uit: function () { if (ik.email) return DOE.toch(); open("Uitloggen?", '<p>Je kaart hangt niet aan je e-mail. Zonder kaartcode kan je ze daarna niet meer openen.</p><button type="button" class="btn btn-klei" data-doe="code">Toon mijn kaartcode</button><button type="button" class="link" data-doe="toch">Toch uitloggen</button>'); },
      toch: function () { S.roep("/api/uit", { doel: "klant" }).then(function () { location.href = "welkom.html"; }, S.fout); },
      alles: function () { S.roep("/api/ik/alles").then(function (u) { var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(u, null, 2)], { type: "application/json" })); a.download = "mijn-gegevens-bij-stek.json"; a.click(); }, S.fout); },
      wis: function () { open("Alles wissen?", '<p>Je kaart, je stempels en je cadeautjes verdwijnen meteen. Dat kan je niet terugdraaien.</p><button type="button" class="btn btn-klei" data-doe="echt">Wis mijn account</button>'); },
      echt: function () { S.roep("/api/ik/wis", {}).then(function () { location.href = "welkom.html"; }, S.fout); }
    };
    d.addEventListener("click", function (e) {
      if (e.target === d) return dicht(); var b = e.target.closest("button"); if (!b) return;
      if (b.matches("[data-dicht]")) dicht(); if (b.matches("[data-terug]")) terug(); if (b.dataset.doe) DOE[b.dataset.doe]();
    });
    d.addEventListener("cancel", function (e) { e.preventDefault(); if (sub.classList.contains("rechts")) dicht(); else terug(); }); d.addEventListener("close", function () { d.remove(); });
    vul(); sub.inert = true; d.showModal(); if (meteen) DOE[meteen](); else $("[data-dicht]", d).focus({ preventScroll: true });
    if (innerWidth > 700 && !A.stil) d.animate([{ transform: "translateX(100%)" }, { transform: "none" }], { duration: 520, easing: "cubic-bezier(.2,.8,.2,1)" }); else A.cirkel(d, knop, true, 520);
  }
})();
