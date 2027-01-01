# 001: Gegevens bewaren met localStorage

## Context

StudyFlow bewaart taken en de ingestelde beschikbare studietijd. De specificatie sluit een database, login en externe API uit.

## Mogelijke alternatieven

- Een database op een server.
- Gegevens alleen bewaren zolang de pagina open is.

## Beslissing

Bewaar taken en beschikbare studietijd in `localStorage` van de browser.

## Reden

Zo blijven gegevens na het sluiten van de pagina beschikbaar, zonder database of server nodig te hebben.

## Gevolgen

Gegevens blijven in de browser van de student staan. Ze worden niet automatisch met andere browsers of apparaten gedeeld.
