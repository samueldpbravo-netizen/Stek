/* Uitleg in het beheer. Eén lijst met teksten voor twee dingen: het uitroepteken naast elke titel en de rondleiding rechtsboven.
   Elk stuk scherm met data-uitleg="sleutel" is vanzelf een halte in de rondleiding. */
(function () {
  "use strict";
  var S = window.STEK_SYS, stil = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var T = {
    menu: ["Hier wissel je van scherm", "Elk onderdeel heeft een eigen knop. Een getal in een bolletje betekent dat er iets op je wacht."],

    blad: ["Reservaties", "Alle tafels van één dag. Wie op de site reserveert, komt hier vanzelf bij. Je hoeft niets te vernieuwen."],
    toevoegen: ["Zelf een tafel toevoegen", "Belt er iemand, of staat er iemand aan de bar? Tik op Reservatie toevoegen. Met Print heb je de hele dag op papier."],
    dagen: ["Kies een dag", "Elke knop is een dag. Eronder staat hoeveel personen er dan komen. Staat er dicht, dan zijn jullie die dag gesloten."],
    lijst: ["Wie komt er", "Het grote getal is het aantal personen aan die tafel. Ernaast staan de naam, het telefoonnummer en wat de gast vroeg.", ["Is er|De gast zit aan tafel.", "Niet gekomen|De plaatsen komen weer vrij.", "Annuleer|De gast belt af. Je kan het altijd terugzetten."]],
    drukte: ["Hoe druk wordt het", "Elk balkje is een half uur. Hoe hoger het balkje, hoe meer mensen er dan zitten. Zo zie je wanneer je extra handen nodig hebt."],
    erna: ["De dagen erna", "Wat er de komende twee weken al vaststaat, met het uur, het aantal personen en de naam."],

    stempel: ["Stempelkaart", "Het kartonnen kaartje van vroeger, maar dan op de gsm van de gast. Bij elk bezoek geef jij één stempel. Bij sommige stempels hoort een klein cadeautje."],
    stappen: ["Zo gaat het", "De gast doet het eerste, jij het laatste. Alleen jij kan een stempel geven, zo kan niemand er thuis verzamelen."],
    wacht: ["Wie wil nu een stempel", "Hier staan de gasten die nu aan de kassa hun gsm tonen. Je ziet dezelfde naam als op hun scherm. Staat die gast voor jou, geef dan de stempel. Staat er Samen met, kijk dan of die twee hier echt samen zijn. Wie geen Google gebruikt, kan twee kaarten maken. Zie je dezelfde naam twee keer, dan staat dat erbij.", ["Geef de stempel|Er komt een stempel bij. Hoort er een cadeautje bij, dan geef je dat nu mee.", "Cadeautje later|De stempel telt al, het cadeautje blijft op de kaart staan voor een volgende keer.", "Deze gast is niet hier|De naam gaat weg en er gebeurt niets."]],
    gedaan: ["Vandaag gestempeld", "Wie vandaag al een stempel kreeg. Een gast krijgt er hooguit één per dag."],


    sollicitaties: ["Sollicitaties", "Wie op de jobpagina solliciteert, staat hier met alles wat die invulde. Wat je nog moet bekijken staat bovenaan, wie je afhandelde zakt naar onder."],
    fiche: ["Waar sta je met deze persoon", "Duid aan hoe ver je bent. Alleen jij ziet dit. Op de datum onderaan wissen we de fiche vanzelf, zoals de wet vraagt.", ["Nog te bekijken|Je deed er nog niets mee.", "Gesprek|Je belt of je sprak af.", "Aangenomen|Deze persoon begint.", "Niet nu|Er is nu geen plaats."]],

    klanten: ["Klanten", "Iedereen met een stempelkaart op de gsm. De lijst is van jullie. Je kan ze downloaden en openen in Excel. Wie een kaart zonder Google heeft, staat er zonder e-mailadres in."],
    cijfers: ["De cijfers", "Kijk vooral naar het tweede getal: hoeveel gasten kwamen terug. Gaat dat omhoog, dan werkt de stempelkaart."],
    klantlijst: ["De lijst", "Wie het vaakst komt, staat bovenaan. Vraagt iemand om vergeten te worden, tik dan op Wis. Dat moet je altijd doen als een gast het vraagt."],

    site: ["De site", "Je ziet hier jullie echte website, als kopie. Je kan niets stukmaken: bezoekers zien pas iets als jij op Publiceer tikt."],
    sitebalk: ["De knoppen", "Kies welke pagina je ziet, en of je ze ziet zoals op een computer of op een gsm. Ernaast staat hoeveel je al veranderde.", ["Maak ongedaan|Je laatste aanpassing gaat weg. Ook net na het publiceren kan je nog terug.", "Publiceer|Eerst zie je alles nog eens op een rij. Zeg je ja, dan staat het op de echte website."]],
    kopie: ["De kopie van jullie site", "Bij elke tekst en elke foto staat een potloodje.", ["Een tekst|Tik op het potlood, typ, en tik op Klaar.", "Een foto|Tik op Foto en kies er een van je toestel.", "Uren en gerechten|Tik op de groene knop die erbij staat."]],
    lijsten: ["Liever in een lijst", "Dezelfde dingen, maar onder elkaar. Handig als je de hele kaart vernieuwt of een vakantie toevoegt.", ["Prijzen en allergenen|Per gerecht een prijs, vegetarisch of vegan, en wat erin zit. Vul je niets in, dan staat er niets.", "Vragen van gasten|Over honden, rolstoelen en kinderstoelen. Je antwoord staat op de infopagina.", "Engelse teksten|Gasten kunnen de site in het Engels lezen. Verander je een tekst, zet dan hier het Engels."]],
    versies: ["Vorige versies", "Elke keer dat iemand publiceert, bewaren we hoe de site eruitzag. Beviel het niet? Tik op Zet terug. Ook dat kan je weer terugdraaien."],

    instellingen: ["Instellingen", "Dit stel je één keer goed in en daarna kom je hier bijna nooit meer."],
    cadeaus: ["Wat een gast krijgt", "Per stempel kies je wat er klaarstaat. Enkel een stempel mag ook. Hou het klein, zo kost het weinig en blijft het leuk. Mag een gast een kaart maken zonder Google, dan doen er meer mensen mee, maar kan iemand ook een tweede kaart maken. Brengt een gast een vriend mee die nog geen kaart had, dan krijgen ze allebei korting. Het systeem geeft dat enkel als ze op dezelfde dag allebei aan de kassa staan."],
    code: ["De code voor op tafel", "Een gast scant ze met de gsm en ziet meteen wat er te krijgen valt. Print ze en leg ze op tafel of bij de rekening."],
    resinst: ["Online reserveren", "Hiermee bepaal je hoeveel er via de site kan. Een tafel die je zelf toevoegt, mag er altijd bij.", ["Stoelen|Hoeveel stoelen je vrijgeeft voor wie online reserveert. Hou er een paar over voor wie binnenloopt.", "Hoe lang bezet|Na die tijd is de tafel vanzelf weer vrij. Gewoon is twee uur."]],
    jobinst: ["Jobs", "Zoek je niemand, vink het dan uit. De jobpagina zegt dan dat er nu geen plaats is."],
    team: ["Wie mag in dit beheer", "Iedereen gebruikt het eigen Google-account. Gaat er iemand weg? Tik op Weg, dan kan die meteen niet meer binnen.", ["Eigenaar|Ziet en mag alles.", "Team|Ziet de reservaties en geeft stempels.", "Websitebouwer|Past de site en de instellingen aan. Ziet geen gasten."]],
    log: ["Wie deed wat", "Hier zie je wie iets veranderde en wanneer. Handig als er iets niet klopt."]
  };
  function lijst(t) { return t[2] ? '<dl class="ul-lijst">' + t[2].map(function (x) { var d = x.split("|"); return "<div><dt>" + d[0] + "</dt><dd>" + d[1] + "</dd></div>"; }).join("") + "</dl>" : ""; }
  function knop(k) { return '<button type="button" class="ul-knop" data-info="' + k + '" aria-label="Uitleg: ' + S.esc(T[k][0]) + '">!</button>'; }
  function toon(k) { var t = T[k]; if (!t) return; var ok = S.venster('<h2 class="vens-t">' + t[0] + '</h2><p class="vens-p">' + t[1] + "</p>" + lijst(t) + '<button type="button" class="btn btn-ink vens-ok">Duidelijk</button>', "ul-blad").querySelector(".vens-ok"); ok.focus({ preventScroll: true }); ok.addEventListener("click", function () { ok.closest("dialog").close(); }); }
  document.addEventListener("click", function (e) { var b = e.target.closest("[data-info]"); if (b) { e.preventDefault(); e.stopPropagation(); toon(b.dataset.info); } }, true);

  /* ---------- rondleiding: het scherm wordt donker, één stuk blijft licht, met de uitleg ernaast ---------- */
  var laag = null, haltes, nu, opties, vorigeFocus;
  /* o.menu: ook het menu tonen. o.verder: { naam, ga } voor het volgende scherm */
  function start(o) {
    if (laag) stop(); opties = o || {}; vorigeFocus = document.activeElement; nu = 0; verzamel();
    if (!haltes.length) return;
    laag = S.maak('<div class="rl"><div class="rl-licht" aria-hidden="true"></div><section class="rl-kaart" role="dialog" aria-modal="true" aria-labelledby="rl-t"><p class="rl-n"></p><h2 id="rl-t"></h2><p class="rl-p"></p><div class="rl-l"></div><div class="rl-doe"><button type="button" class="link" data-rl="stop">Stop</button><span></span><button type="button" class="btn btn-line" data-rl="terug">Vorige</button><button type="button" class="btn btn-klei" data-rl="verder">Volgende</button></div></section></div>');
    document.body.appendChild(laag); document.documentElement.classList.add("rl-aan");
    laag.addEventListener("click", function (e) { var b = e.target.closest("[data-rl]"); if (b) stap(b.dataset.rl); });
    addEventListener("scroll", plaats, { passive: true }); addEventListener("resize", plaats); document.addEventListener("keydown", toets, true); zet();
  }
  function verzamel() { haltes = [].slice.call(document.querySelectorAll("[data-uitleg]")).filter(function (e) { return T[e.dataset.uitleg] && e.offsetWidth && (e.dataset.uitleg !== "menu" || opties.menu); }).map(function (e) { return e.dataset.uitleg; }).filter(function (k, i, a) { return a.indexOf(k) === i; }); }
  function doel() { return document.querySelector('[data-uitleg="' + haltes[nu] + '"]'); }
  function stap(w) {
    if (w === "stop") return stop();
    if (w === "terug") { if (nu) { nu--; zet(); } return; }
    if (nu < haltes.length - 1) { nu++; zet(); return; }
    var v = opties.verder; stop(); if (v) v.ga(); else if (opties.klaar) opties.klaar();
  }
  function toets(e) {
    if (e.key === "Escape") { e.preventDefault(); stop(); } else if (e.key === "ArrowRight") { e.preventDefault(); stap("verder"); } else if (e.key === "ArrowLeft") { e.preventDefault(); stap("terug"); }
    else if (e.key === "Tab") { var k = [].slice.call(laag.querySelectorAll("button:not([hidden])")), i = k.indexOf(document.activeElement); e.preventDefault(); k[(i + (e.shiftKey ? -1 : 1) + k.length) % k.length].focus(); }
  }
  function zet() {
    var t = T[haltes[nu]], q = function (s) { return laag.querySelector(s); }, laatste = nu === haltes.length - 1;
    q(".rl-n").textContent = (opties.naam ? opties.naam + ", " : "") + (nu + 1) + " van " + haltes.length; q("h2").textContent = t[0]; q(".rl-p").textContent = t[1]; q(".rl-l").innerHTML = lijst(t);
    q('[data-rl="terug"]').hidden = !nu; var v = q('[data-rl="verder"]'); v.textContent = !laatste ? "Volgende" : opties.verder ? "Naar " + opties.verder.naam : "Klaar";
    var el = doel(); if (el && haltes[nu] !== "menu") {
      /* het stuk komt bovenaan het vrije deel van het scherm, de kaart met uitleg krijgt de rest */
      var r = el.getBoundingClientRect(), kh = laag.querySelector(".rl-kaart").offsetHeight, H = innerHeight, vrij = innerWidth < 900 ? H - kh - 40 : H - 60, mik = r.height < vrij ? Math.max(24, (vrij - r.height) / 2) : 24;
      var naar = Math.max(0, scrollY + r.top - mik), hier = nu; scrollTo({ top: naar, behavior: stil || !nu ? "auto" : "smooth" });
      /* kwam de pagina nog in beweging door iets dat later laadde, zet haar dan alsnog juist */
      setTimeout(function () { if (!laag || nu !== hier) return; var e = doel(); if (!e) return; var t = Math.max(0, Math.min(document.documentElement.scrollHeight - innerHeight, scrollY + e.getBoundingClientRect().top - mik)); if (Math.abs(t - scrollY) > 6) scrollTo({ top: t, behavior: "auto" }); plaats(); }, 500);
    }
    plaats(); setTimeout(plaats, 80); setTimeout(plaats, 420); v.focus({ preventScroll: true });
  }
  function plaats() {
    if (!laag) return; var el = doel(); if (!el) return;
    var r = el.getBoundingClientRect(), W = innerWidth, H = innerHeight, k = laag.querySelector(".rl-kaart"), l = laag.querySelector(".rl-licht"), kw = k.offsetWidth, kh = k.offsetHeight, smal = W < 900, m = 10;
    var a = { l: Math.max(6, r.left - m), t: Math.max(6, r.top - m), r: Math.min(W - 6, r.right + m), b: Math.min(H - 6, r.bottom + m) }, x, y;
    if (smal) { x = (W - kw) / 2; if (r.top > H * .5) y = Math.max(12, Math.min(a.t - kh - 14, 90)); else { y = H - kh - 14; a.b = Math.min(a.b, y - 14); } }
    else {
      var rechts = W - a.r - 24, links = a.l - 24, onder = H - a.b - 24;
      if (rechts >= kw) { x = a.r + 16; y = a.t; } else if (links >= kw && links > 260) { x = a.l - kw - 16; y = a.t; }
      else if (onder >= kh) { x = a.l; y = a.b + 16; } else if (a.t - 24 >= kh) { x = a.l; y = a.t - kh - 16; }
      else { x = W - kw - 28; y = H - kh - 28; }
      x = Math.max(16, Math.min(W - kw - 16, x)); y = Math.max(16, Math.min(H - kh - 16, y));
    }
    l.style.cssText = "left:" + a.l + "px;top:" + a.t + "px;width:" + Math.max(20, a.r - a.l) + "px;height:" + Math.max(20, a.b - a.t) + "px"; k.style.transform = "translate(" + Math.round(x) + "px," + Math.round(y) + "px)"; laag.classList.add("klaar");
  }
  function stop() {
    if (!laag) return; laag.remove(); laag = null; document.documentElement.classList.remove("rl-aan");
    removeEventListener("scroll", plaats); removeEventListener("resize", plaats); document.removeEventListener("keydown", toets, true);
    if (vorigeFocus && vorigeFocus.isConnected) vorigeFocus.focus({ preventScroll: true });
  }
  window.STEK_UITLEG = { knop: knop, toon: toon, start: start, stop: stop, loopt: function () { return !!laag; }, teksten: T };
})();
