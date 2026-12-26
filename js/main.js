/* Algemeen: demobalk, links, uren met feestdagen, bladschaduw, regels, ticker. */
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
  if (nav) { var onScroll = function () { nav.classList.toggle("scrolled", window.scrollY > 20); }; window.addEventListener("scroll", onScroll, { passive: true }); onScroll(); }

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
    var t = $("[data-today]");
    if (t) {
      var h = hoursOn(day(0));
      t.textContent = "Vandaag, " + DAYS[now.getDay()] + " " + now.getDate() + " " + MONTHS[now.getMonth()] + ": " + (h ? "open van " + h[0] + " tot " + h[1] : "gesloten") + ".";
    }
  }
  var wk = $("[data-week]");
  if (wk) {
    var td = new Date().getDay();
    wk.innerHTML = [1, 2, 3, 4, 5, 6, 0].map(function (d) {
      var h = D.hours[d];
      return '<tr class="' + (d === td ? "now" : "") + '"><td>' + cap(DAYS[d]) + "</td><td>" + (h ? h[0] + " tot " + h[1] : "gesloten") + "</td></tr>";
    }).join("");
  }
  var dl = $("[data-days]");
  if (dl) {
    var rows = [];
    for (var i = 0; i < 10; i++) {
      var d = day(i), h = hoursOn(d), sp = isSpecial(d);
      var label = i === 0 ? "Vandaag" : i === 1 ? "Morgen" : cap(DAYS[d.getDay()]);
      rows.push('<li class="' + (sp ? "sp " : "") + (h ? "" : "off ") + (i === 0 ? "first" : "") + '"><i></i><span>' + label + " " + d.getDate() + " " + MONTHS[d.getMonth()] + "</span><b>" + (h ? h[0] + " tot " + h[1] : "gesloten") + "</b></li>");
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
    rl.innerHTML = D.rules.map(function (r) {
      return '<div class="handig-item"><svg aria-hidden="true"><use href="#i-leaf"/></svg><h3>' + esc(r[0]) + "</h3><p>" + esc(r[1]) + "</p></div>";
    }).join("");
  }

  /* Niet inzoomen op gsm (iOS negeert de viewport-regel) */
  ["gesturestart", "gesturechange"].forEach(function (n) { document.addEventListener(n, function (e) { e.preventDefault(); }, { passive: false }); });

  /* ---------- Ticker met gerechten van de kaart ---------- */
  var tk = $("[data-ticker]");
  if (tk) {
    var pick = ["Flat white", "Cinnamon bun", "Acaï bowl", "Pancakes met blauwe bes", "Toast met zalm", "Salted honey latte", "Lazy Mornings", "Carrot cake", "Matcha latte", "Crispy honey fried croissant"];
    var one = pick.map(function (n) { return "<span>" + esc(n) + '</span><svg aria-hidden="true"><use href="#i-leaf"/></svg>'; }).join("");
    tk.innerHTML = one + one;
  }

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

  /* ---------- Verschijnen bij scrollen ---------- */
  if (!reduce && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { threshold: .12, rootMargin: "0px 0px -40px 0px" });
    $$(".reveal").forEach(function (el, i) { el.style.transitionDelay = (i % 4) * 90 + "ms"; io.observe(el); });
  } else { $$(".reveal").forEach(function (el) { el.classList.add("in"); }); }

  /* ---------- Logo volgt de muis een beetje ---------- */
  var mark = $(".mark"), img = mark && mark.querySelector(".photo image");
  if (mark && img && !reduce && window.matchMedia("(pointer: fine)").matches) {
    var hero = $(".hero");
    hero.addEventListener("pointermove", function (e) {
      var r = mark.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      img.style.transform = "translate(" + (x * -8).toFixed(1) + "px," + (y * -8).toFixed(1) + "px) scale(1.06)";
    });
    hero.addEventListener("pointerleave", function () { img.style.transform = ""; });
  }
})();
