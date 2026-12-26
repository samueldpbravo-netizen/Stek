/* Een cadeaubon maken. Hier wordt niets betaald: dat gebeurt aan de bar, pas daarna werkt de bon. */
(function () {
  "use strict";
  var S = window.STEK_SYS, B = window.STEK_BON, esc = S.esc, f, inst;
  function $(s, el) { return (el || document).querySelector(s); }
  function knop(naam, w, t) { return '<label class="keuze"><input type="radio" name="' + naam + '" value="' + esc(w) + '"><span>' + esc(t) + "</span></label>"; }
  f = $("[data-form]");
  S.roep("/api/zaak").then(function (z) {
    inst = z.bon;
    if (!inst.aan) { f.innerHTML = "<p>Cadeaubonnen zijn er nu alleen aan de bar.</p>"; return; }
    $("[data-bedragen]").innerHTML = inst.bedragen.map(function (c) { return knop("bedrag", c, S.euro(c)); }).join("") + knop("bedrag", "ander", "Ander bedrag");
    $("[data-stijl]").innerHTML = B.stijlen.map(function (s) { return knop("stijl", s[0], s[1]); }).join("");
    f.bedrag.value = String(inst.bedragen[Math.min(1, inst.bedragen.length - 1)]); f.stijl.value = "blad"; toon();
    S.roep("/api/ik").then(function (ik) { f.van.value = f.van.value || ik.naam; f.email.value = f.email.value || ik.email; toon(); }, function () { /* niet ingelogd, hoeft niet */ });
  }, S.fout);
  function bedrag() { if (f.bedrag.value !== "ander") return +f.bedrag.value; var n = +f.ander.value.replace(",", ".").replace(/[^\d.]/g, ""); return Math.round(n * 100) || 0; }
  function toon() {
    $("[data-ander]").hidden = f.bedrag.value !== "ander";
    $("[data-voorbeeld]").innerHTML = B.kaart({ stijl: f.stijl.value, toon: S.euro(bedrag()), voor: f.voor.value, van: f.van.value, boodschap: f.boodschap.value }, esc);
  }
  f.addEventListener("input", toon); f.addEventListener("change", function (e) { toon(); if (e.target.value === "ander") f.ander.focus(); });
  f.addEventListener("submit", function (e) {
    e.preventDefault(); var c = bedrag(), n = "", w = $("[data-fout]"), mail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (c < inst.van || c > inst.tot || c % 100) n = "Kies een rond bedrag tussen " + S.euro(inst.van) + " en " + S.euro(inst.tot) + ".";
    else if (!f.voor.value.trim() || !f.van.value.trim()) n = "Vul in voor wie de bon is en van wie.";
    else if (!mail.test(f.email.value.trim()) || f.ontvanger.value.trim() && !mail.test(f.ontvanger.value.trim())) n = "Kijk het e-mailadres na.";
    w.hidden = !n; w.textContent = n; if (n) return;
    S.roep("/api/bon", { bedrag: c, van: f.van.value, voor: f.voor.value, boodschap: f.boodschap.value, stijl: f.stijl.value, email: f.email.value, ontvanger: f.ontvanger.value, website: f.website.value }).then(function (u) {
      $("[data-form-vak]").hidden = true; var v = $("[data-klaar]"); v.hidden = false;
      v.innerHTML = '<div class="bon-klaar"><div class="ticket ticket-los"><span class="ticket-gat" aria-hidden="true"></span><p class="ticket-t">Zeg dit aan de bar</p><p class="ticket-u">' + esc(u.nummer) + '</p><p class="ticket-p">' + S.euro(c) + ", voor " + esc(f.voor.value) + '</p><p class="ticket-k">' + (f.ontvanger.value.trim() ? "Zodra je betaald hebt, vertrekt de bon naar " + esc(f.ontvanger.value.trim()) + "." : "Zodra je betaald hebt, krijg jij de bon per mail.") + " We houden je aanvraag 14 dagen bij.</p>" + (S.demo ? '<p class="demo-tip">In het voorbeeld: open <a href="beheer.html#bonnen" target="_blank" rel="noopener">de bonnen in het beheer</a> en tik op Betaald.</p>' : "") + "</div>" + $("[data-voorbeeld]").innerHTML + "</div>";
      scrollTo(0, 0);
    }, function (x) { w.hidden = false; w.textContent = x.message; });
  });
})();
