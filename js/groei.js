/*
  De overgang op de startpagina: het blad uit het logo groeit terwijl je scrolt, tot het de volgende sectie is.
  Eerst een groen blad, dan een blad waar je hun tuin door ziet, dan het papier van "Binnen bij het hout".
  Bij "minder beweging" en tijdens het aanpassen van de site gebeurt er niets: dan staat alles gewoon onder elkaar.
*/
(function () {
  "use strict";
  var d = document.documentElement, begin = document.querySelector("[data-begin]");
  if (!begin) return;
  var held = begin.querySelector(".hero-vol"), foto = held.querySelector(".hero-foto"), mark = held.querySelector("[data-mark]"), licht = mark.querySelector("[data-licht]"), laag = held.querySelector("[data-uitgroei]"), nav = document.getElementById("nav");
  var stil = matchMedia("(prefers-reduced-motion: reduce)").matches || /[?&]bewerk\b/.test(location.search);

  /* In het blad van het logo zie je dezelfde foto, op dezelfde plek, maar met het licht aan */
  function lijnUit() {
    if (!foto.naturalWidth) return;
    /* staand scherm: het logo staat op de straat, daar tonen we hun terras in het blad, tenzij de eigenaar zelf een foto koos */
    var eigen = licht.getAttribute("href").indexOf("img/") !== 0, staand = !eigen && innerWidth <= 980 && innerHeight > innerWidth;
    if (!eigen) licht.setAttribute("href", staand ? "img/boog-terras.jpg" : "img/zaak-1500.webp"); licht.setAttribute("preserveAspectRatio", staand ? "xMidYMid slice" : "none");
    if (staand) { licht.setAttribute("x", 10); licht.setAttribute("y", 0); licht.setAttribute("width", 172); licht.setAttribute("height", 160); return; }
    var h = held.getBoundingClientRect(), m = mark.getBoundingClientRect(), k = m.width / 186, op = getComputedStyle(foto).objectPosition.split(" ").map(parseFloat);
    var fh = foto.offsetHeight, c = Math.max(h.width / foto.naturalWidth, fh / foto.naturalHeight), w = foto.naturalWidth * c, hh = foto.naturalHeight * c;
    licht.setAttribute("x", ((h.left + (h.width - w) * op[0] / 100 - m.left) / k - 3).toFixed(2));
    licht.setAttribute("y", ((h.top + (fh - hh) * op[1] / 100 - m.top) / k - 3).toFixed(2));
    licht.setAttribute("width", (w / k).toFixed(2)); licht.setAttribute("height", (hh / k).toFixed(2));
  }
  if (foto.complete) lijnUit(); foto.addEventListener("load", lijnUit);

  if (stil) { if (nav) nav.classList.add("vol"); window.addEventListener("resize", lijnUit); return; }
  d.classList.add("groeit");

  var NS = "http://www.w3.org/2000/svg", BLAD = "M89 5 L152.5 105 L89.5 155.5 L33 103 C46 72 64 40 89 5 Z", HART = [90, 92];
  var HOEK = [[89, 5], [152.5, 105], [89.5, 155.5], [33, 103]];
  var NERF = "M89.5 14 L89.5 154 M89.5 60 L103 44 M89.5 84 L117 58 M89.5 108 L132 76 M89.5 130 L128 106 M89.5 66 L76 52 M89.5 92 L62 70 M89.5 116 L47 90 M89.5 136 L56 115";
  var lagen = [{ kleur: "#3d4524", nerf: "#7f8c4b", start: 0, draai: -16 }, { tuin: 1, nerf: "#faf4ea", start: .11, draai: 10 }, { kleur: "#faf4ea", nerf: "#d9c39d", start: .33, draai: -5 }];
  lagen.forEach(function (l) {
    var g = l.g = document.createElementNS(NS, "g"); laag.appendChild(g);
    if (l.tuin) {
      /* een venster in de vorm van het blad: de foto staat stil, het blad groeit eroverheen */
      var knip = document.createElementNS(NS, "clipPath"), kp = document.createElementNS(NS, "path"), vak = document.createElementNS(NS, "g"); knip.id = "tuinblad"; kp.setAttribute("d", BLAD); knip.appendChild(kp); laag.insertBefore(knip, g);
      l.foto = document.createElementNS(NS, "image"); l.foto.setAttribute("preserveAspectRatio", "xMidYMid slice"); vak.setAttribute("clip-path", "url(#tuinblad)"); vak.appendChild(l.foto); laag.insertBefore(vak, g); l.vak = vak; l.knip = kp;
    }
    [[BLAD, l.kleur || "none", "none"], [NERF, "none", l.nerf]].forEach(function (x, i) {
      var p = document.createElementNS(NS, "path"); p.setAttribute("d", x[0]); p.setAttribute("fill", x[1]); p.setAttribute("stroke", x[2]); if (i) { p.setAttribute("stroke-width", ".55"); p.setAttribute("stroke-linecap", "round"); l.lijn = p; } g.appendChild(p);
    });
  });

  var W, H, pad, top0, mx, my, k0, nu = 0, bezig = false;
  /* binnen(k): ligt het hele scherm in een blad van deze grootte? */
  function binnen(k, r) {
    var c = Math.cos(-r), s = Math.sin(-r);
    return [[0, 0], [W, 0], [W, H], [0, H]].every(function (p) {
      var x = p[0] - W / 2, y = p[1] - H / 2, a = (x * c - y * s) / k + HART[0], b = (x * s + y * c) / k + HART[1];
      return HOEK.every(function (q, i) { var z = HOEK[(i + 1) % 4]; return (z[0] - q[0]) * (b - q[1]) - (z[1] - q[1]) * (a - q[0]) >= 0; });
    });
  }
  function meet() {
    var oud = scrollY, h = held.getBoundingClientRect(); W = h.width; H = h.height;
    pad = begin.offsetHeight - H; top0 = begin.getBoundingClientRect().top + oud;
    var m = mark.getBoundingClientRect(); k0 = m.width / 186; mx = m.left - h.left + (HART[0] + 3) * k0; my = m.top - h.top + (HART[1] + 3) * k0;
    laag.setAttribute("viewBox", "0 0 " + W + " " + H);
    lagen.forEach(function (l) { var a = 1, b = 200, r = l.draai * Math.PI / 180, i; for (i = 0; i < 24; i++) { var c = (a + b) / 2; if (binnen(c, r)) b = c; else a = c; } l.k1 = b * 1.03; });
    var t = lagen[1].foto, kk = Math.max(W / 1200, H / 1600), tw = 1200 * kk, th = 1600 * kk; t.setAttribute("width", tw); t.setAttribute("height", th); t.setAttribute("x", (W - tw) / 2); t.setAttribute("y", (H - th) * .72);
    lijnUit(); zet(nu = doel());
  }
  function doel() { return Math.max(0, Math.min(1, (scrollY - top0) / (pad * .86))); }
  function zet(p) {
    laag.style.visibility = p > .001 ? "visible" : "hidden";
    lagen.forEach(function (l) {
      var q = Math.max(0, Math.min(1, (p - l.start) / (1 - l.start))), e = q * q * (3 - 2 * q), f = 1 - Math.pow(1 - p, 2.2), kiem = 1 - Math.pow(1 - Math.min(1, q * 4.5), 3);
      var k = Math.max(.001, k0 * kiem * Math.pow(l.k1 / k0, e)), x = mx + (W / 2 - mx) * f, y = my + (H / 2 - my) * f;
      var tr = "translate(" + x.toFixed(1) + " " + y.toFixed(1) + ") rotate(" + (l.draai * e).toFixed(2) + ") scale(" + k.toFixed(4) + ") translate(" + -HART[0] + " " + -HART[1] + ")";
      l.g.setAttribute("transform", tr); if (l.tuin) l.knip.setAttribute("transform", tr);
      l.lijn.style.opacity = (Math.min(1, q * 5) * Math.max(0, 1 - Math.max(0, q - .62) * 4)).toFixed(3);
    });
    var was = d.classList.contains("blad-vol"), vol = p > (was ? .8 : .84);
    if (vol !== was) { d.classList.toggle("blad-vol", vol); document.dispatchEvent(new Event("blad-vol")); }
    if (nav) nav.classList.toggle("vol", p >= .5);
  }
  /* loopt de muis met stapjes, dan groeit het blad toch vloeiend */
  function beeld() { var t = doel(); nu += (t - nu) * .2; if (Math.abs(t - nu) < .0008) nu = t; zet(nu); if (nu !== t) requestAnimationFrame(beeld); else bezig = false; }
  function trek() { if (!bezig) { bezig = true; requestAnimationFrame(beeld); } }
  addEventListener("scroll", trek, { passive: true }); addEventListener("resize", meet); foto.addEventListener("load", meet);
  if (document.fonts) document.fonts.ready.then(meet);
  var demo = document.getElementById("demo"); if (demo) demo.addEventListener("click", function () { setTimeout(meet, 0); });
  meet();
  /* de tuin laadt pas als de rest er is */
  function laadTuin() { lagen[1].foto.setAttribute("href", "img/tuin.webp"); }
  if (document.readyState === "complete") laadTuin(); else addEventListener("load", laadTuin);
})();
