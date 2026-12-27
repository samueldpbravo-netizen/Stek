/* De kaart: tabbladen zonder prijzen. De hoogte beweegt mee, zodat er niets verspringt. */
(function () {
  "use strict";
  var D = window.STEK;
  var tabs = document.querySelector("[data-tabs]"), box = document.querySelector("[data-panels]");
  if (!tabs || !box) return;
  try { localStorage.removeItem("stek-tafel"); } catch (e) { /* geen opslag */ }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  var ink = tabs.querySelector(".ink"), ids = D.menu.map(function (c) { return c.id; });
  var h = new Date().getHours(), current = h >= 11 && h < 15 ? "lunch" : "ontbijt";

  tabs.insertAdjacentHTML("beforeend", D.menu.map(function (c, i) {
    return '<button type="button" role="tab" style="--k:' + (i + 1) + '" id="tab-' + c.id + '" aria-controls="panel-' + c.id + '" data-cat="' + c.id + '"><span data-d="menu/' + i + '/name" data-mee>' + esc(c.name) + "</span></button>";
  }).join(""));

  /* elk stukje tekst kent zijn plaats in de gegevens, zo kan het in het beheer op de kopie zelf worden aangepast */
  function plek(p) { return ' data-d="' + p + '"'; }
  box.innerHTML = D.menu.map(function (c, m) {
    var body = "", M = "menu/" + m + "/";
    if (c.groups) body = '<div class="groepen">' + c.groups.map(function (g, i) { return '<div style="--c:' + i + '"><h4 class="op"' + plek(M + "groups/" + i + "/0") + ">" + esc(g[0]) + "</h4><ul>" + g[1].map(function (n, k) { return '<li class="op"' + plek(M + "groups/" + i + "/1/" + k) + ">" + esc(n) + "</li>"; }).join("") + "</ul></div>"; }).join("") + "</div>";
    if (c.items) body = '<ul class="gerechten">' + c.items.map(function (i, k) { return '<li class="op" style="--c:' + k % 2 + '"><b' + plek(M + "items/" + k + "/0") + ">" + esc(i[0]) + "</b>" + (i[1] ? "<span" + plek(M + "items/" + k + "/1") + ">" + esc(i[1]) + "</span>" : "") + "</li>"; }).join("") + "</ul>";
    if (c.drinks) body = '<div class="dranken"><img src="img/latte.jpg" alt="Een latte met latte art tussen groene bladeren" loading="lazy" width="1080" height="696"><div class="telling" data-telling>' +
      c.drinks.map(function (d, i) { return '<button type="button" class="op" style="--c:' + i % 2 + '" data-soort="' + i + '" aria-controls="soort-' + i + '"><b>' + d.list.length + "</b> <span" + plek(M + "drinks/" + i + "/word") + ">" + esc(d.word) + "</span></button>"; }).join("") + '</div><div class="soorten">' +
      c.drinks.map(function (d, i) { return '<div class="soort' + (d.list.length > 6 ? " veel" : "") + '" id="soort-' + i + '" data-lijst="' + i + '"><ul>' + d.list.map(function (n, k) { return '<li style="--k:' + k + '"' + plek(M + "drinks/" + i + "/list/" + k) + ">" + esc(n) + "</li>"; }).join("") + "</ul>" + (d.note ? "<p" + plek(M + "drinks/" + i + "/note") + ">" + esc(d.note) + "</p>" : "") + "</div>"; }).join("") + "</div></div>";
    return '<section class="panel" role="tabpanel" id="panel-' + c.id + '" aria-labelledby="tab-' + c.id + '" data-panel="' + c.id + '"><header><h3 class="op"' + plek(M + "name") + ">" + esc(c.name) + "</h3>" + (c.when ? "<p" + plek(M + "when") + ">" + esc(c.when) + "</p>" : "") + "</header>" + (c.intro ? '<p class="intro"' + plek(M + "intro") + ">" + esc(c.intro) + "</p>" : "") + body + "</section>";
  }).join("") + "";

  /* Dranken: tik op een cijfer en je ziet welke. Alle lijsten liggen op dezelfde plek, de hoogte schuift mee. */
  var telling = box.querySelector("[data-telling]"), lijsten = box.querySelector(".soorten");
  function soort(n) {
    Array.prototype.forEach.call(telling.children, function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-soort") === n); });
    Array.prototype.forEach.call(box.querySelectorAll("[data-lijst]"), function (l) { var on = l.getAttribute("data-lijst") === n; l.classList.toggle("on", on); l.setAttribute("aria-hidden", !on); });
    past();
  }
  function past() {
    var was = lijsten.offsetHeight, on = lijsten.querySelector(".on");
    lijsten.style.height = on.offsetHeight + "px";
    if (current === "dranken") box.style.height = panel("dranken").offsetHeight - was + Math.max(on.offsetHeight, parseFloat(getComputedStyle(lijsten).minHeight) || 0) + "px";
  }
  if (telling) {
    telling.addEventListener("click", function (e) { var b = e.target.closest("[data-soort]"); if (b) soort(b.getAttribute("data-soort")); });
    soort("0");
  }

  function panel(id) { return box.querySelector('[data-panel="' + id + '"]'); }
  function moveInk() {
    var b = tabs.querySelector('[data-cat="' + current + '"]');
    ink.style.width = b.offsetWidth + "px"; ink.style.height = b.offsetHeight + "px";
    ink.style.transform = "translate(" + b.offsetLeft + "px," + b.offsetTop + "px)";
  }
  function show(id) {
    var nieuw = id !== current; current = id;
    Array.prototype.forEach.call(tabs.querySelectorAll("[data-cat]"), function (b) { var on = b.getAttribute("data-cat") === id; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; });
    Array.prototype.forEach.call(box.querySelectorAll("[data-panel]"), function (p) { var on = p.getAttribute("data-panel") === id; p.classList.toggle("on", on); p.inert = !on; });
    box.style.height = panel(id).offsetHeight + "px";
    moveInk();
    if (nieuw && window.STEK_OPNIEUW) window.STEK_OPNIEUW(panel(id).querySelectorAll(".op"));
  }
  tabs.addEventListener("click", function (e) { var b = e.target.closest("[data-cat]"); if (b) show(b.getAttribute("data-cat")); });
  tabs.addEventListener("keydown", function (e) {
    var step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    show(ids[(ids.indexOf(current) + step + ids.length) % ids.length]);
    tabs.querySelector("[aria-selected=true]").focus();
  });
  function fit() { box.classList.add("still"); if (telling) past(); show(current); void box.offsetHeight; box.classList.remove("still"); }
  window.STEK_KAART_PAST = fit;
  window.addEventListener("resize", fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  fit();
  if (window.STEK_BINNEN) window.STEK_BINNEN(box.querySelectorAll(".op"));
})();
