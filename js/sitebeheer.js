/* Het scherm De site: een kopie van de echte website met potloodjes. Alles wat je verandert, blijft hier tot je op Publiceer tikt.
   W = teksten en foto's, G = uren, kaart en Handig om te weten. Elke stap gaat op een stapel, zo kan je altijd terug. */
window.STEK_SITEBEHEER = function (B) {
  "use strict";
  var S = window.STEK_SYS, L = window.STEK_UITLEG, esc = S.esc, D = null, W = {}, G = null, stapel = [], was = {}, fotos = {}, api = null, laatst = null, jobs = [], pagina = "index.html", maat = innerWidth < 900 ? "gsm" : "computer", bewaard = null, kijker = null;
  var PAG = [["index.html", "Startpagina"], ["werken.html", "Jobpagina"]], DELEN = ["hours", "special", "menu", "rules", "extra", "antwoorden", "engels"], DG = ["zondag", "maandag", "dinsdag", "woensdag", "donderdag", "vrijdag", "zaterdag"];
  function $(s, el) { return (el || document).querySelector(s); }
  function $$(s, el) { return [].slice.call((el || document).querySelectorAll(s)); }
  var ALG = [["gluten", "Gluten"], ["schaaldieren", "Schaaldieren"], ["ei", "Ei"], ["vis", "Vis"], ["pinda", "Pinda"], ["soja", "Soja"], ["melk", "Melk"], ["noten", "Noten"], ["selderij", "Selderij"], ["mosterd", "Mosterd"], ["sesam", "Sesam"], ["sulfiet", "Sulfiet"], ["lupine", "Lupine"], ["weekdieren", "Weekdieren"]];
  var VRG = [["honden", "Zijn honden welkom?"], ["rolstoel", "Raak je binnen met een rolstoel of een kinderwagen?"], ["vegetarisch", "Welke gerechten zijn vegetarisch of vegan?"], ["kinderstoelen", "Zijn er kinderstoelen?"], ["talen", "In welke talen helpen jullie?"]];
  function kloon(x) { return JSON.parse(JSON.stringify(x === undefined ? null : x)); }
  function gelijk(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
  /* dezelfde vorm, enkel andere woorden? Dan hoeft de kopie niet opnieuw te laden */
  function vorm(g) { return JSON.stringify([g.hours, g.special, g.menu, g.rules, g.extra && JSON.stringify(g.extra).replace(/\d/g, "0")], function (k, v) { return typeof v === "string" && !/^\d\d:\d\d$/.test(v) ? (v ? 1 : 0) : v; }); }
  function vers() { W = {}; was = {}; stapel = []; G = kloon(D.gegevens); }
  function vuil() { return D && (Object.keys(W).length || DELEN.some(function (k) { return !gelijk(G[k], D.gegevens[k]); })); }
  window.STEK_VUIL = vuil;
  addEventListener("beforeunload", function (e) { if (vuil()) e.preventDefault(); });

  /* ---------- het scherm ---------- */
  function toon() {
    /* de lijst met vertalingen, om te weten waar nog Engels ontbreekt */
    if (!window.STEK_EN) S.script("js/en.js").catch(function () { window.STEK_EN = {}; });
    S.roep("/api/zaak").then(function (z) { jobs = z.jobs.functies || []; }, function () { /* dan zonder de jobs */ });
    S.roep("/api/team/site").then(function (d) {
      if (!B.hier()) return; var oud = vuil(); D = d; if (!oud) vers();
      B.vak().innerHTML = B.kop("De site", "site", "Dit is een kopie van jullie website. Tik op een potlood en verander wat je wil.", '<a class="btn btn-line" href="index.html" target="_blank" rel="noopener">Bekijk de echte site</a>') +
        '<div class="sb"><div class="sb-balk" data-uitleg="sitebalk"><div class="sb-keuze" role="group" aria-label="Welke pagina">' + PAG.map(function (p) { return '<button type="button" data-sb-pag="' + p[0] + '" aria-pressed="' + (p[0] === pagina) + '">' + p[1] + "</button>"; }).join("") + '</div><div class="sb-keuze sb-maat" role="group" aria-label="Hoe zie je de kopie"><button type="button" data-sb-maat="computer" aria-pressed="' + (maat === "computer") + '">Computer</button><button type="button" data-sb-maat="gsm" aria-pressed="' + (maat === "gsm") + '">Gsm</button></div><p class="sb-stand" data-sb-stand aria-live="polite"></p><div class="sb-doe"><button type="button" class="btn btn-line" data-sb-terug>Maak ongedaan</button><button type="button" class="btn btn-klei" data-sb-pub>Publiceer</button></div></div>' +
        '<div class="sb-raam" data-uitleg="kopie"><div class="sb-scherm"><iframe title="Kopie van de website" data-sb-kopie></iframe></div></div></div>' +
        '<div class="inst sb-onder"><section class="vak" data-uitleg="lijsten">' + B.h2("Liever in een lijst", "lijsten") + '<p>Handig als je veel tegelijk verandert. Ook dit staat pas online als je publiceert.</p><div class="sb-lijsten"><button type="button" class="btn btn-line" data-sb-lijst="uren">Uren van een gewone week</button><button type="button" class="btn btn-line" data-sb-lijst="anders">Vakantie en andere uren</button><button type="button" class="btn btn-line" data-sb-lijst="kaart">De kaart</button><button type="button" class="btn btn-line" data-sb-lijst="prijzen">Prijzen en allergenen</button><button type="button" class="btn btn-line" data-sb-lijst="handig">Handig om te weten</button><button type="button" class="btn btn-line" data-sb-lijst="vragen">Vragen van gasten</button><button type="button" class="btn btn-line" data-sb-lijst="engels">Engelse teksten</button></div><p class="kleintjes" style="margin:16px 0 0"><a href="info.html" target="_blank" rel="noopener">Bekijk wat Google en AI over jullie lezen</a>. Dat past zich vanzelf aan.</p></section><section class="vak" data-uitleg="versies">' + B.h2("Vorige versies", "versies") + '<p>Elke keer dat iemand publiceert, bewaren we de hele site. Je kan altijd terug.</p><div data-sb-versies></div></section></div>';
      versies(); laad(); stand(); B.getekend(); $(".sb").addEventListener("click", tik); $(".sb-onder").addEventListener("click", tik);
      if (kijker) kijker.disconnect(); if (window.ResizeObserver) { kijker = new ResizeObserver(maten); kijker.observe($(".sb-raam")); }
    }, B.mis);
  }
  function weg() { if (api) { api.stop(); bewaard = api.plek(); } api = null; if (kijker) { kijker.disconnect(); kijker = null; } }
  function wanneer(ms) { var d = new Date(ms), z = { timeZone: "Europe/Brussels" }; return d.toLocaleDateString("nl-BE", { weekday: "long", day: "numeric", month: "long", timeZone: z.timeZone }) + " om " + d.toLocaleTimeString("nl-BE", { hour: "2-digit", minute: "2-digit", timeZone: z.timeZone }); }
  function versies() {
    var r = D.versies.map(function (v, i) { return '<li><div><b>' + esc(v.door ? wanneer(v.gemaakt) : "Zoals het begon") + "</b><p>" + esc(v.door ? v.wat.charAt(0).toUpperCase() + v.wat.slice(1) + ", door " + v.door : "De eerste versie van de site") + "</p></div>" + (i ? '<button type="button" class="btn btn-line btn-mini" data-sb-zet="' + v.nr + '">Zet terug</button>' : '<span class="sb-nu">Staat nu online</span>') + "</li>"; });
    $("[data-sb-versies]").innerHTML = r.length ? '<ul class="lijst">' + r.slice(0, 5).join("") + "</ul>" + (r.length > 5 ? '<details class="kaartdeel"><summary>Ouder</summary><ul class="lijst">' + r.slice(5).join("") + "</ul></details>" : "") : '<p class="niets">Nog niets gepubliceerd. Zodra je dat doet, staat hier ook hoe de site ervoor was.</p>';
  }

  /* ---------- de kopie: op de breedte van een computer of een gsm, verkleind tot ze past ---------- */
  function laad(waar) { var f = $("[data-sb-kopie]"); if (!f) return; bewaard = waar || bewaard; api = null; $(".sb-scherm").classList.add("bezig"); f.src = "about:blank"; f.contentWindow.location.replace(pagina + "?bewerk"); maten(); }
  function maten() {
    var r = $(".sb-raam"), s = $(".sb-scherm"), f = $("[data-sb-kopie]"); if (!r || !r.clientWidth) return;
    var b = r.clientWidth, h = Math.max(440, innerHeight - (innerWidth < 900 ? 250 : 150)), w = maat === "gsm" ? Math.min(b, 400) : Math.max(b, 1240), k = Math.min(1, b / w);
    s.style.width = Math.round(w * k) + "px"; s.style.height = Math.round(h) + "px"; s.classList.toggle("gsm", maat === "gsm" && b > 440); f.style.width = Math.round(w) + "px"; f.style.height = Math.round(h / k) + "px"; f.style.transform = k < 1 ? "scale(" + k + ")" : "";
  }
  /* wat de kopie van ons nodig heeft */
  window.STEK_KOPIE = {
    leg: function (data) { DELEN.forEach(function (k) { if (G && G[k] !== undefined) data[k] = kloon(G[k]); }); },
    klaar: function (a) { api = a; a.toon(W, G, fotos); if (bewaard) { a.naar(bewaard); bewaard = null; } var s = $(".sb-scherm"); if (s) s.classList.remove("bezig"); },
    wijzig: function (k, v, oud) {
      stap(); if (k[0] === "d") { var p = k.slice(2).split("/"), o = p.slice(0, -1).reduce(function (x, y) { return x[y]; }, G), voor = o[p[p.length - 1]]; o[p[p.length - 1]] = v; if (p[0] === "menu") hernoem(voor, v); }
      else { if (!(k in was)) was[k] = oud; if (k[0] === "t" && v === was[k]) delete W[k]; else W[k] = v; } stand();
    },
    foto: function (id, d) { fotos[id] = d; }, lijst: lijst
  };
  /* krijgt een gerecht een andere naam, dan verhuizen de prijs en de allergenen mee */
  function hernoem(oud, v) { var x = G.extra; if (x && oud !== v && Object.prototype.hasOwnProperty.call(x, oud) && gerechten(G.menu).indexOf(oud) < 0) { x[v] = x[oud]; delete x[oud]; } }
  function stap() { stapel.push(JSON.stringify([W, G])); if (stapel.length > 80) stapel.shift(); laatst = null; }

  /* ---------- hoe ver sta je ---------- */
  function stand() {
    var el = $("[data-sb-stand]"); if (!el) return; var n = verschil().length, t = $("[data-sb-terug]"); $("[data-sb-pub]").disabled = !n; t.hidden = !stapel.length && !laatst; t.textContent = !stapel.length && laatst ? "Haal terug" : "Maak ongedaan"; el.className = "sb-stand" + (n ? " open" : laatst ? " online" : "");
    el.innerHTML = n ? "<b>" + n + (n === 1 ? " aanpassing" : " aanpassingen") + "</b>, nog niet online" : laatst ? "<b>Staat online</b>, sinds " + laatst.om : "Je veranderde nog niets";
  }
  function terug() {
    if (stapel.length) { var oud = vorm(G), x = JSON.parse(stapel.pop()); if (api) api.stop(); W = x[0]; G = x[1]; stand(); if (vorm(G) !== oud) laad(api && api.plek()); else if (api) api.toon(W, G, fotos); S.meld("Je laatste aanpassing is weg."); return; }
    if (laatst) vraag("Terug naar hoe het was?", "Wat je om " + laatst.om + " online zette, gaat er weer af. Iedereen ziet dan opnieuw de vorige versie.", "", "Ja, zet terug", function () { zet({ naar: laatst.vorige, mits: laatst.nu }); });
  }

  /* ---------- publiceren, met een duidelijke waarschuwing ---------- */
  function kort(t) { t = String(t).replace(/\*/g, "").replace(/\s*\n\s*/g, " "); return t.length > 110 ? t.slice(0, 107) + "..." : t; }
  function u(x) { return x ? x[0] + " tot " + x[1] : "gesloten"; }
  function bladeren(o, pad, uit) { if (typeof o === "string") uit[pad] = o; else if (o && typeof o === "object") Object.keys(o).forEach(function (k) { bladeren(o[k], pad ? pad + "/" + k : k, uit); }); return uit; }
  function gerechten(m) { var l = []; (m || []).forEach(function (c) { (c.groups || []).forEach(function (g) { l = l.concat(g[1]); }); (c.items || []).forEach(function (i) { l.push(i[0]); }); (c.drinks || []).forEach(function (d) { l = l.concat(d.list); }); }); return l; }
  function lijsten(m) { var l = []; m.forEach(function (c) { (c.groups || []).forEach(function (g) { l.push(g[1]); }); if (c.items) l.push(c.items.map(function (i) { return i[0]; })); (c.drinks || []).forEach(function (d) { l.push(d.list); }); }); return l; }
  /* alles wat een gast leest en de zaak zelf kan veranderen: de sleutel voor het Engels is de Nederlandse tekst */
  function teksten() {
    var l = [], w = Object.assign({}, D.inhoud, W); Object.keys(w).forEach(function (k) { if (k[0] === "t" && w[k]) l.push(w[k]); });
    G.menu.forEach(function (c) { l.push(c.name, c.when, c.intro); (c.groups || []).forEach(function (g) { l.push(g[0]); }); (c.items || []).forEach(function (i) { l.push(i[1]); }); (c.drinks || []).forEach(function (d) { l.push(d.word, d.note); }); });
    l = l.concat(gerechten(G.menu)); G.rules.forEach(function (r) { l.push(r[0], r[1]); }); jobs.forEach(function (j) { l.push(j.naam, j.uitleg); }); Object.keys(G.antwoorden || {}).forEach(function (k) { l.push(G.antwoorden[k]); });
    return l.map(function (t) { return t && t.replace(/\s+/g, " ").trim(); }).filter(function (t, i, a) { return t && a.indexOf(t) === i; });
  }
  function heeftEn(t) { return window.STEK_HEEFT_EN(t); }
  function verschil() {
    if (!D) return []; var l = Object.keys(W).map(function (k) { return k[0] === "b" ? ["Foto", "", "een nieuwe foto"] : ["Tekst", kort(was[k]), kort(W[k])]; }), a = D.gegevens;
    [1, 2, 3, 4, 5, 6, 0].forEach(function (i) { if (!gelijk(a.hours[i] || null, G.hours[i] || null)) l.push(["Uren op " + DG[i], u(a.hours[i]), u(G.hours[i])]); });
    var s1 = a.special || {}, s2 = G.special || {}; Object.keys(s2).sort().forEach(function (d) { if (!(d in s1) || !gelijk(s1[d], s2[d])) l.push(["Op " + S.datum(d), d in s1 ? u(s1[d]) : "gewone uren", u(s2[d])]); }); Object.keys(s1).sort().forEach(function (d) { if (!(d in s2) && d >= B.ik().vandaag) l.push(["Op " + S.datum(d), u(s1[d]), "gewone uren"]); });
    var e1 = a.extra || {}, e2 = G.extra || {}, zegE = function (y) { return y ? [y.prijs && "€ " + y.prijs, y.veg && (y.veg === "vegan" ? "vegan" : "vegetarisch"), y.al && y.al.join(", ")].filter(Boolean).join(", ") : ""; };
    Object.keys(Object.assign({}, e1, e2)).forEach(function (n) { if (!gelijk(e1[n], e2[n]) && gerechten(G.menu).indexOf(n) >= 0) l.push([n, zegE(e1[n]), zegE(e2[n])]); });
    VRG.forEach(function (v) { var p = (a.antwoorden || {})[v[0]] || "", q = (G.antwoorden || {})[v[0]] || ""; if (p !== q) l.push([v[1], kort(p), kort(q)]); });
    var n1 = a.engels || {}, n2 = G.engels || {}; Object.keys(Object.assign({}, n1, n2)).forEach(function (k) { if (n1[k] !== n2[k]) l.push(["Engels voor " + kort(k), kort(n1[k] || ""), kort(n2[k] || "")]); });
    [["menu", "De kaart"], ["rules", "Handig om te weten"]].forEach(function (x) {
      var o = a[x[0]], n = G[x[0]]; if (gelijk(o, n)) return; var p = bladeren(o, "", {}), q = bladeren(n, "", {});
      if (gelijk(Object.keys(p), Object.keys(q))) { Object.keys(q).forEach(function (k) { if (p[k] !== q[k]) l.push([x[1], kort(p[k]), kort(q[k])]); }); return; }
      var v = gerechten(o), w = gerechten(n), bij = w.filter(function (z) { return v.indexOf(z) < 0; }), af = v.filter(function (z) { return w.indexOf(z) < 0; }), voor = l.length;
      bij.forEach(function (z) { l.push([x[1] + ", erbij", "", kort(z)]); }); af.forEach(function (z) { l.push([x[1] + ", weg", kort(z), ""]); }); if (l.length === voor) l.push([x[1], "", "de lijst is aangepast"]);
    });
    return l;
  }
  function vraag(t, p, lijst_, ja, doe) {
    var v = S.venster('<h2 class="vens-t">' + t + '</h2><p class="vens-p sb-let"><b>Let op.</b> ' + p + "</p>" + lijst_ + '<div class="bh-knoppen"><button type="button" class="btn btn-klei" data-ja>' + ja + '</button><button type="button" class="btn btn-line" data-nee>Nog niet</button></div>', "sb-vraag");
    $("[data-nee]", v).addEventListener("click", function () { v.close(); }); $("[data-ja]", v).addEventListener("click", function () { v.close(); doe(); }); $("[data-nee]", v).focus();
  }
  function publiceer() {
    if (api) api.stop(); var l = verschil(); if (!l.length) return;
    vraag("Dit online zetten?", "Dit verandert de echte website. Iedereen die ze opent, ziet het meteen.", '<ul class="sb-wat">' + l.map(function (x) { return "<li><small>" + esc(x[0]) + "</small>" + (x[1] ? "<del>" + esc(x[1]) + "</del>" : "") + (x[2] ? "<ins>" + esc(x[2]) + "</ins>" : "") + "</li>"; }).join("") + "</ul>", "Ja, zet online", function () {
      var g = {}, stuur = { wijzigingen: W }; DELEN.forEach(function (k) { if (!gelijk(G[k], D.gegevens[k])) g[k] = G[k]; }); if (Object.keys(g).length) stuur.gegevens = g;
      $("[data-sb-pub]").disabled = true; S.roep("/api/team/site", stuur).then(function (r) { online(r, "Staat online. Iedereen ziet het nu."); }, function (f) { stand(); B.mis(f); });
    });
  }
  function zet(x) { S.roep("/api/team/site/terug", x).then(function (r) { online(r, "De vorige versie staat weer online."); }, B.mis); }
  function online(r, tekst) {
    var plek = api && api.plek();
    S.roep("/api/team/site").then(function (d) { D = d; vers(); laatst = { vorige: r.vorige, nu: r.nu, om: new Date().toLocaleTimeString("nl-BE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Brussels" }) }; if (!B.hier()) return; versies(); laad(plek); stand(); S.meld(tekst); }, B.mis);
  }

  /* ---------- de lijsten, elk in een eigen venster ---------- */
  function urenOpties(w) { var o = ""; for (var t = 360; t <= 1410; t += 30) { var x = String(Math.floor(t / 60)).padStart(2, "0") + ":" + String(t % 60).padStart(2, "0"); o += "<option" + (x === w ? " selected" : "") + ">" + x + "</option>"; } return o; }
  function urenVak(x) { return x ? '<select data-van aria-label="Van">' + urenOpties(x[0]) + '</select><select data-tot aria-label="Tot">' + urenOpties(x[1]) + "</select>" : '<span class="toe-tekst">gesloten</span>'; }
  /* dagen na elkaar met dezelfde uren zijn één regel, zo is een week vakantie met één kruisje weg */
  function spLijst(sp) {
    var l = [], nu = B.ik().vandaag; Object.keys(sp || {}).filter(function (k) { return k >= nu; }).sort().forEach(function (k) { var v = l[l.length - 1], x = JSON.stringify(sp[k]); if (v && v.u === x && S.plus(v.tot, 1) === k) v.tot = k; else l.push({ van: k, tot: k, u: x }); });
    return l.map(function (x) { return spRij(x.van, x.tot, JSON.parse(x.u)); }).join("") || '<p class="niets" data-spleeg>Nu niets. Elke week is een gewone week.</p>';
  }
  function spRij(van, tot, x) { var nu = B.ik().vandaag; return '<div class="sp"><label><span>Eerste dag</span><input type="date" data-eerste value="' + van + '" min="' + nu + '" required></label><label><span>Laatste dag</span><input type="date" data-laatste value="' + tot + '" min="' + nu + '" required></label><label><span>Open van</span><select data-van><option value="">dicht</option>' + urenOpties(x ? x[0] : "") + "</select></label><label" + (x ? "" : ' class="uit"') + "><span>tot</span><select data-tot>" + urenOpties(x ? x[1] : "16:00") + '</select></label><button type="button" class="sp-weg" data-spweg aria-label="Haal deze dagen weg">&times;</button></div>'; }
  function spLees(f) {
    var nu = B.ik().vandaag, s = {}; Object.keys(G.special || {}).forEach(function (k) { if (k < nu) s[k] = G.special[k]; });
    $$(".sp", f).forEach(function (r) { var a = $("[data-eerste]", r).value, z = $("[data-laatste]", r).value, x = $("[data-van]", r).value ? [$("[data-van]", r).value, $("[data-tot]", r).value] : null; if (!a) return; if (!z || z < a) z = a; for (var d = a, i = 0; d <= z && i < 62; d = S.plus(d, 1), i++) s[d] = x; });
    return s;
  }
  function regels(t) { return t.split("\n").map(function (x) { return x.trim(); }).filter(Boolean); }
  function metUitleg(x) { var i = x.indexOf(":"); return i < 0 ? [x, ""] : [x.slice(0, i).trim(), x.slice(i + 1).trim()]; }
  var LIJST = {
    uren: ["Uren van een gewone week", "Vink een dag uit als jullie dan dicht zijn.", function () { return [1, 2, 3, 4, 5, 6, 0].map(function (i) { return '<div class="uurrij" data-d="' + i + '"><label><input type="checkbox"' + (G.hours[i] ? " checked" : "") + ">" + DG[i] + "</label>" + urenVak(G.hours[i]) + "</div>"; }).join(""); }, function (f) { var h = {}; $$(".uurrij", f).forEach(function (r) { h[r.dataset.d] = $("input", r).checked ? [$("[data-van]", r).value, $("[data-tot]", r).value] : null; }); if (Object.keys(h).some(function (d) { return h[d] && h[d][0] >= h[d][1]; })) throw "Het sluitingsuur moet na het openingsuur komen."; G.hours = Array.isArray(G.hours) ? [0, 1, 2, 3, 4, 5, 6].map(function (i) { return h[i]; }) : h; }],
    anders: ["Vakantie en andere uren", "Voor een feestdag, vakantie of een dag vroeger dicht. Met het kruisje haal je een dag weer weg.", function () { return '<div class="sp-lijst" data-splijst>' + spLijst(G.special) + '</div><button type="button" class="link" data-spbij>Dag of vakantie toevoegen</button>'; }, function (f) { var s = spLees(f); if (Object.keys(s).some(function (d) { return s[d] && s[d][0] >= s[d][1]; })) throw "Het sluitingsuur moet na het openingsuur komen."; G.special = s; }],
    kaart: ["De kaart", "Elke regel is een gerecht. Uitleg zet je achter een dubbelpunt: Ciabatta kip: gesmolten kaas en paprika. Een gerecht weg? Wis de regel.", function (cat) {
      return G.menu.map(function (m, i) {
        var v = m.groups ? m.groups.map(function (x, j) { return "<h3>" + esc(x[0]) + '</h3><textarea data-g="' + j + '" aria-label="' + esc(x[0]) + '">' + esc(x[1].join("\n")) + "</textarea>"; }).join("") : m.drinks ? m.drinks.map(function (x, j) { return "<h3>" + esc(x.word) + '</h3><textarea data-g="' + j + '" aria-label="' + esc(x.word) + '">' + esc(x.list.join("\n")) + "</textarea>"; }).join("") : '<textarea data-items aria-label="' + esc(m.name) + '">' + esc(m.items.map(function (x) { return x[0] + (x[1] ? ": " + x[1] : ""); }).join("\n")) + "</textarea>";
        return '<details class="kaartdeel" data-m="' + i + '"' + (m.id === cat ? " open" : "") + "><summary>" + esc(m.name) + (m.when ? ", " + esc(m.when) : "") + '</summary><div class="dranklijst">' + v + "</div></details>";
      }).join("");
    }, function (f) { var voor = lijsten(G.menu); G.menu = G.menu.map(function (m, i) { var n = kloon(m), d = $('[data-m="' + i + '"]', f); if (n.groups) n.groups.forEach(function (x, j) { x[1] = regels($('[data-g="' + j + '"]', d).value); }); else if (n.drinks) n.drinks.forEach(function (x, j) { x.list = regels($('[data-g="' + j + '"]', d).value); }); else n.items = regels($("[data-items]", d).value).map(metUitleg); return n; }); lijsten(G.menu).forEach(function (l, i) { if (voor[i] && l.length === voor[i].length) l.forEach(function (n, j) { hernoem(voor[i][j], n); }); }); if (G.extra) { var op = gerechten(G.menu); Object.keys(G.extra).forEach(function (n) { if (op.indexOf(n) < 0) delete G.extra[n]; }); } }],
    prijzen: ["Prijzen en allergenen", "Vul in wat je wil tonen. Laat je iets leeg, dan staat er ook niets op de site.", function () {
      var al = {};
      return '<label class="veld pz-zoek"><span>Zoek een gerecht</span><input type="search" data-pzzoek autocomplete="off"></label>' + G.menu.map(function (m, i) {
        return '<details class="kaartdeel" data-pzdeel' + (i ? "" : " open") + "><summary>" + esc(m.name) + '</summary><div class="pz-lijst">' + gerechten([m]).map(function (n) {
          if (al[n]) return ""; al[n] = 1; var x = (G.extra || {})[n] || {}, a = x.al || [];
          return '<div class="pz" data-pz="' + esc(n) + '"><b>' + esc(n) + '</b><label class="pz-prijs"><span>Prijs in euro</span><input inputmode="decimal" maxlength="6" pattern="\\s*[0-9]{1,3}([.,][0-9]{2})?\\s*" title="Bijvoorbeeld 8,50" placeholder="leeg" value="' + esc(x.prijs || "") + '"></label><label class="pz-veg"><span>Soort</span><select><option value="">gewoon</option><option value="veggie"' + (x.veg === "veggie" ? " selected" : "") + '>vegetarisch</option><option value="vegan"' + (x.veg === "vegan" ? " selected" : "") + '>vegan</option></select></label><details class="pz-al"><summary>Allergenen: <i>' + (a.length ? esc(a.join(", ")) : "niets ingevuld") + "</i></summary><div>" + ALG.map(function (g) { return '<label class="vink"><input type="checkbox" value="' + g[0] + '"' + (a.indexOf(g[0]) >= 0 ? " checked" : "") + "><span>" + g[1] + "</span></label>"; }).join("") + "</div></details></div>";
        }).join("") + "</div></details>";
      }).join("") + '<p class="kleintjes">De zaak is zelf verantwoordelijk dat de allergenen kloppen. Onder de kaart staat altijd dat een gast het best even vraagt.</p>';
    }, function (f) { var u = {}; $$("[data-pz]", f).forEach(function (r) { var x = {}, p = $(".pz-prijs input", r).value.trim().replace(".", ","), v = $("select", r).value, a = $$(".pz-al input:checked", r).map(function (i) { return i.value; }); if (p) x.prijs = p; if (v) x.veg = v; if (a.length) x.al = a; if (Object.keys(x).length) u[r.dataset.pz] = x; }); if (Object.keys(u).length || G.extra) G.extra = u; }],
    vragen: ["Vragen van gasten", "Mensen vragen dit aan Google en aan ChatGPT. Wat je hier antwoordt, staat op de infopagina. Laat leeg wat je niet wil zeggen.", function () { return VRG.map(function (v) { return '<label class="veld"><span>' + v[1] + '</span><textarea name="' + v[0] + '" rows="2" maxlength="240">' + esc((G.antwoorden || {})[v[0]] || "") + "</textarea></label>"; }).join(""); }, function (f) { var u = {}; VRG.forEach(function (v) { var t = f.elements[v[0]].value.trim(); if (t) u[v[0]] = t; }); if (Object.keys(u).length || G.antwoorden) G.antwoorden = u; }],
    engels: ["Engelse teksten", "Gasten kunnen rechtsboven Engels kiezen. Alles van het begin is al vertaald. Pas je iets aan of komt er iets bij, zet dan hier het Engels. Zonder Engels staat er gewoon het Nederlands.", function () {
      var o = [], k = [], hr = G.engels || {}; teksten().forEach(function (t) { if (Object.prototype.hasOwnProperty.call(hr, t)) k.push(t); else if (!heeftEn(t)) o.push(t); });
      function rij(t) { return '<label class="veld"><span>' + esc(kort(t)) + "</span>" + (t.length > 60 ? '<textarea rows="3" maxlength="1200" data-en="' + esc(t) + '">' + esc(hr[t] || "") + "</textarea>" : '<input maxlength="1200" data-en="' + esc(t) + '" value="' + esc(hr[t] || "") + '">') + "</label>"; }
      return (o.length ? "<h3>Nog geen Engels</h3>" + o.map(rij).join("") : '<p class="niets">Alles staat in het Engels.</p>') + (k.length ? "<h3>Door jullie vertaald</h3>" + k.map(rij).join("") : "");
    }, function (f) { var u = {}; $$("[data-en]", f).forEach(function (i) { var t = i.value.trim(); if (t) u[i.dataset.en] = t; }); if (Object.keys(u).length || G.engels) G.engels = u; }],
    handig: ["Handig om te weten", "De korte regels onderaan de startpagina. Links de titel, rechts de uitleg.", function () { return '<div data-regels>' + G.rules.map(function (r) { return '<div class="duo"><label class="veld"><span>Titel</span><input maxlength="60" required value="' + esc(r[0]) + '"></label><label class="veld"><span>Uitleg</span><input maxlength="240" value="' + esc(r[1]) + '"></label></div>'; }).join("") + "</div>"; }, function (f) { G.rules = $$(".duo", f).map(function (r) { return $$("input", r).map(function (i) { return i.value.trim(); }); }); }]
  };
  function lijst(k, cat) {
    if (api) api.stop(); var x = LIJST[k], v = S.venster('<h2 class="vens-t">' + x[0] + '</h2><p class="vens-p">' + x[1] + '</p><form class="sb-lijst">' + x[2](cat) + '<div class="bh-knoppen"><button class="btn btn-klei">Klaar</button><button type="button" class="btn btn-line" data-nee>Laat zo</button></div><p class="kleintjes">Je ziet het eerst in de kopie. Het staat pas online als je publiceert.</p></form>', "sb-breed"), f = $("form", v);
    f.addEventListener("click", function (e) {
      if (e.target.closest("[data-nee]")) v.close();
      if (e.target.closest("[data-spbij]")) { var lg = $("[data-spleeg]", f); if (lg) lg.remove(); var m = S.plus(B.ik().vandaag, 1); $("[data-splijst]", f).insertAdjacentHTML("beforeend", spRij(m, m, null)); $("[data-splijst] .sp:last-child [data-eerste]", f).focus(); }
      var w = e.target.closest("[data-spweg]"); if (w) { w.closest(".sp").remove(); if (!$(".sp", f)) $("[data-splijst]", f).innerHTML = spLijst({}); }
    });
    f.addEventListener("input", function (e) { if (!e.target.matches("[data-pzzoek]")) return; var q = e.target.value.trim().toLowerCase(); $$("[data-pz]", f).forEach(function (r) { r.hidden = q && r.dataset.pz.toLowerCase().indexOf(q) < 0; }); $$("[data-pzdeel]", f).forEach(function (d) { var n = $$("[data-pz]:not([hidden])", d).length; d.hidden = q && !n; if (q) d.open = !!n; }); });
    /* een fout veld zit soms in een dichtgeklapt deel: klap het eerst open */
    f.addEventListener("invalid", function (e) { for (var d = e.target.closest("details"); d; d = d.parentNode.closest("details")) d.open = true; }, true);
    f.addEventListener("change", function (e) {
      if (e.target.closest(".pz-prijs")) e.target.value = e.target.value.replace(/€|\s/g, "").replace(".", ",").replace(/^(\d+,\d)$/, "$10");
      if (e.target.closest(".pz-al")) { var pa = e.target.closest(".pz-al"); $("i", pa).textContent = $$("input:checked", pa).map(function (i) { return i.value; }).join(", ") || "niets ingevuld"; }
      var t = e.target, r = t.closest(".uurrij[data-d]"); if (r && t.type === "checkbox") { $$("select,.toe-tekst", r).forEach(function (y) { y.remove(); }); r.insertAdjacentHTML("beforeend", urenVak(t.checked ? ["09:00", "16:00"] : null)); }
      if (t.matches(".sp [data-van]")) $("[data-tot]", t.closest(".sp")).parentNode.classList.toggle("uit", !t.value);
      if (t.matches(".sp [data-eerste]")) { var z = $("[data-laatste]", t.closest(".sp")); if (!z.value || z.value < t.value) z.value = t.value; }
    });
    f.addEventListener("submit", function (e) {
      e.preventDefault(); var voor = JSON.stringify([W, G]), g = kloon(G); try { x[3](f); } catch (fout) { G = g; S.meld(typeof fout === "string" ? fout : "Daar klopt iets niet.", true); return; }
      v.close(); if (JSON.stringify([W, G]) === voor) return; stapel.push(voor); laatst = null; stand();
      /* laat meteen zien waar het staat */
      if (k === "vragen" || k === "engels") { S.meld(k === "vragen" ? "Klaar. Publiceer, dan staat het op de infopagina." : "Klaar. Publiceer, dan lezen gasten het in het Engels."); return; } var p = api && api.plek() || {}; if (pagina !== "index.html") { pagina = "index.html"; p = {}; knoppen(); } if (cat) p.tab = cat; laad(p); S.meld("Klaar. Kijk even in de kopie of het klopt.");
    });
  }

  function knoppen() { $$("[data-sb-pag]").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.sbPag === pagina); }); $$("[data-sb-maat]").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.sbMaat === maat); }); }
  function tik(e) {
    var b = e.target.closest("button"); if (!b) return;
    if (b.dataset.sbPag) { if (api) api.stop(); pagina = b.dataset.sbPag; knoppen(); laad({ y: 0 }); }
    else if (b.dataset.sbMaat) { if (api) api.stop(); maat = b.dataset.sbMaat; knoppen(); maten(); }
    else if (b.dataset.sbLijst) lijst(b.dataset.sbLijst);
    else if (b.matches("[data-sb-terug]")) terug(); else if (b.matches("[data-sb-pub]")) publiceer();
    else if (b.dataset.sbZet) { var v = D.versies.filter(function (x) { return x.nr === +b.dataset.sbZet; })[0]; vraag("Deze versie terug online?", "De echte website ziet er dan weer uit " + (v.door ? "zoals op " + wanneer(v.gemaakt) : "zoals in het begin") + "." + (vuil() ? " Wat je nu aanpaste en nog niet publiceerde, ben je kwijt." : "") + " Je kan daarna altijd weer terug.", "", "Ja, zet terug", function () { zet({ naar: v.nr }); }); }
  }
  return { toon: toon, weg: weg };
};
