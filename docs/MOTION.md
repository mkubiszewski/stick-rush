# Ruch · pomiary i progi

Dotyczy wersji 2 (`game/`). Baza `d4b7c69`, sprint 01, 30.12.2026.

## Jak to działa

Klip mówi, gdzie stopa powinna być. `src/anim/feet.ts` decyduje, gdzie naprawdę jest: stopa stoi w świecie, robi krok albo jest wolna. Zmiana trybu przenosi miejsce i prędkość. Obrót ciała zmienia tylko to, która noga jest bliższa. `Rest` w `spring.ts` wygasza różnicę między tym, co było na ekranie, a nowym klipem, więc nic nie czeka na koniec poprzedniego. `pv` w pozie to obrót miednicy: cofa się w zamachu i prowadzi cios.

Obraz czyta stan zasad i niczego w nim nie zmienia. Kroki i świst ciosu biorą się z rysunku (`anim.contacts`, `FighterView.swing`), raz na pokazany krok, więc cofnięcie sieci ich nie powtarza, a pauza milczy.

## Największa zmiana w jednym kroku symulacji

Jednostki świata, wojownik ma około 92 wysokości. Kolano w stopniach. Zapis: przed → po. Lewa i prawa strona dają wyniki tej samej wielkości.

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

Gorzej niż przed: kostka szarfy w zwykłym biegu (+0,3), jej poślizg w biegu (+0,6), kolano przy mocnym kopnięciu (+12°) i kostka przy lądowaniu (+2,1). Pierwsze dwie wartości są poniżej jednego piksela na telefonie.

Dobiegowy zasięg kończyny w ciosie był dobry już wcześniej: 99–100% w pierwszym kroku okna trafienia, dla wszystkich dziewięciu ciosów idących do przodu. Zmieniło się to, co go napędza.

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
