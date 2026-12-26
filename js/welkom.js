/* Na het scannen: een film van twaalf seconden die toont wat inloggen opbrengt. Eén plant, de camera klimt mee omhoog. */
(function () {
  "use strict";
  var S = window.STEK_SYS, film = document.querySelector("[data-film]"), reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(s) { return document.querySelector(s); }
  var KEER = ["Vandaag", "Tweede keer", "Derde keer", "Vierde keer", "Vijfde keer", "Zesde keer", "Zevende keer", "Achtste keer", "Negende keer", "Tiende keer"];
  function klem(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function inuit(v) { return v < .5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; }

  S.roep("/api/ik").then(function () { location.replace("mijn.html"); }, function () { return S.roep("/api/zaak").then(begin); }).catch(S.fout);

  function begin(z) {
    var st = z.reis.stappen.slice(0, 8), P = window.STEK_PLANT(st), B = P.bladen, giften = [];
    $("[data-plant]").appendChild(P.svg);
    st.forEach(function (s, i) { if (s) giften.push(i); });
    /* de scènes volgen de instellingen van de eigenaar */
    var sc = [{ s: 0, groei: 0, t: 1.9, tekst: ["Dag", "Fijn dat je er bent", "Blijf je nog eens terugkomen? Dan groeit er iets."], vak: { x: 200, y: P.H - 190, b: 300 } }];
    function gift(i) { var b = B[i]; return { x: b.mx, y: b.my, b: 330 }; }
    giften.slice(0, 2).forEach(function (i, n) { sc.push({ s: n + 1, groei: i + 1, t: 3, tekst: [KEER[i], st[i].titel, st[i].uitleg || ""], vak: gift(i) }); });
    if (giften.length > 2) { var g3 = giften[2], leeg = giften[2] - giften[1] > 1; sc.push({ s: 3, groei: g3 + 1, t: 3.2, tekst: [KEER[g3], st[g3].titel, leeg ? "De " + KEER[g3 - 1].toLowerCase() + " gewoon een blad erbij" : st[g3].uitleg || ""], vak: gift(g3) }); }
    sc.push({ s: 4, groei: st.length, t: 4.2, tekst: ["En zo verder", "Je stekje groeit mee", "Elk bezoek een blad, en soms iets van ons"], vak: null });

    $("[data-tekst]").innerHTML = sc.map(function (x) { return "<div><small>" + S.esc(x.tekst[0]) + "</small><b>" + S.esc(x.tekst[1]) + "</b><em>" + S.esc(x.tekst[2]) + "</em></div>"; }).join("");
    $("[data-segm]").innerHTML = sc.map(function (x, i) { return '<button type="button" aria-label="' + S.esc(x.tekst[1]) + '" data-naar="' + i + '"><i></i></button>'; }).join("");
    $("[data-lijst]").innerHTML = st.map(function (s, i) { return '<li class="' + (s ? "" : "leeg") + '"><span>' + (i ? "Bezoek " + (i + 1) : "Vandaag") + "</span><b>" + (s ? S.esc(s.titel) + (s.uitleg ? "<small>" + S.esc(s.uitleg) + "</small>" : "") : "Een blad erbij") + "</b></li>"; }).join("");
    $("[data-regel]").textContent = z.reis.regel + " Daarna begint het opnieuw vanaf bezoek " + z.reis.herbegin + ".";
    if (!z.reis.stappen[0] || z.reis.stappen[0].soort !== "korting") document.title = "Welkom";

    var teksten = document.querySelectorAll("[data-tekst] > div"), segm = document.querySelectorAll("[data-segm] i"), start = [], som = 0;
    sc.forEach(function (x) { start.push(som); som += x.t; });
    var nu = 0, vorig = 0, loopt = !reduce, scene = -1, echt = 0, W = 1, H = 1, pan = 210, tekstOnder = 280;
    function meet() { var bk = document.getElementById("demo"); film.style.setProperty("--demo", (bk ? bk.offsetHeight : 0) + "px"); W = film.clientWidth; H = film.clientHeight; var p = $("[data-paneel]"); pan = H - p.offsetTop; tekstOnder = $("[data-tekst]").offsetTop + Math.max.apply(null, [].map.call(teksten, function (d) { return d.offsetHeight; })); }
    function kader(x) {
      /* waar de camera staat: het blad in het vrije stuk tussen de tekst en de knop. Wat al gegroeid is, zakt achter de knop weg */
      var boven = tekstOnder + 6, vrij = H - boven - pan;
      if (!x.vak) { var sch = Math.max(vrij / 620, vrij * 1.04 / (P.H - P.boven)), b = W / sch; return { x: 205 - b / 2, y: P.boven - (boven + 34) / sch, b: b }; }
      var s = Math.min(Math.min(W, 640) / x.vak.b, vrij / (x.s ? 285 : 340)); return { x: x.vak.x - W / s / 2, y: x.vak.y - (boven + vrij * (x.s ? .5 : .52)) / s, b: W / s };
    }
    function teken(t) {
      var i = sc.length - 1; while (i > 0 && t < start[i]) i--;
      var v = t - start[i], a = kader(sc[Math.max(0, i - 1)]), z_ = kader(sc[i]), e = i ? inuit(klem(v / 1.35)) : 1;
      var b = a.b * Math.pow(z_.b / a.b, e), x = a.x + a.b / 2 + (z_.x + z_.b / 2 - a.x - a.b / 2) * e - b / 2, y = a.y + (z_.y - a.y) * e;
      P.vak(x, y, b, b * H / W);
      var van = i ? sc[i - 1].groei : 0, tot = sc[i].groei, duur = i === sc.length - 1 ? 2.6 : 1.5;
      P.zet(van + (tot - van) * (i ? klem((v - .15) / duur) : 0), echt);
      if (i !== scene) { scene = i; film.dataset.s = sc[i].s; teksten.forEach(function (d, k) { d.classList.toggle("aan", k === i); }); }
      segm.forEach(function (d, k) { d.style.setProperty("--v", k < i ? 1 : k > i ? 0 : klem(v / sc[i].t)); });
    }
    function beeld(ms) {
      var dt = Math.min(.05, (ms - vorig) / 1000 || 0); vorig = ms;
      if (loopt) { nu += dt; echt += dt; if (nu > som + 1.5) nu = som + 1.5; }
      teken(Math.min(nu, som - .001));
      if (!reduce) requestAnimationFrame(beeld);
    }
    var stop = $("[data-stop]"), P_ = '<svg viewBox="0 0 16 16" fill="currentColor"><path d="M3 2h3.6v12H3zM9.4 2H13v12H9.4z"/></svg>', S_ = '<svg viewBox="0 0 16 16" fill="currentColor"><path d="M4 2l10 6-10 6z"/></svg>';
    function knop() { stop.innerHTML = loopt ? P_ : S_; stop.setAttribute("aria-label", loopt ? "Pauze" : "Speel af"); }
    function naar(i) { nu = start[Math.max(0, Math.min(sc.length - 1, i))] + (reduce ? 2.9 : 0); if (reduce) teken(nu); }
    stop.addEventListener("click", function () { if (nu >= som) nu = 0; loopt = !loopt; knop(); });
    $("[data-segm]").addEventListener("click", function (e) { var b = e.target.closest("[data-naar]"); if (b) naar(+b.dataset.naar); });
    $("[data-plant]").addEventListener("click", function (e) { var r = film.getBoundingClientRect(); naar(scene + (e.clientX - r.left < r.width * .3 ? -1 : 1)); });
    document.addEventListener("keydown", function (e) { if (e.key === "ArrowRight") naar(scene + 1); if (e.key === "ArrowLeft") naar(scene - 1); });
    document.addEventListener("visibilitychange", function () { vorig = performance.now(); });
    window.addEventListener("resize", function () { meet(); teken(Math.min(nu, som - .001)); });
    meet(); knop(); if (reduce) { stop.hidden = true; nu = som - .01; }
    window.STEK_FILM = { zet: function (t) { loopt = false; nu = t; echt = t; teken(t); }, som: som, start: start };
    requestAnimationFrame(beeld); if (document.fonts) document.fonts.ready.then(meet);
  }
})();
