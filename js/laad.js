/*
  Laadscherm: het blad uit het logo staat als stek in een glas water en schiet wortel terwijl de site laadt. Daarna gaat het blad open als een venster.
  Alleen bij het openen van de startpagina, nooit bij "minder beweging". Het scriptje in de <head> zet de klasse "laadt"
  en haalt ze na 6,5 seconden hoe dan ook weg.
*/
(function () {
  "use strict";
  var DUUR = 1700, WEG = 1000;
  var d = document.documentElement, box = document.querySelector("[data-laad]");
  if (!d.classList.contains("laadt") || !box) return;
  function $(s) { return box.querySelector(s); }
  function deel(v, a, b) { return Math.max(0, Math.min(1, (v - a) / (b - a))); }

  /* wat er echt geladen moet zijn: letters, de beelden bovenaan en de rest van de pagina */
  var taken = [], t0 = 0, vorig = 0, vol = 0;
  function taak(p) { var n = taken.push(0) - 1, ok = function () { taken[n] = 1; }; p.then(ok, ok); }
  if (document.fonts && document.fonts.ready) taak(document.fonts.ready);
  taak(new Promise(function (ok) { if (document.readyState === "complete") ok(); else window.addEventListener("load", ok); }));

  var wortels = [].slice.call(box.querySelectorAll("[data-wortel]")), steel = $("[data-steel]"), blad = $("[data-blad]"), nerf = $("[data-nerf]"), glas = $("[data-glas]"), water = $("[data-water]"), vlak = $("[data-vlak]");
  function zacht(v) { return 1 - Math.pow(1 - v, 3); }
  function lijn(e, v) { e.style.strokeDashoffset = 1 - v; e.style.opacity = v > .004 ? 1 : 0; }
  function teken(v, s) {
    lijn(glas, zacht(deel(v, 0, .3))); lijn(steel, zacht(deel(v, .08, .34)));
    var b = zacht(deel(v, .22, .52)); blad.setAttribute("transform", "translate(100 118) scale(" + b + " " + (.25 + .75 * b) + ") translate(-100 -118)"); blad.style.opacity = b > .01 ? 1 : 0;
    lijn(nerf, zacht(deel(v, .44, .62)));
    wortels.forEach(function (w, i) { lijn(w, zacht(deel(v, .4 + i * .055, .72 + i * .056))); });
    water.style.opacity = deel(v, .16, .3); water.setAttribute("transform", "translate(0 " + Math.sin(s * 3) * .7 + ")");
  }
  /* het blad wordt een opening die groter wordt tot het scherm vrij is */
  function open() {
    var W = window.innerWidth, H = window.innerHeight, r = blad.getBoundingClientRect(), k0 = r.width / 119.5, x = r.left + r.width / 2, y = r.top + r.height * .55, t = 0, svg = $(".venster");
    svg.setAttribute("viewBox", "0 0 " + W + " " + H); svg.style.display = "block"; 
    var k1 = Math.max(W, H) / 26;
    function groei(nu) {
      t = t || nu; var q = Math.min(1, (nu - t) / 880), e = q < .5 ? 4 * q * q * q : 1 - Math.pow(2 - 2 * q, 3) / 2, k = k0 * Math.pow(k1 / k0, e);
      function p(a, b) { return (x + (a - 92.75) * k).toFixed(1) + " " + (y + (b - 87.8) * k).toFixed(1); }
      vlak.setAttribute("d", "M0 0H" + W + "V" + H + "H0ZM" + p(89, 5) + "L" + p(152.5, 105) + "L" + p(89.5, 155.5) + "L" + p(33, 103) + "C" + p(46, 72) + " " + p(64, 40) + " " + p(89, 5) + "Z");
      if (q < 1 && svg.isConnected) requestAnimationFrame(groei);
    }
    /* meteen tekenen, anders ziet u een beeld lang de site zonder scherm */
    groei(performance.now()); box.classList.add("venster-open");
  }

  function beeld(nu) {
    if (!d.classList.contains("laadt")) return;
    if (!t0) t0 = vorig = nu;
    var echt = taken.reduce(function (a, b) { return a + b; }, 0) / taken.length, tijd = Math.min(1, (nu - t0) / DUUR);
    var doel = echt >= 1 ? tijd : Math.min(tijd, .2 + .6 * echt);
    vol = Math.max(vol, Math.min(doel, vol + (nu - vorig) / DUUR * 1.8)); vorig = nu;
    teken(vol, (nu - t0) / 1000);
    if (vol < 1) return requestAnimationFrame(beeld);
    d.classList.add("opent"); d.classList.remove("laadt");
    document.dispatchEvent(new Event("site-open"));
    open();
    setTimeout(function () { d.classList.remove("opent"); box.remove(); }, WEG);
  }
  requestAnimationFrame(beeld);
})();
