/* Algemeen: demobalk, links, het menu dat wegschuift, uren met feestdagen, bladschaduw, regels, binnenkomen bij het scrollen. */
(function () {
  "use strict";
  var D = window.STEK;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var DAYS = ["zondag", "maandag", "dinsdag", "woensdag", "donderdag", "vrijdag", "zaterdag"];
  var MONTHS = ["jan", "feb", "mrt", "apr", "mei", "jun", "jul", "aug", "sep", "okt", "nov", "dec"];
  function $(s, el) { return (el || document).querySelector(s); }
  function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function ss(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  var demo = $("#demo");
  if (demo) {
    if (ss("stek-demo") === "x") demo.remove();
    $$("[data-close-demo]").forEach(function (b) { b.addEventListener("click", function () { demo.remove(); ss("stek-demo", "x"); }); });
  }
  function naar(s, url) { $$(s).forEach(function (a) { a.href = url; if (/^https?:/.test(url)) { a.target = "_blank"; a.rel = "noopener"; } }); }
  naar("[data-booking]", D.booking); naar("[data-gift]", D.giftcards);
  $$("[data-maps]").forEach(function (a) { a.href = D.maps; });
  $$("[data-tel]").forEach(function (a) { a.href = "tel:" + D.phoneIntl; });
  $$("[data-mail]").forEach(function (a) { a.href = "mailto:" + D.email; });
  $$("[data-ig]").forEach(function (a) { a.href = D.instagram; });
  $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  var nav = $("#nav");
  /* naar beneden scrollen: het menu schuift weg. Naar boven: het komt terug */
  if (nav) {
    var vorigeY = window.scrollY;
    var onScroll = function () {
      var y = Math.max(0, window.scrollY); nav.classList.toggle("scrolled", y > 20);
      if (y < 90) nav.classList.remove("weg"); else if (Math.abs(y - vorigeY) > 5) nav.classList.toggle("weg", y > vorigeY); else return;
      vorigeY = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  }

  /* ---------- Uren ---------- */
  function iso(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function mins(h) { var p = h.split(":"); return +p[0] * 60 + +p[1]; }
  function hoursOn(d) { var k = iso(d); if (D.special && Object.prototype.hasOwnProperty.call(D.special, k)) return D.special[k]; return D.hours[d.getDay()]; }
  function isSpecial(d) { var k = iso(d); if (!D.special || !Object.prototype.hasOwnProperty.call(D.special, k)) return false; var a = D.special[k], b = D.hours[d.getDay()]; return JSON.stringify(a) !== JSON.stringify(b); }
  function day(n) { var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d; }
  window.STEK_H = { hoursOn: hoursOn, iso: iso, mins: mins, DAYS: DAYS };

  function status(now) {
    var h = hoursOn(now), m = now.getHours() * 60 + now.getMinutes();
    if (h && m >= mins(h[0]) && m < mins(h[1])) return { open: true, text: "Nu open tot " + h[1] + (isSpecial(now) ? " (" + D.specialLabel.toLowerCase() + ")" : "") };
    for (var i = 0; i < 30; i++) {
      var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, 12), hh = hoursOn(d);
      if (!hh || (i === 0 && m >= mins(hh[0]))) continue;
      return { open: false, text: "Gesloten, open " + (i === 0 ? "vandaag" : i === 1 ? "morgen" : DAYS[d.getDay()]) + " om " + hh[0] };
    }
    return { open: false, text: "Gesloten" };
  }
  function paint() {
    var now = new Date(), s = status(now);
    var pill = $("[data-status]");
    if (pill) { pill.classList.toggle("closed", !s.open); $("[data-status-text]", pill).textContent = s.text; }
  }
  var wk = $("[data-week]");
  if (wk) {
    var td = new Date().getDay();
    /* de steel loopt van het uur van openen tot het uur van sluiten, op dezelfde schaal voor elke dag */
    var alle = [0, 1, 2, 3, 4, 5, 6].map(function (d) { return D.hours[d]; }).filter(Boolean), van = Math.min.apply(null, alle.map(function (h) { return mins(h[0]); })), tot = Math.max.apply(null, alle.map(function (h) { return mins(h[1]); }));
    wk.innerHTML = [1, 2, 3, 4, 5, 6, 0].map(function (d, k) {
      var h = D.hours[d], st = h ? ' style="--van:' + ((mins(h[0]) - van) / (tot - van) * 88).toFixed(1) + "%;--lang:" + ((mins(h[1]) - mins(h[0])) / (tot - van) * 88).toFixed(1) + '%"' : "";
      return '<tr class="' + (d === td ? "now" : "") + '" style="--k:' + k + '"><td>' + cap(DAYS[d]) + '</td><td class="wk-s" aria-hidden="true">' + (h ? "<i" + st + "></i><svg" + st + '><use href="#i-leaf"/></svg>' : "") + "</td><td>" + (h ? h[0] + " tot " + h[1] : "gesloten") + "</td></tr>";
    }).join("");
  }
  var dl = $("[data-days]");
  if (dl) {
    var rows = [];
    for (var i = 0; i < 10; i++) {
      var d = day(i), h = hoursOn(d), sp = isSpecial(d);
      var label = i === 0 ? "Vandaag" : i === 1 ? "Morgen" : cap(DAYS[d.getDay()]);
      rows.push('<li class="' + (sp ? "sp " : "") + (h ? "" : "off ") + (i === 0 ? "first" : "") + '" style="--k:' + i + '"><i></i><span>' + label + " " + d.getDate() + " " + MONTHS[d.getMonth()] + "</span><b>" + (h ? h[0] + " tot " + h[1] : "gesloten") + "</b></li>");
    }
    dl.innerHTML = rows.join("");
  }
  paint(); setInterval(paint, 60000);

  /* Gewone week in één zin, voor de gsm */
  var nm = $("[data-normaal]");
  if (nm) {
    var openDays = [1, 2, 3, 4, 5, 6, 0].filter(function (d) { return D.hours[d]; });
    var same = openDays.every(function (d) { return D.hours[d].join() === D.hours[openDays[0]].join(); });
    if (same) nm.textContent = " Normaal: " + DAYS[openDays[0]] + " tot " + DAYS[openDays[openDays.length - 1]] + " van " + D.hours[openDays[0]][0] + " tot " + D.hours[openDays[0]][1] + ".";
  }

  /* ---------- Handig om te weten ---------- */
  var rl = $("[data-rules]");
  if (rl) {
    /* vier echte foto's van de zaak: de deur, een tafel binnen, het terras en de bar */
    var RAAM = [["boog-deur.jpg", "De deur van Stek, met licht binnen"], ["boog-tafel.jpg", "Houten tafels en stoelen binnen bij Stek"], ["boog-terras.jpg", "Oranje stoelen op het terras van Stek"], ["boog-bar.jpg", "De bar van Stek achter het raam"]];
    rl.innerHTML = D.rules.map(function (r, i) {
      var f = RAAM[i % 4];
      return '<article class="boog" style="--k:' + i + '"><figure><img src="img/' + f[0] + '" alt="' + f[1] + '" loading="lazy"></figure><div><h3>' + esc(r[0]) + "</h3><p>" + esc(r[1]) + "</p></div></article>";
    }).join("");
  }

  /* Niet inzoomen op gsm (iOS negeert de viewport-regel) */
  ["gesturestart", "gesturechange"].forEach(function (n) { document.addEventListener(n, function (e) { e.preventDefault(); }, { passive: false }); });

  /* ---------- Bladschaduw ---------- */
  $$("[data-dapple]").forEach(function (box, n) {
    var seed = 11 + n * 7; function r() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
    var html = "";
    for (var i = 0; i < 18; i++) {
      var left = i % 2 === 0, x = left ? r() * 22 - 6 : 78 + r() * 22, y = r() * 70 - 8;
      html += '<svg viewBox="0 0 180 172" style="--x:' + x.toFixed(1) + "%;--y:" + y.toFixed(1) + "%;--s:" + (140 + r() * 220).toFixed(0) + "px;--o:" + (0.07 + r() * 0.08).toFixed(2) + ";--r:" + (left ? 120 + r() * 80 : 160 + r() * 80).toFixed(0) + "deg;--d:" + (6 + r() * 6).toFixed(1) + "s;--dl:-" + (r() * 6).toFixed(1) + 's"><path fill="currentColor" d="M89 5 L152.5 105 L89.5 155.5 L33 103 C46 72 64 40 89 5 Z"/></svg>';
    }
    box.innerHTML = html;
  });

  /* ---------- Binnenkomen bij het scrollen ---------- */
  var bewerkt = /[?&]bewerk\b/.test(location.search), IN = ".reveal, .foto-in, .rij, .groeit-in, .komt, [data-woord]";
  function woorden(el) {
    /* elk woord in een eigen vakje, zodat het van onder de lijn omhoog groeit. De tekst zelf blijft dezelfde */
    var n = 0;
    (function loop(o) {
      [].slice.call(o.childNodes).forEach(function (k) {
        if (k.nodeType === 1) return loop(k);
        if (k.nodeType !== 3) return;
        var f = document.createDocumentFragment();
        k.nodeValue.split(/(\s+)/).forEach(function (w) {
          if (!w) return;
          if (/^\s+$/.test(w)) return f.appendChild(document.createTextNode(" "));
          var a = document.createElement("span"), b = document.createElement("span"); a.className = "w"; b.style.setProperty("--i", n++); b.textContent = w; a.appendChild(b); f.appendChild(a);
        });
        o.replaceChild(f, k);
      });
    })(el);
  }
  $$(".rij").forEach(function (r) { [].forEach.call(r.children, function (c, i) { c.style.setProperty("--k", i); }); });
  if (!reduce && !bewerkt && "IntersectionObserver" in window) {
    $$("[data-woord]").forEach(woorden);
    var kijk = function (o) { var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, o); return io; };
    var gewoon = kijk({ threshold: .12, rootMargin: "0px 0px -7% 0px" });
    $$(IN).forEach(function (el, i) { if (el.classList.contains("reveal")) el.style.transitionDelay = (i % 4) * 90 + "ms"; if (!el.matches(".foto-in, .komt")) gewoon.observe(el); });
    /* wat nog dichtgeknipt is, telt voor de browser als onzichtbaar: dan kijken we naar het vak eromheen */
    var dicht = $$(".foto-in, .komt"), kijkDicht = function () {
      dicht = dicht.filter(function (el) { var r = el.getBoundingClientRect(), H = window.innerHeight; if (r.top < H * .88 && r.bottom > 0 && getComputedStyle(el).visibility !== "hidden") { el.classList.add("in"); return false; } return true; });
      if (!dicht.length) { window.removeEventListener("scroll", kijkDicht); window.removeEventListener("resize", kijkDicht); }
    };
    window.addEventListener("scroll", kijkDicht, { passive: true }); window.addEventListener("resize", kijkDicht); window.addEventListener("load", kijkDicht); document.addEventListener("blad-vol", kijkDicht); setTimeout(kijkDicht, 60);
  } else { $$(IN).forEach(function (el) { el.classList.add("in"); }); }

  /* ---------- Logo volgt de muis een beetje ---------- */
  var mark = $(".werk-hero .mark"), img = mark && mark.querySelector(".photo image");
  if (mark && img && !reduce && window.matchMedia("(pointer: fine)").matches) {
    var hero = $(".hero") || mark;
    hero.addEventListener("pointermove", function (e) {
      var r = mark.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      img.style.transform = "translate(" + (x * -8).toFixed(1) + "px," + (y * -8).toFixed(1) + "px) scale(1.06)";
    });
    hero.addEventListener("pointerleave", function () { img.style.transform = ""; });
  }
})();
