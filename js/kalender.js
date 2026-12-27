/*
  De stempelkaart: elk bezoek is een blaadje van een scheurkalender met een stempel erop. Zo tel je zelf en zie je bij welke stempel je iets krijgt.
  STEK_KALENDER(stappen, { na: 8, was: 2, nu: 3, klein: true }) geeft de html. na = bezoeken voor dit blad, was = al gekomen, nu = het volgende, vast = niets om op te tikken.
*/
(function () {
  "use strict";
  var LIJN = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
  var TEKEN = {
    korting: '<path d="M6 18L18 6M7.5 9.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM16.5 18.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"/>',
    drank: '<path d="M4 10h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM16 11h1.500a2.500 2.500 0 0 1 0 5H16M8 7c-1-1.300 1-2 0-3.500M12 7c-1-1.300 1-2 0-3.500"/>',
    zoet: '<circle cx="12" cy="12" r="8.500"/><path d="M12 12.500a1.200 1.200 0 1 1 1.300-1.300c0 2.200-4.600 2.700-4.600-.6 0-4.600 7.800-4.300 7.800 1.200 0 3.300-2.700 5-5.200 4.900"/>',
    iets: '<path d="M4 11h16v9H4zM3 7.500h18V11H3zM12 7.500V20M12 7.500C10.500 3 6 3.500 6.800 6c.4 1.300 2.700 1.500 5.200 1.500s4.800-.2 5.200-1.500C18 3.500 13.500 3 12 7.500z"/>',
    blad: '<path d="M12 3l6 9.500-6 5.500-6-5.700C7.300 9 9.500 5.500 12 3zM12 3v18M12 14l4-3.500"/>'
  };
  var T = window.STEK_T;
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function svg(n) { return '<svg viewBox="0 0 24 24" aria-hidden="true" ' + LIJN + ">" + TEKEN[n] + "</svg>"; }
  window.STEK_KALENDER = function (stappen, o) {
    o = o || {}; var na = o.na || 0;
    return '<ol class="kal' + (o.klein ? " kal-klein" : "") + '">' + stappen.map(function (s, i) {
      var nr = na + i + 1, soort = s ? (TEKEN[s.soort] && s.soort !== "blad" ? s.soort : "iets") : "", was = i < (o.was || 0), kort = s ? T(s.titel.replace(/ van ons$/, "")) : "";
      var in_ = '<span class="kal-blad"><i>' + nr + "</i>" + (was ? svg("blad") : s ? svg(soort) : '<u></u>') + "</span>";
      var naam = T("Stempel {0}", nr) + ": " + T(s ? s.titel : "een stempel") + (was ? ", " + T("al geweest") : "");
      return '<li class="' + (s ? "kal-gift kal-" + soort : "kal-leeg") + (was ? " was" : "") + (nr === o.nu ? " nu" : "") + '" style="--k:' + i + '"' + (o.klein && !o.vast ? "" : ' aria-label="' + esc(naam) + '"') + ">" + (o.klein && !o.vast ? '<button type="button" data-dag="' + i + '" aria-label="' + esc(naam) + '">' + in_ + "</button>" : in_ + (o.klein ? "" : "<b>" + esc(kort) + "</b>")) + "</li>";
    }).join("") + "</ol>";
  };
})();
