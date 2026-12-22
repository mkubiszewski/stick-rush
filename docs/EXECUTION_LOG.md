# Dziennik produkcji

Szablon, nie raport z wykonanej sesji. Dodawaj najnowsze wpisy u góry. Nie kopiuj tekstów fabuły ani danych testerów. Dowody trzymaj w artefaktach sesji, wpisuj trwałe identyfikatory lub ścieżki.

## RRRR-MM-DD · sesja / rola

**Baza → integracja:** SHA, gałąź, ostatni zielony SHA · **czas:** start/koniec UTC, limit, zużycie · **środowisko:** przeglądarka/system, ekran, typ wejścia, cache, telefon lub emulacja.

**Stan wejściowy:** G0, znane odchylenia, cel odczuwalny przez gracza.

| ID / stan | Objaw → rezultat | Zmiana / SHA | Auto: komenda, wynik przed → po | Ręcznie: kroki, urządzenie, dowód | Bramka / decyzja |
|---|---|---|---|---|---|
| … | … | … | … | … | … |

Stany: `DONE` · `DO WERYFIKACJI` · `BLOKADA` · `COFNIĘTE` · `POMINIĘTE`. Dla wyniku innego niż `DONE` podaj powód, liczbę prób, wpływ na zależności i warunek powrotu.

**Zamknięcie:** wersja do uruchomienia i kroki · końcowa regresja · pomiary z jednostkami i liczebnością · zmiany pozostawione poza integracją · sposób cofnięcia · niewykonane próby · najważniejsza następna karta.
