/*
  Alle gegevens van Stek. Pas dit bestand aan, de site volgt vanzelf.
  Menu en prijzen: overgenomen van de menukaart op stekgent.be (Menukaart_27).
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
    ["Eén rekening per tafel", "Je betaalt samen aan de bar. Verdelen doe je met de tafelrekenaar op deze site."],
    ["Max 6 per tafel", "Een tafel is voor maximaal 6 personen."],
    ["Reserveren tot de dag ervoor", "Voor vandaag reserveren kan niet, maar binnenwandelen wel. Er zijn altijd plaatsen voor wie zonder reservatie komt."],
    ["Kwartier te laat?", "Na 15 minuten geven we je tafel aan iemand anders."]
  ],

  /* Menukaart. price in euro. note = korte uitleg zoals op de kaart. */
  menu: [
    { id: "koffie", name: "Koffie", items: [
      ["Espresso", 3.4], ["Americano single", 3.4], ["Americano double", 4.4], ["Doppio", 4.2], ["Cappuccino", 4.2],
      ["Flat white", 4.8], ["Latte macchiato", 4.6], ["Salted honey latte", 5.0], ["Gingerbread latte", 5.0],
      ["Pumpkin spiced latte", 5.0], ["Chai latte", 5.4], ["Matcha latte", 5.6], ["Hot milk with honey", 3.0], ["Hot chocolate milk", 5.5]
    ], extras: "Oat milk +0,50. Vanille, hazelnut of caramel +0,50. Make it iced (altijd double shot) +0,80." },
    { id: "thee", name: "Thee", items: [
      ["Sencha ginger & lemon", 4.0], ["Gunpowder Chinese green", 4.0], ["Darjeeling Nagri Farm black", 4.0],
      ["Zorgeloos", 4.0, "fennel seeds, chamomile, orange, apple, ginger, linden, nettle, cloves"],
      ["Bloedappelsien", 4.0, "blood orange, hibiscus, rosehip, apple, thistle flower aroma"],
      ["Forest fruit", 4.0, "hibiscus, rosehip, apple, orange peel, strawberry, raspberry"],
      ["Fresh mint tea", 5.0], ["Fresh ginger tea", 5.0], ["Refill", 1.5]
    ] },
    { id: "fris", name: "Fris", items: [
      ["Water, glas", 2.3, "still of sparkling"], ["Water, 50 cl", 5.6, "still of sparkling"], ["Roman cola", 3.5], ["Cola zero", 3.5],
      ["Lipton ice tea", 3.8], ["Almdudler", 5.2], ["Ginger beer", 4.6], ["Appelaere", 4.5], ["Fresh orange juice", 5.0],
      ["Homemade iced tea", 5.0, "blood orange"], ["Homemade lemonade", 4.5, "lemon ginger of forest fruit"],
      ["Kombucha Jarr", 5.0, "lemon ginger of peach yuzu"], ["Kult Passion water kefir", 4.5],
      ["El Tony Mate", 4.6, "cold brew tea met natuurlijke cafeïne"], ["Citrus Drift", 6.2, "homemade yuzu syrup, tonic, espresso shot, lemon"]
    ] },
    { id: "apero", name: "Bier & apero", items: [
      ["Vedett", 4.6, "5,2%"], ["Saison Dupont", 4.0, "6,5%"], ["Unwanted Tattoo IPA", 6.0, "6,2%"],
      ["Wijn wit of rosé, glas", 5.5], ["Wijn wit of rosé, fles", 24], ["Cava, glas", 6.8], ["Cava, fles", 32], ["Aperol Spritz", 9.5]
    ] },
    { id: "ontbijt", name: "Ontbijt", when: "09:00 tot 15:00", items: [
      ["Croissant", 3.0], ["Cinnamon bun", 5.6], ["Crispy honey fried croissant", 7.6, "brie, pine nuts, thyme. Extra serrano +1"],
      ["Homemade carrot cake", 6.6], ["Homemade banana bread", 9.0, "Greek yogurt, blueberries, almond flakes"],
      ["Banana crumble", 13.8, "Greek yogurt, agave syrup, granola, peanut butter, apple"], ["Granola bowl", 13.2, "Greek yogurt, fresh fruits"],
      ["Acaï bowl", 14.8, "acaï berry sorbet, granola, fresh fruit"],
      ["Blueberry American pancakes", 14.8, "Greek yogurt, agave syrup, blueberry coulis, almond flakes"],
      ["Strawberry American pancakes", 14.5, "strawberry coulis, agave syrup, almond flakes"],
      ["Boiled egg with soldiers", 3.8], ["Sunny side up eggs", 10, "2 eggs, toast, salad, butter"], ["Scrambled eggs", 11.8, "3 eggs, toast, salad, butter"],
      ["Toast mushrooms", 14.2, "homemade guacamole, sesame seeds"], ["Toast homemade hummus", 16.6, "avocado, fried bell pepper, pine nuts"],
      ["Toast bacon", 16.0, "homemade guacamole, sunny side up egg"], ["Toast smoked salmon", 19.5, "homemade guacamole, feta, red onions, sunny side up egg"]
    ], extras: "Spice up your eggs: bacon +3,50, salmon +4,60, feta +2, half avocado +3,20, mushrooms +2. Glutenvrije granola of brood, of soja yoghurt +1." },
    { id: "platters", name: "Platters", when: "09:00 tot 15:00", items: [
      ["The Guilty Pleasure", 25, "americano of sencha tea, croissant, two bread slices, soft boiled egg, brie, serrano, toast bacon"],
      ["The Guilty Pleasure Veggie", 25, "americano of sencha tea, croissant, two bread slices, soft boiled egg, brie, cheese, walnuts, toast mushroom"],
      ["The Daily Dose", 14.5, "americano of sencha tea, croissant, two bread slices, cheese, serrano, chocolate spread"],
      ["Lazy Mornings", 30, "fresh orange juice, americano of sencha tea, croissant, two bread slices, chocolate spread, cheese, serrano, smoked salmon, boiled egg, granola with fruit"],
      ["Sweet 'n Salty", 30, "fresh orange juice, americano of sencha tea, croissant, American pancakes with Greek yogurt and blueberry coulis, granola with fruit, toast hummus with sunny side up egg and mushrooms"]
    ], extras: "Aan de platters wordt niets veranderd, zo blijft de service vlot." },
    { id: "lunch", name: "Lunch", when: "11:00 tot 15:00", items: [
      ["Ciabatta chicken", 13.8, "melted cheese, bell pepper, cilantro, honey-mustard sauce"], ["Ciabatta goat cheese", 14.6, "apple, honey, pine nuts"],
      ["Toast chicken", 17.5, "homemade guacamole, baked bell pepper, cilantro, red onion, parmesan"],
      ["Toast eggplant", 16.8, "homemade hummus, mushroom, feta, baked bell pepper, red onion, balsamico"],
      ["Toast carpaccio", 18.0, "capers, tarragon mayo, pickled onion, dried onion, parmesan"]
    ] },
    { id: "dessert", name: "Dessert", items: [
      ["Cinnamon bun", 5.6], ["Homemade banana bread", 6.6], ["Homemade carrot cake", 6.6], ["Homemade white chocolate cheesecake", 7.0],
      ["Apple crumble with ice cream", 6.8, "tot 15:00"], ["Moelleux lava cake with ice cream", 7.0, "tot 15:00"]
    ] }
  ]
};
