# StudyFlow

StudyFlow is een studieplanner die studenten helpt hun taken, deadlines, prioriteiten en beschikbare studietijd te organiseren.

## Doel, doelgroep en sterk punt

- **Doel:** schoolwerk en studietijd overzichtelijk plannen.
- **Doelgroep:** studenten die moeite hebben met het plannen van taken en deadlines.
- **Sterk punt:** StudyFlow maakt een slimme planning op basis van deadlines, prioriteiten en de studietijd die je per dag beschikbaar hebt.

## Wat kun je ermee?

- Taken toevoegen, bekijken, bewerken, afronden en verwijderen.
- Per taak een deadline, prioriteit en geschatte studietijd instellen.
- Je beschikbare studietijd per dag instellen.
- Je taken en voortgang bekijken op het dashboard.
- Een studieplanning bekijken met taken die passen in je beschikbare tijd en taken die worden doorgeschoven.
- Taken en beschikbare studietijd lokaal bewaren in de browser.

Bij een eerste bezoek, als er nog geen taken zijn opgeslagen, toont StudyFlow drie voorbeeldtaken:

| Taak | Prioriteit | Studietijd |
| --- | --- | --- |
| Java studeren | Hoog | 1 uur |
| Database oefeningen maken | Gemiddeld | 2 uur |
| Webproject voorbereiden | Laag | 1 uur |

De deadlines van deze voorbeelden worden berekend vanaf de huidige datum. De voorbeelden worden niet opnieuw toegevoegd nadat alle taken zijn verwijderd.

## De studieplanning

Taken met een deadline binnen twee dagen komen eerst. Daarna sorteert StudyFlow op prioriteit en op de vroegste deadline. Afgeronde taken worden niet ingepland.

StudyFlow plant openstaande taken in totdat de beschikbare studietijd op is. Een taak die niet past, wordt doorgeschoven; een kortere taak kan de overgebleven tijd nog vullen. Als er geen studietijd beschikbaar is, worden alle openstaande taken doorgeschoven. De planning verandert wanneer taken of de beschikbare tijd veranderen.

De invoer wordt gecontroleerd: een taaknaam mag niet leeg zijn, een deadline mag niet in het verleden liggen en de geschatte studietijd moet groter zijn dan nul. Studietijd voer je in stappen van een half uur in.

## Online versie

[Open StudyFlow](https://rania-creator.github.io/studyflow/).

## Projectkaart

| Bestand | Functie |
| --- | --- |
| `index.html` | De structuur en inhoud van de webpagina. |
| `style.css` | De vormgeving en responsieve indeling. |
| `script.js` | De interface, gebruikersacties en opslag in de browser. |
| `studyflow-logic.js` | Gedeelde regels voor taakvalidatie, voorbeeldtaken en studieplanning. |
| `tests/studyflow-logic.test.js` | Automatische tests voor de businesslogica. |
| `docs/specificatie.md` | De projectvereisten en regels. |
| `docs/beslissingen/` | Documentatie van gemaakte project- en ontwerpkeuzes. |
| `.github/skills/` | Projectgerichte instructies voor ondersteunende AI-taken. |
| `AGENTS.md` | Afspraken voor het ontwikkelen, testen en veilig houden van StudyFlow. |
| `.gitignore` | Bestanden en mappen die Git niet bijhoudt, zoals `node_modules/` en `.env`. |
| `LICENSE` | De MIT-licentie van het project. |
| `README.md` | Uitleg over StudyFlow en instructies voor gebruik, starten en testen. |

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

Dit voert de elf automatische tests uit. Ze controleren onder andere de taakvolgorde, de beschikbare studietijd, het doorschuiven, afgeronde taken, ongeldige invoer, browsercompatibiliteit en de voorbeeldtaken.

## Gegevens

Taken en de ingestelde beschikbare studietijd worden lokaal in `localStorage` van je browser bewaard. StudyFlow gebruikt geen account, database of externe API.

## Bronnen en licenties

StudyFlow gebruikt geen externe bibliotheken, lettertypen, afbeeldingen, API's of andere externe bronnen in de applicatie. De online versie wordt aangeboden via GitHub Pages.

De projectbestanden vallen onder de **MIT-licentie**. Zie [`LICENSE`](LICENSE) voor de licentietekst.

## AI-gebruik

GitHub Copilot is als hulpmiddel gebruikt bij de ontwikkeling van StudyFlow en het bijwerken van deze README. ChatGPT is gebruikt voor stapsgewijze begeleiding, uitleg, prompts en ondersteuning bij Git en GitHub. Deze AI-hulpmiddelen zijn geen bibliotheken of vereisten voor het uitvoeren van de applicatie.
