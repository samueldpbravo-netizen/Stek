# Stek: website (voorstel)

Open `index.html` in een browser. Alles werkt zonder internet, behalve de knoppen naar Zenchef, Google Maps en Instagram.

## Wat zit erin

- **Laadscherm** (`js/laad.js`, `css/laad.css`): een stek schiet wortel in een glas water, daarna groeit het blad open tot je in de site staat. Duurt minstens anderhalve seconde en hoogstens 6,5 seconden. Niet bij "minder beweging", bij een link met # of als je van een andere pagina van deze site komt.
- **Hero**: het logo van Stek tekent zichzelf, lijn per lijn. Daarna verschijnt de gevel van de zaak in het blad. Zachte bladschaduwen bewegen over de achtergrond, zoals zon door de planten. Live status: open of gesloten, ook met de feestdaguren.
- **De kaart zonder prijzen** (keuze van Samuel, 21 december): vijf tabbladen. Ontbijt in vier korte lijstjes, schotels (op hun kaart "platters") met uitleg, lunch, de dranken met hun aantal (9 koffies, 8 theeën, 14 frisdranken, 3 bieren en zo verder; tik op een cijfer en je ziet welke), en desserts. De prijzen staan alleen in de zaak. Zo komen klanten binnen zonder eerst op de prijs te letten. De tafelrekenaar is weg, want die werkt alleen met prijzen (hij zit nog in de git-geschiedenis, commit 25037b0).
- **Uren met feestdagen**: de gewone week en de komende 10 dagen. Dagen met andere uren krijgen een bolletje. De feestdaguren van 19 december tot 3 januari staan er al in.
- **Handig om te weten**: dezelfde vier huisregels als op hun site, vriendelijker verteld en laag op de pagina.
- **Reserveren en cadeaubonnen** via hun eigen Zenchef-links. Geen nieuw systeem.
- Juridische info, privacy, cookies. Geen cookies.
- **Werken bij Stek** (`werken.html`, `css/werken.css`, `js/werken.js`): een studentenjob-pagina. De kandidaat kiest een functie, tikt de dagdelen aan waarop die kan (ma tot za, voormiddag of namiddag) en de vakanties. Een plantlabel ("stekje") vult zich live in. "Verstuur via mail" opent een kant-en-klare mail naar info@stekgent.be. De site bewaart niets. In de demo toont een venster de mail in plaats van hem te openen.
- Logo opnieuw getekend als vector (`img/logo.svg`, `img/logo-licht.svg`, `img/favicon.svg`). Het origineel op hun site is een kleine afbeelding van 180 pixels.

Alle gegevens staan in **`js/data.js`**: uren, feestdagen, huisregels en de kaart. Een gerecht toevoegen of schrappen is één regel.

## Waarom dit verkoopt

- Een horecazaak zoekt altijd studenten, zeker voor de zaterdag en de zomer met het terras. Nu kan je bij Stek alleen mailen of binnenlopen. Met de jobpagina komt elke sollicitatie binnen met dezelfde info: wat, welke dagdelen, welke vakanties, hoeveel uren op Student@work. Een poster aan de kassa of een post op Instagram kan er gewoon naar linken.

- Hun menukaart heet `Menukaart_27.pdf`. Ze passen de kaart dus vaak aan, en elke keer moet er een nieuwe pdf online. Hier is het één regel in `data.js`, en dat doe ik voor hen binnen het abonnement.
- Een pdf lees je slecht op een gsm. Deze kaart is gemaakt voor de gsm.
- De sterkste punten zijn nu de jobpagina, de feestdaguren die vanzelf kloppen en een kaart die op gsm in één oogopslag leest.
- Reserveren en cadeaubonnen blijven bij Zenchef, waar ze al voor betalen.

## Bevestigen bij de zaak (bij het bezoek)

| Wat | Nu op de site | Waarom bevestigen |
|---|---|---|
| Kaart | Menukaart_27 van stekgent.be, zonder prijzen | De aantallen bij de dranken zijn geteld op die kaart en volgen vanzelf als je een naam toevoegt of weghaalt in `data.js`. Vraag of er een nieuwere kaart is, en of ze akkoord zijn dat de prijzen niet online staan. |
| Vertaalde namen | gerechten deels in het Nederlands | Hun kaart is deels Engels. Laat ze kiezen. |
| Uren | ma tot za 09:00 tot 16:00, zo gesloten, plus de feestdaguren | Van hun site. Na 3 januari geldt weer de gewone week. |
| Huisregels | 4 regels van hun site | Laat ze de korte uitleg nalezen. |
| Ondernemingsnummer | niet vermeld | Niet gevonden. Wettelijk verplicht op de site: vraag het en zet het in `juridische-info.html`. |
| Jobpagina: functies | Zaal en terras, koffiebar, keuken, met een korte uitleg | Zelf bedacht op basis van de zaak. Laten nalezen of aanpassen in `JOB` bovenaan `js/werken.js`. |
| Jobpagina: dagdelen | voormiddag en namiddag, binnen 09:00 tot 16:00 | Vraag hoe zij de diensten verdelen. Uren komen uit `data.js`. |
| Jobpagina: vacature | "We zoeken nu studenten" | Zoeken ze echt iemand? Zo niet: `open: false`, dan staat er "Nu geen vacature". |
| Jobpagina: mailadres | info@stekgent.be | Of een apart adres voor sollicitaties. |
| Privacy: sollicitaties | voorstel: tot de vacature ingevuld is, maximaal 6 maanden | Bewaartermijn laten kiezen, staat gemarkeerd in `privacy.html`. |
| Foto's | 7 foto's van hun eigen site | Vraag of ze die mogen gebruiken (fotograaf) en of er nieuwere zijn. |

## Lanceren

1. Verwijder in alle 5 de html-bestanden de regel met `class="demo"`.
2. Verwijder `<meta name="robots" content="noindex, nofollow">` in alle 5.
   Zet in `js/werken.js` `demo: false`, dan opent de knop het mailprogramma.
3. Zet het ondernemingsnummer in `juridische-info.html`.
4. Hosten: Cloudflare Pages (gratis, commercieel gebruik toegestaan). Daarna het domein stekgent.be omzetten van Squarespace naar de nieuwe site.

## Prijsvoorstel

- **€1.200 eenmalig**: site, logo in vector, kaart, studentenjob-pagina, uren met feestdagen, lancering.
- **€35 per maand**: hosting, elke nieuwe kaart, feestdaguren, 1 kleine wijziging per maand.
- Argument: ze betalen nu al elke maand voor Squarespace en moeten de kaart zelf als pdf opladen. Hier wordt dat voor hen gedaan.
- Ter vergelijking: een webbureau vraagt voor een site op maat met een interactieve kaart al snel €1.500 tot €3.000.

## Timing (plan 43)

Niet in de feestweken (tot 3 januari). Bezoek in januari op een dinsdag of woensdag na 14 uur, als de lunch voorbij is. Toon de kaart en de jobpagina op je gsm: vul samen een fiche in.

Lettertypes: Bricolage Grotesque en Instrument Serif, SIL Open Font License (zie `fonts/`).
