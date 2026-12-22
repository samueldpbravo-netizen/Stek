/*
  Alle gegevens van Stek. Pas dit bestand aan, de site volgt vanzelf.
  Gerechten: overgenomen van de menukaart op stekgent.be (Menukaart_27), hier zonder prijzen.
*/
window.STEK = {
  name: "Stek",
  tagline: "Breakfast & lunch",
  street: "Nederkouter 129",
  city: "9000 Gent",
  phone: "09 224 06 51",
  phoneIntl: "+3292240651",
  email: "info@stekgent.be",
  instagram: "https://www.instagram.com/stekgent/",
  maps: "https://www.google.com/maps/search/?api=1&query=Stek+Nederkouter+129+9000+Gent",
  booking: "https://bookings.zenchef.com/results?rid=382109",
  giftcards: "https://shop.zenchef.com/?active-collection=vouchers&collections=vouchers&shop-id=sh_c299db46-b4d8-440e-8707-7595e3fc8af3&language=nl&primary-color=565654",

  /* 0 = zondag ... 6 = zaterdag. null = gesloten. */
  hours: { 0: null, 1: ["09:00", "16:00"], 2: ["09:00", "16:00"], 3: ["09:00", "16:00"], 4: ["09:00", "16:00"], 5: ["09:00", "16:00"], 6: ["09:00", "16:00"] },

  /* Uitzonderlijke uren. null = gesloten. Oude datums mogen blijven staan, de site negeert ze. */
  special: {
    "2026-12-19": ["09:00", "16:00"],
    "2026-12-20": ["10:00", "15:00"],
    "2026-12-21": ["09:00", "17:00"],
    "2026-12-22": ["09:00", "17:00"],
    "2026-12-23": ["09:00", "17:00"],
    "2026-12-24": ["09:00", "16:00"],
    "2026-12-25": null,
    "2026-12-26": ["09:00", "17:00"],
    "2026-12-27": ["10:00", "15:00"],
    "2026-12-28": ["09:00", "17:00"],
    "2026-12-29": ["09:00", "17:00"],
    "2026-12-30": ["09:00", "17:00"],
    "2026-12-31": ["09:00", "16:00"],
    "2027-01-01": null,
    "2027-01-02": ["09:00", "17:00"],
    "2027-01-03": ["10:00", "15:00"]
  },
  specialLabel: "Feestdagen",

  rules: [
    ["Zomaar binnenlopen mag", "Voor wie niet reserveert, houden we altijd plaatsen vrij. Reserveren kan tot de dag ervoor."],
    ["Samen aan tafel", "Onze tafels zijn er voor 1 tot 6 personen."],
    ["Iets later?", "Geen paniek. We houden je tafel nog een kwartier vrij."],
    ["Afrekenen aan de bar", "We maken één rekening per tafel. Verdelen doen jullie onderling."]
  ],

  /* De kaart, zonder prijzen (keuze van 21 december). Elk onderdeel is een tabblad.
     groups = korte lijstjes, items = gerechten met uitleg. */
  menu: [
    { id: "ontbijt", name: "Ontbijt", when: "van 09:00 tot 15:00", groups: [
      ["Zoet", ["Croissant", "Cinnamon bun", "Crispy honey fried croissant", "Carrot cake", "Banana bread"]],
      ["Bowls en pancakes", ["Granola bowl", "Acaï bowl", "Banana crumble", "Pancakes met blauwe bes", "Pancakes met aardbei"]],
      ["Eieren", ["Zachtgekookt met soldaatjes", "Spiegeleieren met toast", "Roerei met toast"]],
      ["Toast", ["Champignons", "Huisgemaakte hummus", "Bacon", "Gerookte zalm"]]
    ] },
    { id: "platters", name: "Schotels", when: "van 09:00 tot 15:00", intro: "Eén bord met van alles wat, altijd met koffie of thee. Op de kaart in de zaak heten ze platters.", items: [
      ["The Guilty Pleasure", "Croissant, brood, zachtgekookt ei, brie, serrano en toast met bacon"],
      ["The Guilty Pleasure Veggie", "Croissant, brood, zachtgekookt ei, brie, kaas, walnoten en toast met champignons"],
      ["The Daily Dose", "Croissant, brood, kaas, serrano en chocopasta"],
      ["Lazy Mornings", "Vers sinaasappelsap, croissant, brood, kaas, serrano, gerookte zalm, ei en granola met fruit"],
      ["Sweet 'n Salty", "Vers sinaasappelsap, croissant, pancakes, granola met fruit en toast met hummus, ei en champignons"]
    ] },
    { id: "lunch", name: "Lunch", when: "van 11:00 tot 15:00", items: [
      ["Ciabatta kip", "Gesmolten kaas, paprika, koriander en honing-mosterdsaus"],
      ["Ciabatta geitenkaas", "Appel, honing en pijnboompitten"],
      ["Toast kip", "Huisgemaakte guacamole, gebakken paprika, koriander, rode ui en parmezaan"],
      ["Toast aubergine", "Huisgemaakte hummus, champignons, feta, gebakken paprika, rode ui en balsamico"],
      ["Toast carpaccio", "Kappertjes, dragonmayonaise, gepekelde ui, gedroogde ui en parmezaan"]
    ] },
    /* Dranken: het cijfer op de site is het aantal namen in de lijst, dus het klopt altijd. Tussen haakjes staat uitleg. */
    { id: "dranken", name: "Dranken", drinks: [
      { word: "koffies", list: ["Espresso", "Doppio", "Americano", "Cappuccino", "Flat white", "Latte macchiato", "Salted honey latte", "Gingerbread latte", "Pumpkin spiced latte"], note: "Kan ook met havermelk, met vanille, hazelnoot of karamel, of met ijs." },
      { word: "warme melkdranken", list: ["Chai latte", "Matcha latte", "Warme chocolademelk", "Warme melk met honing"], note: "Kan ook met havermelk." },
      { word: "theeën", list: ["Sencha met gember en citroen", "Gunpowder, groen", "Darjeeling, zwart", "Zorgeloos, met venkel en kamille", "Bloedappelsien", "Bosvruchten", "Verse munt", "Verse gember"] },
      { word: "frisdranken", list: ["Water, plat of bruisend", "Roman cola", "Cola zero", "Lipton ice tea", "Almdudler", "Ginger beer", "Appelaere", "Vers sinaasappelsap", "Huisgemaakte ice tea", "Huisgemaakte limonade", "Kombucha Jarr", "Kult waterkefir", "El Tony Mate", "Citrus Drift, met espresso"] },
      { word: "bieren", list: ["Vedett, 5,2%", "Saison Dupont, 6,5%", "Unwanted Tattoo IPA, 6,2%"] },
      { word: "apero's", list: ["Witte wijn", "Rosé", "Cava", "Aperol Spritz"], note: "Wijn en cava per glas of per fles." }
    ] },
    { id: "dessert", name: "Dessert", items: [
      ["Cinnamon bun", ""], ["Banana bread", "Huisgemaakt"], ["Carrot cake", "Huisgemaakt"], ["Cheesecake met witte chocolade", "Huisgemaakt"],
      ["Appelcrumble", "Met ijs, tot 15:00"], ["Moelleux", "Met ijs, tot 15:00"]
    ] }
  ]
};
