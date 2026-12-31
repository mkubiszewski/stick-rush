# Ruch · pomiary i progi

Dotyczy wersji 2 (`game/`). Baza `d4b7c69`, sprint 01 i poprawki 01B, 30.12.2026.

## Jak to działa

Klip mówi, gdzie stopa powinna być. `src/anim/feet.ts` decyduje, gdzie naprawdę jest: stopa stoi w świecie, robi krok albo jest wolna. Zmiana trybu przenosi miejsce i prędkość. Obrót ciała zmienia tylko to, która noga jest bliższa. `Rest` w `spring.ts` wygasza różnicę między tym, co było na ekranie, a nowym klipem, więc nic nie czeka na koniec poprzedniego. `pv` w pozie to obrót miednicy: cofa się w zamachu i prowadzi cios.

Obraz czyta stan zasad i niczego w nim nie zmienia. Kroki i świst ciosu biorą się z rysunku (`anim.contacts`, `FighterView.swing`), raz na pokazany krok, więc cofnięcie sieci ich nie powtarza, a pauza milczy.

**Kopnięcia.** Stopa prowadzona po prostej przechodzi tuż obok własnego biodra i tam odwrotna kinematyka musi złożyć i otworzyć kolano w jednym kroku. Dlatego `src/anim/kick.ts` rysuje nogę kopiącą kątami uda i kolana, a tor stopy z nich wylicza i zapisuje w klipie. Okna trafień są bez zmian.

**Podłoga.** Pięta i palce każdej stopy stojącego lub leżącego ciała są liczone z obrotem i skalą. Gdy but miałby wejść w ziemię, podnosi się tylko kostka tej nogi. Leżący wstaje przez siad, stopę pod ciężarem i wyprost.

**Garda.** `Animator.held` dostaje siłę zablokowanego ciosu z tabeli zasad. Do 8 obrażeń uginają się przedramiona (`blocked`, 15 kroków), od 9 całe ciało schodzi na tylną nogę (`blockedHeavy`, 25 kroków). Zasady bloku się nie zmieniły.

**Obrót.** `tools/art/turn.mjs` ma głowę, tułów i biodra widziane prawie z przodu, dla siedmiu postaci i wszystkich strojów. Ciało przechodzi przez pięć kroków: odbity skos, skos, profil. Bliższa i dalsza ręka zamieniają się dopiero, gdy postać patrzy na widza. Czas zajmuje tylko rysunek: stopy, dłonie i cios od razu są po nowej stronie.

## Poprawki 01B: kandydat sprintu 01 → teraz

| Miara | Przed | Po |
|---|---|---|
| Mocne kopnięcie w walce, kolano na krok: szarfa / ciężki / lisica | 65° / 60° / 75° | 26° / 23° / 35° |
| To samo, kostka w pionie | 30,4 / 33,4 / 28,6 | 15,6 / 17,2 / 14,7 |
| But w podłodze przy wstawaniu: szarfa / ciężki | 12,7 / 14,4 | 0,6 / 0,8 |
| Puszczenie biegu po 10–40 krokach, kostka: mediana / najgorzej | 4,13 / 5,21 | 3,57 / 4,40 |
| To samo, kolano | 39,5° | 34,7° |
| Nawrót szarfy, kolano / poślizg | 47° / 2,4 | 32° / 0,2 |
| Lądowanie, kolano: szarfa / ciężki / lisica | 45° / 47° / 42° | 25° / 24° / 23° |

Największa zmiana kolana w całym ciosie, od gardy do gardy, szarfa. Baza → sprint 01 → teraz: launch 53 → 60 → 26, spin 131 → 100 → 33, axe 65 → 77 → 18, knee 40 → 61 → 15, upper 84 → 73 → 21, sweep 76 → 46 → 30, flash 43 → 55 → poniżej 35. Sprint 01 pogorszył więc launch, axe, knee i flash, a poprzedni raport wymienił tylko pierwszy.

Gorzej niż w kandydacie: kolano ciężkiego w nawrocie (29° → 34°), kolano lisicy (34° → 36°) i jej kostka (4,4 → 5,0) w zgłoszonym przypadku.

| Kopnięcie | Blok | Wstawanie | Obrót | Obrót ciężkiego |
|---|---|---|---|---|
| ![](motion/kick.jpg) | ![](motion/block.jpg) | ![](motion/getup.jpg) | ![](motion/turn.jpg) | ![](motion/heavy-turn.jpg) |

Progi pilnuje `game/tests/contact.test.ts`: wszystkie ciosy, sześć postaci, rozmiary 0,76, 1 i 1,7, obie strony, puszczenie biegu w każdym z 31 kroków. Na kandydacie sprintu 01 nie przechodziło 26 z 46 pierwszych testów.

## Sprint 01: największa zmiana w jednym kroku symulacji

Jednostki świata, wojownik ma około 92 wysokości. Kolano w stopniach. Zapis: przed → po. Lewa i prawa strona dają to samo, poza jednym przypadkiem: kolano lisicy przy ciosie z biegu różni się o 5°.

| Sytuacja | Kostka w pionie | Kolano | Poślizg stojącej stopy | Biodra |
|---|---|---|---|---|
| Szarfa: zgłoszenie (Taras Wiatru, seed 5) | 15,1 → 4,7 | 48 → 36 | 1,9 → 0,2 | 6,0 → 3,3 |
| Szarfa: nawrót | 18,9 → 7,1 | 48 → 47 | 5,3 → 2,4 | 4,4 → 2,2 |
| Szarfa: bieg | 6,7 → 7,0 | 47 → 31 | 1,9 → 2,5 | 3,1 → 2,3 |
| Szarfa: lądowanie | 1,7 → 3,8 | 70 → 45 | 0,4 → 0,0 | 10,5 → 6,9 |
| Szarfa: seria ciosów | 3,1 → 3,3 | 39 → 33 | 5,3 → 0,2 | 1,4 → 1,4 |
| Ciężki: zgłoszenie | 18,7 → 4,3 | 86 → 42 | 1,9 → 1,9 | 2,4 → 2,8 |
| Ciężki: nawrót | 12,2 → 5,0 | 79 → 29 | 5,3 → 3,1 | 7,7 → 2,3 |
| Lisica: nawrót | 13,1 → 6,5 | 79 → 48 | 6,6 → 2,6 | 3,7 → 1,6 |
| Mocny cios (kopnięcie w górę) | 46,5 → 30,4 | 53 → 65 | 12,8 → 0,0 | 14,2 → 8,0 |

Stan po sprincie 01, przed poprawkami 01B. Gorzej niż przed: kostka szarfy w zwykłym biegu (+0,3), jej poślizg w biegu (+0,6), kolano przy mocnym kopnięciu (+12°) i kostka przy lądowaniu (+2,1).

Zasięg kończyny w ciosie był dobry już wcześniej: 99–100% w pierwszym kroku okna trafienia, dla wszystkich dziewięciu ciosów idących do przodu. Zmieniło się to, co go napędza.

## Progi

`game/tests/motion.test.ts`. Próg leży między starym a nowym wynikiem. Na bazie 12 z 28 pierwszych testów nie przechodziło.

| Miara | Próg | Najgorzej przed | Najgorzej po |
|---|---|---|---|
| Kostka w pionie | 8 | 18,9 | 7,1 |
| Kostka w poziomie | 18 | 28,9 | 15,8 |
| Kolano | 52° | 86° | 48° |
| Poślizg | 4,6 | 6,6 | 3,1 |
| Biodra | 4,2 | 7,7 | 4,0 |
| Obrót głowy | 4,2° | 5,6° | 3,4° |

Osobno: rozmiary 0,76 i 1,7, lądowanie, rytm kroków, nachylenie przy starcie i hamowaniu, powrót do postawy, oddech, leżenie, zasięg ciosu w oknie trafienia, kontakt stopy dla dźwięku. Pierwszy krok i ostatni krok podparcia nie liczą się do poślizgu, bo stopa wtedy dopiero siada albo już odchodzi.

## Film

```
cd game && npm run build && cd ..
node .github/studio/capture.cjs game evidence            # telefon na żywo i wszystkie sytuacje
CAST=scarf-no-effects ONLY=reverse,light FRAMES=1 DRILL_ONLY=1 node .github/studio/capture.cjs game evidence
node .github/studio/profile.cjs game profile.json        # na co idzie klatka
```

Skrypt odmawia nagrania, gdy scena nie jest meczem, faza nie jest walką, zawodnik nie stoi albo klawisz go nie rusza. W PR workflow **Motion film** nagrywa bazę i kandydata tym samym skryptem: `motion-baseline` i `motion-candidate`, 30 dni. W każdym: `live.webm`, a w `motion/<obsada>/` filmy `1x`, `half`, `quarter`, plansze i `ticks.json`. Obsada `scarf-no-effects` ma też wszystkie klatki osobno, bez cząstek, smug i ruchu kamery.

| Nawrót | Hamowanie | Przyjęcie ciosu |
|---|---|---|
| ![](motion/reverse.jpg) | ![](motion/brake.jpg) | ![](motion/hurt.jpg) |

## Wydajność

Chromium bez karty graficznej (SwiftShader), 844×390, po trzy przebiegi. **To nie jest wynik telefonu.** Długość klatki wyznacza tu programowe rysowanie, więc porównywać można tylko koszt skryptów i pamięć.

| | Menu przed → po | Walka przed → po |
|---|---|---|
| Przydział pamięci | 4200 → 3720 KB/s | 3735 → 3070 KB/s |
| Symulacja | 8,1 → 7,5 ms/s | 6,0 → 5,7 ms/s |
| Animacja i tkaniny | 6,4 → 8,2 ms/s | 5,4 → 6,8 ms/s |
| Budowa obrazu i wysyłka | 24,7 → 23,6 ms/s | 20,1 → 19,4 ms/s |
| Klatka, mediana / 95% / 99% | 25 / 32 / 36 → 26 / 32 / 34 ms | 26 / 33 / 35 → 25 / 31 / 34 ms |

Pokazowa walka w tle menu kosztuje razem około 4% jednego rdzenia, z czego symulacja mniej niż 1%. Nie ma powodu jej usuwać. Pauza rysowała nieruchomy obraz na każdej klatce, teraz rysuje go raz na pół sekundy.

## 02C · 31.12.2026 · bieg i kontakt

Baza e914fbd, Dojo z #12. Ujęcia porównawcze w [planszy ruchu](arena/stride-02c.jpg). W każdej parze u góry 02B, u dołu 02C.

- W fazie cofnięcia ręki wysoki cel za plecami prowadził łokieć ponad bark. Dłoń mija teraz pas, po czym idzie do przodu i w górę. Zmienione klucze biegu i reakcji na cios w głowę są wspólne dla obsady. W reakcji głowa odchyla się mniej, dłonie pozostają przed barkami.
- Szarfa i Byk wyżej prowadzą stopę w powrocie. Próba podniesienia stopy całej obsadzie zwiększyła skok kąta kolana Lisa przy hamowaniu w skali 0,76 do 54,19°. Wycofano tę zmianę wspólną. Limit nadal wynosi 50°.
- Proste wykorzystują osobne sprężyny odrzutu dla bliższej i dalszej dłoni. Dawniej po jab2 cofała się dłoń od jab1. Obrót wygasza obie sprężyny.
- Test w game/tests/biomechanics.test.ts sprawdza pozycję obu łokci po rozwiązaniu szkieletu przez 68 kroków symulacji w biegu. Minimalna różnica wysokości łokcia i barku w osi skierowanej w dół wzrosła dla Szarfy z −5,88 do +1,98 jednostki, a dla Byka z −6,07 do +1,99. Dwa testy prostych porównują ruch z odrzutem i bez niego. Trzy z czterech prób wykrywają błędy na bazie.
- Odtworzenie po zbudowaniu gry z katalogu głównego przez `DRILL_ONLY=1 CAST=scarf,heavy FRAMES=1 STILLS=1 ONLY=start,run,brake,reverse,jump,land,combo,blockedCombo,hurt node .github/studio/capture.cjs game evidence`. Do oceny użyj także zwykłej skali gry. Zbliżenia służą ocenie stawów.
