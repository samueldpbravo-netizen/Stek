/* De cadeaubon als kaart: een voorkant in drie stijlen, met bedrag, naam en boodschap. */
(function () {
  "use strict";
  var BLAD = "M89 5 L152.5 105 L89.5 155.5 L33 103 C46 72 64 40 89 5 Z", K = ["#66733a", "#7c8c3f", "#4e5a2a", "#a5522f", "#dba964"];
  function bladeren() {
    var s = 11, r = function () { s = s * 16807 % 2147483647; return s / 2147483647; }, h = "";
    for (var y = 0; y < 4; y++) for (var x = 0; x < 7; x++) h += '<path d="' + BLAD + '" fill="' + K[Math.floor(r() * 4.4)] + '" transform="translate(' + (x * 118 - 50 + (y % 2) * 55 + r() * 22).toFixed(0) + " " + (y * 108 - 60 + r() * 20).toFixed(0) + ") rotate(" + (r() * 360).toFixed(0) + ' 90 85) scale(.86)"/>';
    return '<svg viewBox="0 0 720 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="720" height="340" fill="#3d4524"/>' + h + "</svg>";
  }
  window.STEK_BON = {
    stijlen: [["blad", "Bladeren"], ["koffie", "Koffie"], ["tulpen", "Tulpen"]],
    beeld: function (s) { return s === "koffie" ? '<img src="img/latte.jpg" alt="">' : s === "tulpen" ? '<img src="img/tulpen.jpg" alt="" class="hoog">' : bladeren(); },
    kaart: function (b, esc) {
      return '<article class="bon"><div class="bon-beeld">' + this.beeld(b.stijl) + '<span class="bon-merk"><svg viewBox="0 0 180 172" aria-hidden="true"><use href="#i-leaf"/></svg>stek</span></div><div class="bon-tekst"><p class="bon-bedrag">' + esc(b.toon) + '</p><p class="bon-voor">voor ' + (b.voor ? esc(b.voor) : "&hellip;") + "</p>" + (b.boodschap ? '<p class="bon-zin">' + esc(b.boodschap).replace(/\n/g, "<br>") + "</p>" : "") + '<p class="bon-van">' + (b.van ? "van " + esc(b.van) : "") + "</p></div></article>";
    }
  };
})();
