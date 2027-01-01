---
name: controleer-studyflow
description: Controleer StudyFlow met de projectinstructies, Node-tests, Git-status en een korte veiligheidscontrole zonder bestanden te wijzigen.
---

# StudyFlow controleren

Voer deze controle uit vanuit de hoofdmap van StudyFlow. Wijzig, maak, verwijder, stage of commit geen bestanden. Gebruik geen formatter met automatische wijzigingen.

## Stappen

1. Lees `AGENTS.md`, `README.md` en `docs/specificatie.md`. Volg de projectafspraken en vergelijk de werking met de specificatie.
2. Bekijk `git status --short` en noteer de bestaande wijzigingen.
3. Voer `node --test` uit. Controleer de afsluitcode en het testoverzicht. Noteer hoeveel tests geslaagd en mislukt zijn. Als tests niet kunnen starten, vermeld dan de fout; verander geen bestanden om dit te verhelpen.
4. Controleer de relevante code en wijzigingen op mogelijke veiligheidsproblemen:
   - Controleer of gebruikersinvoer als tekst met `textContent` wordt weergegeven, en niet onveilig met `innerHTML`.
   - Let op hardcoded API-sleutels, wachtwoorden en persoonsgegevens.
   - Bekijk hoe taken en beschikbare studietijd in `localStorage` worden verwerkt.
   - Meld alleen concrete aanwijzingen. Neem nooit de waarde van een mogelijk geheim of persoonsgegevens over; meld alleen het bestand en het soort probleem.
5. Voer opnieuw `git status --short` uit. Vergelijk dit met de status van vóór de tests. Ruim niets op. Meld eventuele nieuwe of veranderde bestanden, maar schrijf ze niet zonder bewijs aan de tests toe.
6. Geef een kort overzicht in eenvoudig Nederlands met:
   - testresultaten;
   - Git-status, inclusief bestaande of na de tests veranderde bestanden;
   - eventuele concrete veiligheidsproblemen.

Als er geen probleem is gevonden, zeg dan dat er tijdens deze controle geen probleem is gevonden. Noem de veiligheidscontrole geen volledige beveiligingsaudit.
