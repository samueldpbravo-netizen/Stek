/*
  Laadscherm van de jobpagina: drie plantlabels worden een voor een in de aarde gestoken, met wat je bij Stek kan doen erop.
  Is alles geladen, dan zakt de aarde weg en komt de pagina tevoorschijn. Klik je op een andere pagina op Werken, dan komt dezelfde aarde eerst omhoog (js/main.js).
  Daaronder: de randen tussen de stukken van deze pagina. Elke rand heeft een eigen vorm en beweegt mee met het scrollen.
*/
(function () {
  "use strict";
  var DUUR = 1500, d = document.documentElement, box = document.querySelector("[data-lw]"), NS = "http://www.w3.org/2000/svg";
  function deel(v, a, b) { return Math.max(0, Math.min(1, (v - a) / (b - a))); }
  function zacht(q) { return q < .5 ? 4 * q * q * q : 1 - Math.pow(2 - 2 * q, 3) / 2; }
  /* de aarde: links, midden en rechts op een eigen hoogte, met een ronde lijn ertussen */
  function aarde(W, H, l, m, r) { return "M-20 " + l.toFixed(1) + "C" + (W * .22).toFixed(1) + " " + l.toFixed(1) + " " + (W * .3).toFixed(1) + " " + m.toFixed(1) + " " + (W * .5).toFixed(1) + " " + m.toFixed(1) + "S" + (W * .78).toFixed(1) + " " + r.toFixed(1) + " " + (W + 20) + " " + r.toFixed(1) + "V" + (H + 80) + "H-20Z"; }

  if (box && d.classList.contains("laadtw")) {
    var W = innerWidth, H = innerHeight, vlak = box.querySelector(".lw-vlak"), pad = box.querySelector("[data-lw-vlak]"), rij = box.querySelector("[data-lw-rij]"), t0 = 0, vorig = 0, vol = 0, taken = [];
    vlak.setAttribute("viewBox", "0 0 " + W + " " + H); pad.setAttribute("d", aarde(W, H, -90, -90, -90));
    rij.innerHTML = ["zaal", "koffiebar", "keuken"].map(function (n) { return '<span class="lw-l"><i></i>' + n + "</span>"; }).join("") + '<svg class="lw-grond" viewBox="0 0 1000 200" preserveAspectRatio="none"><path d="M0 46C120 18 240 8 360 22s210 34 330 14 210-26 310 8V200H0z"/></svg>';
    var labels = [].slice.call(rij.querySelectorAll(".lw-l")), taak = function (p) { var n = taken.push(0) - 1, ok = function () { taken[n] = 1; }; p.then(ok, ok); };
    if (document.fonts && document.fonts.ready) taak(document.fonts.ready);
    taak(new Promise(function (ok) { if (document.readyState === "complete") ok(); else addEventListener("load", ok); }));
    /* een label valt, zakt in de aarde en veert nog even na */
    var val = function (el, v, i) { var q = deel(v, 0, .55), n = deel(v, .55, 1), y = -(1 - q * q) * 78; el.style.transform = "translateY(" + y.toFixed(2) + "vh) rotate(" + ((i - 1) * 3.5 + Math.sin(n * Math.PI * 3) * (1 - n) * 6 + (1 - q) * (i % 2 ? -14 : 12)).toFixed(2) + "deg)"; el.style.opacity = v > 0 ? 1 : 0; };
    var open = function () {
      var t = 0; d.classList.add("opentw"); d.classList.remove("laadtw"); document.dispatchEvent(new Event("site-open"));
      requestAnimationFrame(function zak(nu) {
        t = t || nu; var q = Math.min(1, (nu - t) / 950), y = function (a) { return -90 + (H + 190) * zacht(deel(q, a, a + .74)); }, m = y(0);
        pad.setAttribute("d", aarde(W, H, y(.16), m, y(.26))); rij.style.transform = "translateY(" + (m + 90).toFixed(1) + "px)";
        if (q < 1) requestAnimationFrame(zak); else { d.classList.remove("opentw"); box.remove(); }
      });
    };
    requestAnimationFrame(function beeld(nu) {
      if (!d.classList.contains("laadtw")) { box.remove(); document.dispatchEvent(new Event("site-open")); return; }
      if (!t0) t0 = vorig = nu; var echt = taken.reduce(function (a, b) { return a + b; }, 0) / taken.length, doel = echt >= 1 ? Math.min(1, (nu - t0) / DUUR) : Math.min((nu - t0) / DUUR, .25 + .5 * echt);
      vol = Math.max(vol, Math.min(doel, vol + (nu - vorig) / DUUR * 1.7)); vorig = nu;
      labels.forEach(function (el, i) { val(el, deel(vol, i * .23, i * .23 + .46), i); });
      if (vol < 1) requestAnimationFrame(beeld); else open();
    });
  }

  /* ---------- de randen ---------- */
  var stil = matchMedia("(prefers-reduced-motion: reduce)").matches || /[?&]bewerk\b/.test(location.search), bezig = false;
  var VORM = {
    /* onder de hero: een heuvel aarde die van links naar rechts rolt */
    heuvel: function (w, h, p) { var top = w * (.12 + .62 * p); return "M0 " + h * .92 + "C" + top * .45 + " " + h * .92 + " " + top * .6 + " " + h * .08 + " " + top + " " + h * .08 + "C" + (top + (w - top) * .42) + " " + h * .08 + " " + (top + (w - top) * .5) + " " + h * .8 + " " + w + " " + h * (.86 - .3 * p) + "V" + (h + 2) + "H0Z"; },
    /* naar het formulier: papier met een zachte golf die gaat liggen */
    laken: function (w, h, p) { var a = h * (.62 - .4 * p); return "M0 " + (h * .5 - a * .5) + "C" + w * .2 + " " + (h * .5 + a) + " " + w * .34 + " " + (h * .5 + a * .7) + " " + w * .52 + " " + h * .5 + "S" + w * .84 + " " + (h * .5 - a * .8) + " " + w + " " + (h * .5 + a * .5) + "V" + (h + 2) + "H0Z"; },
    /* onderaan: de grond komt in het midden omhoog en loopt open naar de zijkanten */
    berg: function (w, h, p) { var b = w * (.1 + .4 * p), y = h * (1 - .92 * p); return "M0 " + h + "L" + (w / 2 - b) + " " + h + "C" + (w / 2 - b * .5) + " " + h + " " + (w / 2 - b * .55) + " " + y + " " + w / 2 + " " + y + "S" + (w / 2 + b * .5) + " " + h + " " + (w / 2 + b) + " " + h + "H" + w + "V" + (h + 2) + "H0Z"; }
  };
  var randen = [].map.call(document.querySelectorAll("[data-rand]"), function (el) { var s = document.createElementNS(NS, "svg"), p = document.createElementNS(NS, "path"); s.setAttribute("class", "rand"); s.setAttribute("aria-hidden", "true"); s.setAttribute("preserveAspectRatio", "none"); s.appendChild(p); el.insertBefore(s, el.firstChild); return { el: el, s: s, p: p, v: VORM[el.dataset.rand], was: -1 }; });
  function teken() { bezig = false; randen.forEach(function (r) { var b = r.s.getBoundingClientRect(), p = stil ? .8 : zacht(deel(innerHeight * 1.02 - b.top, 0, innerHeight * .8)); if (Math.abs(p - r.was) < .001 && r.w === b.width) return; r.was = p; r.w = b.width; r.s.setAttribute("viewBox", "0 0 " + b.width + " " + b.height); r.p.setAttribute("d", r.v(b.width, b.height, p)); }); }
  function straks() { if (!bezig) { bezig = true; requestAnimationFrame(teken); } }
  addEventListener("scroll", straks, { passive: true }); addEventListener("resize", straks); teken();
})();
