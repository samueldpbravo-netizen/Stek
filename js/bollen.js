/*
  De kaart van de gast: elk bezoek is een bolletje met het logo van Stek erin, bijna in dezelfde kleur als de bol. Vandaag staat in kleur.
  STEK_BOLLEN(stappen, { na: 12, was: 2, nu: 3, vandaag: true, vers: 2 }) geeft de html.
  na = bezoeken voor dit blad, was = al gekomen op dit blad, nu = het bezoek dat in kleur staat, vandaag = zet er "Vandaag" bij, vers = pas gestempeld, vast = niets om op te tikken.
*/
(function () {
  "use strict";
  var LIJN = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"', T = window.STEK_T;
  var TEKEN = {
    korting: '<path d="M6 18L18 6M7.5 9.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM16.5 18.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"/>',
    drank: '<path d="M4 10h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM16 11h1.500a2.500 2.500 0 0 1 0 5H16M8 7c-1-1.300 1-2 0-3.500M12 7c-1-1.300 1-2 0-3.500"/>',
    zoet: '<circle cx="12" cy="12" r="8.500"/><path d="M12 12.500a1.200 1.200 0 1 1 1.300-1.300c0 2.200-4.600 2.700-4.600-.6 0-4.600 7.800-4.300 7.800 1.200 0 3.300-2.700 5-5.200 4.900"/>',
    iets: '<path d="M4 11h16v9H4zM3 7.500h18V11H3zM12 7.500V20M12 7.500C10.500 3 6 3.500 6.800 6c.4 1.300 2.700 1.500 5.200 1.500s4.800-.2 5.200-1.500C18 3.500 13.500 3 12 7.500z"/>',
    vink: '<path d="M5 12.500l4.700 4.700L19.500 7"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    tafel: '<path d="M3 9h18M6 9l-1.500 11M18 9l1.500 11M8 5h8"/>',
    vriend: '<circle cx="9" cy="8.500" r="3.500"/><path d="M2.500 20c0-3.900 2.900-6 6.500-6s6.500 2.100 6.500 6M16 5.300a3.500 3.500 0 0 1 0 6.400M18 14.600c2.200.8 3.500 2.700 3.500 5.400"/>',
    pen: '<path d="M4 20l1-4.500L16.500 4 20 7.500 8.500 19z"/>', mail: '<path d="M3.500 6h17v12.500h-17zM4 6.500l8 6.500 8-6.500"/>', gsm: '<path d="M7 3h10v18H7zM10.500 18h3"/>', blad: '<path d="M6 3h9l4 4v14H6zM9.500 11h6M9.500 15h6"/>', pijl: '<path d="M9 5l7 7-7 7"/>', terug: '<path d="M15 5l-7 7 7 7"/>', taal: '<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c-5 5-5 12 0 17 5-5 5-12 0-17z"/>'
  };
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function svg(n, k) { return '<svg class="' + (k || "bol-t") + '" viewBox="0 0 24 24" aria-hidden="true" ' + LIJN + ">" + TEKEN[n] + "</svg>"; }
  function soort(s) { return s && TEKEN[s.soort] ? s.soort : "iets"; }
  var STEK = '<svg class="bol-stek" aria-hidden="true"><use href="#i-leaf"/></svg>';
  /* wat er in het bolletje past: "10%", "Drankje", "Iets zoets". De volledige naam komt als je erop tikt */
  function kort(s) { var m = /^(\d{1,2}%)/.exec(s.titel); return s.soort === "korting" && m ? m[1] : { korting: "Korting", drank: "Drankje", zoet: "Iets zoets" }[s.soort] || "Cadeau"; }
  function bol(s, nr, o) {
    var pct = s && s.soort === "korting" && /^\d/.test(kort(s));
    if (o.was) return "<i>" + nr + "</i>" + svg("vink");
    return (o.vandaag ? "<span>" + T("Vandaag") + "</span>" : "<i>" + nr + "</i>") + (s ? pct ? '<b class="bol-groot">' + kort(s) + "</b>" : svg(soort(s)) + "<span>" + T(kort(s)) + "</span>" : "");
  }
  window.STEK_BOLLEN = function (stappen, o) {
    var na = o.na || 0, tag = o.vast ? "span" : 'button type="button"';
    return '<ol class="bollen' + (o.in ? " in" : "") + (o.klein ? " bollen-klein" : "") + '">' + stappen.map(function (s, i) {
      var nr = na + i + 1, was = i < (o.was || 0), nu = nr === o.nu, naam = T("Bezoek {0}", nr) + ": " + T(s ? s.titel : "Een stempel erbij") + (was ? ", " + T("al geweest") : "");
      return '<li class="bol ' + (s ? "bol-gift" : "bol-leeg") + (was ? " was" : "") + (nu ? " nu" : "") + (nr === o.vers ? " vers" : "") + '" style="--i:' + i + '"><' + tag + ' class="bol-in" data-bol="' + nr + '" aria-label="' + esc(naam) + '">' + STEK + bol(s, nr, { was: was, vandaag: nu && o.vandaag }) + "</" + tag.split(" ")[0] + "></li>";
    }).join("") + "</ol>";
  };
  /* zoveel bezoeken op één blad: drie rijen van vier, altijd recht onder elkaar */
  window.STEK_BOLLEN.blad = 12;
  window.STEK_BOLLEN.svg = svg; window.STEK_BOLLEN.soort = soort; window.STEK_BOLLEN.kort = kort; window.STEK_BOLLEN.stek = STEK;
})();
