/* De bon van wie hem kreeg. De code staat achter # in de link, dus ze komt nooit in een serverlog terecht. */
(function () {
  "use strict";
  var S = window.STEK_SYS, B = window.STEK_BON, esc = S.esc, v = document.querySelector("[data-in]"), code = location.hash.slice(1).toUpperCase().replace(/[^A-Z0-9]/g, "");
  function vraag(t) {
    v.innerHTML = '<h1 class="h1">Heb je een <em>bon?</em></h1><form class="bon-zoek"><label class="veld"><span>De code van je bon</span><input name="code" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-XXXX-XXXX" maxlength="24" required></label><button class="btn btn-klei">Bekijk</button></form>' + (t ? '<p class="fout" role="alert">' + esc(t) + "</p>" : "");
    v.querySelector("form").addEventListener("submit", function (e) { e.preventDefault(); kijk(e.target.code.value.toUpperCase().replace(/[^A-Z0-9]/g, "")); });
  }
  function kijk(c) {
    S.roep("/api/bon/bekijk", { code: c }).then(function (b) {
      var werkt = b.status === "actief", d = c.replace(/(.{4})(?=.)/g, "$1 ");
      v.innerHTML = B.kaart({ stijl: b.stijl, toon: S.euro(werkt ? b.saldo : b.bedrag), voor: b.voor, van: b.van, boodschap: b.boodschap }, esc) +
        '<div class="bon-onder">' + (werkt ? "<p>" + (b.saldo < b.bedrag ? "Nog " + S.euro(b.saldo) + " van " + S.euro(b.bedrag) + ". " : "") + "Toon dit aan de bar. Geldig tot en met " + S.datum(b.geldig_tot, true) + '.</p><dl class="bon-code"><div><dt>Nummer</dt><dd>' + esc(b.nummer) + "</dd></div><div><dt>Code</dt><dd>" + d.slice(0, -4) + "<b>" + d.slice(-4) + '</b></dd></div></dl><div class="bon-knoppen"><a class="btn btn-klei" href="reserveren.html">Reserveer een tafel</a><button type="button" class="link" data-print>Print</button></div>' : "<p>" + (b.status === "op" ? "Deze bon is helemaal op. Fijn dat je er was." : "Deze bon werkt niet meer.") + "</p>") + "</div>";
      var p = v.querySelector("[data-print]"); if (p) p.addEventListener("click", function () { print(); });
    }, function (f) { vraag(f.message); });
  }
  if (code.length === 16) kijk(code); else vraag(code ? "Deze code is niet volledig." : "");
})();
