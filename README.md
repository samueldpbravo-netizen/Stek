# Stek: website (voorstel)

Open `index.html` in een browser. Alles werkt zonder internet, behalve de knoppen naar Zenchef, Google Maps en Instagram.

## Wat zit erin

- **Hero**: het logo van Stek tekent zichzelf, lijn per lijn. Daarna verschijnt de gevel van de zaak in het blad. Zachte bladschaduwen bewegen over de achtergrond, zoals zon door de planten. Live status: open of gesloten, ook met de feestdaguren.
- **De kaart met tafelrekenaar** (de reden om te betalen): de volledige kaart met prijzen, per onderdeel. Klanten tikken op + en zien meteen wat ze samen betalen. Omdat Stek één rekening per tafel maakt, verdeelt de site de rekening: ieder het zijne of gelijk verdelen, tot 6 personen. Met "Toon aan de bar" komt alles groot op het scherm.
- **Uren met feestdagen**: de gewone week en de komende 10 dagen. Dagen met andere uren krijgen een bolletje. De feestdaguren van 19 december tot 3 januari staan er al in.
- **Goed om te weten**: de vier huisregels (één rekening, max 6, reserveren tot de dag ervoor, 15 minuten).
- **Reserveren en cadeaubonnen** via hun eigen Zenchef-links. Geen nieuw systeem.
- Juridische info, privacy, cookies. Geen cookies. De tafelrekenaar bewaart alleen keuzes in de browser van de klant.
- **Werken bij Stek** (`werken.html`, `css/werken.css`, `js/werken.js`): een studentenjob-pagina. De kandidaat kiest een functie, tikt de dagdelen aan waarop die kan (ma tot za, voormiddag of namiddag) en de vakanties. Een plantlabel ("stekje") vult zich live in. "Verstuur via mail" opent een kant-en-klare mail naar info@stekgent.be. De site bewaart niets. In de demo toont een venster de mail in plaats van hem te openen.
- Logo opnieuw getekend als vector (`img/logo.svg`, `img/logo-licht.svg`, `img/favicon.svg`). Het origineel op hun site is een kleine afbeelding van 180 pixels.

Alle gegevens staan in **`js/data.js`**: uren, feestdagen, huisregels en de volledige kaart. Een prijs aanpassen is één getal veranderen.

## Waarom dit verkoopt

- Een horecazaak zoekt altijd studenten, zeker voor de zaterdag en de zomer met het terras. Nu kan je bij Stek alleen mailen of binnenlopen. Met de jobpagina komt elke sollicitatie binnen met dezelfde info: wat, welke dagdelen, welke vakanties, hoeveel uren op Student@work. Een poster aan de kassa of een post op Instagram kan er gewoon naar linken.

- Hun menukaart heet `Menukaart_27.pdf`. Ze passen de kaart dus vaak aan, en elke keer moet er een nieuwe pdf online. Hier is het één regel in `data.js`, en dat doe ik voor hen binnen het abonnement.
- Een pdf lees je slecht op een gsm. Deze kaart is gemaakt voor de gsm.
- "Eén rekening per tafel" zorgt voor rekenwerk aan de bar. De tafelrekenaar lost dat al aan tafel op, voor de klant aan de bar staat.
- Reserveren en cadeaubonnen blijven bij Zenchef, waar ze al voor betalen.

## Bevestigen bij de zaak (bij het bezoek)

| Wat | Nu op de site | Waarom bevestigen |
|---|---|---|
| Kaart en prijzen | Menukaart_27 van stekgent.be | Vraag of er een nieuwere kaart is. |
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

- **€1.200 eenmalig**: site, logo in vector, kaart met tafelrekenaar, uren met feestdagen, lancering.
- **€35 per maand**: hosting, elke nieuwe kaart en elke prijswijziging, feestdaguren, 1 kleine wijziging per maand.
- Argument: ze betalen nu al elke maand voor Squarespace en moeten de kaart zelf als pdf opladen. Hier wordt dat voor hen gedaan.
- Ter vergelijking: een webbureau vraagt voor een site op maat met een interactieve kaart al snel €1.500 tot €3.000.

## Timing (plan 43)

Niet in de feestweken (tot 3 januari). Bezoek in januari op een dinsdag of woensdag na 14 uur, als de lunch voorbij is. Toon de tafelrekenaar op je gsm: zet een paar gerechten op tafel en verdeel de rekening.

Lettertypes: Bricolage Grotesque en Instrument Serif, SIL Open Font License (zie `fonts/`).
