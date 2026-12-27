/* Reserveren: personen, dag, uur, plek, gegevens. Met #code in de link zie je je reservatie en kan je ze annuleren. */
(function () {
  "use strict";
  var S = window.STEK_SYS, D = window.STEK, esc = S.esc;
  function $(s, el) { return (el || document).querySelector(s); }
  function $$(s, el) { return [].slice.call((el || document).querySelectorAll(s)); }
  var form = $("[data-form]"), k = { personen: 2, dag: "", min: null, plek: "maakt niet uit" }, inst, vandaag = S.vandaag(), maand = vandaag.slice(0, 7), tijden = [], bezig = 0;

  function open(d) { var dag = new Date(d + "T12:00:00").getDay(), u = D.special && d in D.special ? D.special[d] : D.hours[dag]; return !!u && d > vandaag && d <= S.plus(vandaag, inst.dagenVooruit) && inst.dicht.indexOf(d) < 0; }
  function knop(naam, w, t, uit) { return '<label class="keuze"><input type="radio" name="' + naam + '" value="' + esc(w) + '"' + (uit ? " disabled" : "") + "><span>" + esc(t) + "</span></label>"; }

  if (location.hash.length > 5) { bekijk(location.hash.slice(1)); return; }
  /* al een tafel op dit toestel? Dan staat die bovenaan */
  function mijne() {
    var l = window.STEK_TAFELS.lees(), v = $("[data-tafels]"); v.hidden = !l.length;
    v.innerHTML = l.length ? "<h2>" + (l.length === 1 ? "Je hebt al een tafel" : "Je hebt al tafels") + "</h2><ul>" + l.map(function (t) { return "<li><a href=\"reserveren.html#" + t.code + '" data-toon="' + t.code + '"><b>' + esc(S.T("{0} om {1}", S.datum(t.dag), t.uur)) + "</b><span>" + t.personen + (t.personen === 1 ? " persoon" : " personen") + '</span><i>Bekijk of annuleer</i></a><button type="button" data-vergeet="' + t.code + '" aria-label="Vergeet deze tafel op dit toestel">&times;</button></li>'; }).join("") + "</ul>" : "";
  }
  mijne();
  $("[data-tafels]").addEventListener("click", function (e) {
    var a = e.target.closest("[data-toon]"), b = e.target.closest("[data-vergeet]");
    if (a) { e.preventDefault(); location.hash = a.dataset.toon; location.reload(); }
    if (b) { window.STEK_TAFELS.weg(b.dataset.vergeet); mijne(); S.meld("Vergeten op dit toestel. Je tafel blijft wel gereserveerd."); }
  });
  S.roep("/api/zaak").then(function (z) {
    inst = z.reservatie;
    if (!inst.aan) { form.innerHTML = "<p>Online reserveren staat even uit. Bel ons op " + esc(D.phone) + ", of loop gewoon binnen.</p>"; $(".ticket").hidden = true; return; }
    var h = ""; for (var i = 1; i <= inst.maxPersonen; i++) h += knop("personen", i, i);
    $("[data-personen]").innerHTML = h + knop("personen", "meer", "Meer"); $("[data-personen]").classList.toggle("kort", inst.maxPersonen === 6);
    $("[data-meer]").innerHTML = "<div><b>Met meer dan " + inst.maxPersonen + '?</b><span>Bel ons even, dan bekijken we het samen.</span></div><a class="btn btn-ink" href="tel:' + esc(D.phoneIntl) + '">' + esc(D.phone) + "</a>";
    $("[data-plek]").innerHTML = knop("plek", "binnen", "Binnen") + (inst.buiten ? knop("plek", "buiten", "Buiten") : "") + knop("plek", "maakt niet uit", "Maakt niet uit");
    form.personen.value = "2"; form.plek.value = "maakt niet uit"; teken();
    if (!open1(maand)) { maand = volgende(maand, 1); teken(); } bij();
    S.roep("/api/ik").then(function (ik) { var n = ik.naam.trim(), i = n.indexOf(" "); if (!form.voornaam.value && !form.achternaam.value) { form.voornaam.value = i < 0 ? n : n.slice(0, i); form.achternaam.value = i < 0 ? "" : n.slice(i + 1).trim(); } }, function () { /* niet ingelogd, hoeft niet */ });
  }, S.fout);

  /* ---------- maandblad ---------- */
  function volgende(m, n) { var d = new Date(+m.slice(0, 4), +m.slice(5) - 1 + n, 1); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); }
  function dagen(m) { return new Date(+m.slice(0, 4), +m.slice(5), 0).getDate(); }
  function open1(m) { for (var i = 1; i <= dagen(m); i++) if (open(m + "-" + String(i).padStart(2, "0"))) return true; return false; }
  function teken() {
    var h = '<div class="maand-kop"><button type="button" data-m="-1" aria-label="Vorige maand"' + (maand <= vandaag.slice(0, 7) ? " disabled" : "") + '>&larr;</button><b>' + S.maand(maand + "-01") + " " + maand.slice(0, 4) + '</b><button type="button" data-m="1" aria-label="Volgende maand"' + (volgende(maand, 1) > S.plus(vandaag, inst.dagenVooruit).slice(0, 7) ? " disabled" : "") + ">&rarr;</button></div><div class=\"maand-dagen\">";
    h += ["ma", "di", "wo", "do", "vr", "za", "zo"].map(function (d) { return "<i>" + d + "</i>"; }).join("");
    var leeg = (new Date(maand + "-01T12:00:00").getDay() + 6) % 7; for (var i = 0; i < leeg; i++) h += "<span></span>";
    for (i = 1; i <= dagen(maand); i++) { var d = maand + "-" + String(i).padStart(2, "0"); h += '<button type="button" data-d="' + d + '" aria-label="' + S.datum(d) + '" aria-pressed="' + (d === k.dag) + '"' + (open(d) ? "" : " disabled") + ">" + i + "</button>"; }
    $("[data-maand]").innerHTML = h + "</div>";
  }
  $("[data-maand]").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    if (b.dataset.m) { maand = volgende(maand, +b.dataset.m); teken(); }
    if (b.dataset.d) { k.dag = b.dataset.d; $$("[data-d]").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); uren(); bij(); }
  });

  /* ---------- uren ---------- */
  function uren() {
    if (!k.dag) return; var nr = ++bezig;
    S.roep("/api/tijden", null, { dag: k.dag, personen: k.personen }).then(function (u) {
      if (nr !== bezig) return; tijden = u.tijden; var vrij = tijden.filter(function (t) { return t.vrij; });
      if (!vrij.some(function (t) { return t.min === k.min; })) k.min = null;
      $("[data-uren]").innerHTML = vrij.length ? tijden.map(function (t) { return knop("uur", t.min, t.uur, !t.vrij); }).join("") : '<p class="leeg">Volzet op deze dag. Zomaar binnenlopen mag altijd, daar houden we plaatsen voor vrij.</p>';
      if (k.min !== null) form.uur.value = String(k.min); bij();
    }, S.fout);
  }
  form.addEventListener("change", function (e) {
    if (e.target.name === "personen") { var veel = e.target.value === "meer"; $("[data-form-vak]").classList.toggle("meer", veel); $("[data-meer]").hidden = !veel; if (veel) return; k.personen = +e.target.value; uren(); }
    if (e.target.name === "uur") k.min = +e.target.value;
    if (e.target.name === "plek") k.plek = e.target.value;
    bij();
  });
  function bij() {
    var t = tijden.filter(function (x) { return x.min === k.min; })[0];
    $("[data-t-dag]").textContent = k.dag ? S.datum(k.dag) : "Kies een dag"; $("[data-t-uur]").textContent = t ? t.uur : "\u00a0";
    $("[data-t-personen]").textContent = S.T(k.personen === 1 ? "{0} persoon" : "{0} personen", k.personen) + (k.plek !== "maakt niet uit" ? ", " + S.T(k.plek) : "");
  }

  function stuur(e) {
    if (e) e.preventDefault();
    var n = [], f = form;
    if (!k.dag) n.push("een dag"); if (k.dag && k.min === null) n.push("een uur");
    if (!f.voornaam.value.trim()) n.push("je voornaam"); if (!f.achternaam.value.trim()) n.push("je achternaam"); if (f.tel.value.replace(/\D/g, "").length < 9) n.push("je telefoonnummer");
    var w = $("[data-fout]"); w.hidden = !n.length; n = n.map(function (x) { return S.T(x); }); w.textContent = n.length ? S.T("Nog nodig: {0}.", (n.length > 1 ? n.slice(0, -1).join(", ") + " " + S.T("en") + " " : "") + n[n.length - 1]) : "";
    if (n.length) return;
    var b = $("[data-verstuur]"); b.disabled = true;
    S.roep("/api/reserveer", { dag: k.dag, min: k.min, personen: k.personen, plek: k.plek, naam: f.voornaam.value.trim() + " " + f.achternaam.value.trim(), tel: f.tel.value, opmerking: f.opmerking.value, website: f.website.value }).then(function (u) { klaar(u.reservatie, u.code, true); }, function (x) { b.disabled = false; w.hidden = false; w.textContent = x.message; if (x.status === 409) uren(); });
  }
  form.addEventListener("submit", stuur); $("[data-verstuur]").addEventListener("click", stuur);

  /* ---------- bevestigd ---------- */
  /* geen mail: de gast bewaart de reservatie zelf, met de link om te annuleren erbij */
  function adres(code) { return location.href.split("#")[0] + "#" + code; }
  function ics(r, code) {
    var van = +r.uur.slice(0, 2) * 60 + +r.uur.slice(3), vrij = function (x) { return x.replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n"); };
    /* het uur in Gent omgerekend naar wereldtijd, dat begrijpt elke agenda */
    var utc = function (m) { var x = Date.UTC(+r.dag.slice(0, 4), +r.dag.slice(5, 7) - 1, +r.dag.slice(8), 0, m), g = new Date(x).toLocaleString("sv-SE", { timeZone: "Europe/Brussels" }).replace(" ", "T") + "Z"; return new Date(2 * x - Date.parse(g)).toISOString().replace(/[-:]|\.\d+/g, ""); };
    return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Stek//Reservatie//NL", "BEGIN:VEVENT", "UID:" + code + "@stekgent.be", "DTSTAMP:" + new Date().toISOString().replace(/[-:]|\.\d+/g, ""), "DTSTART:" + utc(van), "DTEND:" + utc(van + 120), "SUMMARY:" + vrij(S.T("Tafel bij Stek") + ", " + S.T(r.personen === 1 ? "{0} persoon" : "{0} personen", r.personen)), "LOCATION:" + vrij(D.street + ", " + D.city), "DESCRIPTION:" + vrij(S.T("Op naam van {0}. Toch niet? Annuleer hier: {1}", r.naam, adres(code))), "URL:" + adres(code), "BEGIN:VALARM", "ACTION:DISPLAY", "TRIGGER:-P1D", "DESCRIPTION:" + vrij(S.T("Morgen een tafel bij Stek om {0}", r.uur)), "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  }
  function klaar(r, code, net) {
    $("[data-form-vak]").hidden = true; document.body.classList.add("res-af"); var v = $("[data-klaar]"), weg = r.status !== "bevestigd" && r.status !== "aangekomen", oud = r.dag < vandaag; v.hidden = false;
    /* vanaf nu is dit de pagina van deze reservatie. Vernieuwen of bewaren kan gerust */
    if (net) { history.replaceState(null, "", "#" + code); window.STEK_TAFELS.bij(code, r); }
    if (weg || oud) window.STEK_TAFELS.weg(code); $("[data-tafels]").hidden = true;
    $("[data-titel]").innerHTML = weg ? "Geannuleerd" : net ? "Je tafel <em>staat klaar</em>" : "Je <em>tafel</em>";
    v.innerHTML = '<div class="ticket ticket-los"><span class="ticket-gat" aria-hidden="true"></span><p class="ticket-t">' + S.datum(r.dag) + '</p><p class="ticket-u">' + esc(r.uur) + '</p><p class="ticket-p">' + S.T(r.personen === 1 ? "{0} persoon" : "{0} personen", r.personen) + (r.plek !== "maakt niet uit" ? ", " + esc(S.T(r.plek)) : "") + ", " + S.T("op naam van") + " " + esc(r.naam) + "</p>" +
      (weg ? '<a class="btn btn-ink" href="reserveren.html" data-opnieuw>Kies een ander moment</a>' : oud ? "" : '<div class="ticket-k2"><button type="button" class="btn btn-klei" data-agenda>Zet in je agenda</button><button type="button" class="link" data-kopieer>Kopieer de link</button><button type="button" class="link" data-weg>Annuleer</button></div>') + "</div>" +
      (weg || oud ? "" : '<div class="res-na"><p>Zet je tafel in je agenda, dan krijg je de dag ervoor een seintje. Dit toestel onthoudt ze ook: je vindt ze terug op de startpagina en bij Reserveren. We houden je tafel een kwartier vrij.</p>' + (S.demo && net ? '<p class="demo-tip">Je reservatie staat al in <a href="beheer.html#blad=' + r.dag + '" target="_blank" rel="noopener">het beheer, bij Reservaties</a>.</p>' : "") + "</div>");
    scrollTo(0, 0);
    v.onclick = function (e) {
      var b = e.target.closest("button,a"); if (!b) return;
      if (b.matches("[data-opnieuw]")) { e.preventDefault(); history.replaceState(null, "", location.pathname); location.reload(); }
      if (b.matches("[data-agenda]")) { var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([ics(r, code)], { type: "text/calendar" })); a.download = "tafel-bij-stek.ics"; a.click(); }
      if (b.matches("[data-kopieer]")) navigator.clipboard.writeText(adres(code)).then(function () { S.meld("Gekopieerd. Met deze link zie je je tafel of annuleer je."); }, function () { S.meld("Kopiëren lukt hier niet. Bewaar deze pagina bij je bladwijzers.", true); });
      if (b.matches("[data-weg]")) { /* tweede tik is ja */ if (!b.dataset.zeker) { b.dataset.zeker = 1; b.textContent = "Zeker? Tik nog eens"; return; } S.roep("/api/reservatie/weg", { code: code }).then(function () { r.status = "geannuleerd"; klaar(r, code); S.meld("Dankjewel om het te laten weten."); }, S.fout); }
    };
  }
  function bekijk(code) { $("[data-form-vak]").hidden = true; S.roep("/api/reservatie", { code: code }).then(function (r) { klaar(r, code); }, function (f) { if (f.status === 404) window.STEK_TAFELS.weg(code); $("[data-titel]").textContent = "Niet gevonden"; var v = $("[data-klaar]"); v.hidden = false; v.innerHTML = "<p>" + esc(f.message) + '</p><a class="btn btn-ink" href="reserveren.html">Reserveer</a>'; v.onclick = function (e) { if (e.target.closest("a")) { e.preventDefault(); history.replaceState(null, "", location.pathname); location.reload(); } }; }); }
})();
