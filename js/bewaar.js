/* De kaart bewaren op de gsm of bij de bladwijzers. Op het startscherm zakt er één keer een melding van boven, daarna staat het in het profiel.
   Op Android en in Chrome kan dat met één tik. Een iPhone laat geen enkele website dat zelf doen, daar tonen we de twee tikken. */
(function () {
  "use strict";
  var S = window.STEK_SYS, klaar = null, W = "stek-bewaard", ua = navigator.userAgent, zak = null;
  var apple = /iPhone|iPad|iPod/.test(ua) || /Macintosh/.test(ua) && navigator.maxTouchPoints > 1, gsm = apple || /Android/.test(ua), mac = /Macintosh/.test(ua) && !apple;
  var app = navigator.standalone || matchMedia("(display-mode: standalone), (display-mode: minimal-ui)").matches;
  function lees() { try { return localStorage.getItem(W); } catch (e) { return null; } }
  function schrijf() { try { localStorage.setItem(W, "1"); } catch (e) { /* dan vragen we het nog eens */ } weg(); }
  function weg() { if (!zak) return; var z = zak; zak = null; z.classList.add("weg"); setTimeout(function () { z.remove(); }, 420); }
  var DEEL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3.5M8 7l4-3.8L16 7M7 11H5.5v9.5h13V11H17"/></svg>';
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); klaar = e; });
  window.addEventListener("appinstalled", function () { klaar = null; schrijf(); S.meld("Bewaard. Je vindt Stek nu bij je apps."); });
  function open() {
    if (klaar) { var k = klaar; klaar = null; k.prompt(); k.userChoice.then(function (u) { if (u.outcome === "accepted") schrijf(); }); return; }
    var st = apple ? ["Tik op Deel " + DEEL + ". Zie je dat niet? Tik dan eerst op de drie puntjes.", "Kies Zet op beginscherm. Bij je bladwijzers mag ook, dat staat in dezelfde lijst."]
      : gsm ? ["Tik rechtsboven op de drie puntjes.", "Kies Toevoegen aan startscherm. Of tik op de ster, dan staat hij bij je bladwijzers."]
      : ["Druk op " + (mac ? "Cmd" : "Ctrl") + " en D.", "Klik op Klaar."];
    var v = S.venster('<h2 class="vens-t">Nog twee tikken</h2><ol class="bewaar-zo"><li>' + st[0] + "</li><li>" + st[1] + '</li></ol><button type="button" class="btn btn-klei" data-ok>Gelukt</button>'), ok = v.querySelector("[data-ok]");
    ok.focus(); ok.addEventListener("click", function () { v.close(); schrijf(); });
  }
  window.STEK_BEWAAR = {
    kan: !app, naam: gsm ? "Bewaar op mijn gsm" : "Bewaar bij je bladwijzers", open: open,
    melding: function () {
      if (app || lees() || zak) return;
      zak = S.maak('<div class="zak" role="region" aria-label="Bewaar je kaart"><img src="img/app-192.png" width="46" height="46" alt=""><b>' + (gsm ? "Bewaar je kaart op je gsm" : "Bewaar je kaart bij je bladwijzers") + '</b><div><button type="button" class="btn btn-klei" data-ja>Bewaar</button><button type="button" class="btn btn-stil" data-nee>Overslaan</button></div></div>');
      document.body.appendChild(zak);
      zak.querySelector("[data-ja]").addEventListener("click", open); zak.querySelector("[data-nee]").addEventListener("click", schrijf);
    }
  };
})();
