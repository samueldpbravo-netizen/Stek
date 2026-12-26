/* De site aanpassen op de site zelf: tik in een tekst en typ, tik op Foto wijzigen en kies een andere. Alleen voor de eigenaar.
   Alle teksten staan meteen open om te typen, zo zet de gsm zelf de cursor waar je tikt. */
(function () {
  "use strict";
  var S = window.STEK_SYS, w = {}, velden = [], beelden = [], balk, actief = null, HIER = location.pathname;
  function $$(s) { return [].slice.call(document.querySelectorAll(s)); }
  /* van scherm naar gewone tekst: schuin wordt *schuin*, een nieuwe regel blijft een nieuwe regel */
  function plat(el) {
    var u = ""; (function loop(e) { [].forEach.call(e.childNodes, function (n) {
      if (n.nodeType === 3) u += n.nodeValue.replace(/\u00a0/g, " ").replace(/[ \t\r]+/g, " ");
      else if (n.nodeName === "BR") u += "\n";
      else if (n.nodeName === "EM" || n.nodeName === "I") { var t = n.textContent.replace(/\s+/g, " "); if (t.trim()) u += t.replace(/^(\s*)(.*?)(\s*)$/, "$1*$2*$3"); }
      else if (n.nodeType === 1) { if (/^(DIV|P)$/.test(n.nodeName) && u) u += "\n"; loop(n); }
    }); })(el);
    return u.replace(/ *\n */g, "\n").replace(/\n{2,}/g, "\n").replace(/ {2,}/g, " ").trim().slice(0, 1200);
  }
  function rijk(t) { return S.esc(t).replace(/\*([^*\n]+)\*/g, "<em>$1</em>").replace(/\n/g, "<br>"); }
  S.roep("/api/team/ik").then(function (ik) {
    if (ik.rol !== "eigenaar") throw new Error("Alleen de eigenaar kan de site aanpassen."); begin();
  }).catch(function (f) { S.meld(f.message, true); setTimeout(function () { location.href = "beheer.html"; }, 1600); });

  function begin() {
    document.documentElement.classList.add("bewerkt"); document.documentElement.classList.remove("laadt");
    ["css/systeem.css", "css/bewerk.css"].forEach(function (h) { if (document.querySelector('link[href="' + h + '"]')) return; var st = document.createElement("link"); st.rel = "stylesheet"; st.href = h; document.head.appendChild(st); });
    balk = S.maak('<div class="bw" role="toolbar" aria-label="Site aanpassen"><p data-bw aria-live="polite"></p><button type="button" class="bw-k" data-schuin hidden><i>Schuin</i></button><button type="button" class="bw-k" data-ongedaan hidden>Maak ongedaan</button><button type="button" class="bw-k bw-vraag" data-help aria-label="Uitleg">!</button><button type="button" class="btn btn-line" data-stop>Terug</button><button type="button" class="btn btn-klei" data-bewaar disabled>Bewaar</button></div>'); document.body.appendChild(balk);
    $$("[data-t]").forEach(tekst); $$("[data-b]").forEach(beeld); tel();
    /* links en knoppen op de pagina doen even niets, zo tik je ze niet per ongeluk aan */
    document.addEventListener("click", function (e) { var a = e.target.closest("a, main button, header button"); if (a && !a.closest(".bw, dialog, .bw-foto, .demo")) { e.preventDefault(); e.stopPropagation(); if (!a.closest("[data-t]")) S.meld("Links werken niet terwijl je de site aanpast."); } }, true);
    /* de knoppen in de balk nemen de cursor niet weg uit de tekst */
    balk.addEventListener("mousedown", function (e) { if (e.target.closest("[data-schuin]")) e.preventDefault(); });
    balk.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; if (b.matches("[data-stop]")) stop(); if (b.matches("[data-bewaar]")) bewaar(b); if (b.matches("[data-help]")) uitleg(); if (b.matches("[data-ongedaan]")) ongedaan(); if (b.matches("[data-schuin]")) schuin(); });
    window.addEventListener("beforeunload", function (e) { if (Object.keys(w).length) e.preventDefault(); });
    if (!localStorage.getItem("stek-bw-uitleg")) { localStorage.setItem("stek-bw-uitleg", "1"); uitleg(); }
  }

  /* ---------- teksten ---------- */
  function tekst(el) {
    var v = { el: el, k: "t-" + el.dataset.t, html: el.innerHTML, was: plat(el) }; velden.push(v);
    el.classList.add("bw-t"); try { el.contentEditable = "plaintext-only"; } catch (e) { /* dan de gewone manier */ } if (el.contentEditable !== "plaintext-only") el.contentEditable = "true";
    el.setAttribute("role", "textbox"); el.setAttribute("aria-label", "Tekst: " + v.was.replace(/\*/g, "").slice(0, 40)); el.spellcheck = true;
    el.addEventListener("focus", function () { actief = v; balk.querySelector("[data-schuin]").hidden = false; });
    el.addEventListener("input", function () { nakijken(v); });
    el.addEventListener("keydown", function (e) { if (e.key === "Escape") el.blur(); if (e.key === "Enter") { e.preventDefault(); if (!e.isComposing) document.execCommand("insertLineBreak"); } });
    el.addEventListener("paste", function (e) { e.preventDefault(); document.execCommand("insertText", false, (e.clipboardData || window.clipboardData).getData("text/plain").replace(/\s*\n\s*/g, " ").slice(0, 1200)); });
    el.addEventListener("drop", function (e) { e.preventDefault(); });
    el.addEventListener("blur", function () {
      actief = null; setTimeout(function () { if (!actief) balk.querySelector("[data-schuin]").hidden = true; }, 150);
      var t = plat(el); if (!t) { el.innerHTML = v.html; delete w[v.k]; S.meld("Een tekst kan niet leeg zijn. De oude staat er weer."); } else if (t === v.was) { el.innerHTML = v.html; delete w[v.k]; } else { el.innerHTML = rijk(t); w[v.k] = t; } tel();
    });
  }
  function nakijken(v) { var t = plat(v.el); if (t && t !== v.was) w[v.k] = t; else delete w[v.k]; tel(); }
  /* het woord waar de cursor staat, of wat je aanduidde, wordt schuin of weer gewoon */
  function schuin() {
    var s = getSelection(); if (!actief || !s.rangeCount || !actief.el.contains(s.anchorNode)) { S.meld("Tik eerst in het woord."); return; }
    var in_ = (s.anchorNode.nodeType === 1 ? s.anchorNode : s.anchorNode.parentNode).closest("em, i");
    if (in_ && actief.el.contains(in_)) in_.replaceWith(document.createTextNode(in_.textContent));
    else {
      if (s.isCollapsed) { s.modify("move", "backward", "word"); s.modify("extend", "forward", "word"); }
      var r = s.getRangeAt(0), t = r.toString(); if (!t.trim()) { S.meld("Tik eerst in het woord."); return; }
      var em = document.createElement("em"); em.textContent = t.trim(); r.deleteContents(); if (/\s$/.test(t)) r.insertNode(document.createTextNode(" ")); r.insertNode(em); if (/^\s/.test(t)) r.insertNode(document.createTextNode(" ")); s.collapse(em, 1);
    }
    actief.el.normalize(); nakijken(actief);
  }

  /* ---------- foto's ---------- */
  function beeld(el) {
    var groot = el.dataset.b === "hero", vak = groot ? el.closest("header") : el.tagName === "image" ? el.closest("svg").parentNode : el.closest("figure") || el.parentNode;
    var v = { el: el, k: "b-" + el.dataset.b, attr: el.tagName === "image" ? "href" : "src", vak: vak }; v.src = el.getAttribute(v.attr); v.set = el.getAttribute("srcset"); beelden.push(v);
    if (getComputedStyle(vak).position === "static") vak.style.position = "relative";
    vak.classList.add(groot ? "bw-groot" : "bw-b");
    v.knop = S.maak('<button type="button" class="bw-foto' + (groot ? " boven" : "") + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8.5h3.5L9 6h6l1.5 2.5H20v11H4z"/><circle cx="12" cy="13.5" r="3.4"/></svg>' + (groot ? "Achtergrond wijzigen" : "Foto wijzigen") + "</button>");
    vak.appendChild(v.knop); v.knop.addEventListener("click", function () { kies(v); });
    if (!groot) vak.addEventListener("click", function (e) { if (!e.target.closest("button, [data-t]")) kies(v); });
  }
  function kies(v) { var i = document.createElement("input"); i.type = "file"; i.accept = "image/*"; i.addEventListener("change", function () { if (i.files[0]) foto(i.files[0], v); }); i.click(); }
  function foto(b, v) {
    /* verkleinen in de browser tot hooguit 1600 px. Zo verdwijnen ook de plaats en de gegevens die een gsm in de foto stopt */
    var u = URL.createObjectURL(b), i = new Image(), tekst = v.knop.lastChild, oud = tekst.nodeValue; tekst.nodeValue = "Even geduld"; v.knop.disabled = true;
    function klaar() { tekst.nodeValue = oud; v.knop.disabled = false; URL.revokeObjectURL(u); }
    i.onerror = function () { klaar(); S.meld("Deze foto kan ik niet openen. Probeer een jpg of een png.", true); };
    i.onload = function () {
      var s = Math.min(1, 1600 / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement("canvas"), q = .84, d; c.width = Math.round(i.naturalWidth * s); c.height = Math.round(i.naturalHeight * s); var x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height);
      do { d = c.toDataURL("image/jpeg", q); q -= .1; } while (d.length > 900000 && q > .3);
      S.roep("/api/team/beeld", { data: d.split(",")[1] }).then(function (r) { klaar(); w[v.k] = r.id; $$('[data-b="' + v.el.dataset.b + '"]').forEach(function (e) { e.removeAttribute("srcset"); e.setAttribute(v.attr, d); }); tel(); }, function (f) { klaar(); S.fout(f); });
    }; i.src = u;
  }

  /* ---------- de balk onderaan ---------- */
  function zeg(h) { balk.querySelector("[data-bw]").innerHTML = h; }
  function tel() {
    var n = Object.keys(w).length; balk.querySelector("[data-bewaar]").disabled = !n; balk.querySelector("[data-ongedaan]").hidden = !n; delete balk.dataset.zeker;
    zeg(n ? "<b>" + n + (n === 1 ? " aanpassing" : " aanpassingen") + "</b> nog niet bewaard" : "<b>Je past de site aan.</b> Tik in een tekst en typ.");
  }
  function ongedaan() {
    velden.forEach(function (v) { if (v.k in w) v.el.innerHTML = v.html; });
    beelden.forEach(function (v) { if (v.k in w) { v.el.setAttribute(v.attr, v.src); if (v.set) v.el.setAttribute("srcset", v.set); } });
    w = {}; tel(); S.meld("Alles staat weer zoals het was.");
  }
  function bewaar(knop) {
    if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); var stuur = w; if (!Object.keys(stuur).length) return; knop.disabled = true;
    S.roep("/api/team/site", { wijzigingen: stuur }).then(function () {
      w = {}; velden.forEach(function (v) { v.html = v.el.innerHTML; v.was = plat(v.el); }); beelden.forEach(function (v) { v.src = v.el.getAttribute(v.attr); v.set = v.el.getAttribute("srcset"); }); tel();
      zeg('<b>Staat online.</b> <a href="' + HIER + '" target="_blank" rel="noopener">Bekijk de site</a>');
    }, function (f) { knop.disabled = false; S.fout(f); });
  }
  function stop() { if (Object.keys(w).length && !balk.dataset.zeker) { balk.dataset.zeker = 1; S.meld("Je hebt nog niet bewaard. Tik nog eens op Terug om toch weg te gaan.", true); return; } w = {}; location.href = "beheer.html#site"; }
  function uitleg() {
    var ok = S.venster('<h2 class="vens-t">Zo pas je de site aan</h2><ol class="bw-zo"><li><b>Een tekst</b>Tik in een stuk met een stippellijn en typ.</li><li><b>Een foto</b>Tik op Foto wijzigen en kies er een van je toestel.</li><li><b>Klaar</b>Tik onderaan op Bewaar. Dan staat het online.</li></ol><p class="vens-p">De uren, de kaart en Handig om te weten verander je in het beheer, bij De site.</p><button type="button" class="btn btn-klei" data-ok>Begin</button>').querySelector("[data-ok]"); ok.focus(); ok.addEventListener("click", function () { ok.closest("dialog").close(); });
  }
})();
