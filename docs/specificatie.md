# Specificatie - StudyFlow

## Doel
StudyFlow helpt studenten om hun schoolwerk en
studietijd beter te organiseren.

## Doelgroep
Studenten die moeite hebben met het plannen
van taken en deadlines.

## Functionaliteiten
- Taken toevoegen, bekijken, aanpassen en verwijderen.
- Een deadline en prioriteit kiezen.
- De nodige studietijd per taak invoeren.
- Een slimme studieplanning maken.
- De voortgang van taken bekijken.
- Gegevens bewaren met localStorage.

## Business logic

### Regel 1: Urgentie
Een taak met een deadline binnen 2 dagen
krijgt de status urgent.

### Regel 2: Prioriteit
Urgente taken komen eerst.
Bij dezelfde urgentie komt de hoogste prioriteit eerst.

### Regel 3: Studietijd
De totale studietijd mag de beschikbare
studietijd per dag niet overschrijden.
Overblijvende taken worden doorgeschoven.

## Edge cases
- Een lege taaknaam.
- Een deadline in het verleden.
- Een negatieve studietijd.
- Geen beschikbare studietijd.

## Sterke punt
Een slimme studieplanning op basis van deadlines,
prioriteiten en beschikbare studietijd.

## Buiten scope
- Geen login.
- Geen database.
- Geen externe API.