/* Mijn kaart: het stekje van de klant, "Ik ben er", cadeaus, reservaties en eigen gegevens. */
(function () {
  "use strict";
  var S = window.STEK_SYS, esc = S.esc, reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(s, el) { return (el || document).querySelector(s); }
  var hash = location.hash, m;
  if ((m = /^#in=([\w-]+)$/.exec(hash))) {
    history.replaceState(null, "", location.pathname);
    S.roep("/api/mail/klaar", { sleutel: m[1] }).then(function (u) { location.replace(u.naar); location.reload(); }, function (f) { fout(f.message); });
    return;
  }
  if ((m = /^#af=([\w-]+)$/.exec(hash))) {
    history.replaceState(null, "", location.pathname);
    S.roep("/api/afmelden", { sleutel: m[1] }).then(function () { boodschap("Geen mails meer", "Je krijgt geen mails meer van ons. Je kaart en je cadeaus blijven gewoon werken."); }, function (f) { fout(f.message); });
    return;
  }
  function boodschap(t, p) { document.body.appendChild(S.maak('<main class="leeg-pagina"><h1 class="h1">' + esc(t) + "</h1><p>" + esc(p) + '</p><a class="btn btn-ink" href="welkom.html">Naar je kaart</a></main>')); }
  function fout(t) { boodschap("Dat lukte niet", t); }

  var zaak, ik, P = null, groei = 0, doel = 0, eerste = true, wacht = null, rij;
  var nieuw = hash === "#nieuw"; if (nieuw) history.replaceState(null, "", location.pathname);

  function stapVan(n) { var r = zaak.reis, s = r.stappen, L = s.length; if (!L) return null; if (n <= L) return s[n - 1]; var h = r.herbegin; return s[h - 1 + (n - h) % (L - h + 1)]; }
  /* acht bezoeken per keer in beeld. Is het blad vol, dan begint een nieuwe plant */
  function vak(n) { var L = Math.max(4, Math.min(8, zaak.reis.stappen.length)); return Math.floor(n / L) * L; }

  function haal() {
    return S.roep("/api/ik").then(function (u) { ik = u; return u; });
  }
  Promise.all([S.roep("/api/zaak"), haal()]).then(function (r) { zaak = r[0]; $("[data-mijn]").hidden = false; plant(); teken(); velden(); kijk(); }, function (f) { if (f.status === 401) location.replace("welkom.html"); else fout(f.message); });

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
    var klaar = ik.bonnen.filter(function (b) { return b.status === "aangevraagd"; }), gegeven = ik.bonnen.filter(function (b) { return b.status !== "aangevraagd"; });
    var n = ik.volgend, s = ik.stap, naam = ik.naam ? " " + ik.naam.split(" ")[0] : "", h = "";
    if (ik.vandaag) {
      var v = null; for (var k = n; k < n + 8 && !v; k++) if (stapVan(k)) v = [k, stapVan(k)];
      h = '<p class="eyebrow">Bezoek ' + ik.bezoeken + '</p><h1 class="mijn-t">Tot de <em>volgende keer</em></h1><p>' + (v ? "Bij bezoek " + v[0] + ": " + esc(v[1].titel.toLowerCase()) + "." : "Er is een blad bij.") + "</p>";
    } else if (ik.aanmelding) {
      h = '<p class="eyebrow">Zeg dit aan de bar</p><p class="mijn-code">' + esc(ik.aanmelding.code) + "</p><p>" + (s ? "Voor jou vandaag: <b>" + esc(s.titel.toLowerCase()) + "</b>" + (s.uitleg ? ", " + esc(s.uitleg) : "") + "." : "Vandaag komt er een blad bij.") + "</p>" + klaar.map(function (b) { return '<p class="mijn-ook">Wil je de cadeaubon van ' + S.euro(b.bedrag) + " voor " + esc(b.voor) + " nu betalen? Zeg het erbij.</p>"; }).join("") + '<button type="button" class="link" data-weg>Toch niet</button>' +
        (S.demo ? '<p class="demo-tip">In het voorbeeld: open het <a href="beheer.html#bar" target="_blank" rel="noopener">de stempelkaart in het beheer</a> en tik daar op Cijfer klopt, stempel.</p>' : "");
    } else {
      h = '<p class="eyebrow">' + (n === 1 ? "Welkom" + esc(naam) : "Dag" + esc(naam) + ", dit is bezoek " + n) + '</p><h1 class="mijn-t">' + (s ? esc(s.titel) : "Een blad <em>erbij</em>") + "</h1><p>" + (s ? esc(s.uitleg) : volgendeTekst(n)) + '</p><button type="button" class="btn btn-klei mijn-hier" data-hier>Ik ben er</button><p>Tik hierop als je afrekent.</p>';
    }
    $("[data-stand]").innerHTML = h;
    $("[data-klaarbon]").innerHTML = klaar.length ? '<section class="mijn-blok mijn-bon"><h2>Cadeaubon, staat klaar</h2><ul class="mijn-lijst">' + klaar.map(function (b) { return "<li><b>" + S.euro(b.bedrag) + " voor " + esc(b.voor) + "</b><span>Nummer " + esc(b.nummer) + '. Betaal hem aan de bar, dan maken we de bon. <button type="button" class="link" data-bonweg="' + b.id + '">Toch niet</button></span></li>'; }).join("") + "</ul></section>" : "";
    $("[data-bezoeken]").innerHTML = '<h2>Je bezoeken</h2>' + window.STEK_KALENDER(rij.st, { na: rij.na, was: ik.bezoeken - rij.na, nu: ik.volgend }) + '<p class="mijn-klein">' + esc(zaak.reis.regel) + "</p>";
    $("[data-open]").innerHTML = ik.open.length ? '<section class="mijn-blok"><h2>Staat voor je klaar</h2><ul class="mijn-lijst">' + ik.open.map(function (o) { return "<li><b>" + esc(o.titel) + "</b><span>" + esc(o.uitleg) + ", tot " + S.datum(o.geldig_tot) + "</span></li>"; }).join("") + "</ul></section>" : "";
    var l = "";
    l += '<section class="mijn-blok"><h2>Je tafels</h2>' + (ik.reservaties.length ? '<ul class="mijn-lijst">' + ik.reservaties.map(function (r) { return "<li><b>" + S.datum(r.dag) + " om " + r.uur + "</b><span>" + r.personen + (r.personen === 1 ? " persoon" : " personen") + ' <button type="button" class="link" data-resweg="' + r.id + '">Annuleer</button></span></li>'; }).join("") + "</ul>" : "") + '<a class="btn btn-line" href="reserveren.html">Reserveer een tafel</a></section>';
    if (gegeven.length) l += '<section class="mijn-blok"><h2>Bonnen die je gaf</h2><ul class="mijn-lijst">' + gegeven.map(function (b) { return "<li><b>" + S.euro(b.bedrag) + " voor " + esc(b.voor) + "</b><span>" + (b.status === "actief" ? "werkt" : b.status) + "</span></li>"; }).join("") + "</ul></section>";
    $("[data-lijsten]").innerHTML = l;
  }
  function volgendeTekst(n) { for (var k = n + 1; k < n + 9; k++) if (stapVan(k)) return "En bij bezoek " + k + ": " + esc(stapVan(k).titel.toLowerCase()) + "."; return ""; }

  document.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    if (b.matches("[data-hier]")) { b.disabled = true; S.roep("/api/ik/hier", {}).then(haal).then(function () { teken(); kijk(); }, function (f) { b.disabled = false; S.fout(f); }); }
    if (b.matches("[data-weg]")) S.roep("/api/ik/hier", { weg: true }).then(haal).then(teken, S.fout);
    if (b.matches("[data-resweg]")) { if (b.dataset.zeker) S.roep("/api/ik/reservatie-weg", { id: b.dataset.resweg }).then(haal).then(function () { teken(); S.meld("Geannuleerd. Dankjewel om het te laten weten."); }, S.fout); else { b.dataset.zeker = 1; b.textContent = "Zeker? Tik nog eens"; } }
    if (b.matches("[data-bonweg]")) { if (b.dataset.zeker) S.roep("/api/ik/bon-weg", { id: b.dataset.bonweg }).then(haal).then(function () { teken(); S.meld("Weg. Je kan altijd een nieuwe klaarzetten."); }, S.fout); else { b.dataset.zeker = 1; b.textContent = "Zeker? Tik nog eens"; } }
    if (b.matches("[data-naar-mij]")) $("#ik").scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
    if (b.matches("[data-uit]")) S.roep("/api/uit", { doel: "klant" }).then(function () { location.href = "welkom.html"; }, S.fout);
    if (b.matches("[data-alles]")) S.roep("/api/ik/alles").then(function (u) { var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(u, null, 2)], { type: "application/json" })); a.download = "mijn-gegevens-bij-stek.json"; a.click(); }, S.fout);
    if (b.matches("[data-wis]")) {
      var d = S.venster('<h2 class="vens-t">Alles wissen?</h2><p class="vens-p">Je kaart, je bezoeken en je cadeaus verdwijnen meteen. Dat kan je niet terugdraaien. Een cadeaubon die je gaf, blijft werken.</p><button type="button" class="btn btn-klei" data-zeker>Wis mijn account</button>');
      $("[data-zeker]", d).addEventListener("click", function () { S.roep("/api/ik/wis", {}).then(function () { location.href = "welkom.html"; }, S.fout); });
    }
  });

  /* kijkt of de bar getikt heeft */
  function kijk() {
    clearTimeout(wacht); if (!ik.aanmelding) return;
    wacht = setTimeout(function () {
      if (document.hidden) return kijk();
      var oud = ik.bezoeken; haal().then(function () { if (ik.bezoeken > oud) { plant(); teken(); scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); S.meld("Er is een blad bij"); if (navigator.vibrate) navigator.vibrate(60); } else if (!ik.aanmelding) teken(); kijk(); }, kijk);
    }, 3000);
  }
  document.addEventListener("visibilitychange", function () { if (!document.hidden && ik && ik.aanmelding) kijk(); });

  function velden() {
    var f = $("[data-gegevens]"), i, o = '<option value="">Dag</option>'; for (i = 1; i < 32; i++) o += "<option>" + i + "</option>"; f.dag.innerHTML = o;
    o = '<option value="">Maand</option>'; for (i = 1; i < 13; i++) o += '<option value="' + i + '">' + S.maand("2028-" + String(i).padStart(2, "0") + "-01") + "</option>"; f.maand.innerHTML = o;
    f.naam.value = ik.naam; f.mail.checked = ik.mailOk; if (ik.jarig) { f.maand.value = +ik.jarig.slice(0, 2); f.dag.value = +ik.jarig.slice(3); } $("[data-email]").textContent = "Ingelogd als " + ik.email;
    f.addEventListener("submit", function (e) {
      e.preventDefault(); if (!f.dag.value !== !f.maand.value) return S.meld("Kies een dag en een maand.", true);
      S.roep("/api/ik", { naam: f.naam.value, jarig: f.dag.value ? f.maand.value.padStart(2, "0") + "-" + f.dag.value.padStart(2, "0") : "", mailOk: f.mail.checked }).then(haal).then(function () { teken(); S.meld("Bewaard"); }, S.fout);
    });
  }
})();
