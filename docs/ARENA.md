# Arena Dojo · Ink & Ash × Emberfall

Dotyczy wersji 2 (`game/`), sprint 02A, 30.12.2026. Baza `d583349`. Grafika: gałąź `feature/stick_rush_dojo_art`, `ffffccf0a038b7cfbaa0b88ad64df2383d1e67e3`, sumy zgodne z `SHA256SUMS`. Pliki w `game/public/assets/` (`ash.json`, pięć `ash-*.webp`) są kopiami bez zmian.

## Jak to działa

| Plik | Rola |
|---|---|
| `src/view/ash.ts` | wczytanie pięciu warstw, niebo (`AshSky`) i pomost (`AshDeck`) |
| `src/view/soft.ts` | mgła, poświata i przejścia, rysowane raz do małych tekstur |
| `src/view/shelf.ts` | jedna kolejka wczytywania i zwalniania. W pamięci jest jeden świat |
| `src/view/view.ts` | wczytuje arenę przed zmianą obrazu, w przejściu przez ścianę z wyprzedzeniem |

- Skala 0,46. Środek obrazu to x 640 zasad, linia styku 674 to podłoga 600. Ściany zasad (120 i 1160) mają słup, na nim widać pęknięcia.
- Obraz kończył się przed końcem areny. Dalszy ciąg powstaje w grze z fragmentów tych samych tekstur: drugi konar sosny, całe końce gałęzi, kora, poręcze, deski, podpory.
- Iskry namalowane na stałe w powietrzu są zakrywane po wczytaniu, bo przy ruchomej tkaninie wyglądały na zacięte. W ich miejsce leci kilka żywych.
- Poruszają się wierzchołki tkaniny. Słupy, drążki i poręcze stoją. Przy ograniczonym ruchu nic nie rusza się samo.
- Za postaciami leży stała, jasna mgła. Dzięki niej ciemny strój odcina się od sosny niezależnie od tego, co akurat przepływa.
- Gdy zabraknie dowolnej warstwy, do końca meczu wraca cały poprzedni wygląd. Inne areny z tym samym motywem się nie zmieniły.

## Pomiary

Chromium bez karty graficznej (SwiftShader), 844×390, walka, stara i nowa wersja na przemian. **To nie jest wynik telefonu.**

| Miara | Przed | Po |
|---|---|---|
| Klatka p50, dwa przebiegi | 25,7 / 27,9 ms | 24,8 / 27,2 ms |
| Klatka p95 | 31,4 / 32,9 ms | 31,5 / 32,9 ms |
| Klatka p99 | 33,4 / 33,9 ms | 34,0 / 35,3 ms |
| Wywołania rysowania na klatkę | 21–22 | 27–29 |
| Przydział pamięci skryptu | 2,9–3,1 MB/s | 3,1–3,2 MB/s |
| Gotowość menu | 3062 / 3076 ms | 2858 / 3095 ms |
| Tekstury w Dojo, z atlasami | 87,8 MB, 12 | 79,2 MB, 18 |
| To samo po dziesięciu zmianach aren | bez zmian | bez zmian |
| Przygotowanie areny z pamięci podręcznej | 1–92 ms | 128–188 ms |
| Pobranie do gotowości | 1466 KB | 1466 KB |

Arena przygotowuje się dłużej, bo tekstury trafiają do karty przed pokazaniem, a nie w pierwszych klatkach walki. Paczka urosła o około 0,7 MB.

## Sprawdzanie

`node .github/studio/arena.cjs game out` robi czternaście scen w pięciu rozmiarach i mierzy linię styku (próg 1 px) oraz krawędzie obrazu. `FILM=1` dodaje film, normalny i cztery razy wolniejszy, `HUD=1` paski, `CALM=1` tryb spokojny. Ten sam film dla bazy i zmiany powstaje w Actions, w **Motion film**.

Przed i po: [1280×720](arena/1280x720.jpg), [844×390](arena/844x390.jpg). Od góry: środek, lewa ściana, prawa ściana, mocny cios, blok.

## Ograniczenia

- Obręcze i ich liny są w starym stylu. Postacie i paski też, to zakres następnych sprintów.
- Płomienie i dym klasztoru są namalowane, porusza się tylko ich poświata.
- Na wąskim telefonie ze środka areny widać gałąź sosny, nie cały pień.
- Bez próby na telefonie, prawdziwej karcie graficznej i z ludźmi.
