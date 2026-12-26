/* Het beheer van de zaak. Alles wat hier getoond wordt en van een klant komt, gaat door esc(). */
(function () {
  "use strict";
  var S = window.STEK_SYS, L = window.STEK_UITLEG, esc = S.esc, ik = null, scherm = null, klok = null, tel = {};
  function $(s, el) { return (el || document).querySelector(s); }
  function $$(s, el) { return [].slice.call((el || document).querySelectorAll(s)); }
  var I = {
    blad: '<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>', bar: '<path d="M9.5 13.5c0-2-1.5-3-1.5-5.5a4 4 0 0 1 8 0c0 2.5-1.5 3.5-1.5 5.5M5 17.5v-1.5a2.5 2.5 0 0 1 2.5-2.5h9a2.5 2.5 0 0 1 2.5 2.5v1.5zM5 20.5h14"/>',
    bonnen: '<rect x="3.5" y="8" width="17" height="12.5" rx="2"/><path d="M3.5 12h17M12 8v12.5M12 8C10 4 6.5 4.5 7 7c.3 1 2 1 5 1zM12 8c2-4 5.5-3.5 5-1-.3 1-2 1-5 1z"/>', sollicitaties: '<path d="M5 3.5h9l5 5V20.5H5zM14 3.5v5h5M8.5 13h7M8.5 16.5h5"/>',
    klanten: '<circle cx="9" cy="8.5" r="3.5"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6M15.5 5.3a3.5 3.5 0 0 1 0 6.4M17.5 14.6c2.1.8 3.5 2.8 3.5 5.4"/>', site: '<path d="M4 20l1-4.5L16.5 4a2 2 0 0 1 3 3L8 18.5z"/>', instellingen: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'
  };
  var ALLES = [["blad", "Reservaties", "reservaties", 0, "Tafels"], ["bar", "Stempelkaart", "klanten", 0, "Stempel"], ["bonnen", "Cadeaubonnen", "bonnen", 0, "Bonnen"], ["sollicitaties", "Sollicitaties", "jobs", 1, "Jobs"], ["klanten", "Klanten", "klanten", 1, "Klanten"], ["site", "De site", "beheer", 1, "Site"], ["instellingen", "Instellingen", "", 1, "Opties"]];
  function mag(x) { return (!x[2] || ik.modules.indexOf(x[2]) >= 0) && (!x[3] || ik.rol === "eigenaar"); }

  /* ---------- binnenkomen ---------- */
  var m = /^#in=([\w-]+)$/.exec(location.hash);
  if (m) { history.replaceState(null, "", location.pathname); S.roep("/api/mail/klaar", { sleutel: m[1] }).then(begin, function (f) { inlog(f.message); }); } else begin();
  function inlog(t) { $("[data-inlog]").hidden = false; $("[data-app]").hidden = true; var f = $("[data-in-fout]"); f.hidden = !t; f.textContent = t || ""; clearInterval(klok); }
  $("[data-koppel]").addEventListener("submit", function (e) { e.preventDefault(); S.roep("/api/team/koppel", { code: e.target.code.value }).then(begin, function (f) { inlog(f.message); }); });
  function begin() {
    S.roep("/api/team/ik").then(function (u) {
      ik = u; $("[data-inlog]").hidden = true; $("[data-app]").hidden = false;
      $("[data-nav]").innerHTML = '<a class="brand" href="index.html"><svg aria-hidden="true"><use href="#i-leaf"/></svg><span>stek</span></a>' + ALLES.filter(mag).map(function (x) { return '<a href="#' + x[0] + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + I[x[0]] + "</svg><span><i>" + x[1] + "</i><b>" + x[4] + '</b></span><em data-tel="' + x[0] + '" hidden></em></a>'; }).join("") + '<div class="bh-wie"><b>' + esc(ik.naam) + "</b>" + (ik.toestel ? "Gekoppeld toestel" : ik.rol === "eigenaar" ? "Eigenaar" : "Team") + ' <button type="button" class="link" data-uit>Uitloggen</button></div>';
      ga(); clearInterval(klok); klok = setInterval(ververs, S.demo ? 4000 : 8000); welkom();
    }, function (f) { inlog(f.status === 401 ? "" : f.message); });
  }
  window.addEventListener("hashchange", function () { if (ik) ga(); });
  document.addEventListener("click", function (e) { if (e.target.closest("[data-uit]")) S.roep("/api/uit", { doel: "team" }).then(function () { ik = null; inlog(); }, mis); });
  function mis(f) { if (f.status === 401) { ik = null; inlog("Je bent uitgelogd. Log opnieuw in."); } else S.fout(f); }
  function ga() {
    var w = location.hash.slice(1) || "blad", x = ALLES.filter(mag).filter(function (a) { return a[0] === w; })[0] || ALLES.filter(mag)[0]; scherm = x[0];
    $$("[data-nav] a[href^='#']").forEach(function (a) { if (a.hash === "#" + scherm) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    L.stop(); vak().innerHTML = ""; vak().className = "bh-in"; scrollTo(0, 0); TOON[scherm](true); tellen();
  }
  function vak() { return $("[data-scherm]"); }
  function ververs() { if (document.hidden || !ik || L.loopt()) return; if ((scherm === "blad" || scherm === "bar" || scherm === "bonnen") && !$("dialog[open]") && !(document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName))) TOON[scherm](false); tellen(); }
  function zetTel(k, n) { tel[k] = n; var e = $('[data-tel="' + k + '"]'); if (e) { e.hidden = !n; e.textContent = n; } }
  function tellen() { if (ik.modules.indexOf("klanten") >= 0 && scherm !== "bar") S.roep("/api/team/bar").then(function (b) { zetTel("bar", b.wacht.length); }, function () { /* volgende keer */ }); if (ik.modules.indexOf("bonnen") >= 0 && scherm !== "bonnen") S.roep("/api/team/bonnen").then(function (b) { zetTel("bonnen", b.bonnen.filter(function (x) { return x.status === "aangevraagd"; }).length); }, function () { /* volgende keer */ }); }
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
    }).join("") + "</div>" : '<p class="niets">' + (d.uren ? "Hier komt elke reservatie vanzelf binnen." : "Deze dag zijn jullie dicht.") + "</p>") + "</div>";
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
    var v = S.venster('<h2 class="vens-t">Reservatie toevoegen</h2><p class="vens-p">Voor wie belt of aan de bar staat. Een tafel die jij toevoegt, mag er altijd bij.</p><form><div class="duo"><label class="veld"><span>Dag</span><input type="date" name="dag" required min="' + d.vandaag + '" value="' + d.dag + '"></label><label class="veld"><span>Uur</span><select name="min">' + o + '</select></label><label class="veld"><span>Personen</span><input type="number" name="personen" min="1" max="40" value="2" required></label><label class="veld"><span>Plek</span><select name="plek"><option>maakt niet uit</option><option>binnen</option><option>buiten</option></select></label></div><div class="duo"><label class="veld"><span>Voornaam</span><input name="voornaam" maxlength="28" autocomplete="off"></label><label class="veld"><span>Achternaam</span><input name="achternaam" maxlength="30" required autocomplete="off"></label></div><div class="duo"><label class="veld"><span>Telefoon</span><input name="tel" type="tel" maxlength="30"></label><label class="veld"><span>E-mail</span><input name="email" type="email" maxlength="160"></label></div><label class="veld"><span>Opmerking</span><input name="opmerking" maxlength="200"></label><button class="btn btn-klei">Bewaar</button></form>');
    $("form", v).addEventListener("submit", function (e) { e.preventDefault(); var f = e.target; S.roep("/api/team/reservatie", { dag: f.dag.value, min: +f.min.value, personen: +f.personen.value, plek: f.plek.value, naam: (f.voornaam.value + " " + f.achternaam.value).trim(), tel: f.tel.value, email: f.email.value, opmerking: f.opmerking.value }).then(function () { v.close(); dag = f.dag.value; TOON.blad(false); S.meld("Staat op het blad"); }, mis); });
  }

  /* ===================== kaart stempelen ===================== */
  function barkaart(a, i) {
    return '<article class="barkaart" data-id="' + a.id + '"' + (i ? "" : ' data-uitleg="wacht"') + ">" + '<div class="bar-boven"><div class="bar-gsm"><small>op de gsm</small><b class="bar-code">' + a.code + '</b></div><div class="bar-naam"><b>' + esc(a.naam) + "</b><span>" + (a.bezoek === 1 ? "eerste bezoek" : "bezoek " + a.bezoek) + '</span></div></div><div class="bar-geef' + (a.stap ? "" : " geen") + '"><small>' + (a.stap ? "Geef vandaag" : "Vandaag") + "</small><b>" + (a.stap ? esc(a.stap.titel) : "Geen cadeau, wel een stempel") + "</b>" + (a.stap ? esc(a.stap.uitleg || "") : "") + "</div>" +
      a.open.map(function (o) { return '<label class="vink bar-staat"><input type="checkbox" value="' + o.id + '"><span>Heeft nog staan: <b>' + esc(o.titel) + "</b>, " + esc(o.uitleg) + ". Vink aan als je het nu geeft.</span></label>"; }).join("") +
      (a.bonnen || []).map(function (b) { return '<div class="bar-bon" data-bon="' + b.id + '"><span>Wil een cadeaubon van <b>' + S.euro(b.bedrag) + "</b> voor " + esc(b.voor) + '</span><button type="button" class="btn btn-line btn-mini" data-betaald>Betaald, maak de bon</button></div>'; }).join("") +
      '<div class="bar-doe"><button type="button" class="btn btn-klei" data-klopt>Cijfer klopt, stempel</button>' + (a.stap ? '<button type="button" class="btn btn-line" data-later>Cadeau voor later</button>' : "") + '<button type="button" class="btn btn-line" data-weiger>Klopt niet</button></div></article>';
  }
  TOON.bar = function (vers) {
    S.roep("/api/team/bar").then(function (d) {
      if (scherm !== "bar") return; zetTel("bar", d.wacht.length); var tekst = JSON.stringify(d); if (tekst === vak().dataset.was && !vers) return; vak().dataset.was = tekst;
      vak().innerHTML = kop("Stempelkaart", "stempel", "Het stempelkaartje van vroeger, nu op de gsm van de gast.") +
        '<ol class="bar-zo" data-uitleg="stappen"><li><b>De gast tikt op Ik ben er</b><span>Op zijn gsm komt een cijfer.</span></li><li><b>Dat cijfer staat ook hier</b><span>Samen met de naam.</span></li><li><b>Hetzelfde? Geef de stempel</b><span>Je ziet meteen wat de gast krijgt.</span></li></ol>' +
        "<div" + (d.wacht.length ? "" : ' data-uitleg="wacht"') + '><h2 class="bh-h2">Wie wacht op een stempel ' + L.knop("wacht") + "</h2>" + (d.wacht.length ? '<div class="bar-lijst">' + d.wacht.map(barkaart).join("") + "</div>" : '<p class="niets">Nu niemand. Tikt een gast op Ik ben er, dan verschijnt die hier vanzelf.</p>') + "</div>" +
        (d.gedaan.length ? '<section class="vak" style="margin-top:20px" data-uitleg="gedaan">' + h2("Vandaag gestempeld", "gedaan") + '<ul class="gedaan">' + d.gedaan.map(function (g) { return "<li><b>" + esc(g.naam || "Zonder naam") + "</b><span>bezoek " + g.nummer + ", om " + new Date(g.gemaakt).toLocaleTimeString("nl-BE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Brussels" }) + "</span></li>"; }).join("") + "</ul></section>" : "") + '<p class="kleintjes" style="margin-top:16px">' + esc(d.regel) + "</p>"; getekend();
    }, mis);
  };

  /* ===================== bonnen ===================== */
  TOON.bonnen = function (vers) {
    S.roep("/api/team/bonnen").then(function (d) {
      if (scherm !== "bonnen") return; var tekst = JSON.stringify(d), z = $("[data-bonzoek]"); if (tekst === vak().dataset.was && !vers) return; vak().dataset.was = tekst;
      var w = d.bonnen.filter(function (b) { return b.status === "aangevraagd"; }), r = d.bonnen.filter(function (b) { return b.status !== "aangevraagd"; }); zetTel("bonnen", w.length);
      vak().innerHTML = kop("Cadeaubonnen", "bonnen", d.actief + (d.actief === 1 ? " bon" : " bonnen") + " in omloop, samen " + S.euro(d.openstaand) + ".", '<button type="button" class="btn btn-klei" data-bonnieuw>Bon maken</button>') +
        '<section class="vak" data-uitleg="gevraagd">' + h2("Klaargezet op de site", "gevraagd") + "<p>Deze gasten willen een bon. We onthouden het tot ze hier zijn. De bon maak je pas als er betaald is.</p>" + (w.length ? '<ul class="lijst">' + w.map(function (b) { return '<li data-id="' + b.id + '"><div><b>' + S.euro(b.bedrag) + " voor " + esc(b.voor) + "</b><p>gevraagd door " + esc(b.van) + " op " + sinds(b.gemaakt) + ", nummer <b>" + b.nummer + '</b></p></div><div class="bh-knoppen"><button type="button" class="btn btn-ink btn-mini" data-betaald>Betaald, maak de bon</button><button type="button" class="btn btn-line btn-mini" data-bonweg>Weg</button></div></li>'; }).join("") + "</ul>" : '<p class="niets">Nu niets.</p>') + "</section>" +
        '<section class="vak" data-uitleg="gebruiken">' + h2("Iemand betaalt met een bon", "gebruiken") + '<p>Zoek de bon. Kijk of de laatste vier tekens dezelfde zijn als op de bon van de gast.</p><input class="zoek" data-bonzoek placeholder="Nummer, naam of de hele code" aria-label="Zoek een bon" value="' + esc(z ? z.value : "") + '"><ul class="lijst" data-bonlijst style="margin-top:12px"></ul></section>';
      vak()._bonnen = r; bonlijst(); getekend();
    }, mis);
  };
  function bonlijst() {
    var q = $("[data-bonzoek]").value.trim().toLowerCase(), kaal = q.replace(/[^a-z0-9]/g, ""), l = vak()._bonnen.filter(function (b) { return !q || (b.nummer + " " + b.van + " " + b.voor + " " + b.einde).toLowerCase().indexOf(q) >= 0 || kaal.length === 16 && kaal.slice(-4) === String(b.einde).toLowerCase(); });
    $("[data-bonlijst]").innerHTML = l.length ? l.slice(0, 40).map(function (b) { var a = b.status === "actief"; return '<li data-id="' + b.id + '" data-saldo="' + b.saldo + '"><div><b>' + b.nummer + ", voor " + esc(b.voor) + "</b><p>code eindigt op <b>" + esc(b.einde || "") + "</b>, van " + esc(b.van) + "<br>" + (a ? S.euro(b.saldo) + " over van " + S.euro(b.bedrag) + ", tot " + S.datum(b.geldig_tot, true).replace(/^\S+ /, "") : b.status === "op" ? S.euro(b.bedrag) + ", helemaal op" : b.status) + "</p></div>" + (a ? '<div class="bh-knoppen"><button type="button" class="btn btn-ink btn-mini" data-gebruik>Gebruik</button>' + (ik.rol === "eigenaar" ? '<button type="button" class="btn btn-line btn-mini" data-bonopnieuw>Nieuwe code</button>' : "") + "</div>" : "") + "</li>"; }).join("") : '<li><p>Geen bon gevonden.</p></li>';
  }
  function toonCode(u, t) {
    var v = S.venster('<h2 class="vens-t">' + t + '</h2><p class="vens-p">Gaf de koper een e-mailadres op, dan is de bon al verstuurd. Anders toon je deze code. Ze komt maar één keer in beeld.</p><p class="codegroot">' + esc(u.code) + '</p><div class="bh-knoppen"><a class="btn btn-ink" href="' + esc(u.link) + '" target="_blank" rel="noopener">Open de bon</a><button type="button" class="btn btn-line" data-kopieer>Kopieer de link</button></div>');
    $("[data-kopieer]", v).addEventListener("click", function () { navigator.clipboard.writeText(u.link).then(function () { S.meld("Gekopieerd"); }, function () { S.meld("Kopiëren lukt hier niet.", true); }); });
  }
  function geld(t) { var n = Math.round(+String(t).replace(",", ".").replace(/[^\d.]/g, "") * 100); return n > 0 ? n : 0; }

  /* ===================== sollicitaties ===================== */
  var ST = [["nieuw", "Nog te bekijken"], ["gesprek", "Gesprek"], ["aangenomen", "Aangenomen"], ["niet", "Niet nu"]];
  TOON.sollicitaties = function () {
    S.roep("/api/team/sollicitaties").then(function (d) {
      if (scherm !== "sollicitaties") return; var nw = d.lijst.filter(function (s) { return s.status === "nieuw"; }).length;
      vak().innerHTML = kop("Sollicitaties", "sollicitaties", nw ? nw + " nog te bekijken." : d.lijst.length ? "Je hebt ze allemaal bekeken." : "Nog geen sollicitaties.", '<a class="btn btn-line" href="werken.html" target="_blank" rel="noopener">Bekijk de jobpagina</a>') + (d.lijst.length ? d.lijst.map(function (s) {
        var a = s.antwoord, r = [["Wil", a.functies.join(", ")], ["Kan", a.wanneer.join(", ")], ["Vakanties", a.vakanties.join(", ")], ["Hoe vaak", a.vaak], ["Vanaf", a.vanaf && S.datum(a.vanaf, true)], ["18 of ouder", a.meerderjarig], ["Student", a.student + (a.uren ? ", nog " + a.uren + " uur" : "")], ["Ervaring", a.ervaring], ["Talen", a.talen.join(", ")], ["Waarom", a.waarom]];
        return '<article class="fiche" data-id="' + s.id + '"><h2>' + esc(s.naam) + '</h2><p class="kleintjes" style="margin:4px 0 0"><a href="tel:' + esc(s.tel.replace(/[^\d+]/g, "")) + '">' + esc(s.tel) + "</a>" + (s.email ? ' · <a href="mailto:' + esc(s.email) + '">' + esc(s.email) + "</a>" : "") + " · " + sinds(s.gemaakt) + "</p><dl>" + r.filter(function (x) { return x[1]; }).map(function (x) { return "<div><dt>" + x[0] + "</dt><dd>" + esc(x[1]) + "</dd></div>"; }).join("") + '</dl><div data-uitleg="fiche"><p class="st-vraag">Hoe ver sta je? ' + L.knop("fiche") + '</p><div class="standen" role="group" aria-label="Hoe ver sta je?">' + ST.map(function (x) { return '<button type="button" data-solst="' + x[0] + '" aria-pressed="' + (x[0] === s.status) + '">' + x[1] + "</button>"; }).join("") + '</div></div><textarea maxlength="500" aria-label="Notitie" placeholder="Notitie, bijvoorbeeld wanneer je belt. De persoon mag dit altijd opvragen.">' + esc(s.notitie || "") + '</textarea><p class="kleintjes" style="margin:8px 0 0">' + (s.bewaar ? "Mag tot twee jaar bewaard blijven. " : "Wordt gewist op " + S.datum(s.wissen, true) + ". ") + '<button type="button" class="link" data-solwis>Wis nu</button></p></article>';
      }).join("") : '<p class="niets">Hier komen de fiches van de jobpagina binnen.</p>'); getekend();
    }, mis);
  };

  /* ===================== klanten ===================== */
  TOON.klanten = function () {
    S.roep("/api/team/klanten").then(function (d) {
      if (scherm !== "klanten") return; var c = d.cijfers;
      vak().innerHTML = kop("Klanten", "klanten", "De lijst is van de zaak. Je kan ze altijd meenemen.", '<button type="button" class="btn btn-line" data-csv>Download de lijst</button>') + '<div data-uitleg="cijfers"><h2 class="bh-h2">De cijfers ' + L.knop("cijfers") + '</h2><div class="cijfers"><div><b>' + c.klanten + "</b><span>mensen met een kaart</span></div><div><b>" + (c.ooit ? Math.round(c.terug / c.ooit * 100) + "%" : "0%") + "</b><span>kwam minstens één keer terug (" + c.terug + " van " + c.ooit + ")</span></div><div><b>" + c.bezoekenMaand + "</b><span>bezoeken deze maand</span></div><div><b>" + c.cadeausMaand + '</b><span>cadeaus gegeven deze maand</span></div></div></div><section class="vak" data-uitleg="klantlijst">' + h2("De lijst", "klantlijst") + '<ul class="lijst">' + (d.lijst.map(function (k) { return '<li data-id="' + k.id + '"><div><b>' + esc(k.naam || "Zonder naam") + "</b><p>" + esc(k.email) + "<br>" + k.bezoeken + (k.bezoeken === 1 ? " bezoek" : " bezoeken") + (k.laatst ? ", laatst op " + S.datum(k.laatst) : "") + (k.mail_ok ? ", wil mails" : "") + '</p></div><button type="button" class="link" data-klantwis>Wis</button></li>'; }).join("") || "<li><p>Nog niemand. Hang de sticker op.</p></li>") + "</ul></section>"; vak()._k = d.lijst; getekend();
    }, mis);
  };

  /* ===================== de site ===================== */
  var DG = ["zondag", "maandag", "dinsdag", "woensdag", "donderdag", "vrijdag", "zaterdag"];
  function urenOpties(w) { var o = ""; for (var t = 360; t <= 1410; t += 30) { var u = String(Math.floor(t / 60)).padStart(2, "0") + ":" + String(t % 60).padStart(2, "0"); o += "<option" + (u === w ? " selected" : "") + ">" + u + "</option>"; } return o; }
  function urenVak(u) { return u ? '<select data-van aria-label="Van">' + urenOpties(u[0]) + '</select><select data-tot aria-label="Tot">' + urenOpties(u[1]) + "</select>" : '<span class="toe-tekst">gesloten</span>'; }
  TOON.site = function () {
    S.roep("/api/team/site").then(function (d) {
      if (scherm !== "site") return; var g = d.gegevens, h = kop("De site", "site", "Wat je hier bewaart, staat meteen online.");
      h += '<div class="inst"><section class="vak breed" data-uitleg="teksten">' + h2("Teksten en foto\'s", "teksten") + '<p>Open een pagina. Tik op een tekst en typ, of kies een andere foto.</p><div class="bh-knoppen"><a class="btn btn-klei" href="index.html?bewerk">Startpagina bewerken</a><a class="btn btn-line" href="werken.html?bewerk">Jobpagina bewerken</a><a class="btn btn-line" href="info.html" target="_blank" rel="noopener">Wat Google en AI lezen</a></div></section>';
      h += '<section class="vak" data-uitleg="uren">' + h2("Een gewone week", "uren") + '<p>Vink een dag uit als jullie dan dicht zijn.</p><form data-uren>' + [1, 2, 3, 4, 5, 6, 0].map(function (i) { return '<div class="uurrij" data-d="' + i + '"><label><input type="checkbox"' + (g.hours[i] ? " checked" : "") + ">" + DG[i].slice(0, 2) + "</label>" + urenVak(g.hours[i]) + "</div>"; }).join("") + '<button class="btn btn-ink">Bewaar de uren</button></form></section>';
      h += '<section class="vak" data-uitleg="anders">' + h2("Andere uren", "anders") + '<p>Voor feestdagen, vakantie of een dag vroeger dicht. Met het kruisje haal je een dag weer weg.</p><form data-special><div class="sp-lijst" data-splijst>' + spLijst(g.special) + '</div><button type="button" class="link" data-spbij>Dag of vakantie toevoegen</button><button class="btn btn-ink">Bewaar</button></form></section>';
      h += '<section class="vak breed" data-uitleg="kaart">' + h2("De kaart", "kaart") + '<p>Eén gerecht per regel. Uitleg zet je achter een dubbelpunt: Ciabatta kip: gesmolten kaas en paprika.</p><form data-kaart>' + g.menu.map(function (m, i) {
        var v = m.groups ? m.groups.map(function (x, j) { return "<h3>" + esc(x[0]) + '</h3><textarea data-g="' + j + '" aria-label="' + esc(x[0]) + '">' + esc(x[1].join("\n")) + "</textarea>"; }).join("") : m.drinks ? m.drinks.map(function (x, j) { return "<h3>" + esc(x.word) + '</h3><textarea data-g="' + j + '" aria-label="' + esc(x.word) + '">' + esc(x.list.join("\n")) + "</textarea>"; }).join("") : '<textarea data-items aria-label="' + esc(m.name) + '">' + esc(m.items.map(function (x) { return x[0] + (x[1] ? ": " + x[1] : ""); }).join("\n")) + "</textarea>";
        return '<details class="kaartdeel" data-m="' + i + '"><summary>' + esc(m.name) + (m.when ? ", " + esc(m.when) : "") + '</summary><div class="dranklijst">' + v + "</div></details>";
      }).join("") + '<button class="btn btn-ink">Bewaar de kaart</button></form></section>';
      h += '<section class="vak breed" data-uitleg="handig">' + h2("Handig om te weten", "handig") + '<p>De vier korte regels op de startpagina.</p><form data-regels>' + g.rules.map(function (r) { return '<div class="duo"><label class="veld"><span>Titel</span><input maxlength="60" value="' + esc(r[0]) + '"></label><label class="veld"><span>Uitleg</span><input maxlength="240" value="' + esc(r[1]) + '"></label></div>'; }).join("") + '<button class="btn btn-ink">Bewaar</button></form></section></div>';
      vak().innerHTML = h; vak()._g = g; getekend();
    }, mis);
  };
  /* dagen na elkaar met dezelfde uren zijn één regel, zo is een week vakantie met één kruisje weg */
  function spLijst(sp) {
    var l = [], dagen = Object.keys(sp || {}).filter(function (k) { return k >= ik.vandaag; }).sort();
    dagen.forEach(function (k) { var v = l[l.length - 1], u = JSON.stringify(sp[k]); if (v && v.u === u && S.plus(v.tot, 1) === k) v.tot = k; else l.push({ van: k, tot: k, u: u }); });
    return l.map(function (x) { return spRij(x.van, x.tot, JSON.parse(x.u)); }).join("") || '<p class="niets" data-spleeg>Nu niets. Elke week is een gewone week.</p>';
  }
  function spRij(van, tot, u) { return '<div class="sp"><label><span>Eerste dag</span><input type="date" data-eerste value="' + van + '" min="' + ik.vandaag + '" required></label><label><span>Laatste dag</span><input type="date" data-laatste value="' + tot + '" min="' + ik.vandaag + '" required></label><label><span>Open van</span><select data-van><option value="">dicht</option>' + urenOpties(u ? u[0] : "") + "</select></label><label" + (u ? "" : ' class="uit"') + "><span>tot</span><select data-tot>" + urenOpties(u ? u[1] : "16:00") + '</select></label><button type="button" class="sp-weg" data-spweg aria-label="Haal deze dagen weg">&times;</button></div>'; }
  function spLees(f) {
    var g = vak()._g, s = {}; Object.keys(g.special || {}).forEach(function (k) { if (k < ik.vandaag && k > S.plus(ik.vandaag, -60)) s[k] = g.special[k]; });
    $$(".sp", f).forEach(function (r) { var a = $("[data-eerste]", r).value, z = $("[data-laatste]", r).value, u = $("[data-van]", r).value ? [$("[data-van]", r).value, $("[data-tot]", r).value] : null; if (!a) return; if (!z || z < a) z = a; for (var d = a, i = 0; d <= z && i < 62; d = S.plus(d, 1), i++) s[d] = u; });
    return s;
  }

  /* ===================== instellingen ===================== */
  TOON.instellingen = function () {
    Promise.all([S.roep("/api/team/instellingen"), S.roep("/api/team/logboek")]).then(function (r) {
      if (scherm !== "instellingen") return; var d = r[0], l = r[1], has = function (x) { return d.modules.indexOf(x) >= 0; }, h = kop("Instellingen", "instellingen", "Verandert er iets, dan geldt het meteen.") + '<div class="inst">';
      if (has("klanten")) {
        h += '<section class="vak breed" data-uitleg="cadeaus">' + h2("Wat een gast krijgt", "cadeaus") + '<p>Kies per bezoek wat er klaarstaat. Hou het klein.</p><form data-reis><label class="vink"><input type="checkbox" name="aan"' + (d.reis.aan ? " checked" : "") + '><span>De kaart met cadeaus staat aan</span></label><div data-stappen>' + d.reis.stappen.map(stapje).join("") + '</div><button type="button" class="link" data-stapbij>Bezoek toevoegen</button><div class="duo">' + veld("Is de kaart vol, dan opnieuw vanaf bezoek", "herbegin", d.reis.herbegin, 'type="number" min="1" max="20"', "Bij 2 krijgt niemand een tweede keer de welkomstkorting.") + veld("Wat eronder staat", "regel", d.reis.regel, 'maxlength="160"', "Dit leest de gast onder de kaart.") + '</div><label class="vink"><input type="checkbox" name="jarig"' + (d.reis.jarig.aan ? " checked" : "") + '><span>Een drankje in de week dat de gast jarig is</span></label><button class="btn btn-ink">Bewaar</button></form></section>';
        var u = new URL("welkom.html", location.href).href;
        h += '<section class="vak breed qr-vak" data-uitleg="code">' + h2("De code voor op tafel", "code") + '<p>Voor op tafel, op de rekening of aan de deur.</p><div class="qr-blad"><div class="sticker"><p class="s-t">Kom je nog eens terug?</p><div class="qr">' + window.STEK_QR(u) + '</div><p class="s-k">Scan en laat je stekje groeien</p></div><div class="qr-uitleg"><p>De code opent <a href="welkom.html" target="_blank" rel="noopener">de welkompagina</a>.</p><button type="button" class="btn btn-line" data-sticker>Print de code</button></div></div></section>';
      }
      if (has("reservaties")) { var q = d.reservatie; h += '<section class="vak" data-uitleg="resinst">' + h2("Reserveren op de site", "resinst") + '<p>Hou altijd plaatsen vrij voor wie zomaar binnenloopt.</p><form data-resinst><label class="vink"><input type="checkbox" name="aan"' + (q.aan ? " checked" : "") + '><span>Gasten kunnen op de site een tafel reserveren</span></label><label class="vink"><input type="checkbox" name="buiten"' + (q.buiten ? " checked" : "") + "><span>Gasten mogen een tafel buiten kiezen</span></label>" +
        veld("Hoeveel mensen mogen er via de site tegelijk zitten?", "plaatsen", q.plaatsen, 'type="number" min="1" max="500"', "Zit een uur vol, dan kan niemand dat uur nog kiezen op de site. Zelf toevoegen kan dan nog wel.") + veld("Hoeveel minuten houdt een tafel haar plaats bezet?", "duur", q.duur, 'type="number" min="30" max="300"', "90 is anderhalf uur. Daarna is de plaats weer vrij.") + veld("Met hoeveel personen mag je hooguit reserveren?", "maxPersonen", q.maxPersonen, 'type="number" min="1" max="30"', "Is de groep groter, dan vraagt de site om te bellen.") +
        '<div class="duo">' + veld("Vroegste uur", "eerste", q.eerste, 'type="time"', "De eerste tafel van de dag.") + veld("Laatste uur", "laatste", q.laatste, 'type="time"', "Later kan een gast niet kiezen.") + "</div>" + veld("Hoeveel dagen op voorhand kan het?", "dagenVooruit", q.dagenVooruit, 'type="number" min="1" max="365"', "180 is ongeveer een half jaar.") + '<button class="btn btn-ink">Bewaar</button></form></section>'; }
      if (has("jobs")) h += '<section class="vak" data-uitleg="jobinst">' + h2("Jobs", "jobinst") + '<p>Dit staat op de jobpagina en in Google voor Jobs.</p><form data-jobinst><label class="vink"><input type="checkbox" name="open"' + (d.jobs.open ? " checked" : "") + '><span>We zoeken nu mensen</span></label><label class="veld"><span>Wat kan je bij jullie doen? Eén job per regel</span><textarea name="functies" rows="5">' + esc(d.jobs.functies.map(function (f) { return f.naam + ": " + f.uitleg; }).join("\n")) + "</textarea></label>" + veld("Na hoeveel maanden wissen we een sollicitatie?", "bewaar", d.jobs.bewaar, 'type="number" min="1" max="12"', "Dat gebeurt vanzelf. Zes maanden is gewoon.") + '<button class="btn btn-ink">Bewaar</button></form></section>';
      if (has("bonnen")) h += '<section class="vak" data-uitleg="boninst">' + h2("Cadeaubonnen", "boninst") + '<p>Een bon blijft twee jaar geldig. Korter mag niet van de wet.</p><form data-boninst><label class="vink"><input type="checkbox" name="aan"' + (d.bon.aan ? " checked" : "") + '><span>Gasten kunnen op de site een bon klaarzetten</span></label>' + veld("Welke bedragen tonen we?", "bedragen", d.bon.bedragen.map(function (c) { return c / 100; }).join(", "), "", "In euro, met een komma ertussen.") + '<div class="duo">' + veld("Kleinste bon, in euro", "van", d.bon.van / 100, 'type="number" min="5"') + veld("Grootste bon, in euro", "tot", d.bon.tot / 100, 'type="number" max="250"') + '</div><button class="btn btn-ink">Bewaar</button></form></section>';
      h += '<section class="vak" data-uitleg="team">' + h2("Wie mag in dit beheer", "team") + '<p>Een eigenaar mag alles. Het team ziet de reservaties, het stempelen en de bonnen.</p><ul class="lijst">' + d.team.map(function (t) { return "<li><div><b>" + esc(t.naam) + "</b><p>" + esc(t.email) + ", " + t.rol + '</p></div><button type="button" class="link" data-lidweg="' + t.id + '">Weg</button></li>'; }).join("") + d.toestellen.map(function (t) { return "<li><div><b>" + esc(t.naam) + "</b><p>toestel, gekoppeld op " + sinds(t.gemaakt) + '</p></div><button type="button" class="link" data-toestelweg="' + t.id + '">Weg</button></li>'; }).join("") + '</ul><form data-lid style="margin-top:16px"><div class="duo">' + veld("Naam", "naam", "", 'maxlength="40" required') + veld("E-mail", "email", "", 'type="email" required') + '</div><label class="veld"><span>Rol</span><select name="rol"><option value="team">Team</option><option value="eigenaar">Eigenaar</option></select></label><button class="btn btn-ink">Voeg toe</button></form><p style="margin:18px 0 0"><button type="button" class="btn btn-line" data-koppelcode>Tablet aan de bar koppelen</button></p></section>';
      h += '<section class="vak" data-uitleg="mails">' + h2("Verstuurde mails", "mails") + "<p>" + (S.demo ? "In dit voorbeeld vertrekt er niets. Hier zie je wat het systeem zou sturen." : "Na het versturen wissen we de inhoud.") + "</p>" + (l.mails.slice(0, 14).map(function (x) { return '<details class="mailrij"><summary>' + esc(x.onderwerp) + "<br><small>" + esc(x.soort) + ", aan " + esc(x.aan) + (S.demo ? "" : ", " + x.status) + "</small></summary>" + (x.tekst ? '<p class="mailtje">' + esc(x.tekst) + "</p>" : "") + "</details>"; }).join("") || "<p>Nog geen mails.</p>") + "</section>";
      h += '<section class="vak" data-uitleg="log">' + h2("Wie deed wat", "log") + '<p>De laatste twintig veranderingen.</p><ul class="gedaan">' + (l.lijst.slice(0, 20).map(function (x) { return "<li><b>" + esc(x.wat) + "</b><span>" + esc(x.wie) + ", " + sinds(x.gemaakt) + "</span></li>"; }).join("") || "<li><span>Nog niets.</span></li>") + "</ul></section></div>";
      vak().innerHTML = h; getekend();
    }, mis);
  };
  function veld(t, n, w, a, hulp) { return '<label class="veld"><span>' + t + '</span><input name="' + n + '" value="' + esc(w) + '" ' + a + ">" + (hulp ? "<small>" + hulp + "</small>" : "") + "</label>"; }
  function stapje(s, i) { var o = [["", "Enkel een stempel"], ["drank", "Drankje"], ["zoet", "Iets zoets"], ["korting", "Korting"], ["iets", "Iets anders"]]; return '<div class="stapje"><b><small>bezoek</small>' + (i + 1) + "</b><div>" + '<label class="sr">Wat krijgt de gast bij bezoek ' + (i + 1) + "</label>" + '<select aria-label="Soort bij bezoek ' + (i + 1) + '">' + o.map(function (x) { return '<option value="' + x[0] + '"' + ((s ? s.soort : "") === x[0] ? " selected" : "") + ">" + x[1] + "</option>"; }).join("") + '</select><input data-t maxlength="40" placeholder="Wat" aria-label="Wat" value="' + esc(s ? s.titel : "") + '"' + (s ? "" : " hidden") + '><input data-u maxlength="80" placeholder="Uitleg" aria-label="Uitleg" value="' + esc(s ? s.uitleg : "") + '"' + (s ? "" : " hidden") + "></div></div>"; }

  /* ===================== tikken ===================== */
  vak().addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return; var li = b.closest("[data-id]"), id = li && li.dataset.id, bon = b.closest("[data-bon]"), zeker = function (t) { if (b.dataset.zeker) return true; b.dataset.zeker = 1; b.dataset.was = b.textContent; b.textContent = t || "Zeker?"; setTimeout(function () { if (b.isConnected) { delete b.dataset.zeker; b.textContent = b.dataset.was; } }, 4000); return false; };
    var na = function (s) { return function () { TOON[s || scherm](true); }; };
    if (b.matches("[data-rond]")) rondleiding(false);
    else if (b.dataset.dag) { dag = b.dataset.dag; TOON.blad(false); }
    else if (b.matches("[data-nieuw]")) nieuweRes(vak()._d);
    else if (b.matches("[data-print]")) print();
    else if (b.dataset.st) { if (b.dataset.st !== "geannuleerd" || zeker()) S.roep("/api/team/reservatie", { id: id, status: b.dataset.st }).then(function () { TOON.blad(false); }, mis); }
    else if (b.matches("[data-klopt],[data-later]")) { b.disabled = true; S.roep("/api/team/bezoek", { id: id, later: b.matches("[data-later]"), cadeaus: $$("input:checked", li).map(function (i) { return i.value; }) }).then(function () { S.meld("Gestempeld"); TOON.bar(true); }, function (f) { mis(f); TOON.bar(true); }); }
    else if (b.matches("[data-weiger]")) S.roep("/api/team/bezoek", { id: id, weiger: true }).then(na(), mis);
    else if (b.matches("[data-betaald]")) { if (zeker("Geld ontvangen?")) S.roep("/api/team/bon/betaald", { id: bon ? bon.dataset.bon : id }).then(function (u) { toonCode(u, "De bon werkt"); TOON[scherm](true); }, mis); }
    else if (b.matches("[data-bonweg]")) { if (zeker()) S.roep("/api/team/bon/weg", { id: id }).then(na(), mis); }
    else if (b.matches("[data-bonopnieuw]")) { if (zeker("Oude code stopt")) S.roep("/api/team/bon/opnieuw", { id: id }).then(function (u) { toonCode(u, "Een nieuwe code"); TOON.bonnen(true); }, mis); }
    else if (b.matches("[data-gebruik]")) {
      var saldo = +li.dataset.saldo, v = S.venster('<h2 class="vens-t">Hoeveel gaat eraf?</h2><p class="vens-p">Er staat nog ' + S.euro(saldo) + ' op.</p><form><label class="veld"><span>Bedrag in euro</span><input name="b" inputmode="decimal" required></label><div class="bh-knoppen"><button class="btn btn-klei">Trek af</button><button type="button" class="btn btn-line" data-al>Alles</button></div></form>');
      $("[data-al]", v).addEventListener("click", function () { $("input", v).value = (saldo / 100).toFixed(2).replace(".", ","); });
      $("form", v).addEventListener("submit", function (ev) { ev.preventDefault(); S.roep("/api/team/bon/gebruik", { id: id, bedrag: geld(ev.target.b.value) }).then(function (u) { v.close(); S.meld(u.saldo ? "Nog " + S.euro(u.saldo) + " over" : "De bon is op"); TOON.bonnen(true); }, mis); });
    }
    else if (b.matches("[data-bonnieuw]")) {
      var w = S.venster('<h2 class="vens-t">Bon maken</h2><p class="vens-p">Eerst betalen, dan maken. De bon werkt meteen.</p><form><label class="veld"><span>Bedrag in euro</span><input name="b" inputmode="decimal" required></label><div class="duo"><label class="veld"><span>Van</span><input name="van" maxlength="40" required></label><label class="veld"><span>Voor</span><input name="voor" maxlength="40" required></label></div><label class="veld"><span>E-mail van de koper</span><input name="email" type="email" maxlength="160"><small>Mag leeg blijven.</small></label><button class="btn btn-klei">Betaald, maak de bon</button></form>');
      $("form", w).addEventListener("submit", function (ev) { ev.preventDefault(); var f = ev.target; S.roep("/api/team/bon/nieuw", { bedrag: geld(f.b.value), van: f.van.value, voor: f.voor.value, email: f.email.value }).then(function (u) { w.close(); toonCode(u, "De bon werkt"); TOON.bonnen(true); }, mis); });
    }
    else if (b.dataset.solst) S.roep("/api/team/sollicitatie", { id: id, status: b.dataset.solst, notitie: $("textarea", li).value }).then(function () { $$("[data-solst]", li).forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); S.meld("Bewaard"); }, mis);
    else if (b.matches("[data-solwis]")) { if (zeker("Zeker? Wis nu")) S.roep("/api/team/sollicitatie", { id: id, wis: true }).then(na(), mis); }
    else if (b.matches("[data-klantwis]")) { if (zeker("Zeker? Alles weg")) S.roep("/api/team/klant/wis", { id: id }).then(na(), mis); }
    else if (b.matches("[data-csv]")) {
      /* een naam die met = begint, mag in Excel nooit een formule worden */
      var cel = function (x) { x = String(x == null ? "" : x); if (/^[=+\-@\t\r]/.test(x)) x = "'" + x; return '"' + x.replace(/"/g, '""') + '"'; };
      var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + [["Naam", "E-mail", "Bezoeken", "Laatste bezoek", "Wil mails"]].concat(vak()._k.map(function (k) { return [k.naam, k.email, k.bezoeken, k.laatst || "", k.mail_ok ? "ja" : "nee"]; })).map(function (r) { return r.map(cel).join(";"); }).join("\r\n")], { type: "text/csv" })); a.download = "klanten-stek.csv"; a.click();
    }
    else if (b.matches("[data-spbij]")) { var lg = $("[data-spleeg]"); if (lg) lg.remove(); $("[data-splijst]").insertAdjacentHTML("beforeend", spRij(S.plus(ik.vandaag, 1), S.plus(ik.vandaag, 1), null)); $("[data-splijst]").lastElementChild.dataset.los = 1; $("[data-splijst] .sp:last-child [data-eerste]").focus(); }
    else if (b.matches("[data-spweg]")) {
      var rij = b.closest(".sp"), sf = b.closest("form"), los = rij.dataset.los; rij.remove();
      /* een regel die nog nooit bewaard was, verdwijnt gewoon. De rest staat meteen online */
      if (!los) S.roep("/api/team/gegevens", { special: spLees(sf) }).then(function (u) { vak()._g = u.gegevens; S.meld("Weg. Dan gelden de gewone uren."); if (!$(".sp", sf)) $("[data-splijst]").innerHTML = spLijst(null); }, function (f) { mis(f); TOON.site(); });
    }
    else if (b.matches("[data-stapbij]")) $("[data-stappen]").insertAdjacentHTML("beforeend", stapje(null, $$(".stapje").length));
    else if (b.matches("[data-sticker]")) { document.body.classList.add("print-sticker"); print(); document.body.classList.remove("print-sticker"); }
    else if (b.dataset.lidweg) { if (zeker()) S.roep("/api/team/leden", { weg: b.dataset.lidweg }).then(na(), mis); }
    else if (b.dataset.toestelweg) { if (zeker()) S.roep("/api/team/leden", { toestelWeg: b.dataset.toestelweg }).then(na(), mis); }
    else if (b.matches("[data-koppelcode]")) S.roep("/api/team/koppelcode", { naam: "Tablet aan de bar" }).then(function (u) { S.venster('<h2 class="vens-t">Koppelcode</h2><p class="vens-p">Open op de tablet deze beheerpagina, kies "Een tablet voor aan de bar koppelen" en typ de code. Ze werkt tien minuten en maar één keer.</p><p class="codegroot">' + esc(u.code) + "</p>"); }, mis);
  });
  vak().addEventListener("input", function (e) { if (e.target.matches("[data-bonzoek]")) bonlijst(); });
  vak().addEventListener("change", function (e) {
    var t = e.target, r;
    if ((r = t.closest(".uurrij[data-d]")) && t.type === "checkbox") { $$("select,.toe-tekst", r).forEach(function (x) { x.remove(); }); r.insertAdjacentHTML("beforeend", urenVak(t.checked ? ["09:00", "16:00"] : null)); }
    if (t.matches(".sp [data-van]")) $("[data-tot]", t.closest(".sp")).parentNode.classList.toggle("uit", !t.value);
    if (t.matches(".sp [data-eerste]")) { var z = $("[data-laatste]", t.closest(".sp")); if (!z.value || z.value < t.value) z.value = t.value; }
    if (t.matches(".stapje select")) $$("input", t.parentNode).forEach(function (i) { i.hidden = !t.value; if (!t.value) i.value = ""; });
    if (t.matches(".fiche textarea")) { var f = t.closest(".fiche"); S.roep("/api/team/sollicitatie", { id: f.dataset.id, status: $("[aria-pressed=true]", f).dataset.solst, notitie: t.value }).then(function () { S.meld("Bewaard"); }, mis); }
  });
  function regels(t) { return t.split("\n").map(function (x) { return x.trim(); }).filter(Boolean); }
  function metUitleg(x) { var i = x.indexOf(":"); return i < 0 ? [x, ""] : [x.slice(0, i).trim(), x.slice(i + 1).trim()]; }
  vak().addEventListener("submit", function (e) {
    e.preventDefault(); var f = e.target, ok = function () { S.meld("Bewaard"); }, g = vak()._g, G = function (x) { return S.roep("/api/team/gegevens", x).then(function (u) { vak()._g = u.gegevens; ok(); }, mis); }, X = function (x) { return S.roep("/api/team/instellingen", x).then(ok, mis); };
    if (f.matches("[data-uren]")) { var h = {}; $$(".uurrij", f).forEach(function (r) { h[r.dataset.d] = $("input", r).checked ? [$("[data-van]", r).value, $("[data-tot]", r).value] : null; }); G({ hours: h }); }
    if (f.matches("[data-special]")) G({ special: spLees(f) }).then(function () { $("[data-splijst]").innerHTML = spLijst(vak()._g.special); });
    if (f.matches("[data-kaart]")) G({ menu: g.menu.map(function (m, i) { var n = JSON.parse(JSON.stringify(m)), d = $('[data-m="' + i + '"]', f); if (n.groups) n.groups.forEach(function (x, j) { x[1] = regels($('[data-g="' + j + '"]', d).value); }); else if (n.drinks) n.drinks.forEach(function (x, j) { x.list = regels($('[data-g="' + j + '"]', d).value); }); else n.items = regels($("[data-items]", d).value).map(metUitleg); return n; }) });
    if (f.matches("[data-regels]")) G({ rules: $$(".duo", f).map(function (r) { return $$("input", r).map(function (i) { return i.value; }); }) });
    if (f.matches("[data-reis]")) { var st = $$(".stapje", f).map(function (r) { var k = $("select", r).value; return k ? { soort: k, titel: $("[data-t]", r).value, uitleg: $("[data-u]", r).value } : null; }); while (st.length > 1 && !st[st.length - 1]) st.pop(); X({ reis: { aan: f.aan.checked, stappen: st, herbegin: Math.min(+f.herbegin.value || 1, st.length), regel: f.regel.value, jarig: f.jarig.checked } }).then(function () { TOON.instellingen(); }); }
    if (f.matches("[data-resinst]")) S.roep("/api/zaak").then(function (z) { X({ reservatie: { aan: f.aan.checked, buiten: f.buiten.checked, plaatsen: +f.plaatsen.value, duur: +f.duur.value, stap: 30, eerste: f.eerste.value, laatste: f.laatste.value, maxPersonen: +f.maxPersonen.value, dagenVooruit: +f.dagenVooruit.value, dicht: z.reservatie.dicht } }); }, mis);
    if (f.matches("[data-jobinst]")) X({ jobs: { open: f.open.checked, functies: regels(f.functies.value).map(function (x) { var u = metUitleg(x); return { naam: u[0], uitleg: u[1] }; }), bewaar: +f.bewaar.value } });
    if (f.matches("[data-boninst]")) X({ bon: { aan: f.aan.checked, van: geld(f.van.value), tot: geld(f.tot.value), bedragen: f.bedragen.value.split(/[,;]\s*/).map(geld).filter(Boolean), jaren: 2 } });
    if (f.matches("[data-lid]")) S.roep("/api/team/leden", { naam: f.naam.value, email: f.email.value, rol: f.rol.value }).then(function () { S.meld("Toegevoegd"); TOON.instellingen(); }, mis);
  });
})();
