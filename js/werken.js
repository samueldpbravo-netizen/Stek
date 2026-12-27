/* Werken bij Stek: kies functie en dagdelen, je fiche (een plantlabel) vult zich in en gaat naar het beheer. */
(function () {
  "use strict";
  var D = window.STEK, S = window.STEK_SYS, T = S.T;

  /* De functies en of er een vacature is, komen uit het beheer. Dit is wat er staat als dat niet lukt */
  var JOB = {
    open: true,
    functies: [
      { naam: "Zaal en terras", uitleg: "Gasten helpen, afruimen en tafels klaarzetten, binnen en op het terras." },
      { naam: "Koffiebar", uitleg: "Koffie, thee en de andere drankjes maken." },
      { naam: "Keuken", uitleg: "Mee het ontbijt en de lunch klaarmaken." }
    ],
    dagdelen: [["vm", "voormiddag"], ["nm", "namiddag"]],
    vakanties: ["Herfstvakantie", "Kerstvakantie", "Krokusvakantie", "Paasvakantie", "Juli", "Augustus"]
  };

  var DAGEN = ["zondag", "maandag", "dinsdag", "woensdag", "donderdag", "vrijdag", "zaterdag"];
  var KORT = ["Zo", "Ma", "Di", "Wo", "Do", "Vr", "Za"];
  var MAANDEN = ["januari", "februari", "maart", "april", "mei", "juni", "juli", "augustus", "september", "oktober", "november", "december"];
  var VOLGORDE = [1, 2, 3, 4, 5, 6, 0];
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(s, el) { return (el || document).querySelector(s); }
  function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
  function pad(n) { return String(n).padStart(2, "0"); }
  function lijst(a) { return a.length <= 1 ? a.join("") : a.slice(0, -1).join(", ") + " " + T("en") + " " + a[a.length - 1]; }
  /* wat de sollicitant leest. Naar het beheer gaat altijd het Nederlands */
  function toon(l) { return l.map(function (x) { return T(x); }).join(", "); }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  S.roep("/api/zaak").then(function (z) { if (z.jobs) { JOB.open = z.jobs.open; if (z.jobs.functies.length) JOB.functies = z.jobs.functies; } }, function () { /* dan de vaste lijst */ }).then(begin);

  function begin() {
  var form = $("[data-form]");
  if (!form) return;
  var open = VOLGORDE.filter(function (d) { return D.hours[d]; });

  /* ---------- Vacature en korte feiten ---------- */
  $("[data-vacature]").hidden = JOB.open;
  $("[data-feit-wat]").textContent = cap((function (n) { return n.length < 2 ? n.join("") : n.slice(0, -1).join(", ") + " " + T("of") + " " + n[n.length - 1]; })(JOB.functies.map(function (f) { return T(f.naam).toLowerCase(); })));
  (function () {
    var aaneen = open.every(function (d, i) { return i === 0 || d === open[i - 1] + 1; });
    var zelfde = open.every(function (d) { return D.hours[d].join() === D.hours[open[0]].join(); });
    var dagen = aaneen && open.length > 2 ? T("{0} tot {1}", T(KORT[open[0]]), window.STEK_TAAL === "en" ? T(KORT[open[open.length - 1]]) : KORT[open[open.length - 1]].toLowerCase()) : open.map(function (d) { return T(KORT[d]); }).join(", ");
    $("[data-feit-wanneer]").textContent = dagen;
    $("[data-feit-uren]").textContent = zelfde ? T("{0} tot {1}", D.hours[open[0]][0], D.hours[open[0]][1]) : T("uren verschillen per dag");
    var dicht = VOLGORDE.filter(function (d) { return !D.hours[d]; }).map(function (d) { return T(DAGEN[d]); });
    $("[data-dagdeel-uitleg]").textContent = T("Stek opent om {0} en sluit om {1}.", D.hours[open[0]][0], D.hours[open[0]][1]) + (dicht.length ? " " + T("Op {0} is Stek dicht.", lijst(dicht)) : "");
  })();

  /* ---------- Functies ---------- */
  var functieBox = $("[data-functies]");
  JOB.functies.concat([{ naam: "Maakt niet uit", uitleg: "Waar het nodig is." }]).forEach(function (f) {
    var l = document.createElement("label");
    l.className = "rol";
    l.innerHTML = '<input type="checkbox" name="functie"><b></b><span></span>';
    $("input", l).value = f.naam;
    $("b", l).textContent = f.naam;
    $("span", l).textContent = f.uitleg;
    functieBox.appendChild(l);
  });

  /* ---------- Week ---------- */
  var week = $("[data-weekkies]");
  VOLGORDE.forEach(function (d) {
    var dag = document.createElement("div");
    dag.className = "dag";
    var naam = document.createElement("div");
    naam.className = "dag-naam";
    naam.textContent = T(KORT[d]);
    naam.setAttribute("aria-hidden", "true");
    dag.appendChild(naam);
    if (!D.hours[d]) {
      var p = document.createElement("p");
      p.className = "dicht";
      p.textContent = "dicht";
      dag.appendChild(p);
    } else {
      JOB.dagdelen.forEach(function (dd) {
        var b = document.createElement("button");
        b.type = "button";
        b.dataset.dag = d;
        b.dataset.deel = dd[0];
        b.setAttribute("aria-pressed", "false");
        b.setAttribute("aria-label", cap(T(DAGEN[d])) + " " + T(dd[1]));
        b.textContent = dd[1];
        b.addEventListener("click", function () { b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true")); bijwerken(); });
        dag.appendChild(b);
      });
    }
    week.appendChild(dag);
  });
  var knoppen = function () { return $$("button[data-dag]", week); };
  $$("[data-snel]").forEach(function (k) {
    k.addEventListener("click", function () {
      var w = k.dataset.snel;
      knoppen().forEach(function (b) {
        var d = +b.dataset.dag;
        b.setAttribute("aria-pressed", String(w === "alles" || (w === "za" && d === 6) || (w === "week" && d >= 1 && d <= 5)));
      });
      bijwerken();
    });
  });
  function gekozenDagen(kort) {
    var uit = [];
    VOLGORDE.forEach(function (d) {
      var aan = knoppen().filter(function (b) { return +b.dataset.dag === d && b.getAttribute("aria-pressed") === "true"; });
      if (!aan.length) return;
      var deel = aan.length === JOB.dagdelen.length ? "hele dag" : JOB.dagdelen.filter(function (x) { return x[0] === aan[0].dataset.deel; })[0][1];
      uit.push(kort ? T(KORT[d]) + " " + T(deel) : DAGEN[d] + " " + deel);
    });
    return uit;
  }

  /* ---------- Vakanties ---------- */
  var vak = $("[data-vakanties]");
  JOB.vakanties.forEach(function (v) {
    var l = document.createElement("label");
    l.className = "chip";
    l.innerHTML = '<input type="checkbox" name="vakantie"><span></span>';
    $("input", l).value = v;
    $("span", l).textContent = v;
    vak.appendChild(l);
  });

  /* ---------- Velden ---------- */
  var nu = new Date();
  var vanaf = $("[data-vanaf]");
  vanaf.min = nu.getFullYear() + "-" + pad(nu.getMonth() + 1) + "-" + pad(nu.getDate());
  $("[data-tag-nr]").textContent = "nr. " + pad(nu.getDate()) + "." + pad(nu.getMonth() + 1);
  var urenVeld = $("[data-uren-veld]");
  var waarom = $("[data-waarom]");
  var teller = $("[data-teller]");
  var tag = $("[data-tag]");
  var fout = $("[data-fout]");

  function radio(n) { var el = $('input[name="' + n + '"]:checked', form); return el ? el.value : ""; }
  /* bij "Andere" typt iemand zelf de taal, met komma's als het er meer zijn */
  function talen() { return vinkjes("taal").filter(Boolean).concat($("[data-andere]").checked ? form.elements.andere.value.split(/[,;]| en /).map(function (t) { return cap(t.trim()); }).filter(Boolean).slice(0, 5) : []); }
  $("[data-andere]").addEventListener("change", function () { $("[data-andere-veld]").hidden = !this.checked; if (this.checked) form.elements.andere.focus(); });
  function vinkjes(n) { return $$('input[name="' + n + '"]:checked', form).map(function (i) { return i.value; }); }
  function veld(n) { return form.elements[n].value.trim(); }
  function datum(v) {
    if (!v) return "";
    var p = v.split("-").map(Number), dt = new Date(p[0], p[1] - 1, p[2]);
    return T(DAGEN[dt.getDay()]) + " " + p[2] + " " + T(MAANDEN[p[1] - 1]) + " " + p[0];
  }
  function zet(sleutel, waarde, leeg) {
    var el = $('[data-f="' + sleutel + '"]', tag);
    var tekst = waarde || T(leeg);
    if (el.textContent !== tekst) { el.textContent = tekst; el.classList.toggle("is-leeg", !waarde); return true; }
    return false;
  }

  var vorige = "";
  function bijwerken() {
    $$(".rol", functieBox).forEach(function (l) { l.classList.toggle("on", $("input", l).checked); });
    urenVeld.hidden = radio("student") !== "ja";
    teller.textContent = waarom.value.length;
    var contact = [veld("tel"), veld("mail")].filter(Boolean).join(" · ");
    zet("naam", veld("naam"), "Jouw naam");
    zet("functie", toon(vinkjes("functie")), "nog niet gekozen");
    zet("wanneer", gekozenDagen(true).join(", "), "nog niet gekozen");
    zet("vakanties", toon(vinkjes("vakantie")), "open");
    zet("vaak", T(radio("vaak")), "open");
    zet("vanaf", datum(vanaf.value), "open");
    zet("contact", contact, "open");
    var nieuw = $$("dd, .tag-naam", tag).map(function (e) { return e.textContent; }).join("|");
    if (nieuw !== vorige && vorige && !reduce) {
      tag.classList.remove("wiebel");
      void tag.offsetWidth;
      tag.classList.add("wiebel");
    }
    vorige = nieuw;
    if (!fout.hidden) controle();
  }
  form.addEventListener("input", bijwerken);
  form.addEventListener("change", bijwerken);

  /* ---------- Controle ---------- */
  function controle() {
    var nodig = [];
    var naam = form.elements.naam, tel = form.elements.tel, mail = form.elements.mail;
    if (!vinkjes("functie").length) nodig.push("wat je wil doen");
    if (!gekozenDagen().length && !vinkjes("vakantie").length) nodig.push("wanneer je kan (een dagdeel of een vakantie)");
    var naamFout = !naam.value.trim();
    var telFout = tel.value.replace(/\D/g, "").length < 9;
    var mailFout = mail.value.trim() !== "" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail.value.trim());
    if (naamFout) nodig.push("je naam");
    if (telFout) nodig.push("een telefoonnummer");
    if (mailFout) nodig.push("een geldig e-mailadres");
    naam.setAttribute("aria-invalid", String(naamFout));
    tel.setAttribute("aria-invalid", String(telFout));
    mail.setAttribute("aria-invalid", String(mailFout));
    fout.hidden = !nodig.length;
    fout.textContent = nodig.length ? T("Nog nodig: {0}.", lijst(nodig.map(function (x) { return T(x); }))) : "";
    return !nodig.length;
  }

  /* ---------- Versturen ---------- */
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!controle()) { fout.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" }); return; }
    var knop = $("button[type=submit]", form); knop.disabled = true;
    S.roep("/api/solliciteer", {
      naam: veld("naam"), tel: veld("tel"), mail: veld("mail"), functies: vinkjes("functie"), wanneer: gekozenDagen(), vakanties: vinkjes("vakantie"), vaak: radio("vaak"), vanaf: vanaf.value,
      leeftijd: radio("leeftijd"), student: radio("student"), uren: radio("student") === "ja" ? veld("uren") : "", ervaring: radio("ervaring"), talen: talen(), waarom: veld("waarom"), bewaar: form.elements.bewaar.checked, website: veld("website")
    }).then(function () {
      var kop = $(".solli-head"), kaart = $(".tag", form).cloneNode(true), vak = document.createElement("div");
      vak.className = "solli-klaar"; vak.innerHTML = '<div><h3>Je fiche ligt bij Stek</h3><p></p></div>';
      $("p", vak).textContent = T("Dankjewel, {0}. Stek belt of mailt je zelf.", veld("naam").split(" ")[0]);
      if (S.demo) $("div", vak).insertAdjacentHTML("beforeend", '<p class="demo-tip">Je fiche staat al in <a href="beheer.html#sollicitaties" target="_blank" rel="noopener">het beheer, bij Sollicitaties</a>.</p>');
      vak.appendChild(kaart); form.replaceWith(vak); if (kop) kop.hidden = true; vak.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
    }, function (f) { knop.disabled = false; fout.hidden = false; fout.textContent = f.message; });
  });

  bijwerken();
  /* de vakjes zijn pas nu gemaakt, dus nu mogen ze ook binnenkomen bij het scrollen */
  $$(".rol", functieBox).forEach(function (l, i) { l.classList.add("tik"); l.style.setProperty("--k", i); }); $$(".dag", week).forEach(function (l, i) { l.classList.add("blaadje"); l.style.setProperty("--k", i); });
  if (window.STEK_BINNEN) window.STEK_BINNEN($$(".tik, .blaadje"));
  }
})();
