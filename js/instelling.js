/* Alleen in het voorstel: het systeem draait in deze browser, met voorbeeldgegevens. De echte server geeft hier een ander bestand. */
window.STEK_DEMO = true;
window.STEK_BASIS = JSON.parse(JSON.stringify(window.STEK));
(function () {
  "use strict";
  function lees(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  var g = lees("stek-demo-gegevens"), i = lees("stek-demo-inhoud") || {};
  if (g) for (var k in g) window.STEK[k] = g[k];
  window.STEK_MODULES = lees("stek-demo-modules");
  /* teksten en foto's die in het beheer zijn aangepast. Gewone tekst, *zo* wordt schuin */
  window.STEK_OPMAAK = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }).replace(/\*([^*\n]+)\*/g, "<em>$1</em>").replace(/\n/g, "<br>"); };
  document.querySelectorAll("[data-t]").forEach(function (el) { var v = i["t-" + el.dataset.t]; if (v !== undefined) el.innerHTML = window.STEK_OPMAAK(v); });
  document.querySelectorAll("[data-b]").forEach(function (el) { var v = i["b-" + el.dataset.b]; if (v) { el.removeAttribute("srcset"); el.setAttribute(el.tagName === "image" ? "href" : "src", v); } });
})();
