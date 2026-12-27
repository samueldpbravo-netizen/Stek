/* Opent de bewerkmodus als de eigenaar uit het beheer komt (?bewerk). Voor bezoekers doet dit niets. */
(function () {
  "use strict";
  if (!/[?&]bewerk\b/.test(location.search)) return;
  var s = document.createElement("script");
  s.src = "js/systeem.js" + (window.STEK_V || "");
  document.body.appendChild(s);
})();
