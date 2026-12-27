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
- **R5 · Wrażenie.** Ciała animowane klatkami kluczowymi, zatrzymanie i zwolnienie przy KO, ruch kamery, dźwięk każdej broni.

## Kombosy zamiast spamu

Z kampanii wracają **Wybicie**, **Pościg** i **Meteor**. Każdy *inny* cios w serii bije mocniej (+17% za każdy nowy) i można nim przerwać poprzedni po trafieniu. Powtarzanie tej samej rodziny ciosów zabiera 40% siły za każdym razem i skraca ogłuszenie, więc rywal ucieka. Piąty różny cios to **Finiszer**. Przykład: Atak → Mocny → Atak (podbródkowy) → Unik (pościg) → Atak w powietrzu → Meteor.

## Druga wersja po pierwszej grze

Uwagi: za szybko, mapy za trudne, za łatwo spaść, ciosy bez ciężaru, za krótko na jednej mapie, trudno trafić w przyciski.

- **Bijatyka** jest trybem domyślnym: sześć zamkniętych aren, trzy rundy na każdej, zegar 99 s, mało broni. Trudne mapy zostały w trybie „Szaleństwo”. Upadek zabiera 16% życia zamiast kończyć rundę.
- **Sekwencje** A A A, A A M, A M A, A M M, podcięcie z saltem, dropkick, rzuty, odbicie od ziemi i wbicie w ścianę. Drugie wbicie przebija ścianę i walka idzie dalej na następnej arenie.
- **Furia** po napełnieniu paska: zbliżenie kamery i seria ciosów.
- **Dotyk.** Cztery duże przyciski, każdy w innym kolorze. Dotknięcie obok liczy się do najbliższego, a kciuk można przetoczyć. Rzut i Furia wymagają trafienia. Rozmiar zmienia się w pauzie.
- **Trening** bez limitu czasu, z listą sekwencji na ekranie.

## Granice modułów

| Plik | Rola |
|---|---|
| `brawl-gear.js`, `brawl-maps.js` | Dane: broń, karty, zwroty akcji, areny |
| `brawl.js` | Symulacja 60 Hz. Stan to zwykły JSON z własnym ziarnem losowości, bez DOM |
| `brawl-bot.js` | Zamienia stan na wejście bota |
| `brawl-pose.js`, `brawl-decor.js` | Pozy i klatki ciosów, tła aren |
| `brawl-impact.js` | Siła uderzenia: kadry dwukolorowe, fale, pęknięcia ziemi, powidoki, aura. Tylko obraz |
| `brawl-view.js`, `brawl-sound.js` | Prezentacja. Czytają stan i zdarzenia `fx`, niczego w nich nie zmieniają |
| `brawl-net.js`, `brawl-app.js` | Pokój, wejścia, menu, pętla |

Gospodarz rozstrzyga wynik. Gość odtwarza lokalnie swoje niepotwierdzone wejścia na ostatnim stanie gospodarza.

**Bramka:** `node tests/brawl.cjs` (reguły i setki rund botów), `node tests/brawl-web.cjs` (przeglądarka, dwa klienty). Klasyczny pojedynek pozostaje bez zmian. [Otwarty świat](OPEN_WORLD.md) działa na tej samej symulacji.
