/*
  Nederlands of Engels. De Nederlandse tekst is zelf de sleutel: STEK_T("Gesloten") geeft "Closed" als de gast voor Engels koos.
  Volgorde: eerst wat de eigenaar zelf vertaalde (STEK.engels), dan js/en.js. Is er geen vertaling, dan blijft het Nederlands staan, zo is er nooit een lege plek.
  Het beheer en de kopie van de site in het beheer blijven altijd Nederlands.
*/
(function () {
  "use strict";
  var D = window.STEK || {}, d = document.documentElement, ik = (document.currentScript && document.currentScript.src) || "", vraag = new URLSearchParams(location.search).get("lang"), taal = "nl";
  try {
    if (vraag === "en") localStorage.setItem("stek-taal", "en"); else if (vraag === "nl") localStorage.removeItem("stek-taal");
    taal = vraag === "en" || vraag === "nl" ? vraag : localStorage.getItem("stek-taal") === "en" ? "en" : "nl";
  } catch (e) { taal = vraag === "en" ? "en" : "nl"; }
  if (/[?&]bewerk\b/.test(location.search) || document.body && document.body.classList.contains("beheer")) taal = "nl";
  window.STEK_TAAL = taal; d.lang = taal;
  if (taal === "en") document.write('<script src="js/en.js' + (ik.indexOf("?") > 0 ? ik.slice(ik.indexOf("?")) : "") + '"><\/script>');

  function zuiver(s) { return String(s).replace(/\s+/g, " ").trim(); }
  function vert(t) { var v = zoek(t); return v === null ? t : v; }
  function zoek(k) {
    var o = D.engels || {}, E = window.STEK_EN || {}, P = window.STEK_EN_ZINNEN || [], i, m;
    if (Object.prototype.hasOwnProperty.call(o, k) && o[k]) return o[k];
    if (Object.prototype.hasOwnProperty.call(E, k)) return E[k];
    /* dezelfde tekst met een andere letter vooraan: "Dinsdag" en "dinsdag" staan maar één keer in de lijst */
    var c = k.charAt(0), a = c === c.toLowerCase() ? c.toUpperCase() : c.toLowerCase(), z = a + k.slice(1), w = a === c ? null : Object.prototype.hasOwnProperty.call(o, z) && o[z] ? o[z] : Object.prototype.hasOwnProperty.call(E, z) ? E[z] : null;
    if (w !== null) return c === c.toLowerCase() ? w.charAt(0).toLowerCase() + w.slice(1) : w.charAt(0).toUpperCase() + w.slice(1);
    for (i = 0; i < P.length; i++) if (m = k.match(P[i][0])) { w = typeof P[i][1] === "function" ? P[i][1](m, vert) : P[i][1].replace(/\$(\d)/g, function (_, n) { return vert(m[n]); }); if (w !== null) return w; }
    return null;
  }
  /* STEK_T("Nu open tot {0}", "16:00") */
  window.STEK_T = function (s) {
    var a = arguments, u = taal === "en" ? zoek(zuiver(s)) : null;
    return String(u === null ? s : u).replace(/\{(\d)\}/g, function (_, n) { return a[+n + 1]; });
  };
  /* welke teksten nog geen Engels hebben, voor de lijst in het beheer (js/sitebeheer.js) */
  window.STEK_HEEFT_EN = function (s) { return zoek(zuiver(s)) !== null; };

  function plat(html) { return zuiver(html.replace(/<br\s*\/?>/gi, "\n").replace(/<\/?(em|i)\b[^>]*>/gi, "*").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'")); }
  function woord(n) { var v = zoek(zuiver(n.data)); if (v === null) return; v = (/^\s/.test(n.data) ? " " : "") + v + (/\s$/.test(n.data) ? " " : ""); if (v !== n.data) n.data = v; }
  /* data-nl: een naam of een code. .w: een titel die al vertaald en in losse woorden geknipt is */
  function mag(n) { return n.parentNode && n.data.trim() && !/^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName) && !n.parentNode.closest("[data-nl], .w"); }
  /* vanaf nu: ook alles wat een script er later bijzet */
  function volg() {
    new MutationObserver(function (l) {
      l.forEach(function (m) {
        if (m.type === "characterData") { if (mag(m.target)) woord(m.target); return; }
        if (m.type === "attributes") { var o = m.target.getAttribute(m.attributeName), v = o && zoek(zuiver(o)); if (v && v !== o) m.target.setAttribute(m.attributeName, v); return; }
        m.addedNodes.forEach(function (n) { if (n.nodeType === 3) { if (mag(n)) woord(n); } else if (n.nodeType === 1 && n.isConnected) window.STEK_VERTAAL(n); });
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["aria-label", "alt", "placeholder"] });
  }
  window.STEK_VERTAAL = function (bak) {
    if (taal !== "en") return; if (!bak) { bak = document.body; volg(); }
    var al = [], v;
    (bak.matches("[data-t]") ? [bak] : []).concat([].slice.call(bak.querySelectorAll("[data-t]"))).forEach(function (el) { v = zoek(plat(el.innerHTML)); if (v !== null) { el.innerHTML = window.STEK_OPMAAK(v); al.push(el); } });
    var w = document.createTreeWalker(bak, 4), t, lijst = [];
    while (t = w.nextNode()) if (mag(t)) lijst.push(t);
    lijst.forEach(function (n) { if (!al.some(function (e) { return e.contains(n); })) woord(n); });
    [bak].concat([].slice.call(bak.querySelectorAll("[aria-label],[alt],[placeholder]"))).forEach(function (el) { ["aria-label", "alt", "placeholder"].forEach(function (a) { if (!el.hasAttribute(a)) return; v = zoek(zuiver(el.getAttribute(a))); if (v !== null) el.setAttribute(a, v); }); });
    if (bak === document.body) { document.title = window.STEK_T(document.title); var m = document.querySelector("meta[name=description]"); if (m) m.content = window.STEK_T(m.content); }
  };

  /* de knop EN of NL. De keuze blijft op dit toestel staan, en de link met ?lang=en kan je delen */
  window.STEK_TAALKNOP = function (a, naar) {
    var p = new URLSearchParams(location.search); p.set("lang", naar); a.href = "?" + p + location.hash; a.hreflang = naar;
    a.addEventListener("click", function () { var q = new URLSearchParams(location.search); q.set("lang", naar); a.href = "?" + q + location.hash; });
  };
  document.querySelectorAll("[data-taal]").forEach(function (a) {
    var naar = a.dataset.taal || (taal === "en" ? "nl" : "en"); window.STEK_TAALKNOP(a, naar);
    if (!a.dataset.taal) { a.textContent = naar.toUpperCase(); a.setAttribute("aria-label", naar === "en" ? "English" : "Nederlands"); }
    a.lang = naar;
  });
})();
