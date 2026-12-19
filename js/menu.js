/* De kaart en de tafelrekenaar: kiezen, optellen, verdelen. Geen bestelling, niets wordt verstuurd. */
(function () {
  "use strict";
  var D = window.STEK;
  var tabs = document.querySelector("[data-tabs]"), itemsBox = document.querySelector("[data-items]");
  if (!tabs || !itemsBox) return;
  var body = document.querySelector("[data-tafel-body]"), tafel = document.querySelector("[data-tafel]");
  var fab = document.querySelector("[data-open-sheet]"), fabText = document.querySelector("[data-fab-text]");
  var COLORS = ["#f3c646", "#f0a07a", "#9cc7e8", "#9fd3a8", "#f2a7c3", "#c3b4ef"];
  var MAX = 6, KEY = "stek-tafel";
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function eur(c) { return "€" + (c / 100).toFixed(2).replace(".", ","); }
  function cents(p) { return Math.round(p * 100); }

  var byKey = {};
  D.menu.forEach(function (cat) { cat.items.forEach(function (it, i) { byKey[cat.id + ":" + i] = { cat: cat.id, name: it[0], price: cents(it[1]), note: it[2] || "" }; }); });

  /* Toestand, bewaard in je eigen browser */
  var st = { lines: [], people: 2, mode: "own" };
  try {
    var saved = JSON.parse(localStorage.getItem(KEY) || "null");
    if (saved && Array.isArray(saved.lines)) {
      st.lines = saved.lines.filter(function (l) { return l && byKey[l.k] && l.q > 0; }).map(function (l) { return { k: l.k, q: Math.min(20, l.q | 0), who: (l.who || []).filter(function (w) { return w >= 0 && w < MAX; }) }; });
      st.people = Math.min(MAX, Math.max(1, saved.people | 0 || 2));
      st.mode = saved.mode === "equal" ? "equal" : "own";
    }
  } catch (e) { /* geen opslag beschikbaar */ }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { } }
  function line(k) { for (var i = 0; i < st.lines.length; i++) if (st.lines[i].k === k) return st.lines[i]; return null; }
  function qty(k) { var l = line(k); return l ? l.q : 0; }
  function change(k, d) {
    var l = line(k);
    if (!l && d > 0) { l = { k: k, q: 0, who: [] }; st.lines.push(l); }
    if (!l) return;
    l.q = Math.max(0, Math.min(20, l.q + d));
    if (!l.q) st.lines.splice(st.lines.indexOf(l), 1);
    save(); renderAdds(); renderTafel(); renderTabs();
    if (d > 0 && fab && getComputedStyle(fab).display !== "none") { fab.animate && fab.animate([{ transform: "scale(1)" }, { transform: "scale(1.08)" }, { transform: "scale(1)" }], { duration: 380 }); }
  }

  /* Tabs */
  var current = D.menu[0].id;
  var h = new Date().getHours();
  if (h >= 11 && h < 15) current = "lunch"; else if (h < 11) current = "ontbijt";
  function countIn(cat) { return st.lines.reduce(function (s, l) { return s + (byKey[l.k].cat === cat ? l.q : 0); }, 0); }
  function renderTabs() {
    tabs.innerHTML = D.menu.map(function (c) {
      var n = countIn(c.id);
      return '<button type="button" role="tab" id="tab-' + c.id + '" aria-controls="panel" aria-selected="' + (c.id === current) + '" tabindex="' + (c.id === current ? 0 : -1) + '" data-cat="' + c.id + '">' + esc(c.name) + "<span>" + (n ? n + " op tafel" : "") + "</span></button>";
    }).join("");
  }
  tabs.addEventListener("click", function (e) { var b = e.target.closest("[data-cat]"); if (!b) return; current = b.getAttribute("data-cat"); renderTabs(); renderItems(); var sel = tabs.querySelector("[aria-selected=true]"); if (sel && sel.scrollIntoView && tabs.scrollWidth > tabs.clientWidth) sel.scrollIntoView({ inline: "center", block: "nearest" }); });
  tabs.addEventListener("keydown", function (e) {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp" && e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    var ids = D.menu.map(function (c) { return c.id; }), i = ids.indexOf(current);
    i = (i + (e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : -1) + ids.length) % ids.length;
    current = ids[i]; renderTabs(); renderItems(); tabs.querySelector("[aria-selected=true]").focus();
  });

  /* Gerechten */
  function addBtn(k) {
    var q = qty(k), it = byKey[k];
    return '<div class="add' + (q ? " on" : "") + '" data-k="' + k + '"><button type="button" class="minus" data-d="-1" aria-label="Eén ' + esc(it.name) + ' minder"><svg><use href="#i-minus"/></svg></button><span class="q" aria-live="polite">' + (q || "") + '</span><button type="button" class="plus" data-d="1" aria-label="' + esc(it.name) + ' op tafel zetten"><svg><use href="#i-plus"/></svg></button></div>';
  }
  function renderItems() {
    var cat = D.menu.filter(function (c) { return c.id === current; })[0];
    itemsBox.setAttribute("role", "tabpanel"); itemsBox.id = "panel"; itemsBox.setAttribute("aria-labelledby", "tab-" + cat.id);
    itemsBox.innerHTML = '<div class="cat-title"><h3>' + esc(cat.name) + "</h3>" + (cat.when ? "<p>Van " + esc(cat.when) + "</p>" : "") + '</div><ul class="list">' +
      cat.items.map(function (it, i) {
        var k = cat.id + ":" + i;
        return '<li class="it" style="--i:' + i + '"><div><span class="n">' + esc(it[0]) + "</span>" + (it[2] ? '<span class="d">' + esc(it[2]) + "</span>" : "") + '</div><span class="p">' + eur(cents(it[1])) + "</span>" + addBtn(k) + "</li>";
      }).join("") + "</ul>" + (cat.extras ? '<p class="extras">' + esc(cat.extras) + "</p>" : "") + '<p class="small">Allergieën? Vraag in de zaak welke allergenen in een gerecht zitten.</p>';
  }
  function renderAdds() {
    Array.prototype.forEach.call(itemsBox.querySelectorAll(".add"), function (el) {
      var q = qty(el.getAttribute("data-k"));
      el.classList.toggle("on", q > 0); el.querySelector(".q").textContent = q || "";
    });
  }
  itemsBox.addEventListener("click", function (e) {
    var b = e.target.closest("[data-d]"); if (!b) return;
    change(b.closest(".add").getAttribute("data-k"), +b.getAttribute("data-d"));
  });

  /* Verdelen */
  function split() {
    var n = st.people, per = []; for (var i = 0; i < n; i++) per.push(0);
    var total = 0;
    st.lines.forEach(function (l) {
      var amt = byKey[l.k].price * l.q; total += amt;
      var who = st.mode === "own" ? l.who.filter(function (w) { return w < n; }) : [];
      if (!who.length) { who = []; for (var j = 0; j < n; j++) who.push(j); }
      var share = Math.floor(amt / who.length), rest = amt - share * who.length;
      who.forEach(function (w, idx) { per[w] += share + (idx < rest ? 1 : 0); });
    });
    return { per: per, total: total };
  }
  function count() { return st.lines.reduce(function (s, l) { return s + l.q; }, 0); }

  function renderTafel() {
    var n = count(), res = split();
    if (fab) { fab.classList.toggle("show", n > 0); fabText.textContent = n ? "Jouw tafel: " + eur(res.total) : "Jouw tafel"; }
    if (!n) {
      body.innerHTML = '<p class="empty"><svg aria-hidden="true"><use href="#i-leaf"/></svg>Nog niets op tafel. Tik op <b>+</b> bij wat je wil, dan rekent deze tafel voor je.</p>';
      return;
    }
    var html = '<div class="ppl"><span>Met hoeveel zijn jullie?</span><span class="step"><button type="button" data-ppl="-1" aria-label="Eén persoon minder"' + (st.people <= 1 ? " disabled" : "") + '><svg><use href="#i-minus"/></svg></button><b aria-live="polite">' + st.people + '</b><button type="button" data-ppl="1" aria-label="Eén persoon meer"' + (st.people >= MAX ? " disabled" : "") + '><svg><use href="#i-plus"/></svg></button></span></div>';
    if (st.people > 1) html += '<div class="mode" role="group" aria-label="Hoe verdelen"><button type="button" data-mode="own" aria-pressed="' + (st.mode === "own") + '">Ieder het zijne</button><button type="button" data-mode="equal" aria-pressed="' + (st.mode === "equal") + '">Gelijk verdelen</button></div>';
    html += '<ul class="tl">' + st.lines.map(function (l, li) {
      var it = byKey[l.k], who = "";
      if (st.people > 1 && st.mode === "own") {
        who = '<div class="who">';
        for (var p = 0; p < st.people; p++) who += '<button type="button" style="--c:' + COLORS[p] + '" data-line="' + li + '" data-p="' + p + '" aria-pressed="' + (l.who.indexOf(p) >= 0) + '" aria-label="Persoon ' + (p + 1) + ' betaalt mee voor ' + esc(it.name) + '">' + (p + 1) + "</button>";
        who += "<small>" + (l.who.filter(function (w) { return w < st.people; }).length ? "" : "samen") + "</small></div>";
      }
      return '<li class="ln"><span class="qty">' + l.q + "×</span><span>" + esc(it.name) + "</span><b>" + eur(it.price * l.q) + "</b>" + who + "</li>";
    }).join("") + "</ul>";
    if (st.people > 1) {
      html += '<div class="split">' + res.per.map(function (c, i) { return '<div><span><i style="--c:' + COLORS[i] + '"></i>Persoon ' + (i + 1) + "</span><b>" + eur(c) + "</b></div>"; }).join("") + "</div>";
    }
    html += '<div class="total"><span>Samen aan de bar</span><b>' + eur(res.total) + "</b></div>";
    html += '<p class="note">' + (st.people > 1 && st.mode === "own" ? "Tik op de nummers om te kiezen wie wat betaalt. Niemand gekozen? Dan delen jullie het. " : "") + "Prijzen van de kaart. Dit is geen bestelling.</p>";
    html += '<div class="acts"><button type="button" class="btn btn-orange" data-bar>Toon aan de bar</button><button type="button" class="clear" data-clear>Leegmaken</button></div>';
    body.innerHTML = html;
  }
  body.addEventListener("click", function (e) {
    var t = e.target.closest("button"); if (!t) return;
    if (t.hasAttribute("data-ppl")) { st.people = Math.max(1, Math.min(MAX, st.people + +t.getAttribute("data-ppl"))); }
    else if (t.hasAttribute("data-mode")) { st.mode = t.getAttribute("data-mode"); }
    else if (t.hasAttribute("data-p")) {
      var l = st.lines[+t.getAttribute("data-line")], p = +t.getAttribute("data-p"), i = l.who.indexOf(p);
      if (i >= 0) l.who.splice(i, 1); else l.who.push(p);
    }
    else if (t.hasAttribute("data-clear")) { st.lines = []; renderAdds(); renderTabs(); }
    else if (t.hasAttribute("data-bar")) { openBar(); return; }
    else return;
    save(); renderTafel();
  });

  /* Toon aan de bar */
  var bar = document.getElementById("bar-view"), barList = document.querySelector("[data-bar-list]"), lastFocus = null;
  function openBar() {
    var res = split();
    var html = "<ul>" + st.lines.map(function (l) { var it = byKey[l.k]; return "<li><span>" + l.q + "× " + esc(it.name) + "</span><span>" + eur(it.price * l.q) + "</span></li>"; }).join("") + "</ul>";
    html += '<div class="sum"><span>Totaal</span>' + eur(res.total) + "</div>";
    if (st.people > 1) html += '<div class="pp">' + res.per.map(function (c, i) { return "<div><span>Persoon " + (i + 1) + "</span><b>" + eur(c) + "</b></div>"; }).join("") + "</div>";
    barList.innerHTML = html;
    lastFocus = document.activeElement;
    bar.hidden = false; bar.querySelector("[data-close-bar]").focus();
  }
  function closeBar() { bar.hidden = true; if (lastFocus && lastFocus.focus) lastFocus.focus(); }
  bar.addEventListener("click", function (e) { if (e.target === bar || e.target.closest("[data-close-bar]")) closeBar(); });

  /* Onderblad op gsm en tablet */
  function openSheet() { tafel.classList.add("open"); var c = tafel.querySelector("[data-close-sheet]"); if (c) c.focus(); }
  function closeSheet() { tafel.classList.remove("open"); }
  if (fab) fab.addEventListener("click", openSheet);
  var cs = document.querySelector("[data-close-sheet]"); if (cs) cs.addEventListener("click", function () { closeSheet(); if (fab) fab.focus(); });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (!bar.hidden) closeBar(); else if (tafel.classList.contains("open")) closeSheet();
  });

  renderTabs(); renderItems(); renderTafel();
})();
