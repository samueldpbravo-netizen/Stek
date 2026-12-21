/* Werken bij Stek: kies functie en dagdelen, je fiche (een plantlabel) vult zich in, versturen opent een mail. */
(function () {
  "use strict";
  var D = window.STEK;

  /* ===== Pas dit aan ===== */
  var JOB = {
    email: D.email,   /* waar sollicitaties naartoe gaan */
    demo: true,       /* true: toon de mail in een venster. false: open het mailprogramma. */
    open: true,       /* false: "Nu geen vacature", sturen kan nog altijd */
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
  function lijst(a) { return a.length <= 1 ? a.join("") : a.slice(0, -1).join(", ") + " en " + a[a.length - 1]; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  var form = $("[data-form]");
  if (!form) return;
  var open = VOLGORDE.filter(function (d) { return D.hours[d]; });

  /* ---------- Vacature en korte feiten ---------- */
  if (!JOB.open) {
    $("[data-vacature]").classList.add("closed");
    $("[data-vacature-tekst]").textContent = "Nu geen vacature. Je mag je fiche toch sturen, voor later.";
  }
  $("[data-feit-wat]").textContent = cap(lijst(JOB.functies.map(function (f) { return f.naam.toLowerCase(); })).replace(/ en ([^ ]+)$/, " of $1"));
  (function () {
    var aaneen = open.every(function (d, i) { return i === 0 || d === open[i - 1] + 1; });
    var zelfde = open.every(function (d) { return D.hours[d].join() === D.hours[open[0]].join(); });
    var dagen = aaneen && open.length > 2 ? KORT[open[0]] + " tot " + KORT[open[open.length - 1]].toLowerCase() : open.map(function (d) { return KORT[d]; }).join(", ");
    $("[data-feit-wanneer]").textContent = dagen;
    $("[data-feit-uren]").textContent = zelfde ? D.hours[open[0]][0] + " tot " + D.hours[open[0]][1] : "uren verschillen per dag";
    var dicht = VOLGORDE.filter(function (d) { return !D.hours[d]; }).map(function (d) { return DAGEN[d]; });
    $("[data-dagdeel-uitleg]").textContent = "Tik op de dagdelen die je kan werken. Stek opent om " + D.hours[open[0]][0] + " en sluit om " + D.hours[open[0]][1] + "." + (dicht.length ? " Op " + lijst(dicht) + " is Stek dicht." : "");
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
    naam.textContent = KORT[d];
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
        b.setAttribute("aria-label", cap(DAGEN[d]) + " " + dd[1]);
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
      uit.push((kort ? KORT[d] : DAGEN[d]) + " " + deel);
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
  function vinkjes(n) { return $$('input[name="' + n + '"]:checked', form).map(function (i) { return i.value; }); }
  function veld(n) { return form.elements[n].value.trim(); }
  function datum(v) {
    if (!v) return "";
    var p = v.split("-").map(Number), dt = new Date(p[0], p[1] - 1, p[2]);
    return DAGEN[dt.getDay()] + " " + p[2] + " " + MAANDEN[p[1] - 1] + " " + p[0];
  }
  function zet(sleutel, waarde, leeg) {
    var el = $('[data-f="' + sleutel + '"]', tag);
    var tekst = waarde || leeg;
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
    zet("functie", vinkjes("functie").join(", "), "nog niet gekozen");
    zet("wanneer", gekozenDagen(true).join(", "), "nog niet gekozen");
    zet("vakanties", vinkjes("vakantie").join(", "), "open");
    zet("vaak", radio("vaak"), "open");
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
    fout.textContent = nodig.length ? "Nog nodig: " + lijst(nodig) + "." : "";
    return !nodig.length;
  }

  /* ---------- Mail ---------- */
  function mail() {
    var naam = veld("naam");
    var r = ["Hallo Stek,", "", "Ik wil graag bij jullie werken.", ""];
    r.push("Functie: " + vinkjes("functie").join(", "));
    var dagen = gekozenDagen();
    if (dagen.length) r.push("Wanneer: " + dagen.join(", "));
    if (vinkjes("vakantie").length) r.push("In de vakanties: " + lijst(vinkjes("vakantie").map(function (v) { return v.toLowerCase(); })));
    if (radio("vaak")) r.push("Hoe vaak: " + radio("vaak"));
    if (vanaf.value) r.push("Vanaf: " + datum(vanaf.value));
    if (radio("student")) r.push("Student: " + radio("student") + (radio("student") === "ja" && veld("uren") ? " (nog " + veld("uren") + " uur op Student@work)" : ""));
    if (radio("ervaring")) r.push("Ervaring in de horeca: " + radio("ervaring"));
    if (vinkjes("taal").length) r.push("Talen: " + lijst(vinkjes("taal")));
    if (veld("waarom")) r.push("", "Waarom Stek: " + veld("waarom"));
    r.push("", "Naam: " + naam);
    if (veld("leeftijd")) r.push("Leeftijd: " + veld("leeftijd"));
    r.push("Telefoon: " + veld("tel"));
    if (veld("mail")) r.push("E-mail: " + veld("mail"));
    r.push("", "Groeten,", naam);
    return { onderwerp: "Sollicitatie van " + naam + ": " + vinkjes("functie").join(", ").toLowerCase(), tekst: r.join("\n") };
  }

  var venster = $("#venster-mail");
  var terug = null;
  $$("[data-sluit]", venster).forEach(function (b) { b.addEventListener("click", function () { venster.close(); }); });
  venster.addEventListener("click", function (e) { if (e.target === venster) venster.close(); });
  venster.addEventListener("close", function () { if (terug && terug.focus) terug.focus(); });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!controle()) { fout.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" }); return; }
    var m = mail();
    if (JOB.demo) {
      terug = document.activeElement;
      $("[data-mail-aan]").textContent = "Aan: " + JOB.email + " · Onderwerp: " + m.onderwerp;
      $("[data-mail-tekst]").textContent = m.tekst;
      venster.showModal();
    } else {
      location.href = "mailto:" + JOB.email + "?subject=" + encodeURIComponent(m.onderwerp) + "&body=" + encodeURIComponent(m.tekst);
    }
  });

  bijwerken();
})();
