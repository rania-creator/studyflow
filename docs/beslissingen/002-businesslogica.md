# 002: Businesslogica scheiden van de interface

## Context

StudyFlow heeft regels voor taakvalidatie en het maken van een studieplanning. De interface staat in `script.js`; de gedeelde regels staan in `studyflow-logic.js`.

## Mogelijke alternatieven

- Alle regels rechtstreeks in `script.js` zetten.
- De regels apart opnieuw schrijven in de tests.

## Beslissing

Houd de businesslogica in `studyflow-logic.js`. Laat de interface en tests dezelfde functies gebruiken.

## Reden

Zo blijft de code voor de interface gescheiden van de regels. De tests controleren de echte businesslogica, niet een tweede versie ervan.

## Gevolgen

De browser laadt `studyflow-logic.js` vóór `script.js`. Wijzigingen aan de businesslogica moeten ook met de Node.js-tests worden gecontroleerd.
