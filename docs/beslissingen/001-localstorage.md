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

`localStorage` is niet beveiligd tegen de gebruiker zelf: gegevens kunnen via de browserontwikkelaarstools worden bekeken en aangepast. Ook kan iemand de JavaScript-validatie omzeilen of zelf requests versturen. De controles in StudyFlow helpen bij normaal gebruik, maar maken de browser geen betrouwbare plek voor beveiligingscontroles of gegevens die beschermd moeten worden.

Als StudyFlow later een echte serverapplicatie wordt:

- moet de backend alle invoer opnieuw controleren, zoals taaknamen, geldige deadlines, prioriteiten en studietijd;
- moeten de businessregels voor urgentie, taakvolgorde, beschikbare tijd en planning op de backend worden afgedwongen, zodat de server de betrouwbare uitkomst bepaalt;
- moeten taken en beschikbare studietijd op de server worden opgeslagen in een database en aan de juiste gebruiker worden gekoppeld; de server moet bij lezen en wijzigen controleren wie toegang heeft;
- mogen gegevens uit `localStorage` niet als betrouwbaar worden behandeld. De browser mag hoogstens een cache zijn; de servergegevens blijven leidend.
