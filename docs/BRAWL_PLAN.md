# Rozróba · plan nowego PvP

**Problem.** Pojedynek w `pvp.html` ma jedną płaską arenę, trzy ciosy i wymaga dwóch urządzeń. Po kilku rundach wszystko już było.
**Cel.** Wieczór dla dwóch braci: szybkie rundy, głupie śmierci, ciągle coś nowego, natychmiastowy rewanż.

| Sprawdzony schemat | Co bierzemy |
|---|---|
| Stick Fight | Rundy po 15–40 s, broń spadająca z nieba, śmiertelne mapy zmieniane co rundę, bezwładne ciała, blok i rzut bronią |
| ROUNDS | Przegrany rundy wybiera 1 z 3 kart. Karty zostają do końca meczu, więc słabszy dogania |
| Smash / TowerFall | Podwójny skok, odbicie od ściany, unik, odrzut rosnący z obrażeniami, gra na jednym ekranie |

## Zakres

- **R1 · Ruch i ciosy.** Bufor skoku, skok tuż za krawędzią, odbicie od ściany, unik w powietrzu, seria trzech ciosów, uderzenie w ziemię, chwyt, parada odbijająca pociski.
- **R2 · Arsenał i mapy.** 14 broni, 16 aren z pułapkami i boisko. Po 40 s podnosi się lawa, więc runda zawsze się kończy.
- **R3 · Powód, żeby grać dalej.** 24 karty, zwroty akcji, rundy specjalne (gorąca bomba, mecz piłki, korona), wspólna gra przeciw falom botów, tytuły po meczu i wynik całego wieczoru.
- **R4 · Jak gramy.** Jedna klawiatura, pady, telefon, myszka. Online przez pokój z kodem, do czterech osób, z przewidywaniem ruchu gościa i powrotem po zerwaniu.
- **R5 · Wrażenie.** Elastyczne ciała, zatrzymanie i zwolnienie przy KO, ruch kamery, dźwięk każdej broni.

## Kombosy zamiast spamu

Z kampanii wracają **Wybicie**, **Pościg** i **Meteor**. Każdy *inny* cios w serii bije mocniej (+17% za każdy nowy) i można nim przerwać poprzedni po trafieniu. Powtarzanie tej samej rodziny ciosów zabiera 40% siły za każdym razem i skraca ogłuszenie, więc rywal ucieka. Czwarty różny cios to **Finiszer**. Przykład: Atak, Atak → Wybicie → Unik (pościg) → Atak w powietrzu → Meteor.

## Granice modułów

| Plik | Rola |
|---|---|
| `brawl-gear.js`, `brawl-maps.js` | Dane: broń, karty, zwroty akcji, areny |
| `brawl.js` | Symulacja 60 Hz. Stan to zwykły JSON z własnym ziarnem losowości, bez DOM |
| `brawl-bot.js` | Zamienia stan na wejście bota |
| `brawl-view.js`, `brawl-sound.js` | Prezentacja. Czytają stan i zdarzenia `fx`, niczego w nich nie zmieniają |
| `brawl-net.js`, `brawl-app.js` | Pokój, wejścia, menu, pętla |

Gospodarz rozstrzyga wynik. Gość odtwarza lokalnie swoje niepotwierdzone wejścia na ostatnim stanie gospodarza.

**Bramka:** `node tests/brawl.cjs` (reguły i setki rund botów), `node tests/brawl-web.cjs` (przeglądarka, dwa klienty). Kampania i klasyczny pojedynek pozostają bez zmian.
