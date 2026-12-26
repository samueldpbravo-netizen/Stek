/* Een cadeaubon klaarzetten. De bon zelf wordt aan de bar gemaakt, als er betaald is. Tot dan onthouden we hem. */
(function () {
  "use strict";
  var S = window.STEK_SYS, B = window.STEK_BON, esc = S.esc, f, inst, ik = null;
  function $(s, el) { return (el || document).querySelector(s); }
  function knop(naam, w, t) { return '<label class="keuze"><input type="radio" name="' + naam + '" value="' + esc(w) + '"><span>' + esc(t) + "</span></label>"; }
  f = $("[data-form]");
  S.roep("/api/zaak").then(function (z) {
    inst = z.bon;
    if (!inst.aan) { f.innerHTML = "<p>Cadeaubonnen zijn er nu alleen aan de bar.</p>"; return; }
    $("[data-bedragen]").innerHTML = inst.bedragen.map(function (c) { return knop("bedrag", c, S.euro(c)); }).join("") + knop("bedrag", "ander", "Ander bedrag");
    $("[data-stijl]").innerHTML = B.stijlen.map(function (s) { return knop("stijl", s[0], s[1]); }).join("");
    f.bedrag.value = String(inst.bedragen[Math.min(1, inst.bedragen.length - 1)]); f.stijl.value = "blad"; toon();
    S.roep("/api/ik").then(function (u) { ik = u; f.van.value = f.van.value || ik.naam.slice(0, 40); f.email.value = f.email.value || ik.email; toon(); }, function () { /* niet ingelogd, hoeft niet */ });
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
      $("[data-form-vak]").hidden = true; $(".res-zin").hidden = true; var v = $("[data-klaar]"); v.hidden = false;
      var mijn = ik && ik.email === f.email.value.trim().toLowerCase(), wie = f.ontvanger.value.trim();
      if (S.demo && !mijn) localStorage.setItem("stek-demo-gast", JSON.stringify([f.van.value.trim(), f.email.value.trim().toLowerCase()]));
      v.innerHTML = '<div class="bon-klaar"><div class="ticket ticket-los"><span class="ticket-gat" aria-hidden="true"></span><p class="ticket-t">Staat klaar voor je volgende bezoek</p><p class="ticket-u">' + esc(u.nummer) + '</p><p class="ticket-p">' + S.euro(c) + ", voor " + esc(f.voor.value) + '</p><p class="ticket-k">Zeg dit nummer aan de bar en betaal daar. Dan maken we de bon en ' + (wie ? "vertrekt hij naar " + esc(wie) : "krijg jij hem per mail") + ".</p>" +
        '<p class="ticket-k">' + (mijn ? "Hij staat ook op je kaart. Tik bij je bezoek op Ik ben er, dan zien wij hem meteen." : "Geen zin om het nummer te onthouden? Log in met " + esc(f.email.value.trim()) + ", dan staat hij op je kaart en zien wij hem meteen.") + '</p><a class="btn btn-klei" href="mijn.html">' + (mijn ? "Naar mijn kaart" : "Zet hem op mijn kaart") + "</a>" + (S.demo ? '<p class="demo-tip">In het voorbeeld: open <a href="beheer.html#bonnen" target="_blank" rel="noopener">de cadeaubonnen in het beheer</a> en tik op Betaald, maak de bon.</p>' : "") + '</div><div class="bon-straks"><p>Zo ziet hij er straks uit</p>' + $("[data-voorbeeld]").innerHTML + "</div></div>";
      scrollTo(0, 0);
    }, function (x) { w.hidden = false; w.textContent = x.message; });
  });
})();
