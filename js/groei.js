/*
  De overgang op de startpagina: van de avond aan de gevel naar de ochtend binnen.
  Terwijl je scrolt, waaien het woord, de zin, de knop en het logo weg en komen er vier golvende lagen naar boven,
  van donker hout tot het papier van "Binnen bij het hout". Elke laag heeft haar eigen vorm en blijft zacht bewegen.
  Bij "minder beweging" en tijdens het aanpassen van de site staat alles gewoon onder elkaar, met één stille golf.
*/
(function () {
  "use strict";
  var d = document.documentElement, begin = document.querySelector("[data-begin]");
  if (!begin) return;
  var held = begin.querySelector(".hero-vol"), laag = held.querySelector("[data-golf]"), nav = document.getElementById("nav"), huis = document.querySelector(".huis-grid"), sectie = huis.closest("section");
  var stil = matchMedia("(prefers-reduced-motion: reduce)").matches || /[?&]bewerk\b/.test(location.search), NS = "http://www.w3.org/2000/svg", W, H;
  function tussen(v) { return Math.max(0, Math.min(1, v)); }
  function pad(kleur) { var p = document.createElementNS(NS, "path"); p.setAttribute("fill", kleur); laag.appendChild(p); return p; }
  /* een vloeiende lijn door de punten, daaronder is alles gevuld. Alleen een top of een dal ligt plat, zo krijgt een golf nooit een trapje */
  function lijn(pt) {
    var n = pt.length, h = pt.map(function (p, i) {
      if (!i || i === n - 1) return 0; var a = (p[1] - pt[i - 1][1]) / (p[0] - pt[i - 1][0]), b = (pt[i + 1][1] - p[1]) / (pt[i + 1][0] - p[0]);
      return a * b <= 0 ? 0 : 3 * a * b / (a + b + (Math.abs(a) > Math.abs(b) ? b : a));
    }), s = "M" + pt[0][0].toFixed(1) + " " + pt[0][1].toFixed(1);
    for (var i = 1; i < n; i++) { var a = pt[i - 1], b = pt[i], m = (b[0] - a[0]) * .42; s += "C" + (a[0] + m).toFixed(1) + " " + (a[1] + m * h[i - 1]).toFixed(1) + " " + (b[0] - m).toFixed(1) + " " + (b[1] - m * h[i]).toFixed(1) + " " + b[0].toFixed(1) + " " + b[1].toFixed(1); }
    return s + "V" + (H + 60) + "H" + pt[0][0].toFixed(1) + "Z";
  }
  function maat() { var h = held.getBoundingClientRect(); W = h.width; H = h.height; laag.setAttribute("viewBox", "0 0 " + W + " " + H); }

  if (stil) {
    var kleurNav = function () { if (nav) nav.classList.toggle("vol", scrollY > held.offsetHeight * .82); }; kleurNav(); addEventListener("scroll", kleurNav, { passive: true });
    var rust = pad("var(--paper)"), leg = function () { maat(); rust.setAttribute("d", lijn([[-10, H * .955], [W * .24, H * .985], [W * .58, H * .925], [W * .86, H * .975], [W + 10, H * .94]])); };
    leg(); addEventListener("resize", leg); return;
  }
  d.classList.add("groeit");

  /* van: wanneer de laag vertrekt, tot: wanneer ze boven is, uit: hoe ver de bulten uit elkaar lopen */
  var LAGEN = [{ kleur: "#5f4231", van: 0, tot: .6, f: 5.2, s: .4, uit: .46 }, { kleur: "#a5522f", van: .1, tot: .74, f: 4.1, s: 3.5, uit: .5 }, { kleur: "#dba964", van: .23, tot: .87, f: 5.7, s: 1.9, uit: .46 }, { kleur: "#faf4ea", van: .36, tot: 1, f: 3.7, s: 5.1, uit: .42 }];
  LAGEN.forEach(function (l) { l.pad = pad(l.kleur); });
  var letters = [].slice.call(held.querySelectorAll("h1 i")), zin = held.querySelector(".hero-def"), info = held.querySelector(".hero-nu"), knop = held.querySelector(".hero-doe"), mark = held.querySelector("[data-mark]"), lijnen = [].slice.call(mark.querySelectorAll(".lines path")), beeldvak = held.querySelector(".hero-beeld");
  var top0, weg, nu = 0, bezig = false, los = false, aantal = 5;

  function meet() {
    maat(); var z = parseFloat(getComputedStyle(d).getPropertyValue("--groot")) || 1; sectie.style.setProperty("--over", (Math.min(H, sectie.getBoundingClientRect().height + H * .11) / z).toFixed(0) + "px"); /* z: op een heel breed scherm staat alles groter (css/style.css) */ weg = (begin.offsetHeight - H) * .88; top0 = begin.getBoundingClientRect().top + scrollY; aantal = W > H * 2 ? 7 : W > H ? 5 : 4;
    zet(nu = doel(), performance.now()); trek();
  }
  function doel() { return tussen((scrollY - top0) / weg); }
  function zacht(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(2 - 2 * t, 3) / 2; }

  /* hoogste en laagste punt van de laag, zo weten we wat al bedekt is */
  function golf(l, p, ms) {
    var q = tussen((p - l.van) / (l.tot - l.van)), pt = [], laagst = -1e9, som = 0;
    if (q <= 0) { l.pad.setAttribute("d", ""); return [H * 2, H * 2]; }
    for (var i = 0; i < aantal; i++) {
      var x = i / (aantal - 1), vert = (.5 + .5 * Math.sin(x * l.f + l.s)) * l.uit, t = tussen((q - vert) / (1 - l.uit)), leven = Math.sin(Math.PI * t);
      var y = H * 1.03 - H * 1.1 * zacht(t) + Math.sin(ms * .0011 + i * 1.9 + l.s) * H * .02 * leven, rand = i === 0 || i === aantal - 1;
      pt.push([rand ? (i ? W + 20 : -20) : x * W + Math.cos(ms * .0008 + i * 2.3 + l.s) * W * .018 * leven, y]); laagst = Math.max(laagst, y); som += y;
    }
    l.pad.setAttribute("d", lijn(pt)); return [laagst, som / aantal];
  }
  /* wat bovenaan stond, waait weg: elke letter op haar eigen moment, de zin wordt geveegd, het logo tekent zichzelf terug */
  function waai(p) {
    if (p > .002 && !los) { los = true; held.classList.add("los"); }
    if (!los) return;
    letters.forEach(function (e, i) { var t = tussen((p - (3 - i) * .035) / .3), z = t * t * (3 - 2 * t); e.style.translate = (z * (.1 + i * .09)).toFixed(3) + "em " + (-z * (.62 + (i % 2) * .22)).toFixed(3) + "em"; e.style.rotate = (z * (i - 1.2) * 11).toFixed(2) + "deg"; e.style.opacity = (1 - Math.pow(t, 1.6)).toFixed(3); });
    var a = tussen((p - .03) / .24), b = tussen((p - .0) / .2); a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b);
    zin.style.clipPath = "inset(-20% " + (a * 104).toFixed(1) + "% -30% -4%)"; zin.style.translate = (a * 26).toFixed(1) + "px 0";
    var c = tussen((p - .015) / .22); c = c * c * (3 - 2 * c); info.style.opacity = (1 - c).toFixed(3); info.style.translate = (-c * 40).toFixed(1) + "px 0";
    knop.style.opacity = (1 - b).toFixed(3); knop.style.scale = (1 - b * .3).toFixed(3); knop.style.translate = "0 " + (b * 34).toFixed(1) + "px"; knop.style.pointerEvents = b > .4 ? "none" : "";
    [3, 2, 1, 0].forEach(function (n, i) { var t = tussen((p - .02 - i * .055) / .2); lijnen[n].style.strokeDashoffset = (t * t * (3 - 2 * t)).toFixed(3); });
    var m = tussen(p / .42); mark.style.translate = "0 " + (-m * 7).toFixed(2) + "%"; mark.style.rotate = (m * 5).toFixed(2) + "deg";
    beeldvak.style.scale = (1 + p * .09).toFixed(4);
  }
  function zet(p, ms) {
    var r = LAGEN.map(function (l) { return golf(l, p, ms); }); waai(p);
    var was = d.classList.contains("blad-vol"), vol = p > .5 && r[3][0] < huis.getBoundingClientRect().top - held.getBoundingClientRect().top - (was ? -30 : 10);
    if (vol !== was) { d.classList.toggle("blad-vol", vol); document.dispatchEvent(new Event("blad-vol")); }
    if (nav) nav.classList.toggle("vol", r[2][1] < 60);
  }
  /* loopt de muis met stapjes, dan komen de golven toch vloeiend. Halverwege stoppen mag: ze blijven zacht deinen */
  function beeld(ms) {
    var t = doel(); nu += (t - nu) * .15; if (Math.abs(t - nu) < .0006) nu = t; zet(nu, ms);
    if (nu !== t || nu > 0 && nu < 1 && !document.hidden) requestAnimationFrame(beeld); else bezig = false;
  }
  function trek() { if (!bezig) { bezig = true; requestAnimationFrame(beeld); } }
  addEventListener("scroll", trek, { passive: true }); addEventListener("resize", meet); document.addEventListener("visibilitychange", trek);
  if (document.fonts) document.fonts.ready.then(meet);
  var demo = document.getElementById("demo"); if (demo) demo.addEventListener("click", function () { setTimeout(meet, 0); });
  meet();
})();
