# StudyFlow

StudyFlow is een studieplanner die studenten helpt hun taken en studietijd te organiseren.

## Wat kun je ermee?

- Taken toevoegen met een naam, deadline, prioriteit en geschatte studietijd.
- Taken afronden of verwijderen.
- Je taken en voortgang bekijken op het dashboard.
- Je beschikbare studietijd per dag instellen.
- Je taken en beschikbare studietijd bewaren in de browser.
- Een actuele datum en een studieplanning bekijken.

StudyFlow controleert de invoer. Een taaknaam mag niet leeg zijn, een deadline mag niet in het verleden liggen en de geschatte studietijd moet groter zijn dan nul. Studietijd voer je in stappen van een half uur in.

## De studieplanning

StudyFlow zet openstaande taken met een deadline binnen twee dagen vooraan. Daarna komen taken met een hogere prioriteit en een eerdere deadline. Afgeronde taken worden niet ingepland.

StudyFlow vult de planning tot de ingestelde beschikbare tijd op is. Een taak die niet meer past, wordt doorgeschoven. Als er geen studietijd beschikbaar is, worden alle openstaande taken doorgeschoven. De planning verandert wanneer taken of de beschikbare tijd veranderen.

## Lokaal starten

Je hebt Python nodig om een lokale webserver te starten. Open een terminal in de projectmap en voer uit:

```powershell
python -m http.server 8000
```

Open daarna [http://localhost:8000](http://localhost:8000) in je browser. Stop de server met `Ctrl+C`.

## Automatische tests

Voor de tests heb je Node.js nodig. Voer vanuit de projectmap uit:

```powershell
node --test
```

De tests controleren onder andere de volgorde van de taken, de beschikbare studietijd, het doorschuiven, afgeronde taken en ongeldige invoer.

## Gegevens

Taken en de ingestelde beschikbare studietijd worden lokaal in `localStorage` van je browser bewaard. StudyFlow gebruikt geen account, database of externe API.
