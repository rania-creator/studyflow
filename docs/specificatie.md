# Specificatie - StudyFlow

## Doel

StudyFlow helpt studenten om hun schoolwerk, deadlines en studietijd beter te organiseren.

## Doelgroep

Studenten die moeite hebben met het plannen van taken en deadlines.

## Functionaliteiten

- Taken toevoegen, bekijken, bewerken, afronden en verwijderen.
- Per taak een naam, deadline, prioriteit en geschatte studietijd invoeren.
- Het bewerken van een taak annuleren voordat wijzigingen worden opgeslagen.
- De huidige datum, het aantal taken en de voortgang op het dashboard bekijken.
- De beschikbare studietijd per dag instellen en bewaren.
- Een studieplanning maken en taken tonen die niet in de dag passen.
- Taken en beschikbare studietijd bewaren in `localStorage`.

## Voorbeeldtaken

Als `studyflow.tasks` nog niet in `localStorage` staat, maakt StudyFlow drie voorbeeldtaken aan:

| Taak | Prioriteit | Studietijd |
| --- | --- | --- |
| Java studeren | Hoog | 1 uur |
| Database oefeningen maken | Gemiddeld | 2 uur |
| Webproject voorbereiden | Laag | 1 uur |

De deadlines liggen dynamisch 7, 10 en 14 dagen na de huidige datum. Een bestaande opgeslagen takenlijst wordt niet vervangen. Als alle taken worden verwijderd, bewaart StudyFlow een lege lijst; daardoor verschijnen de voorbeeldtaken niet opnieuw.

## Businesslogica

### Regel 1: Urgentie

Een open taak met een deadline binnen twee dagen is urgent.

### Regel 2: Volgorde

Urgente taken komen eerst. Daarna komen taken met een hogere prioriteit en vervolgens taken met de vroegste deadline. Bij gelijke waarden blijft de bestaande volgorde behouden.

### Regel 3: Studietijd

De planning plant alleen openstaande taken en overschrijdt de beschikbare studietijd per dag niet. Een taak die niet in de resterende tijd past, wordt doorgeschoven; een kortere taak kan de overgebleven tijd nog vullen. De student stelt de beschikbare tijd in vanaf nul uur, in stappen van een half uur.

## Invoercontroles

- Een taaknaam mag niet leeg zijn.
- Een deadline moet geldig zijn en mag niet in het verleden liggen.
- De prioriteit moet laag, gemiddeld of hoog zijn.
- De geschatte studietijd moet groter zijn dan nul en wordt ingevoerd in stappen van een half uur.
- Beschikbare studietijd mag niet negatief zijn en wordt ingevoerd in stappen van een half uur.

## Sterk punt

Een slimme studieplanning op basis van deadlines, prioriteiten en beschikbare studietijd.

## Buiten scope

- Geen login.
- Geen database.
- Geen externe API.
