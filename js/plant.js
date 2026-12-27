/*
  De plant: elk bezoek een blad. Een blad heeft de vorm van het logo van Stek.
  STEK_PLANT(stappen) tekent ze, zet(groei) laat ze groeien: 2.5 = twee bladeren open en het derde half.
*/
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg", nr = 0;
  var BLAD = "M89 5 L152.5 105 L89.5 155.5 L33 103 C46 72 64 40 89 5 Z";
  var GROEN = ["#66733a", "#57632f", "#727f45", "#4e5a2a"];
  function el(n, a, ouder) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (ouder) ouder.appendChild(e); return e; }
  function klem(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function uit(v) { return 1 - Math.pow(1 - v, 3); }
  function veer(v) { if (v >= 1) return 1; var c = 1.35; return 1 + (c + 1) * Math.pow(v - 1, 3) + c * Math.pow(v - 1, 2); }

  window.STEK_PLANT = function (stappen, o) {
    o = o || {}; nr++;
    var G = o.groot || 1.42, K = o.klein || .66, svg = el("svg", { class: "plant", "aria-hidden": "true" });
    var kan = { korting: 1, drank: 1, zoet: 1, iets: 1 };
    /* plaats van elk blad langs de stengel */
    var h = 175, zij = -1, giften = 0, bladen = stappen.map(function (s, i) {
      var vorige = stappen[i - 1];
      if (i) h += (o.dicht || 1) * (s ? (vorige ? 205 : 128) : (vorige ? 196 : 104));
      if (s) { giften++; zij = giften % 2 ? -1 : 1; } else zij = giften % 2 ? 1 : (i ? -1 : 1);
      if (!s && giften % 2 === 0) zij = 1; else if (!s) zij = -1;
      return { s: s, h: h, zij: zij, k: s ? G : K };
    });
    var top = h + 40, H = top + 300;
    function sx(y) { return 200 + Math.sin(y / 150) * 13 * Math.min(1, y / 160); }
    function punt(y) { return [sx(y), H - 150 - y]; }

    var stengel = "", y; for (y = -8; y <= top; y += 6) { var p = punt(Math.max(0, y)); stengel += (stengel ? "L" : "M") + p[0].toFixed(1) + " " + (y < 0 ? p[1] - y : p[1]).toFixed(1); }
    /* glas met wortels, zoals in het laadscherm */
    var gl = el("g", { class: "pl-glas", transform: "translate(" + (200 - 101) + " " + (H - 150 - 170) + ")" }, svg);
    el("path", { class: "pl-water", d: "M60 184c10-3 18-3 27 0s18 3 27 0 17-3 26 0l-4 62c0 6-3 8-8 8H72c-5 0-8-2-8-8z" }, gl);
    ["M100 170c-3 24-14 30-17 44-1 7 0 14-3 20", "M101 172c1 26-3 36-1 52 0 5 1 8 0 12", "M101 170c5 22 14 28 18 42 2 8 1 14 5 20", "M100 172c-8 14-17 16-23 26-2 5-4 8-6 10", "M101 172c8 14 16 16 21 25 3 5 4 9 7 12"].forEach(function (d) { el("path", { class: "pl-wortel", d: d, pathLength: 1 }, gl); });
    var st = el("path", { class: "pl-stengel", d: stengel, pathLength: 1 }, svg);
    el("path", { class: "pl-rand", d: "M54 158l9 89c1 7 4 10 10 10h54c6 0 9-3 10-10l9-89" }, gl); svg.appendChild(gl);

    bladen.forEach(function (b, i) {
      var pt = punt(b.h), hoek = b.zij * (i === bladen.length - 1 ? 14 : b.s ? 36 : 52), id = "pl" + nr + "-" + i;
      b.x = pt[0]; b.y = pt[1]; b.hoek = hoek;
      var rad = hoek * Math.PI / 180, r = 78 * b.k; b.mx = b.x + Math.sin(rad) * r; b.my = b.y - Math.cos(rad) * r;
      var g = b.g = el("g", { class: "pl-blad" + (b.s ? " pl-gift" : "") }, svg);
      el("path", { class: "pl-schaduw", d: BLAD, transform: "translate(5 9)" }, g);
      var soort = b.s && kan[b.s.soort] ? b.s.soort : b.s ? "iets" : "";
      if (soort === "drank") {
        var def = el("defs", {}, g), cp = el("clipPath", { id: id }, def); el("path", { d: BLAD }, cp);
        var kl = el("g", { "clip-path": "url(#" + id + ")" }, g);
        el("rect", { width: 180, height: 172, fill: "#5f4231" }, kl);
        b.foto = el("image", { href: o.foto || "img/latte.jpg", x: -95, y: -52, width: 330, height: 212.7, preserveAspectRatio: "xMidYMid slice" }, kl);
      } else el("path", { class: "pl-vlak", d: BLAD, fill: soort === "korting" ? "#a5522f" : soort === "zoet" ? "#e9d3ae" : soort === "iets" ? "#dba964" : GROEN[i % 4] }, g);
      if (soort === "korting") {
        var m = /(\d+)/.exec(b.s.titel), t = el("text", { class: "pl-geld", x: 92, y: 106, "text-anchor": "middle" }, g);
        b.geld = m ? +m[1] : 0; b.tekst = t; b.kort = /%|procent/.test(b.s.titel) ? function (n) { return n + "%"; } : function (n) { return "€" + n; };
        t.textContent = b.kort(b.geld);
      }
      if (soort === "zoet") {
        var bun = b.bun = el("g", { class: "pl-bun" }, g), sp = "", a;
        el("circle", { cx: 91, cy: 92, r: 41, fill: "#c98a4a" }, bun); el("circle", { cx: 91, cy: 92, r: 41, fill: "none", stroke: "#9a5a28", "stroke-width": 3 }, bun);
        for (a = 0; a <= 560; a += 10) { var q = a * Math.PI / 180, ra = 3 + a / 560 * 32; sp += (a ? "L" : "M") + (91 + Math.cos(q) * ra).toFixed(1) + " " + (92 + Math.sin(q) * ra).toFixed(1); }
        el("path", { class: "pl-trek", d: sp, pathLength: 1, stroke: "#7a4119", "stroke-width": 6 }, bun);
        el("path", { class: "pl-trek pl-glazuur", d: "M60 74c8 10 13-10 20 2s9 22 16 4 12-14 14 2 12 14 14 2M66 104c8 12 12-6 19 4s8 16 15 2 13-6 18 0", pathLength: 1, stroke: "#fbf3e4", "stroke-width": 5 }, bun);
      }
      if (soort === "iets") el("path", { class: "pl-teken", d: "M62 88h56v44H62zM58 74h64v14H58zM90 74v58M90 74c-6-20-26-18-22-6 2 6 12 6 22 6 10 0 20 0 22-6 4-12-16-14-22 6z" }, g);
      if (!b.s) el("path", { class: "pl-nerf", d: "M89.5 22L89.5 155M89.5 118L122 88M89.5 98L116 72M89.5 124L56 100M89.5 104L62 80" }, g);
      else { el("path", { class: "pl-lijn", d: BLAD }, g); }
      b.open = [].slice.call(g.querySelectorAll(".pl-geld,.pl-bun,.pl-teken"));
      if (soort === "drank") b.stoom = ["M66 60c-7-9 6-14 0-24s4-13 1-20", "M88 54c-7-9 6-14 0-24s4-13 1-20", "M110 60c-7-9 6-14 0-24s4-13 1-20"].map(function (d) { return el("path", { class: "pl-stoom", d: d, pathLength: 1 }, g); });
    });

    var P = { svg: svg, bladen: bladen, H: H, basis: { x: 200, y: H - 70 }, boven: H - 150 - top - 120 };
    var laatst = "";
    P.zet = function (groei, t) {
      t = t || 0;
      var n = bladen.length, i = Math.max(0, Math.min(n, groei)), k = Math.floor(i), f = i - k;
      var a = k === 0 ? 60 : bladen[k - 1].h + 14, z = k >= n ? top : bladen[k].h + 14, hoogte = k >= n ? top : a + (z - a) * uit(klem(f * 1.7));
      st.style.strokeDashoffset = (1 - (hoogte + 8) / (top + 8)).toFixed(4);
      bladen.forEach(function (b, j) {
        var v = klem((groei - j - .28) / .72), s = veer(v) * b.k, wieg = Math.sin(t * 1.1 + j * 1.7) * 1.6;
        b.v = v; b.g.style.visibility = v > .002 ? "visible" : "hidden";
        if (v <= .002) return;
        var draai = b.hoek * (.25 + .75 * uit(v)) + wieg;
        b.g.setAttribute("transform", "translate(" + b.x.toFixed(1) + " " + b.y.toFixed(1) + ") rotate(" + draai.toFixed(2) + ") scale(" + s.toFixed(4) + ") translate(-89.5 -157)");
        /* wat in het blad staat, blijft recht staan */
        b.open.forEach(function (e) { e.setAttribute("transform", "rotate(" + (-draai).toFixed(2) + " 91 92)"); });
        if (b.foto) b.foto.setAttribute("transform", "rotate(" + (-draai).toFixed(2) + " 91 92) translate(91 92) scale(" + (1.5 - .5 * uit(v)).toFixed(3) + ") translate(-91 -92)");
        if (b.tekst) { var w = b.kort(Math.round(b.geld * uit(klem(v * 1.15)))); if (b.tekst.textContent !== w) b.tekst.textContent = w; }
        if (b.bun) b.bun.style.setProperty("--trek", klem((v - .3) / .7));
        if (b.stoom) b.stoom.forEach(function (e, q) { var c = (t * .35 + q * .3) % 1; e.setAttribute("transform", "rotate(" + (-draai).toFixed(2) + " 91 92)"); e.style.strokeDashoffset = (1 - c * 1.6).toFixed(3); e.style.opacity = v < 1 ? 0 : (Math.sin(c * Math.PI) * .75).toFixed(2); });
      });
    };
    /* nog niet gekomen bezoeken als dunne omtrek, voor de kaart van de klant */
    P.omtrek = function (vanaf) {
      bladen.forEach(function (b, j) {
        if (j < vanaf) return;
        var g = el("g", { class: "pl-later" + (j === vanaf ? " pl-volgend" : ""), transform: "translate(" + b.x.toFixed(1) + " " + b.y.toFixed(1) + ") rotate(" + b.hoek + ") scale(" + b.k + ") translate(-89.5 -157)" });
        el("path", { d: BLAD }, g); svg.insertBefore(g, bladen[0].g); b.later = g;
      });
      el("path", { class: "pl-stengel pl-later-stengel", d: stengel }, svg); svg.insertBefore(svg.lastChild, st);
    };
    P.vak = function (x, y, w, hh) { if (!(w > 0 && hh > 0)) return; var s = x.toFixed(1) + " " + y.toFixed(1) + " " + w.toFixed(1) + " " + hh.toFixed(1); if (s !== laatst) { svg.setAttribute("viewBox", s); laatst = s; } };
    P.heel = function (marge) { P.vak(10 - (marge || 0), P.boven, 380 + 2 * (marge || 0), H - P.boven); };
    P.zet(0); return P;
  };
})();
