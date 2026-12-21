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

  tabs.insertAdjacentHTML("beforeend", D.menu.map(function (c) {
    return '<button type="button" role="tab" id="tab-' + c.id + '" aria-controls="panel-' + c.id + '" data-cat="' + c.id + '">' + esc(c.name) + "</button>";
  }).join(""));

  box.innerHTML = D.menu.map(function (c) {
    var body = "";
    if (c.groups) body = '<div class="groepen">' + c.groups.map(function (g) { return "<div><h4>" + esc(g[0]) + "</h4><ul>" + g[1].map(function (n) { return "<li>" + esc(n) + "</li>"; }).join("") + "</ul></div>"; }).join("") + "</div>";
    if (c.items) body = '<ul class="gerechten">' + c.items.map(function (i) { return "<li><b>" + esc(i[0]) + "</b>" + (i[1] ? "<span>" + esc(i[1]) + "</span>" : "") + "</li>"; }).join("") + "</ul>";
    if (c.drinks) body = '<div class="dranken"><img src="img/latte.jpg" alt="Een latte met latte art tussen groene bladeren" loading="lazy" width="1080" height="696"><dl>' + c.drinks.map(function (i) { return "<div><dt>" + esc(i[0]) + "</dt><dd>" + esc(i[1]) + "</dd></div>"; }).join("") + "</dl></div>";
    return '<section class="panel" role="tabpanel" id="panel-' + c.id + '" aria-labelledby="tab-' + c.id + '" data-panel="' + c.id + '"><header><h3>' + esc(c.name) + "</h3>" + (c.when ? "<p>" + esc(c.when) + "</p>" : "") + "</header>" + (c.intro ? '<p class="intro">' + esc(c.intro) + "</p>" : "") + body + "</section>";
  }).join("") + "";

  function panel(id) { return box.querySelector('[data-panel="' + id + '"]'); }
  function moveInk() {
    var b = tabs.querySelector('[data-cat="' + current + '"]');
    ink.style.width = b.offsetWidth + "px"; ink.style.height = b.offsetHeight + "px";
    ink.style.transform = "translate(" + b.offsetLeft + "px," + b.offsetTop + "px)";
  }
  function show(id) {
    current = id;
    Array.prototype.forEach.call(tabs.querySelectorAll("[data-cat]"), function (b) { var on = b.getAttribute("data-cat") === id; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; });
    Array.prototype.forEach.call(box.querySelectorAll("[data-panel]"), function (p) { var on = p.getAttribute("data-panel") === id; p.classList.toggle("on", on); p.inert = !on; });
    box.style.height = panel(id).offsetHeight + "px";
    moveInk();
  }
  tabs.addEventListener("click", function (e) { var b = e.target.closest("[data-cat]"); if (b) show(b.getAttribute("data-cat")); });
  tabs.addEventListener("keydown", function (e) {
    var step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    show(ids[(ids.indexOf(current) + step + ids.length) % ids.length]);
    tabs.querySelector("[aria-selected=true]").focus();
  });
  function fit() { box.classList.add("still"); show(current); void box.offsetHeight; box.classList.remove("still"); }
  window.addEventListener("resize", fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  fit();
})();
