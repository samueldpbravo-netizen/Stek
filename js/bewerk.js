/* De site aanpassen op de site zelf: tik op een tekst en typ, tik op een foto en kies een andere. Alleen voor de eigenaar. */
(function () {
  "use strict";
  var S = window.STEK_SYS, w = {}, was = {}, balk;
  function $$(s) { return [].slice.call(document.querySelectorAll(s)); }
  function plat(el) {
    var u = ""; [].forEach.call(el.childNodes, function (n) { if (n.nodeType === 3) u += n.nodeValue.replace(/\s+/g, " "); else if (n.nodeName === "BR") u += "\n"; else if (n.nodeName === "EM" || n.nodeName === "I") u += "*" + n.textContent.replace(/\s+/g, " ") + "*"; else if (n.nodeType === 1) u += (n.nodeName === "DIV" && u ? "\n" : "") + n.textContent; });
    return u.trim();
  }
  function rijk(t) { return S.esc(t).replace(/\*([^*\n]+)\*/g, "<em>$1</em>").replace(/\n/g, "<br>"); }
  S.roep("/api/team/ik").then(function (ik) {
    if (ik.rol !== "eigenaar") throw new Error("Alleen de eigenaar kan de site aanpassen."); begin();
  }).catch(function (f) { S.meld(f.message, true); setTimeout(function () { location.href = "beheer.html"; }, 1600); });

  function begin() {
    document.documentElement.classList.add("bewerkt"); document.documentElement.classList.remove("laadt");
    var st = document.createElement("link"); st.rel = "stylesheet"; st.href = "css/bewerk.css"; document.head.appendChild(st);
    balk = S.maak('<div class="bw" role="toolbar" aria-label="Site aanpassen"><p><b>Je past de site aan.</b> <span data-bw>Tik op een tekst of een foto met een rand.</span></p><button type="button" class="btn btn-line" data-stop>Terug</button><button type="button" class="btn btn-klei" data-bewaar disabled>Bewaar</button></div>'); document.body.appendChild(balk);
    $$("[data-t]").forEach(function (el) {
      var k = "t-" + el.dataset.t; el.classList.add("bw-t"); el.tabIndex = 0; el.setAttribute("role", "textbox"); el.setAttribute("aria-label", "Tekst aanpassen");
      el.addEventListener("focus", function () { if (el.isContentEditable) return; if (!(k in was)) was[k] = plat(el); el.textContent = plat(el); el.style.whiteSpace = "pre-wrap"; el.contentEditable = "plaintext-only"; if (el.contentEditable !== "plaintext-only") el.contentEditable = "true"; el.focus(); hulp("Zet sterretjes rond een woord om het *schuin* te maken."); });
      el.addEventListener("paste", function (e) { e.preventDefault(); document.execCommand("insertText", false, (e.clipboardData || window.clipboardData).getData("text/plain").slice(0, 1200)); });
      el.addEventListener("blur", function () { var t = (el.innerText || "").replace(/\u00a0/g, " ").replace(/\n{2,}/g, "\n").trim().slice(0, 1200); el.contentEditable = "false"; el.removeAttribute("contenteditable"); el.style.whiteSpace = ""; if (!t) t = was[k]; el.innerHTML = rijk(t); if (t !== was[k]) w[k] = t; else delete w[k]; tel(); });
    });
    $$("[data-b]").forEach(function (el) {
      var k = "b-" + el.dataset.b, doel = el.tagName === "image" ? el.closest("svg") : el.closest("figure") || el; doel.classList.add("bw-b"); doel.tabIndex = 0; doel.setAttribute("role", "button"); doel.setAttribute("aria-label", "Foto vervangen");
      var kies = function () { var i = document.createElement("input"); i.type = "file"; i.accept = "image/jpeg,image/png,image/webp"; i.addEventListener("change", function () { if (i.files[0]) foto(i.files[0], el, k); }); i.click(); };
      doel.addEventListener("click", kies); doel.addEventListener("keydown", function (e) { if (e.key === "Enter") kies(); });
    });
    /* links doen even niets, zo tik je ze niet per ongeluk aan */
    document.addEventListener("click", function (e) { var a = e.target.closest("a"); if (a && !balk.contains(a) && !/^#/.test(a.getAttribute("href") || "")) e.preventDefault(); }, true);
    balk.addEventListener("click", function (e) { if (e.target.closest("[data-stop]")) stop(); if (e.target.closest("[data-bewaar]")) bewaar(e.target); });
    window.addEventListener("beforeunload", function (e) { if (Object.keys(w).length) e.preventDefault(); });
  }
  function hulp(t) { balk.querySelector("[data-bw]").textContent = t; }
  function tel() { var n = Object.keys(w).length; balk.querySelector("[data-bewaar]").disabled = !n; hulp(n ? n + (n === 1 ? " aanpassing" : " aanpassingen") + " nog niet bewaard." : "Tik op een tekst of een foto met een rand."); }
  function foto(b, el, k) {
    /* verkleinen in de browser: hooguit 1600 px, de grote foto bovenaan 2400. Zo verdwijnen ook de plaats en de gegevens die een gsm in de foto stopt */
    var u = URL.createObjectURL(b), i = new Image(); i.onerror = function () { S.meld("Deze foto kan ik niet openen.", true); };
    i.onload = function () {
      var s = Math.min(1, (el.dataset.b === "hero" ? 2400 : 1600) / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement("canvas"), q = .84, d; c.width = Math.round(i.naturalWidth * s); c.height = Math.round(i.naturalHeight * s); var x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height);
      do { d = c.toDataURL("image/jpeg", q); q -= .1; } while (d.length > 1300000 && q > .3);
      hulp("Foto opladen"); S.roep("/api/team/beeld", { data: d.split(",")[1] }).then(function (r) { w[k] = r.id; $$('[data-b="' + el.dataset.b + '"]').forEach(function (e) { e.removeAttribute("srcset"); e.setAttribute(e.tagName === "image" ? "href" : "src", d); }); tel(); }, S.fout); URL.revokeObjectURL(u);
    }; i.src = u;
  }
  function bewaar(knop) { if (document.activeElement) document.activeElement.blur(); knop.disabled = true; S.roep("/api/team/site", { wijzigingen: w }).then(function () { w = {}; was = {}; tel(); S.meld("Staat online"); }, function (f) { knop.disabled = false; S.fout(f); }); }
  function stop() { if (Object.keys(w).length && !balk.dataset.zeker) { balk.dataset.zeker = 1; S.meld("Je hebt nog niet bewaard. Tik nog eens op Terug om weg te gaan.", true); return; } w = {}; location.href = "beheer.html#site"; }
})();
