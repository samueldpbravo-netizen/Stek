/* De kopie van de site in het beheer (?bewerk): een potloodje bij elke tekst en elke foto. Wat je hier aanpast, gaat naar js/sitebeheer.js en staat pas online als je daar op Publiceer tikt. */
(function () {
  "use strict";
  var S = window.STEK_SYS, K = null; try { K = parent !== window && parent.STEK_KOPIE; } catch (e) { /* niet van ons */ }
  if (!K) { location.replace("beheer.html#site"); return; }
  var D = window.STEK, stukken = [], laag, bezigMet = null, wacht = 0;
  var POT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-4.5L16.2 4.3a2 2 0 0 1 2.9 0l.6.6a2 2 0 0 1 0 2.9L8.5 19z"/></svg>';
  function $$(s, el) { return [].slice.call((el || document).querySelectorAll(s)); }
  /* van scherm naar gewone tekst: schuin wordt *schuin*, een nieuwe regel blijft een nieuwe regel */
  function plat(el) {
    var u = ""; (function loop(e) { [].forEach.call(e.childNodes, function (n) {
      if (n.nodeType === 3) u += n.nodeValue.replace(/\u00a0/g, " ").replace(/\s+/g, " ");
      else if (n.nodeName === "BR") u += "\n";
      else if (n.nodeName === "EM" || n.nodeName === "I") { var t = n.textContent.replace(/\s+/g, " "); if (t.trim()) u += t.replace(/^(\s*)(.*?)(\s*)$/, "$1*$2*$3"); }
      else if (n.nodeType === 1) { if (/^(DIV|P)$/.test(n.nodeName) && u) u += "\n"; loop(n); }
    }); })(el);
    return u.replace(/ *\n */g, "\n").replace(/\n{2,}/g, "\n").replace(/ {2,}/g, " ").trim().slice(0, 1200);
  }
  function rijk(t) { return S.esc(t).replace(/\*([^*\n]+)\*/g, "<em>$1</em>").replace(/\n/g, "<br>"); }
  function plek(o, p) { return p.split("/").reduce(function (x, k) { return x == null ? x : x[k]; }, o); }

  document.documentElement.classList.add("bewerkt"); document.documentElement.classList.remove("laadt", "laadtw");
  ["css/systeem.css", "css/bewerk.css"].forEach(function (h) { if (document.querySelector('link[href^="' + h + '"]')) return; var st = document.createElement("link"); st.rel = "stylesheet"; st.href = h + (window.STEK_V || ""); st.onload = straks; document.head.appendChild(st); });
  laag = S.maak('<div class="bw-laag"></div>'); document.body.appendChild(laag);

  /* ---------- wat kan je aanpassen ---------- */
  function stuk(el, soort, naam) {
    var v = { el: el, soort: soort, knop: S.maak('<button type="button" class="bw-pot bw-' + soort + '" aria-label="' + S.esc(naam) + '">' + POT + (soort === "foto" ? "<span>Foto</span>" : soort === "lijst" ? "<span>" + S.esc(naam) + "</span>" : "") + "</button>") };
    laag.appendChild(v.knop); stukken.push(v); return v;
  }
  $$("[data-t]").forEach(function (el) { var v = stuk(el, "tekst", "Pas deze tekst aan"); v.k = "t-" + el.dataset.t; v.html = el.innerHTML; v.begin = plat(el); v.knop.addEventListener("click", function () { tekst(v); }); });
  $$("[data-d]").forEach(function (el) { if (el.hasAttribute("data-mee")) return; var v = stuk(el, "regel", "Pas deze tekst aan"); v.k = "d-" + el.dataset.d; v.knop.addEventListener("click", function () { tekst(v); }); });
  $$("[data-b]").forEach(function (el) { var v = stuk(el, "foto", "Kies een andere foto"); v.k = "b-" + el.dataset.b; v.attr = el.tagName === "image" ? "href" : "src"; v.src = el.getAttribute(v.attr); v.set = el.getAttribute("srcset"); v.knop.addEventListener("click", function () { kies(v); }); });
  $$("[data-pot]").forEach(function (el) { var n = { uren: "Uren aanpassen", anders: "Vakantie of andere uren", kaart: "Gerechten erbij of weg" }[el.dataset.pot]; stuk(el, "lijst", n).knop.addEventListener("click", function () { K.lijst(el.dataset.pot, (document.querySelector(".tabs [aria-selected=true]") || { dataset: {} }).dataset.cat); }); });

  /* ---------- waar staan de potloodjes ---------- */
  function straks() { if (!wacht) { wacht = requestAnimationFrame(function () { wacht = 0; zetPotten(); }); } }
  function vakVan(v) {
    if (v.soort !== "tekst" && v.soort !== "regel") return v.el.getBoundingClientRect();
    var r = document.createRange(); r.selectNodeContents(v.el); var l = [].filter.call(r.getClientRects(), function (x) { return x.width > 1; }); if (!l.length) return null;
    var a = l[0], z = l[l.length - 1]; return { left: Math.min.apply(null, l.map(function (x) { return x.left; })), top: a.top, right: z.right, bottom: z.bottom, laatst: z, width: 1, height: 1 };
  }
  /* een potloodje mag nooit op een andere tekst of een ander potloodje liggen: het probeert enkele plekken en neemt de eerste die vrij is */
  function raakt(x, y, w, h, l) { return l.some(function (q) { return x < q[0] + q[2] && x + w > q[0] && y < q[1] + q[3] && y + h > q[1]; }); }
  function zicht(e) { return !((e.offsetParent === null && e.namespaceURI !== "http://www.w3.org/2000/svg" && getComputedStyle(e).position !== "fixed") || e.closest("[inert],[aria-hidden=true],[hidden]")); }
  function zetPotten() {
    var W = document.documentElement.clientWidth, X = scrollX, Y = scrollY, bezet = [], druk = [];
    $$(".tabs button, .stap-kop > *").forEach(function (e) { if (zicht(e) && !e.matches("[data-t]") && !e.querySelector("[data-t]")) { var r = e.getBoundingClientRect(); druk.push([r.left, r.top + Y, r.width, r.height]); } });
    var l = stukken.map(function (v) {
      var r = zicht(v.el) ? vakVan(v) : null; if (!r || !r.width || !r.height || v === bezigMet) { v.knop.style.display = "none"; return null; }
      v.knop.style.display = "";
      if (v.soort === "tekst" || v.soort === "regel") { var g = document.createRange(); g.selectNodeContents(v.el); [].forEach.call(g.getClientRects(), function (q) { if (q.width > 1) druk.push([q.left, q.top + Y + 2, q.width, Math.max(1, q.height - 4)]); }); }
      return r;
    }), maten = stukken.map(function (v, i) { return l[i] && [v.knop.offsetWidth, v.knop.offsetHeight]; });
    stukken.forEach(function (v, i) {
      var r = l[i]; if (!r) return; var w = maten[i][0], h = maten[i][1], p, x, y, best = null, naast = r.laatst && [r.laatst.right + 6, (r.laatst.top + r.laatst.bottom - h) / 2];
      if (v.soort === "foto") p = v.el.dataset.b === "hero" ? [[W - w - 24, 92 - Y]] : [[r.left + 14, r.top + 14]];
      else if (v.soort === "lijst") p = [[Math.min(r.right, W - 8) - w, r.top - h - 8], [Math.min(r.right, W - 8) - w, r.bottom + 10]];
      else if (v.soort === "regel") p = [naast, [r.laatst.right - w + 6, r.laatst.top - h + 3], [r.left, r.top - h - 1], [r.left - w - 4, r.top]];
      else p = [[r.left - 4, r.top - h - 3], naast, [r.left - w - 6, r.top], [r.right - w, r.top - h - 3]];
      p.forEach(function (q) { if (best) return; x = Math.max(4, Math.min(W - w - 4, q[0])); y = Math.max(4, q[1] + Y); if (!raakt(x, y, w, h, bezet) && !(v.soort !== "foto" && raakt(x, y, w, h, druk))) best = [x, y]; });
      if (!best) { /* nergens vrij: dan toch de eerste plek, maar niet op een ander potloodje */
        x = Math.max(4, Math.min(W - w - 4, p[0][0])); y = Math.max(4, p[0][1] + Y);
        for (var n = 0; n < 12; n++) { var b = bezet.filter(function (q) { return raakt(x, y, w, h, [q]); })[0]; if (!b) break; x = b[0] + b[2] + 4; if (x + w > W - 4) { x = Math.max(4, W - w - 4); y = b[1] + b[3] + 3; } }
        best = [x, y];
      }
      bezet.push([best[0], best[1], w, h]); v.knop.style.transform = "translate(" + Math.round(best[0] + X) + "px," + Math.round(best[1]) + "px)";
    });
  }
  addEventListener("resize", straks); addEventListener("load", straks); if (document.fonts && document.fonts.ready) document.fonts.ready.then(straks);
  if (window.ResizeObserver) new ResizeObserver(straks).observe(document.body);
  document.addEventListener("transitionend", straks);

  /* ---------- een tekst typen, op de plek zelf ---------- */
  function tekst(v) {
    if (bezigMet) klaar(true); var el = v.el, voor = el.innerHTML, was = v.soort === "regel" ? el.textContent : plat(el), knop = el.closest("button"), t = el, max = v.soort === "regel" ? (/^(rules\/\d+\/1|menu\/\d+\/(items\/\d+\/1|intro))$/.test(el.dataset.d) ? 240 : 90) : 1200; bezigMet = v;
    if (/\/name$/.test(v.k)) max = 30; if (/\/word$|\/groups\/\d+\/0$/.test(v.k)) max = 40; if (/^d-rules\/\d+\/0$/.test(v.k)) max = 60;
    if (knop) { /* in een knop kan je niet typen: een vakje komt er even bovenop */ var r = el.getBoundingClientRect(), c = getComputedStyle(el); t = S.maak('<input class="bw-invul" maxlength="' + max + '">'); t.value = was; t.style.cssText = "left:" + (r.left + scrollX - 8) + "px;top:" + (r.top + scrollY - 6) + "px;width:" + Math.max(130, r.width + 40) + "px;height:" + (r.height + 12) + "px;font:" + c.font; laag.appendChild(t); }
    else { try { el.contentEditable = "plaintext-only"; } catch (e) { /* dan de gewone manier */ } if (el.contentEditable !== "plaintext-only") el.contentEditable = "true"; el.classList.add("bw-typt"); el.setAttribute("role", "textbox"); el.spellcheck = true; }
    v.doe = S.maak('<div class="bw-doe" role="toolbar" aria-label="Deze tekst">' + (v.soort === "tekst" ? '<button type="button" data-schuin><i>Schuin</i></button>' : "") + '<button type="button" data-laat>Laat zo</button><button type="button" class="ja" data-klaar>Klaar</button></div>'); laag.appendChild(v.doe);
    function lees() { return (knop ? t.value : v.soort === "regel" ? t.textContent : plat(t)).replace(/\s+$/, "").replace(/^\s+/, ""); }
    function plaatsDoe() { var r = t.getBoundingClientRect(), W = document.documentElement.clientWidth, b = v.doe.offsetWidth; v.doe.style.transform = "translate(" + Math.round(Math.max(8, Math.min(W - b - 8, r.left - 8))) + "px," + Math.round(r.bottom + scrollY + 14) + "px)"; }
    v.af = function (houd) {
      var n = (v.soort === "regel" ? lees().replace(/\s+/g, " ") : lees()).slice(0, max); v.af = null; bezigMet = null; v.doe.remove();
      if (knop) t.remove(); else { el.removeAttribute("contenteditable"); el.removeAttribute("role"); el.classList.remove("bw-typt"); }
      if (houd && !n) S.meld(/^d-menu\/\d+\/(items|groups|drinks)/.test(v.k) ? "Wil je dit weg? Tik op Gerechten erbij of weg." : "Een tekst kan niet leeg zijn. De oude staat er weer.");
      if (!houd || !n || n === was) { el.innerHTML = voor; straks(); return; }
      if (v.soort === "regel") $$('[data-d="' + el.dataset.d + '"]').forEach(function (x) { x.textContent = n; }); else el.innerHTML = rijk(n);
      K.wijzig(v.k, n, v.begin === undefined ? was : v.begin); past(); straks();
    };
    v.doe.addEventListener("mousedown", function (e) { e.preventDefault(); });
    v.doe.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; if (b.matches("[data-klaar]")) klaar(true); else if (b.matches("[data-laat]")) klaar(false); else schuin(el); });
    t.onkeydown = function (e) { if (e.key === "Escape") { e.preventDefault(); klaar(false); } if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); if (e.shiftKey && v.soort === "tekst") document.execCommand("insertLineBreak"); else klaar(true); } };
    t.oninput = function () { past(); plaatsDoe(); }; t.onpaste = function (e) { if (knop) return; e.preventDefault(); document.execCommand("insertText", false, (e.clipboardData || window.clipboardData).getData("text/plain").replace(/\s+/g, " ").slice(0, max)); }; t.ondrop = function (e) { e.preventDefault(); };
    t.onblur = function () { setTimeout(function () { if (bezigMet === v && !document.hasFocus()) return; if (bezigMet === v && document.activeElement !== t) klaar(true); }, 120); };
    t.focus({ preventScroll: true }); if (knop) t.select(); else { var s = getSelection(), rr = document.createRange(); rr.selectNodeContents(el); rr.collapse(false); s.removeAllRanges(); s.addRange(rr); }
    plaatsDoe(); zetPotten();
  }
  function klaar(houd) { if (bezigMet && bezigMet.af) bezigMet.af(houd); }
  function past() { if (window.STEK_KAART_PAST) window.STEK_KAART_PAST(); }
  /* het woord waar de cursor staat, of wat je aanduidde, wordt schuin of weer gewoon */
  function schuin(el) {
    var s = getSelection(); if (!s.rangeCount || !el.contains(s.anchorNode)) { S.meld("Tik eerst in het woord."); return; }
    var in_ = (s.anchorNode.nodeType === 1 ? s.anchorNode : s.anchorNode.parentNode).closest("em, i");
    if (in_ && el.contains(in_) && in_ !== el) in_.replaceWith(document.createTextNode(in_.textContent));
    else {
      if (s.isCollapsed) { s.modify("move", "backward", "word"); s.modify("extend", "forward", "word"); }
      var r = s.getRangeAt(0), t = r.toString(); if (!t.trim()) { S.meld("Tik eerst in het woord."); return; }
      var em = document.createElement("em"); em.textContent = t.trim(); r.deleteContents(); if (/\s$/.test(t)) r.insertNode(document.createTextNode(" ")); r.insertNode(em); if (/^\s/.test(t)) r.insertNode(document.createTextNode(" ")); s.collapse(em, 1);
    }
    el.normalize(); el.focus({ preventScroll: true });
  }

  /* ---------- een andere foto ---------- */
  function kies(v) { klaar(true); var i = document.createElement("input"); i.type = "file"; i.accept = "image/*"; i.addEventListener("change", function () { if (i.files[0]) foto(i.files[0], v); }); i.click(); }
  function foto(b, v) {
    /* verkleinen in de browser tot hooguit 1600 px. Zo verdwijnen ook de plaats en de gegevens die een gsm in de foto stopt */
    var u = URL.createObjectURL(b), i = new Image(), t = v.knop.querySelector("span"); t.textContent = "Even geduld"; v.knop.disabled = true; straks();
    function af() { t.textContent = "Foto"; v.knop.disabled = false; URL.revokeObjectURL(u); straks(); }
    i.onerror = function () { af(); S.meld("Deze foto kan ik niet openen. Probeer een jpg of een png.", true); };
    i.onload = function () {
      var s = Math.min(1, 1600 / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement("canvas"), q = .84, d; c.width = Math.round(i.naturalWidth * s); c.height = Math.round(i.naturalHeight * s); var x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height);
      do { d = c.toDataURL("image/jpeg", q); q -= .1; } while (d.length > 900000 && q > .3);
      S.roep("/api/team/beeld", { data: d.split(",")[1] }).then(function (r) { af(); K.foto(r.id, d); beeld(v, d); K.wijzig(v.k, r.id, ""); }, function (f) { af(); S.fout(f); });
    }; i.src = u;
  }
  function beeld(v, d) { if (d) { v.el.removeAttribute("srcset"); v.el.setAttribute(v.attr, d); } else { v.el.setAttribute(v.attr, v.src); if (v.set) v.el.setAttribute("srcset", v.set); } }

  /* ---------- het beheer zegt wat er moet staan: bij het openen, en na Maak ongedaan ---------- */
  function toon(w, g, fotos) {
    klaar(false);
    stukken.forEach(function (v) {
      if (v.soort === "tekst") { if (v.k in w) v.el.innerHTML = rijk(w[v.k]); else if (v.el.innerHTML !== v.html) v.el.innerHTML = v.html; }
      if (v.soort === "foto") beeld(v, v.k in w ? fotos[w[v.k]] : null);
    });
    $$("[data-d]").forEach(function (el) { var t = plek(g, el.dataset.d); if (typeof t === "string" && el.textContent !== t) el.textContent = t; }); past(); straks();
  }
  /* links doen hier niets. De tabbladen van de kaart wel, anders zie je de rest van de gerechten niet */
  document.addEventListener("click", function (e) {
    if (e.target.closest(".bw-laag, dialog")) return; var a = e.target.closest("a, button, label, input, textarea, select"), t = e.target.closest("[data-t], [data-d]");
    if (bezigMet) { if (bezigMet.el.contains(e.target)) { if (a) e.preventDefault(); return; } klaar(true); }
    if (a && a.matches("[data-cat], [data-soort]")) { setTimeout(straks, 30); setTimeout(straks, 700); return; }
    if (a) { e.preventDefault(); e.stopPropagation(); }
    var v = t && stukken.filter(function (x) { return x.el === t; })[0]; if (v) { tekst(v); return; }
    var f = e.target.closest("figure"), b = f && f.querySelector("[data-b]"); if (b) { S.meld("Tik op het potlood bij de foto om een andere te kiezen."); return; }
    if (a || e.target.closest(".addr, footer p, h1")) S.meld(a ? "Links en knoppen doen niets terwijl je de site aanpast." : "Naam en adres staan op veel plaatsen. Vraag je websitebouwer om ze te veranderen.");
  }, true);
  document.addEventListener("submit", function (e) { e.preventDefault(); }, true);

  K.klaar({ toon: toon, stop: function () { klaar(true); }, plek: function () { var a = document.querySelector(".tabs [aria-selected=true]"); return { y: scrollY, tab: a && a.dataset.cat }; }, naar: function (p) { if (p.tab) { var b = document.querySelector('.tabs [data-cat="' + p.tab + '"]'); if (b) b.click(); } scrollTo(0, p.y || 0); straks(); } });
  setTimeout(straks, 300); setTimeout(straks, 1200);
})();
