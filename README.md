# Stek: website en systeem (voorstel)

Een voorstel van Samuel. **Geen officiële site van Stek**, daarom staat er een demobalk en `noindex` op.
Bekijk het op https://samueldpbravo-netizen.github.io/Stek/

## De pagina's

| Pagina | Voor wie | Wat |
|---|---|---|
| `index.html` | iedereen | De website: de kaart, de uren met feestdagen, het huis, de weg |
| `info.html` | iedereen, Google en AI | Alles over Stek in gewone tekst: adres, uren, kaart, vragen en antwoorden. Met `llms.txt` en gegevens die zoekmachines lezen |
| `welkom.html` | gasten met de QR-code | Een kort filmpje over wat de kaart opbrengt, en inloggen met één tik |
| `mijn.html` | gasten | De kaart: bezoeken, cadeaus, tafels, gegevens downloaden of wissen |
| `reserveren.html` | iedereen | Dag, uur, aantal personen, binnen of buiten |
| `cadeaubon.html`, `bon.html` | iedereen | Een bon maken en sturen. Betalen doe je aan de bar, daarna werkt hij |
| `werken.html` | studenten | Solliciteren met een fiche |
| `beheer.html` | het team | Reservaties, het scherm aan de bar, bonnen, sollicitaties, klanten, de site aanpassen, instellingen |

## Zo werkt de demo

Alles draait in je eigen browser, met een kleine databank op je toestel. Er gaat niets naar een server en er zijn geen echte klanten.
Log in met een testpersoon: kies een gast op de welkompagina of "Eigenaar" bij het beheer. Met "Volgende dag" spring je een dag vooruit, met "Begin opnieuw" wis je alles.
De namen in het beheer zijn verzonnen.

De echte versie gebruikt dezelfde pagina's met een echte server erachter. Die code staat niet in deze repo.

## Waar staat wat

- `js/data.js`: uren, feestdagen, huisregels en de kaart. Bewust zonder prijzen, die staan in de zaak.
- `js/demo-server.js`: de server van de demo, gemaakt uit de broncode. Pas dit bestand niet met de hand aan.
- `css/style.css` de website, `css/systeem.css` de kaart en de formulieren, `css/beheer.css` het beheer.
- `img/logo.svg`: het logo, opnieuw getekend als vector.

## Nog te bevestigen door de zaak

Ondernemingsnummer en btw, de kaart van nu, de uitleg bij de huisregels, het aantal plaatsen dat online mag, de functies op de jobpagina, en de toestemming voor de foto's.

Lettertypes: Bricolage Grotesque en Instrument Serif, SIL Open Font License (zie `fonts/`). Databank in de demo: sql.js, MIT.
