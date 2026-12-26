/* "Hou je kaart bij de hand": de pagina bewaren op de gsm of bij de bladwijzers.
   Op Android en in Chrome kan dat met één tik. Een iPhone laat geen enkele website dat zelf doen, daar tonen we de twee tikken. */
(function () {
  "use strict";
  var S = window.STEK_SYS, klaar = null, W = "stek-bewaard", ua = navigator.userAgent;
  var apple = /iPhone|iPad|iPod/.test(ua) || /Macintosh/.test(ua) && navigator.maxTouchPoints > 1, android = /Android/.test(ua), mac = /Macintosh/.test(ua) && !apple;
  function lees() { try { return localStorage.getItem(W); } catch (e) { return null; } }
  function schrijf() { try { localStorage.setItem(W, "1"); } catch (e) { /* dan vragen we het nog eens */ } vakken().forEach(function (v) { v.textContent = ""; }); }
  function vakken() { return [].slice.call(document.querySelectorAll("[data-bewaar]")); }
  if (lees() || navigator.standalone || matchMedia("(display-mode: standalone), (display-mode: minimal-ui)").matches) return;
  var DEEL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3.5M8 7l4-3.8L16 7M7 11H5.5v9.5h13V11H17"/></svg>', VLAG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 3.5h11v17L12 16.2 6.5 20.5z"/></svg>';
  vakken().forEach(function (v) {
    v.innerHTML = v.dataset.bewaar === "blok"
      ? '<section class="mijn-blok bewaar"><h2>Hou je kaart bij de hand</h2><p>Zo moet je de code niet elke keer scannen.</p><div class="bewaar-doe"><button type="button" class="btn btn-klei" data-bewaar-ja>' + VLAG + (apple || android ? "Bewaar op mijn gsm" : "Bewaar bij je bladwijzers") + '</button><button type="button" class="link" data-bewaar-nee>Hoeft niet</button></div></section>'
      : '<button type="button" class="link bewaar-klein" data-bewaar-ja>' + (apple || android ? "Bewaar deze pagina op je gsm" : "Bewaar bij je bladwijzers") + "</button>";
  });
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); klaar = e; });
  window.addEventListener("appinstalled", function () { klaar = null; schrijf(); S.meld("Bewaard. Je vindt Stek nu bij je apps."); });
  document.addEventListener("click", function (e) {
    if (e.target.closest("[data-bewaar-nee]")) return schrijf();
    if (!e.target.closest("[data-bewaar-ja]")) return;
    if (klaar) { var k = klaar; klaar = null; k.prompt(); k.userChoice.then(function (u) { if (u.outcome === "accepted") schrijf(); }); return; }
    var st = apple ? ["Tik op Deel " + DEEL + ". Zie je dat niet? Tik dan eerst op de drie puntjes.", "Kies Zet op beginscherm. Bij je bladwijzers mag ook, dat staat in dezelfde lijst."]
      : android ? ["Tik rechtsboven op de drie puntjes.", "Kies Toevoegen aan startscherm. Of tik op de ster, dan staat hij bij je bladwijzers."]
      : ["Druk op " + (mac ? "Cmd" : "Ctrl") + " en D.", "Klik op Klaar."];
    var v = S.venster('<h2 class="vens-t">Nog twee tikken</h2><ol class="bewaar-zo"><li>' + st[0] + "</li><li>" + st[1] + '</li></ol><button type="button" class="btn btn-klei" data-ok>Gelukt</button>'), ok = v.querySelector("[data-ok]");
    ok.focus(); ok.addEventListener("click", function () { v.close(); schrijf(); });
  });
})();
