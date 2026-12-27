/* De stempelkaart van de gast: het stekje dat groeit, "Ik ben er", cadeautjes, reservaties en eigen gegevens. */
(function () {
  "use strict";
  var S = window.STEK_SYS, esc = S.esc, reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(s, el) { return (el || document).querySelector(s); }
  var hash = location.hash;
  function boodschap(t, p) { document.body.appendChild(S.maak('<main class="leeg-pagina"><h1 class="h1">' + esc(t) + "</h1><p>" + esc(p) + '</p><a class="btn btn-ink" href="welkom.html">Naar je stempelkaart</a></main>')); }
  function fout(t) { boodschap("Dat lukte niet", t); }

  var zaak, ik, P = null, groei = 0, doel = 0, eerste = true, wacht = null, rij;
  if (/^#(nieuw|gekoppeld|bestond)$/.test(hash)) history.replaceState(null, "", location.pathname);

  function stapVan(n) { var r = zaak.reis, s = r.stappen, L = s.length; if (!L) return null; if (n <= L) return s[n - 1]; var h = r.herbegin; return s[h - 1 + (n - h) % (L - h + 1)]; }
  /* acht bezoeken per keer in beeld. Is het blad vol, dan begint een nieuwe plant */
  function vak(n) { var L = Math.max(4, Math.min(8, zaak.reis.stappen.length)); return Math.floor(n / L) * L; }

  function haal() {
    return S.roep("/api/ik").then(function (u) { ik = u; return u; });
  }
  Promise.all([S.roep("/api/zaak"), haal()]).then(function (r) { zaak = r[0]; $("[data-mijn]").hidden = false; plant(); teken(); velden(); veilig(); kijk(); if (hash === "#gekoppeld") S.meld("Je kaart hangt nu aan je Google-account."); if (hash === "#bestond") S.meld("Je had al een kaart met dit account. Die zie je nu."); }, function (f) { if (f.status === 401) location.replace("welkom.html"); else fout(f.message); });

  function plant() {
    var af = ik.vandaag && ik.bezoeken % Math.max(4, Math.min(8, zaak.reis.stappen.length)) === 0 && ik.bezoeken ? 1 : 0;
    var b = vak(ik.bezoeken - af), L = Math.max(4, Math.min(8, zaak.reis.stappen.length)), st = [];
    for (var i = 1; i <= L; i++) st.push(b + i === ik.volgend ? ik.stap : stapVan(b + i));
    var n = ik.bezoeken - b; rij = { na: b, st: st };
    if (P && P.b === b) { doel = n; return; }
    P = window.STEK_PLANT(st, { groot: 1.5, klein: .85, dicht: .8 }); P.b = b; P.omtrek(n);
    var box = $("[data-plant]"); box.textContent = ""; box.appendChild(P.svg);
    groei = reduce ? n : Math.max(0, n - 1.2); doel = n; P.heel(14); P.zet(groei, 0);
    if (!reduce && eerste) { eerste = false; requestAnimationFrame(beeld); }
  }
  var vorig = 0, tijd = 0;
  function beeld(ms) {
    var dt = Math.min(.05, (ms - vorig) / 1000 || 0); vorig = ms; tijd += dt;
    if (groei < doel) groei = Math.min(doel, groei + dt * .75);
    P.zet(groei, tijd); P.bladen.forEach(function (b, j) { if (b.later) b.later.style.display = j < Math.ceil(groei) && groei > j + .4 ? "none" : ""; });
    requestAnimationFrame(beeld);
  }

  function teken() {
    var n = ik.volgend, s = ik.stap, naam = ik.naam ? " " + ik.naam.split(" ")[0] : "", h = "";
    if (ik.vandaag) {
      var v = null; for (var k = n; k < n + 8 && !v; k++) if (stapVan(k)) v = [k, stapVan(k)];
      h = '<p class="eyebrow">Stempel ' + ik.bezoeken + ' staat erop</p><h1 class="mijn-t">Tot de <em>volgende keer</em></h1><p>' + (v ? "Bij stempel " + v[0] + " krijg je: " + esc(v[1].titel.toLowerCase()) + "." : "Er is een stempel bij.") + "</p>";
    } else if (ik.aanmelding) {
      /* geen cijfer meer: de gast toont de naam, de bar ziet dezelfde naam en hetzelfde kalenderblaadje */
      h = '<p class="eyebrow">Toon dit aan de bar</p>' + window.STEK_KALENDER([s], { na: n - 1, nu: n }).replace('class="kal"', 'class="kal kal-een"') + '<p class="mijn-naam">' + esc(ik.naam) + "</p><p>wil stempel " + n + (s ? ". Je krijgt vandaag: <b>" + esc(s.titel.toLowerCase()) + "</b>" + (s.uitleg ? ", " + esc(s.uitleg) : "") + "." : ".") + '</p><button type="button" class="link" data-weg>Toch niet</button>' +
        (S.demo ? '<p class="demo-tip">Nu ben jij ook even de bar: open <a href="beheer.html#bar" target="_blank" rel="noopener">de stempelkaart in het beheer</a>. Je naam staat daar te wachten.</p>' : "");
    } else {
      h = '<p class="eyebrow">' + (n === 1 ? "Welkom" + esc(naam) : "Dag" + esc(naam) + ", dit wordt stempel " + n) + '</p><h1 class="mijn-t">' + (s ? esc(s.titel) : "Een stempel <em>erbij</em>") + "</h1><p>" + (s ? esc(s.uitleg) : volgendeTekst(n)) + '</p><button type="button" class="btn btn-klei mijn-hier" data-hier>Ik ben er</button><p>Tik hierop als je afrekent. Dan geeft de bar je een stempel.</p>';
    }
    $("[data-stand]").innerHTML = h;
    $("[data-bezoeken]").innerHTML = '<h2>Je stempelkaart</h2>' + window.STEK_KALENDER(rij.st, { na: rij.na, was: ik.bezoeken - rij.na, nu: ik.volgend }) + '<p class="mijn-klein">' + esc(zaak.reis.regel) + "</p>";
    $("[data-open]").innerHTML = ik.open.length ? '<section class="mijn-blok"><h2>Staat voor je klaar</h2><ul class="mijn-lijst">' + ik.open.map(function (o) { return "<li><b>" + esc(o.titel) + "</b><span>" + esc(o.uitleg) + ", tot " + S.datum(o.geldig_tot) + "</span></li>"; }).join("") + "</ul></section>" : "";
    var l = "";
    /* ook de tafels die je op dit toestel reserveerde voor je een kaart had */
    var hier = window.STEK_TAFELS.lees().filter(function (t) { return !ik.reservaties.some(function (r) { return r.dag === t.dag && r.uur === t.uur; }); });
    l += '<section class="mijn-blok"><h2>Je tafels</h2>' + (hier.length ? '<ul class="mijn-lijst">' + hier.map(function (t) { return "<li><b>" + S.T("{0} om {1}", S.datum(t.dag), t.uur) + "</b><span>" + t.personen + (t.personen === 1 ? " persoon" : " personen") + ' <a class="link" href="reserveren.html#' + t.code + '">Bekijk</a></span></li>'; }).join("") + "</ul>" : "") + (ik.reservaties.length ? '<ul class="mijn-lijst">' + ik.reservaties.map(function (r) { return "<li><b>" + S.T("{0} om {1}", S.datum(r.dag), r.uur) + "</b><span>" + r.personen + (r.personen === 1 ? " persoon" : " personen") + ' <button type="button" class="link" data-resweg="' + r.id + '">Annuleer</button></span></li>'; }).join("") + "</ul>" : "") + '<a class="btn btn-line" href="reserveren.html">Reserveer een tafel</a></section>';
    $("[data-lijsten]").innerHTML = l;
  }
  function volgendeTekst(n) { for (var k = n + 1; k < n + 9; k++) if (stapVan(k)) return "En bij stempel " + k + ": " + esc(stapVan(k).titel.toLowerCase()) + "."; return ""; }

  document.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    if (b.matches("[data-hier]")) { b.disabled = true; S.roep("/api/ik/hier", {}).then(haal).then(function () { teken(); kijk(); }, function (f) { b.disabled = false; S.fout(f); }); }
    if (b.matches("[data-weg]")) S.roep("/api/ik/hier", { weg: true }).then(haal).then(teken, S.fout);
    if (b.matches("[data-resweg]")) { if (b.dataset.zeker) S.roep("/api/ik/reservatie-weg", { id: b.dataset.resweg }).then(haal).then(function () { teken(); S.meld("Geannuleerd. Dankjewel om het te laten weten."); }, S.fout); else { b.dataset.zeker = 1; b.textContent = "Zeker? Tik nog eens"; } }
    if (b.matches("[data-naar-mij]")) $("#ik").scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
    if (b.matches("[data-uit]")) {
      var weg = function () { S.roep("/api/uit", { doel: "klant" }).then(function () { location.href = "welkom.html"; }, S.fout); };
      if (ik.email) weg(); else { var u = S.venster('<h2 class="vens-t">Uitloggen?</h2><p class="vens-p">Je kaart hangt niet aan Google. Zonder kaartcode kan je ze daarna niet meer openen.</p><button type="button" class="btn btn-klei" data-code>Toon mijn kaartcode</button> <button type="button" class="link" data-toch>Toch uitloggen</button>'); $("[data-toch]", u).addEventListener("click", weg); $("[data-code]", u).addEventListener("click", function () { u.close(); }); }
    }
    if (b.matches("[data-koppel]")) S.google("koppel");
    if (b.matches("[data-code]")) S.roep("/api/ik/code", {}).then(function (r) {
      ik.code = true; var c = S.venster('<h2 class="vens-t">Je kaartcode</h2><p class="kaartcode" data-nl>' + esc(r.code) + '</p><p class="vens-p">Bewaar ze, bijvoorbeeld met een schermafdruk. Op een andere gsm kies je Zonder Google en dan Ik heb al een kaartcode. Vraag je later een nieuwe code, dan werkt deze niet meer.</p><button type="button" class="btn btn-klei" data-kopie>Kopieer de code</button>');
      $("[data-kopie]", c).addEventListener("click", function () { navigator.clipboard.writeText(r.code).then(function () { S.meld("Gekopieerd"); }, function () { S.meld("Kopiëren lukt hier niet. Neem een schermafdruk.", true); }); });
    }, S.fout);
    if (b.matches("[data-alles]")) S.roep("/api/ik/alles").then(function (u) { var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(u, null, 2)], { type: "application/json" })); a.download = "mijn-gegevens-bij-stek.json"; a.click(); }, S.fout);
    if (b.matches("[data-wis]")) {
      var d = S.venster('<h2 class="vens-t">Alles wissen?</h2><p class="vens-p">Je kaart, je stempels en je cadeautjes verdwijnen meteen. Dat kan je niet terugdraaien.</p><button type="button" class="btn btn-klei" data-zeker>Wis mijn account</button>');
      $("[data-zeker]", d).addEventListener("click", function () { S.roep("/api/ik/wis", {}).then(function () { location.href = "welkom.html"; }, S.fout); });
    }
  });

  /* kijkt of de bar getikt heeft */
  function kijk() {
    clearTimeout(wacht); if (!ik.aanmelding) return;
    wacht = setTimeout(function () {
      if (document.hidden) return kijk();
      var oud = ik.bezoeken; haal().then(function () { if (ik.bezoeken > oud) { plant(); teken(); scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); S.meld("Er is een stempel bij"); if (navigator.vibrate) navigator.vibrate(60); } else if (!ik.aanmelding) teken(); kijk(); }, kijk);
    }, 3000);
  }
  document.addEventListener("visibilitychange", function () { if (!document.hidden && ik && ik.aanmelding) kijk(); });

  /* een kaart zonder Google is weg als de browser gewist wordt. Zeg dat eerlijk en geef twee uitwegen */
  function veilig() {
    if (ik.email) return;
    $("[data-veilig]").innerHTML = '<section class="mijn-blok"><h2>Raak je kaart niet kwijt</h2><p>Ze staat enkel op deze gsm. Koppel ze aan Google, of bewaar je kaartcode.</p><div class="veilig-doe">' + (zaak.google ? '<button type="button" class="btn-google" data-koppel>' + S.G + "Koppel aan Google</button>" : "") + '<button type="button" class="btn btn-line" data-code>Toon mijn kaartcode</button></div></section>';
  }

  function velden() {
    var f = $("[data-gegevens]"), i, o = '<option value="">Dag</option>'; for (i = 1; i < 32; i++) o += "<option>" + i + "</option>"; f.dag.innerHTML = o;
    o = '<option value="">Maand</option>'; for (i = 1; i < 13; i++) o += '<option value="' + i + '">' + S.maand("2028-" + String(i).padStart(2, "0") + "-01") + "</option>"; f.maand.innerHTML = o;
    f.naam.value = ik.naam; if (ik.jarig) { f.maand.value = +ik.jarig.slice(0, 2); f.dag.value = +ik.jarig.slice(3); } $("[data-email]").textContent = ik.email ? "Ingelogd als " + ik.email : "Een kaart zonder Google, op deze gsm";
    f.addEventListener("submit", function (e) {
      e.preventDefault(); if (!f.dag.value !== !f.maand.value) return S.meld("Kies een dag en een maand.", true);
      S.roep("/api/ik", { naam: f.naam.value, jarig: f.dag.value ? f.maand.value.padStart(2, "0") + "-" + f.dag.value.padStart(2, "0") : "" }).then(haal).then(function () { teken(); S.meld("Bewaard"); }, S.fout);
    });
  }
})();
