/* Het beheer van de zaak. Alles wat hier getoond wordt en van een klant komt, gaat door esc(). */
(function () {
  "use strict";
  var S = window.STEK_SYS, L = window.STEK_UITLEG, esc = S.esc, ik = null, scherm = null, klok = null, tel = {};
  function $(s, el) { return (el || document).querySelector(s); }
  function $$(s, el) { return [].slice.call((el || document).querySelectorAll(s)); }
  var I = {
    blad: '<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>', bar: '<path d="M9.5 13.5c0-2-1.5-3-1.5-5.5a4 4 0 0 1 8 0c0 2.5-1.5 3.5-1.5 5.5M5 17.5v-1.5a2.5 2.5 0 0 1 2.5-2.5h9a2.5 2.5 0 0 1 2.5 2.5v1.5zM5 20.5h14"/>',
    sollicitaties: '<path d="M5 3.5h9l5 5V20.5H5zM14 3.5v5h5M8.5 13h7M8.5 16.5h5"/>',
    klanten: '<circle cx="9" cy="8.5" r="3.5"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6M15.5 5.3a3.5 3.5 0 0 1 0 6.4M17.5 14.6c2.1.8 3.5 2.8 3.5 5.4"/>', site: '<path d="M4 20l1-4.5L16.5 4a2 2 0 0 1 3 3L8 18.5z"/>', instellingen: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'
  };
  /* sleutel, naam, welk pakket, wie het ziet, korte naam voor op de gsm */
  var ALLES = [["blad", "Reservaties", "reservaties", "eigenaar team", "Tafels"], ["bar", "Stempelkaart", "klanten", "eigenaar team", "Stempel"], ["sollicitaties", "Sollicitaties", "jobs", "eigenaar", "Jobs"], ["klanten", "Klanten", "klanten", "eigenaar", "Klanten"], ["site", "De site", "beheer", "eigenaar bouwer", "Site"], ["instellingen", "Instellingen", "", "eigenaar bouwer", "Opties"]];
  var ROL = { eigenaar: "Eigenaar", team: "Team", bouwer: "Websitebouwer" };
  function mag(x) { return (!x[2] || ik.modules.indexOf(x[2]) >= 0) && x[3].split(" ").indexOf(ik.rol) >= 0; }

  /* ---------- binnenkomen ---------- */
  begin();
  function inlog(t) { $("[data-inlog]").hidden = false; $("[data-app]").hidden = true; var f = $("[data-in-fout]"); f.hidden = !t; f.textContent = t || ""; clearInterval(klok); }
  $("[data-koppel]").addEventListener("submit", function (e) { e.preventDefault(); S.roep("/api/team/koppel", { code: e.target.code.value }).then(begin, function (f) { inlog(f.message); }); });
  function begin() {
    S.roep("/api/team/ik").then(function (u) {
      ik = u; $("[data-inlog]").hidden = true; $("[data-app]").hidden = false;
      $("[data-nav]").innerHTML = '<a class="brand" href="index.html"><svg aria-hidden="true"><use href="#i-leaf"/></svg><span>stek</span></a>' + ALLES.filter(mag).map(function (x) { return '<a href="#' + x[0] + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + I[x[0]] + "</svg><span><i>" + x[1] + "</i><b>" + x[4] + '</b></span><em data-tel="' + x[0] + '" hidden></em></a>'; }).join("") + '<div class="bh-wie"><b>' + esc(ik.naam) + "</b>" + (ik.toestel ? "Gekoppeld toestel" : ik.naam === ROL[ik.rol] ? "" : ROL[ik.rol]) + ' <button type="button" class="link" data-uit>Uitloggen</button></div>';
      ga(); clearInterval(klok); klok = setInterval(ververs, S.demo ? 4000 : 8000); welkom();
    }, function (f) { inlog(f.status === 401 ? "" : f.message); });
  }
  window.addEventListener("hashchange", function () { if (ik) ga(); });
  document.addEventListener("click", function (e) { if (e.target.closest("[data-uit]")) S.roep("/api/uit", { doel: "team" }).then(function () { ik = null; inlog(); }, mis); });
  function mis(f) { if (f.status === 401) { ik = null; inlog("Je bent uitgelogd. Log opnieuw in."); } else S.fout(f); }
  function ga() {
    var hk = location.hash.slice(1).split("="), w = hk[0] || "blad", x = ALLES.filter(mag).filter(function (a) { return a[0] === w; })[0] || ALLES.filter(mag)[0]; if (scherm === "site") SITE.weg(); scherm = x[0];
    /* beheer.html#blad=2026-12-30 opent meteen die dag */
    if (scherm === "blad" && /^\d{4}-\d\d-\d\d$/.test(hk[1] || "")) { dag = hk[1]; history.replaceState(null, "", "#blad"); }
    $$("[data-nav] a[href^='#']").forEach(function (a) { if (a.hash === "#" + scherm) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    L.stop(); vak().innerHTML = ""; vak().className = "bh-in"; scrollTo(0, 0); TOON[scherm](true); tellen();
  }
  function vak() { return $("[data-scherm]"); }
  function ververs() { if (document.hidden || !ik || L.loopt()) return; if ((scherm === "blad" || scherm === "bar") && !$("dialog[open]") && !(document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName))) TOON[scherm](false); tellen(); }
  function zetTel(k, n) { tel[k] = n; var e = $('[data-tel="' + k + '"]'); if (e) { e.hidden = !n; e.textContent = n; } }
  function tellen() { if (ik.rol !== "bouwer" && ik.modules.indexOf("klanten") >= 0 && scherm !== "bar") S.roep("/api/team/bar").then(function (b) { zetTel("bar", b.wacht.length); }, function () { /* volgende keer */ }); if (ik.rol === "eigenaar" && ik.modules.indexOf("jobs") >= 0 && scherm !== "sollicitaties") S.roep("/api/team/sollicitaties").then(function (b) { zetTel("sollicitaties", b.lijst.filter(function (x) { return x.status === "nieuw"; }).length); }, function () { /* volgende keer */ }); }
  /* de knop voor de rondleiding staat op elk scherm op dezelfde plek, rechtsboven */
  function kop(t, k, p, knoppen) { return '<header class="bh-kop" data-uitleg="' + k + '"><div class="bh-titel"><h1>' + samen(t, k) + "</h1>" + (p ? "<p>" + p + "</p>" : "") + '</div><button type="button" class="btn btn-line bh-rond" data-rond><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/></svg>Rondleiding</button>' + (knoppen ? '<div class="bh-knoppen"' + (k === "blad" ? ' data-uitleg="toevoegen"' : "") + ">" + knoppen + "</div>" : "") + "</header>"; }
  function h2(t, k) { return "<h2>" + samen(t, k) + "</h2>"; }
  /* het uitroepteken blijft bij het laatste woord, nooit alleen op een nieuwe regel */
  function samen(t, k) { var i = t.lastIndexOf(" ") + 1; return t.slice(0, i) + '<span class="bijeen">' + t.slice(i) + " " + L.knop(k) + "</span>"; }
  function volgendScherm() { var l = ALLES.filter(mag), i = l.findIndex(function (x) { return x[0] === scherm; }); return l[i + 1]; }
  /* loopt over het hele beheer: na de laatste halte van een scherm gaat hij door naar het volgende */
  function rondleiding(menu) {
    var v = volgendScherm(), x = ALLES.filter(function (a) { return a[0] === scherm; })[0];
    L.start({ menu: menu, naam: x[1], verder: v ? { naam: v[1].toLowerCase(), ga: function () { straksRond = true; location.hash = v[0]; } } : null, klaar: function () { S.meld("Dat was alles. Een uitroepteken legt altijd één ding uit."); } });
  }
  var straksRond = false;
  function getekend() { if (straksRond) { straksRond = false; requestAnimationFrame(function () { rondleiding(); }); } }
  /* de eerste keer op dit toestel */
  function welkom() {
    if (ik.toestel || localStorage.getItem("stek-rondleiding")) return; localStorage.setItem("stek-rondleiding", "1");
    var v = S.venster('<h2 class="vens-t">Welkom in je beheer</h2><p class="vens-p">Zal ik tonen wat alles doet? Je kan op elk moment stoppen. Later vind je de knop rechtsboven terug.</p><div class="bh-knoppen"><button type="button" class="btn btn-klei" data-ja>Start de rondleiding</button><button type="button" class="btn btn-line" data-nee>Straks</button></div>', "ul-blad");
    v.querySelector("[data-ja]").focus(); v.addEventListener("click", function (e) { if (e.target.closest("[data-nee]")) v.close(); if (e.target.closest("[data-ja]")) { v.close(); rondleiding(true); } });
  }
  function sinds(ms) { return new Date(ms).toLocaleDateString("nl-BE", { day: "numeric", month: "long" }); }
  var TOON = {}, dag = null, vorige = null;

  /* ===================== het reservatieblad ===================== */
  TOON.blad = function (vers) {
    if (vers) vorige = null;
    S.roep("/api/team/blad", null, dag ? { dag: dag } : undefined).then(function (d) {
      if (scherm !== "blad") return; var tekst = JSON.stringify(d); if (tekst === vak().dataset.was && !vers) return; vak().dataset.was = tekst; blad(d);
    }, mis);
  };
  /* in het voorstel kan je alles zelf uitproberen, er staan geen verzonnen mensen in */
  function proef(t, waar) { return S.demo ? '<br><a class="proef" href="' + waar + '" target="_blank" rel="noopener">' + t + "</a> en kijk hoe het hier binnenkomt." : ""; }
  function mens(n) { return n + (n === 1 ? " persoon" : " personen"); }
  function pers(n) { return n + " pers."; }
  function blad(d) {
    var actief = d.reservaties.filter(function (r) { return r.status === "bevestigd" || r.status === "aangekomen"; }), n = actief.reduce(function (a, r) { return a + r.personen; }, 0), buiten = actief.filter(function (r) { return r.plek === "buiten"; }).reduce(function (a, r) { return a + r.personen; }, 0), was = vorige, x = scrollX, st = $(".strook"), sl = st ? st.scrollLeft : 0, vk = !!$(".straks details[open]");
    vorige = d.dag + "|" + d.reservaties.map(function (r) { return r.id; }).join();
    var h = kop(d.dag === d.vandaag ? "Vandaag, " + S.datum(d.dag) : S.datum(d.dag), "blad", (d.uren ? "Open van " + d.uren[0] + " tot " + d.uren[1] + ". " : "Gesloten. ") + (actief.length ? actief.length + (actief.length === 1 ? " tafel, " : " tafels, ") + mens(n) + (buiten ? ", " + buiten + " graag buiten" : "") + "." : "Nog geen reservaties."), '<button type="button" class="btn btn-klei" data-nieuw>Reservatie toevoegen</button><button type="button" class="btn btn-line" data-print>Print</button>');
    h += '<div data-uitleg="dagen"><h2 class="bh-h2">Kies een dag ' + L.knop("dagen") + '</h2><div class="strook" role="group" aria-label="Kies een dag">' + d.dagen.map(function (g) { return '<button type="button" data-dag="' + g.dag + '" class="' + (g.open ? "" : "toe") + '" aria-pressed="' + (g.dag === d.dag) + '"><small>' + (g.dag === d.vandaag ? "nu" : S.dagnaam(g.dag).slice(0, 2)) + "</small><b>" + +g.dag.slice(8) + "</b><i>" + (g.personen ? pers(g.personen) : g.open ? "&nbsp;" : "dicht") + "</i></button>"; }).join("") + "</div></div>";
    var uren = []; d.reservaties.forEach(function (r) { var l = uren[uren.length - 1]; if (l && l.min === r.min) l.r.push(r); else uren.push({ min: r.min, uur: r.uur, r: [r] }); });
    h += '<div class="metzij"><div data-uitleg="lijst"><h2 class="bh-h2">Wie komt er ' + L.knop("lijst") + "</h2>" + (uren.length ? '<div class="blad">' + uren.map(function (u) {
      return '<section class="blad-uur' + (d.dag === d.vandaag && u.min + d.duur < d.nu ? " voorbij" : "") + '"><b>' + u.uur + "</b><ul>" + u.r.map(function (r) {
        var weg = r.status === "geannuleerd" || r.status === "niet gekomen", er = r.status === "aangekomen", vers = was && was.split("|")[0] === d.dag && was.indexOf(r.id) < 0;
        return '<li class="rij' + (weg ? " weg" : er ? " er" : "") + (vers ? " vers" : "") + '" data-id="' + r.id + '"><span class="rij-n"><b>' + r.personen + "</b>pers.</span>" + '<div class="rij-wie">' + esc(r.naam) + (r.keer > 0 ? "<small>was hier al " + r.keer + " keer</small>" : r.keer === 0 ? '<small class="nieuw">eerste keer</small>' : "") + '</div><div class="rij-info">' + (r.plek === "maakt niet uit" ? "binnen of buiten" : "<b>" + r.plek + "</b>") + (r.tel ? ' · <a href="tel:' + esc(r.tel.replace(/[^\d+]/g, "")) + '">' + esc(r.tel) + "</a>" : "") + (r.bron === "team" ? " · zelf ingevoerd" : "") + (weg ? " · " + r.status : "") + (r.opmerking ? "<br><mark>" + esc(r.opmerking) + "</mark>" : "") + '</div><div class="rij-doe">' + (weg || er ? '<button type="button" data-st="bevestigd">Zet terug</button>' : (d.dag === d.vandaag ? '<button type="button" class="ja" data-st="aangekomen">Is er</button><button type="button" data-st="niet gekomen">Niet gekomen</button>' : "") + '<button type="button" data-st="geannuleerd">Annuleer</button>') + "</div></li>";
      }).join("") + "</ul></section>";
    }).join("") + "</div>" : '<p class="niets">' + (d.uren ? "Hier komt elke reservatie vanzelf binnen." : "Deze dag zijn jullie dicht.") + proef("Reserveer zelf een tafel", "reserveren.html") + "</p>") + "</div>";
    /* drukte: hoeveel mensen zitten er per half uur */
    if (d.uren) {
      var a = +d.uren[0].slice(0, 2) * 60, z = +d.uren[1].slice(0, 2) * 60, bl = []; for (var t = a; t < z; t += 30) bl.push([t, actief.reduce(function (s, r) { return s + (r.min <= t && r.min + d.duur > t ? r.personen : 0); }, 0)]);
      var max = Math.max(d.plaatsen, Math.max.apply(null, bl.map(function (b) { return b[1]; }))), piek = bl.reduce(function (p, b) { return b[1] > p[1] ? b : p; }, [a, 0]);
      h += '<aside class="zij"><section class="vak" data-uitleg="drukte">' + h2("Hoe druk wordt het", "drukte") + "<p>" + (piek[1] ? "Het drukst om " + String(Math.floor(piek[0] / 60)).padStart(2, "0") + ":" + String(piek[0] % 60).padStart(2, "0") + ". Dan zitten er " + mens(piek[1]) + "." : "Nog niemand.") + (piek[1] >= d.plaatsen ? " Op dat uur kan je op de site niet meer reserveren." : "") + '</p><div class="druk" role="img" aria-label="Aantal mensen per half uur">' + bl.map(function (b) { var u = String(Math.floor(b[0] / 60)).padStart(2, "0") + ":" + String(b[0] % 60).padStart(2, "0"); return '<div title="' + u + ": " + mens(b[1]) + '" class="' + (d.dag === d.vandaag && d.nu >= b[0] && d.nu < b[0] + 30 ? "nu" : "") + '"><i style="height:' + Math.round(b[1] / max * 100) + '%"></i></div>'; }).join("") + '</div><div class="druk-as"><span>' + d.uren[0] + "</span><span>" + d.uren[1] + "</span></div></section>";
    } else h += '<aside class="zij">';
    var kd = "", kn = 0, later = false; d.komend.forEach(function (r, i) { if (!i || d.komend[i - 1].dag !== r.dag) { if (++kn === 3) { later = true; kd += "<details><summary>Verder vooruit</summary>"; } kd += "<h3>" + S.datum(r.dag) + "</h3>"; } kd += "<p><b>" + r.uur + "</b><b>" + pers(r.personen) + "</b><span>" + esc(r.naam) + (r.plek === "buiten" ? ", buiten" : "") + (r.opmerking ? ", " + esc(r.opmerking.toLowerCase()) : "") + "</span></p>"; });
    if (later) kd += "</details>";
    h += '<section class="vak" data-uitleg="erna">' + h2("De dagen erna", "erna") + '<div class="straks">' + (kd || "<p style=\"display:block\">Nog niets.</p>") + "</div></section></aside></div>";
    vak().innerHTML = h; st = $(".strook"); st.scrollLeft = sl; if (vk && $(".straks details")) $(".straks details").open = true; scrollTo(x, scrollY); vak()._d = d; getekend();
  }
  function nieuweRes(d) {
    var o = ""; for (var t = 480; t <= 960; t += 15) o += '<option value="' + t + '"' + (t === 720 ? " selected" : "") + ">" + String(Math.floor(t / 60)).padStart(2, "0") + ":" + String(t % 60).padStart(2, "0") + "</option>";
    var v = S.venster('<h2 class="vens-t">Reservatie toevoegen</h2><p class="vens-p">Voor wie belt of aan de bar staat. Een tafel die jij toevoegt, mag er altijd bij.</p><form><div class="duo"><label class="veld"><span>Dag</span><input type="date" name="dag" required min="' + d.vandaag + '" value="' + d.dag + '"></label><label class="veld"><span>Uur</span><select name="min">' + o + '</select></label><label class="veld"><span>Personen</span><input type="number" name="personen" min="1" max="40" value="2" required></label><label class="veld"><span>Plek</span><select name="plek"><option>maakt niet uit</option><option>binnen</option><option>buiten</option></select></label></div><div class="duo"><label class="veld"><span>Voornaam</span><input name="voornaam" maxlength="28" autocomplete="off"></label><label class="veld"><span>Achternaam</span><input name="achternaam" maxlength="30" required autocomplete="off"></label></div><label class="veld"><span>Telefoon</span><input name="tel" type="tel" maxlength="30"></label><label class="veld"><span>Opmerking</span><input name="opmerking" maxlength="200"></label><button class="btn btn-klei">Bewaar</button></form>');
    $("form", v).addEventListener("submit", function (e) { e.preventDefault(); var f = e.target; S.roep("/api/team/reservatie", { dag: f.dag.value, min: +f.min.value, personen: +f.personen.value, plek: f.plek.value, naam: (f.voornaam.value + " " + f.achternaam.value).trim(), tel: f.tel.value, opmerking: f.opmerking.value }).then(function () { v.close(); dag = f.dag.value; TOON.blad(false); S.meld("Staat op het blad"); }, mis); });
  }

  /* ===================== de stempelkaart ===================== */
  /* dezelfde bolletjes als op de gsm van de gast, zo herken je de kaart meteen */
  function kaartje(a, reis) {
    var s = reis.stappen, n = s.length, L_ = 6, al = a.bezoek - 1, na = Math.floor(al / L_) * L_, st = [];
    for (var i = 1; i <= L_; i++) { var nr = na + i; st.push(nr === a.bezoek ? a.stap : !n ? null : nr <= n ? s[nr - 1] : s[reis.herbegin - 1 + (nr - reis.herbegin) % (n - reis.herbegin + 1)]); }
    return window.STEK_BOLLEN(st, { na: na, was: al - na, nu: a.bezoek, klein: true, vast: true });
  }
  function barkaart(a, i, reis) {
    var n = a.bezoek, k = a.krijgt, g = k.length, m = a.samen;
    return '<article class="barkaart" data-id="' + a.id + '" data-naam="' + esc(a.naam) + '"' + (i ? "" : ' data-uitleg="wacht"') + '><div class="bar-naam"><b>' + esc(a.naam) + "</b><span>" + (n === 1 ? "is hier voor het eerst en wil de eerste stempel" : "wil stempel " + n) + "</span></div>" + (a.zelfde && a.zonder ? '<p class="bar-dubbel">Let op: er ' + (a.zelfde === 1 ? "is al een andere kaart" : "zijn al " + a.zelfde + " andere kaarten") + " op deze naam. Vraag even of het dezelfde persoon is.</p>" : "") + (m ? '<p class="bar-samen">Samen met <b>' + esc(m.naam) + "</b>. Allebei " + m.procent + "% korting, als ze hier nu allebei staan.</p>" : "") + kaartje(a, reis) +
      '<div class="bar-geef' + (g ? "" : " geen") + '">' + (g ? "<small>Geef vandaag</small>" + k.map(function (x) { return "<b>" + esc(x.titel) + "</b>" + esc(x.uitleg || ""); }).join("<br>") : "<b>Geen cadeautje bij stempel " + n + "</b>Je geeft gewoon de stempel.") + "</div>" +
      a.open.map(function (o) { return '<label class="vink bar-staat"><input type="checkbox" value="' + o.id + '"><span>Heeft nog een cadeautje staan van vorige keer: <b>' + esc(o.titel) + "</b>. Vink aan als je het nu geeft.</span></label>"; }).join("") +
      '<div class="bar-doe"><button type="button" class="btn btn-klei" data-klopt>' + (g ? "Geef de stempel en het cadeautje" : "Geef de stempel") + "</button>" + (g ? '<button type="button" class="btn btn-line" data-later>Enkel de stempel, cadeautje later</button>' : "") + '<button type="button" class="btn btn-line" data-weiger>Deze gast is niet hier</button></div></article>';
  }
  TOON.bar = function (vers) {
    S.roep("/api/team/bar").then(function (d) {
      if (scherm !== "bar") return; zetTel("bar", d.wacht.length); var tekst = JSON.stringify(d); if (tekst === vak().dataset.was && !vers) return; vak().dataset.was = tekst;
      vak().innerHTML = kop("Stempelkaart", "stempel", "Komt een gast langs, dan krijgt die een stempel. Jij geeft hem hier.") +
        "<div" + (d.wacht.length ? "" : ' data-uitleg="wacht"') + '><h2 class="bh-h2">Wie wil nu een stempel? ' + L.knop("wacht") + "</h2>" + (d.wacht.length ? '<div class="bar-lijst">' + d.wacht.map(function (a, i) { return barkaart(a, i, d.reis); }).join("") + "</div>" : '<p class="niets">Nu niemand. Zodra een gast op zijn gsm tikt om af te rekenen, staat de naam hier.' + proef("Doe het zelf eens als gast", "welkom.html") + "</p>") + "</div>" +
        '<h2 class="bh-h2 bar-hoe" data-uitleg="stappen">Zo gaat het ' + L.knop("stappen") + '</h2><ol class="bar-zo"><li><b>De gast toont zijn gsm</b><span>Het hele scherm is dan steenrood, met de naam en de korting.</span></li><li><b>De naam verschijnt hier</b><span>Vanzelf. Je hoeft niets te typen.</span></li><li><b>Jij geeft de stempel</b><span>En het cadeautje, als er een bij hoort.</span></li></ol>' +
        (d.gedaan.length ? '<section class="vak" style="margin-top:20px" data-uitleg="gedaan">' + h2("Vandaag gestempeld", "gedaan") + '<ul class="gedaan">' + d.gedaan.map(function (g) { return "<li><b>" + esc(g.naam || "Zonder naam") + "</b><span>stempel " + g.nummer + ", om " + new Date(g.gemaakt).toLocaleTimeString("nl-BE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Brussels" }) + "</span></li>"; }).join("") + "</ul></section>" : ""); getekend();
    }, mis);
  };

  /* ===================== sollicitaties ===================== */
  var STAP = [["nieuw", "Nog te bekijken"], ["gesprek", "Gesprek"], ["aangenomen", "Aangenomen"], ["niet", "Niet nu"]];
  function fiche(s, i) {
    var a = s.antwoord, r = [["Wil", a.functies.join(", ")], ["Kan", a.wanneer.join(", ")], ["Vakanties", a.vakanties.join(", ")], ["Hoe vaak", a.vaak], ["Vanaf", a.vanaf && S.datum(a.vanaf, true)], ["18 of ouder", a.meerderjarig], ["Student", a.student + (a.uren ? ", nog " + a.uren + " uur" : "")], ["Ervaring", a.ervaring], ["Talen", a.talen.join(", ")], ["Waarom", a.waarom]];
    return '<article class="fiche' + (s.status === "niet" ? " niet" : "") + '" data-id="' + s.id + '"><h2>' + esc(s.naam) + '</h2><p class="kleintjes" style="margin:4px 0 0"><a href="tel:' + esc(s.tel.replace(/[^\d+]/g, "")) + '">' + esc(s.tel) + "</a>" + (s.email ? ' · <a href="mailto:' + esc(s.email) + '">' + esc(s.email) + "</a>" : "") + " · gestuurd op " + sinds(s.gemaakt) + "</p><dl>" + r.filter(function (x) { return x[1]; }).map(function (x) { return "<div><dt>" + x[0] + "</dt><dd>" + esc(x[1]) + "</dd></div>"; }).join("") + "</dl><div" + (i ? "" : ' data-uitleg="fiche"') + '><p class="st-vraag">Hoe ver sta je?' + (i ? "" : " " + L.knop("fiche")) + '</p><div class="standen" role="group" aria-label="Hoe ver sta je?">' + STAP.map(function (x) { return '<button type="button" data-solst="' + x[0] + '" aria-pressed="' + (x[0] === s.status) + '">' + x[1] + "</button>"; }).join("") + '</div></div><textarea maxlength="500" aria-label="Notitie" placeholder="Notitie, bijvoorbeeld wanneer je belt. De persoon mag dit altijd opvragen.">' + esc(s.notitie || "") + '</textarea><p class="kleintjes" style="margin:8px 0 0">' + (s.bewaar ? "Mag tot twee jaar bewaard blijven. " : "Wordt gewist op " + S.datum(s.wissen, true) + ". ") + '<button type="button" class="link" data-solwis>Wis nu</button></p></article>';
  }
  TOON.sollicitaties = function () {
    S.roep("/api/team/sollicitaties").then(function (d) {
      if (scherm !== "sollicitaties") return; var nw = d.lijst.filter(function (s) { return s.status === "nieuw"; }).length, was = {}, i = 0; zetTel("sollicitaties", nw);
      $$(".fiche").forEach(function (f) { was[f.dataset.id] = f.getBoundingClientRect().top + scrollY; });
      /* wat je nog moet bekijken staat bovenaan, wat je afhandelde zakt naar onder */
      vak().innerHTML = kop("Sollicitaties", "sollicitaties", nw ? nw + " nog te bekijken." : d.lijst.length ? "Je hebt ze allemaal bekeken." : "Nog geen sollicitaties.", '<a class="btn btn-line" href="werken.html" target="_blank" rel="noopener">Bekijk de jobpagina</a>') + (d.lijst.length ? STAP.map(function (x) { var l = d.lijst.filter(function (s) { return s.status === x[0]; }); return l.length ? '<h2 class="bh-h2 groepkop">' + x[1] + " <span>" + l.length + "</span></h2>" + l.map(function (s) { return fiche(s, i++); }).join("") : ""; }).join("") : '<p class="niets">Wie op de jobpagina solliciteert, komt hier vanzelf binnen.' + proef("Solliciteer zelf", "werken.html#solliciteer") + "</p>");
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches) $$(".fiche").forEach(function (f) { if (!(f.dataset.id in was) || !f.animate) return; var v = was[f.dataset.id] - f.getBoundingClientRect().top - scrollY; if (Math.abs(v) > 4) f.animate([{ transform: "translateY(" + v + "px)" }, { transform: "none" }], { duration: 650, easing: "cubic-bezier(.2,.7,.1,1)" }); });
      getekend();
    }, mis);
  };

  /* ===================== klanten ===================== */
  TOON.klanten = function () {
    S.roep("/api/team/klanten").then(function (d) {
      if (scherm !== "klanten") return; var c = d.cijfers;
      vak().innerHTML = kop("Klanten", "klanten", "Iedereen met een stempelkaart. Dat is de kaart met de genummerde blaadjes, op de gsm van de gast.", d.lijst.length ? '<button type="button" class="btn btn-line" data-csv>Download de lijst</button>' : "") + '<div data-uitleg="cijfers"><h2 class="bh-h2">De cijfers ' + L.knop("cijfers") + '</h2><div class="cijfers"><div><b>' + c.klanten + "</b><span>" + (c.klanten === 1 ? "gast heeft" : "gasten hebben") + " een stempelkaart</span></div><div><b>" + (c.ooit ? Math.round(c.terug / c.ooit * 100) + "%" : "0%") + "</b><span>kwam minstens één keer terug (" + c.terug + " van " + c.ooit + ")</span></div><div><b>" + c.bezoekenMaand + "</b><span>" + (c.bezoekenMaand === 1 ? "stempel" : "stempels") + " gegeven deze maand</span></div><div><b>" + c.cadeausMaand + "</b><span>" + (c.cadeausMaand === 1 ? "cadeautje" : "cadeautjes") + ' gegeven deze maand</span></div></div></div><section class="vak" data-uitleg="klantlijst">' + h2("De lijst", "klantlijst") + (d.lijst.length ? '<ul class="lijst">' + d.lijst.map(function (k) { return '<li data-id="' + k.id + '"><div><b>' + esc(k.naam || "Zonder naam") + "</b><p>" + (k.email ? esc(k.email) : "Kaart zonder Google") + "<br>" + k.bezoeken + (k.bezoeken === 1 ? " stempel" : " stempels") + (k.laatst ? ", laatst op " + S.datum(k.laatst) : "") + '</p></div><button type="button" class="link" data-klantwis>Wis</button></li>'; }).join("") + "</ul>" : '<p class="niets">Nog niemand. Wie de code op tafel scant en inlogt, staat hier.' + proef("Maak zelf een stempelkaart", "welkom.html") + "</p>") + "</section>"; vak()._k = d.lijst; getekend();
    }, mis);
  };

  /* ===================== de site: een kopie van de echte website, zie js/sitebeheer.js ===================== */
  var SITE = window.STEK_SITEBEHEER({ vak: vak, kop: kop, h2: h2, mis: mis, getekend: getekend, hier: function () { return scherm === "site"; }, ik: function () { return ik; } });
  TOON.site = function () { SITE.toon(); };

  /* ===================== instellingen ===================== */
  TOON.instellingen = function () {
    Promise.all([S.roep("/api/team/instellingen"), S.roep("/api/team/logboek")]).then(function (r) {
      if (scherm !== "instellingen") return; var d = r[0], l = r[1], has = function (x) { return d.modules.indexOf(x) >= 0; }, h = kop("Instellingen", "instellingen", "Wat je hier bewaart, geldt meteen.") + '<div class="inst">';
      if (has("klanten")) {
        h += '<section class="vak breed" data-uitleg="cadeaus">' + h2("Wat een gast krijgt", "cadeaus") + '<p>Kies per stempel wat er klaarstaat. Hou het klein.</p><form data-reis><label class="vink"><input type="checkbox" name="aan"' + (d.reis.aan ? " checked" : "") + '><span>De stempelkaart staat aan</span></label><label class="vink"><input type="checkbox" name="zonder"' + (d.reis.zonder ? " checked" : "") + '><span>Een gast mag een kaart maken zonder Google, enkel met een naam</span></label><div data-stappen>' + d.reis.stappen.map(stapje).join("") + '</div><button type="button" class="link" data-stapbij>Stempel toevoegen</button><div class="duo">' + veld("Is de kaart vol, dan opnieuw vanaf stempel", "herbegin", d.reis.herbegin, 'type="number" min="1" max="20"', "Bij 2 krijgt niemand een tweede keer de welkomstkorting.") + veld("Wat eronder staat", "regel", d.reis.regel, 'maxlength="160"', "Dit leest de gast in het profiel, bij Spelregels.") + '</div><label class="vink"><input type="checkbox" name="jarig"' + (d.reis.jarig.aan ? " checked" : "") + '><span>Een drankje in de week dat de gast jarig is</span></label><label class="vink"><input type="checkbox" name="vriendaan"' + (d.reis.vriend.aan ? " checked" : "") + '><span>Korting voor wie een nieuwe vriend meebrengt, en voor die vriend</span></label>' + veld("Hoeveel korting krijgen ze allebei?", "vriendprocent", d.reis.vriend.procent, 'type="number" min="1" max="50"', "In procent. Het komt bovenop wat er bij die stempel hoort.") + '<button class="btn btn-ink">Bewaar</button></form></section>';
        var u = new URL("welkom.html", location.href).href;
        h += '<section class="vak breed qr-vak" data-uitleg="code">' + h2("De code voor op tafel", "code") + '<p>Voor op tafel, op de rekening of aan de deur.</p><div class="qr-blad"><div class="sticker"><p class="s-t">Kom je nog eens terug?</p><div class="qr">' + window.STEK_QR(u) + '</div><p class="s-k">Scan en krijg korting, vandaag al</p></div><div class="qr-uitleg"><p>De code opent <a href="welkom.html" target="_blank" rel="noopener">de welkompagina</a>.</p><button type="button" class="btn btn-line" data-sticker>Print de code</button></div></div></section>';
      }
      if (has("reservaties")) { var q = d.reservatie; h += '<section class="vak" data-uitleg="resinst">' + h2("Reserveren op de site", "resinst") + '<p>Hou altijd plaatsen vrij voor wie zomaar binnenloopt.</p><form data-resinst><label class="vink"><input type="checkbox" name="aan"' + (q.aan ? " checked" : "") + '><span>Gasten kunnen op de site een tafel reserveren</span></label><label class="vink"><input type="checkbox" name="buiten"' + (q.buiten ? " checked" : "") + "><span>Gasten mogen een tafel buiten kiezen</span></label>" +
        veld("Hoeveel stoelen in de zaak mogen gasten online reserveren?", "plaatsen", q.plaatsen, 'type="number" min="1" max="500"', "Dit gaat over stoelen, niet over bezoekers van de website. Zijn ze op een uur allemaal bezet, dan kan niemand dat uur nog kiezen.") + '<label class="veld"><span>Hoe lang blijft een tafel bezet?</span><select name="duur">' + [60, 90, 120, 150, 180].concat([60, 90, 120, 150, 180].indexOf(q.duur) < 0 ? q.duur : []).sort(function (a, b) { return a - b; }).map(function (m) { return '<option value="' + m + '"' + (m === q.duur ? " selected" : "") + ">" + (m === 60 ? "1 uur" : m === 90 ? "anderhalf uur" : m % 60 ? Math.floor(m / 60) + " uur en " + m % 60 + " minuten" : m / 60 + " uur") + (m === 120 ? " (gewoon)" : "") + "</option>"; }).join("") + "</select><small>Daarna is de tafel vanzelf weer vrij voor de volgende.</small></label>" + veld("Hoe groot mag een groep zijn die online reserveert?", "maxPersonen", q.maxPersonen, 'type="number" min="1" max="30"', "In personen. Is de groep groter, dan vraagt de site om te bellen.") +
        '<div class="duo">' + uurVeld("Vroegste uur", "eerste", q.eerste, "De eerste tafel van de dag.") + uurVeld("Laatste uur", "laatste", q.laatste, "Later kan een gast niet kiezen.") + "</div>" + veld("Hoeveel dagen op voorhand kan het?", "dagenVooruit", q.dagenVooruit, 'type="number" min="1" max="365"', "180 is ongeveer een half jaar.") + '<button class="btn btn-ink">Bewaar</button></form></section>'; }
      if (has("jobs")) h += '<section class="vak" data-uitleg="jobinst">' + h2("Jobs", "jobinst") + '<p>Dit staat op de jobpagina en in Google voor Jobs.</p><form data-jobinst><label class="vink"><input type="checkbox" name="open"' + (d.jobs.open ? " checked" : "") + '><span>We zoeken nu mensen</span></label><label class="veld"><span>Wat kan je bij jullie doen? Eén job per regel</span><textarea name="functies" rows="5">' + esc(d.jobs.functies.map(function (f) { return f.naam + ": " + f.uitleg; }).join("\n")) + "</textarea></label>" + veld("Na hoeveel maanden wissen we een sollicitatie?", "bewaar", d.jobs.bewaar, 'type="number" min="1" max="12"', "Dat gebeurt vanzelf. Zes maanden is gewoon.") + '<button class="btn btn-ink">Bewaar</button></form></section>';
      if (d.team) h += '<section class="vak" data-uitleg="team">' + h2("Wie mag in dit beheer", "team") + '<p>Iedereen logt in met het eigen Google-account. Er is geen wachtwoord dat je kan doorgeven of verliezen.</p><ul class="lijst">' + d.team.map(function (t) { return "<li><div><b>" + esc(t.naam) + "</b><p>" + esc(ROL[t.rol] || t.rol) + ", " + esc(t.email) + '</p></div><button type="button" class="link" data-lidweg="' + t.id + '">Weg</button></li>'; }).join("") + d.toestellen.map(function (t) { return "<li><div><b>" + esc(t.naam) + "</b><p>toestel, gekoppeld op " + sinds(t.gemaakt) + '</p></div><button type="button" class="link" data-toestelweg="' + t.id + '">Weg</button></li>'; }).join("") + '</ul><form data-lid style="margin-top:16px"><div class="duo">' + veld("Naam", "naam", "", 'maxlength="40" required') + veld("E-mail van het Google-account", "email", "", 'type="email" required') + '</div><label class="veld"><span>Wat mag die?</span><select name="rol"><option value="team">Team: reservaties en stempels</option><option value="eigenaar">Eigenaar: alles</option><option value="bouwer">Websitebouwer: de site en de instellingen</option></select></label><button class="btn btn-ink">Voeg toe</button></form><p style="margin:18px 0 0"><button type="button" class="btn btn-line" data-koppelcode>Tablet aan de bar koppelen</button></p></section>';
      h += '<section class="vak" data-uitleg="log">' + h2("Wie deed wat", "log") + '<p>De laatste twintig veranderingen.</p><ul class="gedaan">' + (l.lijst.slice(0, 20).map(function (x) { return "<li><b>" + esc(x.wat) + "</b><span>" + esc(x.wie) + ", " + sinds(x.gemaakt) + "</span></li>"; }).join("") || "<li><span>Nog niets.</span></li>") + "</ul></section></div>";
      vak().innerHTML = h; getekend();
    }, mis);
  };
  function uurVeld(t, n, w, h) { var o = ""; for (var m = 360; m <= 1410; m += 30) { var x = String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"); o += "<option" + (x === w ? " selected" : "") + ">" + x + "</option>"; } return '<label class="veld"><span>' + t + '</span><select name="' + n + '">' + (o.indexOf(" selected") < 0 ? "<option selected>" + esc(w) + "</option>" : "") + o + "</select><small>" + h + "</small></label>"; }
  function veld(t, n, w, a, hulp) { return '<label class="veld"><span>' + t + '</span><input name="' + n + '" value="' + esc(w) + '" ' + a + ">" + (hulp ? "<small>" + hulp + "</small>" : "") + "</label>"; }
  function stapje(s, i) { var o = [["", "Enkel een stempel"], ["drank", "Drankje"], ["zoet", "Iets zoets"], ["korting", "Korting"], ["iets", "Iets anders"]]; return '<div class="stapje"><b><small>stempel</small>' + (i + 1) + "</b><div>" + '<label class="sr">Wat krijgt de gast bij stempel ' + (i + 1) + "</label>" + '<select aria-label="Soort bij stempel ' + (i + 1) + '">' + o.map(function (x) { return '<option value="' + x[0] + '"' + ((s ? s.soort : "") === x[0] ? " selected" : "") + ">" + x[1] + "</option>"; }).join("") + '</select><input data-t maxlength="40" placeholder="Wat" aria-label="Wat" value="' + esc(s ? s.titel : "") + '"' + (s ? "" : " hidden") + '><input data-u maxlength="80" placeholder="Uitleg" aria-label="Uitleg" value="' + esc(s ? s.uitleg : "") + '"' + (s ? "" : " hidden") + "></div></div>"; }

  /* ===================== tikken ===================== */
  vak().addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return; var li = b.closest("[data-id]"), id = li && li.dataset.id, zeker = function (t) { if (b.dataset.zeker) return true; b.dataset.zeker = 1; b.dataset.was = b.textContent; b.textContent = t || "Zeker?"; setTimeout(function () { if (b.isConnected) { delete b.dataset.zeker; b.textContent = b.dataset.was; } }, 4000); return false; };
    var na = function (s) { return function () { TOON[s || scherm](true); }; };
    if (b.matches("[data-rond]")) rondleiding(false);
    else if (b.dataset.dag) { dag = b.dataset.dag; TOON.blad(false); }
    else if (b.matches("[data-nieuw]")) nieuweRes(vak()._d);
    else if (b.matches("[data-print]")) print();
    else if (b.dataset.st) { if (b.dataset.st !== "geannuleerd" || zeker()) S.roep("/api/team/reservatie", { id: id, status: b.dataset.st }).then(function () { TOON.blad(false); }, mis); }
    else if (b.matches("[data-klopt],[data-later]")) { b.disabled = true; S.roep("/api/team/bezoek", { id: id, later: b.matches("[data-later]"), cadeaus: $$("input:checked", li).map(function (i) { return i.value; }) }).then(function () { S.meld("Stempel gegeven aan " + li.dataset.naam); TOON.bar(true); }, function (f) { mis(f); TOON.bar(true); }); }
    else if (b.matches("[data-weiger]")) S.roep("/api/team/bezoek", { id: id, weiger: true }).then(na(), mis);
    else if (b.dataset.solst) S.roep("/api/team/sollicitatie", { id: id, status: b.dataset.solst, notitie: $("textarea", li).value }).then(function () { S.meld("Bewaard"); TOON.sollicitaties(); }, mis);
    else if (b.matches("[data-solwis]")) { if (zeker("Zeker? Wis nu")) S.roep("/api/team/sollicitatie", { id: id, wis: true }).then(na(), mis); }
    else if (b.matches("[data-klantwis]")) { if (zeker("Zeker? Alles weg")) S.roep("/api/team/klant/wis", { id: id }).then(na(), mis); }
    else if (b.matches("[data-csv]")) {
      /* een naam die met = begint, mag in Excel nooit een formule worden */
      var cel = function (x) { x = String(x == null ? "" : x); if (/^[=+\-@\t\r]/.test(x)) x = "'" + x; return '"' + x.replace(/"/g, '""') + '"'; };
      var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + [["Naam", "E-mail", "Stempels", "Laatste bezoek"]].concat(vak()._k.map(function (k) { return [k.naam, k.email || "", k.bezoeken, k.laatst || ""]; })).map(function (r) { return r.map(cel).join(";"); }).join("\r\n")], { type: "text/csv" })); a.download = "klanten-stek.csv"; a.click();
    }
    else if (b.matches("[data-stapbij]")) $("[data-stappen]").insertAdjacentHTML("beforeend", stapje(null, $$(".stapje").length));
    else if (b.matches("[data-sticker]")) { document.body.classList.add("print-sticker"); print(); document.body.classList.remove("print-sticker"); }
    else if (b.dataset.lidweg) { if (zeker()) S.roep("/api/team/leden", { weg: b.dataset.lidweg }).then(na(), mis); }
    else if (b.dataset.toestelweg) { if (zeker()) S.roep("/api/team/leden", { toestelWeg: b.dataset.toestelweg }).then(na(), mis); }
    else if (b.matches("[data-koppelcode]")) S.roep("/api/team/koppelcode", { naam: "Tablet aan de bar" }).then(function (u) { S.venster('<h2 class="vens-t">Koppelcode</h2><p class="vens-p">Open op de tablet deze beheerpagina, kies "Een tablet voor aan de bar koppelen" en typ de code. Ze werkt tien minuten en maar één keer.</p><p class="codegroot">' + esc(u.code) + "</p>"); }, mis);
  });
  vak().addEventListener("change", function (e) {
    var t = e.target;
    if (t.matches(".stapje select")) $$("input", t.parentNode).forEach(function (i) { i.hidden = !t.value; if (!t.value) i.value = ""; });
    if (t.matches(".fiche textarea")) { var f = t.closest(".fiche"); S.roep("/api/team/sollicitatie", { id: f.dataset.id, status: $("[aria-pressed=true]", f).dataset.solst, notitie: t.value }).then(function () { S.meld("Bewaard"); }, mis); }
  });
  function regels(t) { return t.split("\n").map(function (x) { return x.trim(); }).filter(Boolean); }
  function metUitleg(x) { var i = x.indexOf(":"); return i < 0 ? [x, ""] : [x.slice(0, i).trim(), x.slice(i + 1).trim()]; }
  vak().addEventListener("submit", function (e) {
    e.preventDefault(); var f = e.target, ok = function () { S.meld("Bewaard"); }, X = function (x) { return S.roep("/api/team/instellingen", x).then(ok, mis); };
    if (f.matches("[data-reis]")) { var st = $$(".stapje", f).map(function (r) { var k = $("select", r).value; return k ? { soort: k, titel: $("[data-t]", r).value, uitleg: $("[data-u]", r).value } : null; }); while (st.length > 1 && !st[st.length - 1]) st.pop(); X({ reis: { aan: f.aan.checked, zonder: f.zonder.checked, stappen: st, herbegin: Math.min(+f.herbegin.value || 1, st.length), regel: f.regel.value, jarig: f.jarig.checked, vriend: { aan: f.vriendaan.checked, procent: +f.vriendprocent.value } } }).then(function () { TOON.instellingen(); }); }
    if (f.matches("[data-resinst]")) S.roep("/api/zaak").then(function (z) { X({ reservatie: { aan: f.aan.checked, buiten: f.buiten.checked, plaatsen: +f.plaatsen.value, duur: +f.duur.value, stap: 30, eerste: f.eerste.value, laatste: f.laatste.value, maxPersonen: +f.maxPersonen.value, dagenVooruit: +f.dagenVooruit.value, dicht: z.reservatie.dicht } }); }, mis);
    if (f.matches("[data-jobinst]")) X({ jobs: { open: f.open.checked, functies: regels(f.functies.value).map(function (x) { var u = metUitleg(x); return { naam: u[0], uitleg: u[1] }; }), bewaar: +f.bewaar.value } });
    if (f.matches("[data-lid]")) S.roep("/api/team/leden", { naam: f.naam.value, email: f.email.value, rol: f.rol.value }).then(function () { S.meld("Toegevoegd"); TOON.instellingen(); }, mis);
  });
})();
