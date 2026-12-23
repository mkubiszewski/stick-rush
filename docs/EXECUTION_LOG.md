# Dziennik produkcji

## 2026-12-23 · A01/A02 · QA i integracja

**Baza:** `27a615a4712cd3fb97f7f6a4c1c68e6ff4575968`, czysta `feature/A01_baseline` → `feature/stick_rush_a01_a02`. Start 08:25 UTC. Limit sesji 5000 GitHub Copilot AI Credits, brak odczytu rozliczeń. Zakres tylko A01 (45 min) i A02 (2 h), do dwóch poprawek na kartę.

**A01 · pomiar:** Linux, Chrome 158.0.8127.88 headless, emulacja dotyku, cache 17. G0: diff i składnia OK, arena OK, audio 7 sygnałów + OK. Zastane: favicon 404, blokada vibrate w iframe bez gestu. HTTP wg [G0](QUALITY_GATES.md), zewnętrzny `playwright-core` na `NODE_PATH`, `CHROME` wskazuje binarkę; `SHOTS=/tmp/rush-a01 node tests/baseline.cjs`. Kampania → dwa razy #pathA → J co 20 klatek; 120 odstępów rAF, mediana/p95 16,7/16,7 ms. Kadry `/tmp/rush-a01/844.png` i `/tmp/rush-a01/390.png` (lokalne, odtwarzalne). Obrót, pauza, wznowienie, HP=0, ponowienie, start pozostałych trybów, ponowne wejście offline; przeciwnik +75, wind 0,15, L, 40 kroków 1/120 s, J. Licznik po kontrze może być ujemny, test sprawdza wygaśnięcie i spadek HP.

**Kontrakt A02:** przed zmianą nav 40×40 / 33×33 CSS px, w pionie wynik wchodzi na belkę, pomoc pod ULT; w poziomie ustawić napastnika pod prawymi akcjami. Po zmianie ≥44×44, etykiety i ostrzeżenie poza przyciskami w trzech pozycjach G1, także po obrocie. Bez zmian kamery i walki.

## Szablon

## RRRR-MM-DD · sesja / rola

**Baza → integracja:** SHA, gałąź, ostatni zielony SHA · **czas:** start/koniec UTC, limit, zużycie · **środowisko:** przeglądarka/system, ekran, typ wejścia, cache, telefon lub emulacja.

**Stan wejściowy:** G0, znane odchylenia, cel odczuwalny przez gracza.

| ID / stan | Objaw → rezultat | Zmiana / SHA | Auto: komenda, wynik przed → po | Ręcznie: kroki, urządzenie, dowód | Bramka / decyzja |
|---|---|---|---|---|---|
| … | … | … | … | … | … |

Stany: `DONE` · `DO WERYFIKACJI` · `BLOKADA` · `COFNIĘTE` · `POMINIĘTE`. Dla wyniku innego niż `DONE` podaj powód, liczbę prób, wpływ na zależności i warunek powrotu.

**Zamknięcie:** wersja do uruchomienia i kroki · końcowa regresja · pomiary z jednostkami i liczebnością · zmiany pozostawione poza integracją · sposób cofnięcia · niewykonane próby · najważniejsza następna karta.
