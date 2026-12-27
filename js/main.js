/* Staat er een nieuwe versie online? Dan ververst de pagina zichzelf, ook in een tabblad dat open bleef. Nooit terwijl iemand iets aan het invullen is. */
(function () {
  "use strict";
  var ik = ((document.currentScript && document.currentScript.src) || "").split("?v=")[1] || "", geraakt = false, getypt = false;
  window.STEK_V = ik ? "?v=" + ik : "";
  if (!ik || window.top !== window || !window.fetch) return;
  ["pointerdown", "keydown"].forEach(function (n) { addEventListener(n, function () { geraakt = true; }, true); });
  addEventListener("input", function () { getypt = true; }, true);
  function druk() {
    if (window.STEK_VUIL && window.STEK_VUIL()) return true;
    if (geraakt && document.querySelector("dialog[open]")) return true;
    return getypt && [].some.call(document.querySelectorAll("input,textarea"), function (x) { return /checkbox|radio/.test(x.type) ? x.checked !== x.defaultChecked : x.value !== x.defaultValue; });
  }
  function kijk() {
    if (document.hidden) return;
    fetch("versie.txt?" + Date.now(), { cache: "no-store" }).then(function (a) { return a.ok ? a.text() : ""; }).then(function (t) {
      t = t.trim(); if (!/^[0-9a-f]{8}$/.test(t) || t === ik || druk()) return;
      var al = (sessionStorage.getItem("stek-v") || "").split("|"); if (al[0] === t && Date.now() - al[1] < 6e4) return;
      sessionStorage.setItem("stek-v", t + "|" + Date.now()); location.reload();
    }).catch(function () { /* geen verbinding: volgende keer */ });
  }
  kijk(); setInterval(kijk, 9e5);
  document.addEventListener("visibilitychange", kijk); addEventListener("focus", kijk); addEventListener("pageshow", function (e) { if (e.persisted) kijk(); });
})();

/* Algemeen: demobalk, links, het menu dat wegschuift, uren met feestdagen, bladschaduw, regels, binnenkomen bij het scrollen. */
(function () {
  "use strict";
  var D = window.STEK;
  /* in de kopie van de site in het beheer: teken meteen met wat nog niet online staat (js/sitebeheer.js) */
  try { if (/[?&]bewerk\b/.test(location.search) && parent !== window && parent.STEK_KOPIE) parent.STEK_KOPIE.leg(D); } catch (e) { /* dan de gewone site */ }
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
  naar("[data-booking]", D.booking);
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
    /* heeft vandaag andere uren, dan staat vandaag alleen rechts aangeduid */
    var vd = new Date(), td = isSpecial(vd) ? -1 : vd.getDay();
    wk.innerHTML = [1, 2, 3, 4, 5, 6, 0].map(function (d, k) {
      var h = D.hours[d];
      return '<tr class="' + (d === td ? "now" : "") + '" style="--k:' + k + '"><td><span>' + cap(DAYS[d]) + (d === td ? " <small>vandaag</small>" : "") + "</span></td><td><span>" + (h ? h[0] + " tot " + h[1] : "gesloten") + "</span></td></tr>";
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

  /* het logo: helemaal naar boven, tot de foto bovenaan staat */
  $$('a[href="#top"]').forEach(function (a) { a.addEventListener("click", function (e) { e.preventDefault(); window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); if (location.hash) history.replaceState(null, "", location.pathname + location.search); }); });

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
    rl.innerHTML = D.rules.map(function (r) {
      var i = D.rules.indexOf(r); return '<div class="handig-item"><svg aria-hidden="true"><use href="#i-leaf"/></svg><h3 data-d="rules/' + i + '/0">' + esc(r[0]) + '</h3><p data-d="rules/' + i + '/1">' + esc(r[1]) + "</p></div>";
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
  var bewerkt = /[?&]bewerk\b/.test(location.search), IN = ".reveal, .foto-in, .rij, .groeit-in, .komt, .stap-kop, .veld-in, .prik, .kaartjes, [data-woord]";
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
  $$(".rij, .veld-in, .kaartjes").forEach(function (r) { [].forEach.call(r.children, function (c, i) { c.style.setProperty("--k", i); }); });
  /* Komt iets van onderen in beeld, dan speelt de animatie. Is het weer helemaal onder het scherm verdwenen, dan zetten we het klaar voor de volgende keer.
     Zo beweegt er niets als je naar boven scrolt, en alles opnieuw als je weer naar beneden gaat. */
  var d0 = document.documentElement, lijst = [], bezig = false;
  function kijk() {
    bezig = false; if (d0.classList.contains("laadtw")) return; var H = window.innerHeight, dicht = d0.classList.contains("groeit") && !d0.classList.contains("blad-vol"), eind = window.scrollY + H >= d0.scrollHeight - 4, aan = [], uit = [];
    lijst.forEach(function (x) {
      var el = x.el, r = el.getBoundingClientRect(), in_ = el.classList.contains("in"); if (!r.height && !r.width) return;
      if (dicht && x.huis || r.top > H + 40) { if (in_) uit.push(el); } else if (!in_ && (r.top < H * x.lijn || eind)) aan.push(el);
    });
    aan.forEach(function (el) { el.classList.add("in"); });
    if (uit.length) { uit.forEach(function (el) { el.classList.add("stil"); el.classList.remove("in"); }); void d0.offsetHeight; uit.forEach(function (el) { el.classList.remove("stil"); }); }
  }
  function straks() { if (!bezig) { bezig = true; requestAnimationFrame(kijk); } }
  /* ook de kaart meldt haar gerechten hier aan */
  window.STEK_BINNEN = function (els) {
    if (reduce || bewerkt) { [].forEach.call(els, function (el) { el.classList.add("in"); }); return; }
    [].forEach.call(els, function (el) { if (!lijst.some(function (x) { return x.el === el; })) lijst.push({ el: el, huis: !!el.closest(".huis"), lijn: el.matches(".op") ? .95 : .88 }); }); straks();
  };
  window.STEK_OPNIEUW = function (els) { if (reduce || bewerkt) return; [].forEach.call(els, function (el) { el.classList.add("stil"); el.classList.remove("in"); }); void d0.offsetHeight; [].forEach.call(els, function (el) { el.classList.remove("stil"); }); straks(); };
  if (!reduce && !bewerkt) {
    $$("[data-woord]").forEach(woorden);
    $$(IN).forEach(function (el, i) { if (el.classList.contains("reveal")) el.style.transitionDelay = (i % 4) * 90 + "ms"; });
    ["scroll", "resize"].forEach(function (n) { window.addEventListener(n, straks, { passive: true }); }); window.addEventListener("load", straks); ["blad-vol", "site-open"].forEach(function (n) { document.addEventListener(n, straks); });
  }
  window.STEK_BINNEN($$(IN));

  /* ---------- Naar de jobpagina: eerst komt de aarde omhoog, daar steekt het laadscherm van die pagina de labels in (js/laadwerk.js) ---------- */
  if (!reduce && !bewerkt && !document.body.classList.contains("werk")) document.addEventListener("click", function (e) {
    var a = e.target.closest('a[href="werken.html"]'); if (!a || a.target || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault(); var W = innerWidth, H = innerHeight, vak = document.createElement("div"), t = 0; vak.setAttribute("data-aarde", ""); vak.style.cssText = "position:fixed;inset:0;z-index:300;pointer-events:none";
    vak.innerHTML = '<svg viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%"><path fill="#3d4524"/></svg>'; document.body.appendChild(vak); var p = vak.querySelector("path");
    requestAnimationFrame(function op(nu) {
      t = t || nu; var q = Math.min(1, (nu - t) / 620), y = function (v) { var x = Math.max(0, Math.min(1, (q - v) / .72)); x = x < .5 ? 4 * x * x * x : 1 - Math.pow(2 - 2 * x, 3) / 2; return H + 60 - (H + 160) * x; }, l = y(.1), m = y(0), r = y(.28);
      p.setAttribute("d", "M-20 " + l + "C" + W * .22 + " " + l + " " + W * .3 + " " + m + " " + W * .5 + " " + m + "S" + W * .78 + " " + r + " " + (W + 20) + " " + r + "V" + (H + 80) + "H-20Z");
      if (q < 1) requestAnimationFrame(op); else location.href = a.href;
    });
  });
  /* kom je met de terugknop terug, dan is de aarde weg */
  window.addEventListener("pageshow", function () { $$("[data-aarde]").forEach(function (x) { x.remove(); }); });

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
