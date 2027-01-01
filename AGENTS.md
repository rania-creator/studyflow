# Afspraken voor StudyFlow

## Doel

StudyFlow helpt studenten hun taken, deadlines, prioriteiten en beschikbare studietijd te organiseren.

## Bestanden

- `index.html`: structuur en inhoud van de interface.
- `style.css`: vormgeving en responsieve indeling.
- `script.js`: interfaceacties, invoer en opslag in de browser.
- `studyflow-logic.js`: gedeelde businesslogica voor taakvalidatie en studieplanning.
- `tests/studyflow-logic.test.js`: automatische tests van de businesslogica.
- `docs/specificatie.md`: projectregels en vereisten.
- `README.md`: uitleg en instructies voor gebruikers.
- `LICENSE`: projectlicentie.

Houd businessregels in `studyflow-logic.js`. Houd DOM-updates en gebruikersacties in `script.js`. Laat de interface de gedeelde businesslogica gebruiken; kopieer die regels niet.

## Starten en testen

Voer vanuit de projectmap uit om StudyFlow lokaal te starten:

```powershell
python -m http.server 8000
```

Open daarna `http://localhost:8000` in je browser. Stop de server met `Ctrl+C`.

Voer vanuit de projectmap de tests uit met:

```powershell
node --test
```

## Codeafspraken

- Schrijf eenvoudige, leesbare JavaScript-functies met duidelijke namen.
- Volg de bestaande stijl en voeg waar nodig korte commentaar in het Nederlands toe.
- Houd wijzigingen klein en voeg tests toe voor nieuwe of aangepaste businessregels.

## Veiligheid en gegevens

- Voeg geen persoonsgegevens of API-sleutels toe aan de code, tests of documentatie.
- Toon gebruikersinvoer als tekst met `textContent`; gebruik geen `innerHTML` voor gebruikersinvoer.
- StudyFlow gebruikt browseropslag en heeft geen database of externe API nodig.
