# Stick Rush 02B • Szarfa i Byk

Materiały do integracji Ink & Ash × Emberfall. Katalog jest źródłem dla Claude Code. Nie publikuj go jako części aplikacji.

![Szarfa i Byk](model.webp)

![Góra — PR 11, dół — nowe atlasy](comparison.jpg)

## Stan prototypu

Góra porównania pochodzi z arena-candidate PR #11, dół z lokalnego buildu tego samego SHA 7052e1a8e909000f5f80d1a01a4551ad0b1c1f52 po podmianie dwóch domyślnych WebP. Chromium z programowym WebGL, bez HUD, Dojo 844×390. Build i 132 testy Vitest przeszły. Skrypt arena.cjs sprawdził 70 ustawień na 5 rozmiarach. W arena.json odchylenie linii podłoża wyniosło 0, bez otwartych krawędzi. Zaokrąglone pozycje graczy w tych kadrach odpowiadały bazie. To nie jest pomiar FPS urządzenia ani ocena wszystkich animacji.

## Pliki i rig

- model.webp — sylwetki profil, trzy czwarte, przód. Zachowaj czarny tusz i płócienny pas Szarfy oraz kościaną maskę, ciemną grzywę i stare złoto Byka.
- scarf.webp, bull.webp — oddzielne elementy na przezroczystości. faces.webp — mimika i frontalne głowy. Współrzędne wycinków są w pack.cjs. Wymiary pól są nieregularne. Nie dziel ich na równe komórki.
- fighter-scarf.webp i fighter-bull.webp — złożone, przetestowane atlasy domyślnych strojów. Tylko te dwa pliki są gotowe do podstawienia w game/public/assets/.
- scarf.json i bull.json — kopie metadanych bazowych fighter-*.json. Nie nadpisuj nowszych metadanych. Porównaj r, o, l, density i size. Tekstury ramienia i nogi są ciągłe, stawy zgina Figure.strip. Testuj obrót głowy na neck, oparcie tułowia w waist i bioder w hip, wszystkie emocje head_* i przejście headQ_*. Nie doklejaj ramienia z bocznego rysunku Szarfy. Atlas używa jego wariantu bez ramienia. Krótki węzeł włosów i ruchomy tail muszą się stykać. Wstęgi pomocnicze są generowane w pack.cjs.
- Weryfikacja w tym katalogu przez sha256sum -c SHA256SUMS. Odbudowa opcjonalna w roboczej kopii przez NODE_PATH=/pełna/ścieżka/game/node_modules node pack.cjs po npm ci w game. Używa istniejącego sharp. Do integracji zadbaj o odtwarzalne generowanie bez ręcznej podmiany po każdym uruchomieniu game/tools/art. Nie dodawaj narzędzi ani materiałów źródłowych do cache aplikacji.

## Zlecenie wdrożeniowe

1. Przeczytaj AGENTS.md i aktualną dokumentację. Jeśli #11 scalony, zacznij od najnowszego main. Jeśli otwarty, utwórz nową gałąź od HEAD #11 i kieruj PR do jego gałęzi bazowej dla sprintu 02B, czyli do HEAD branch #11. Nie modyfikuj samej gałęzi #11. Jeśli #11 zamknięty bez scalenia, użyj main i testuj zgodność z Dojo oddzielnie. Źródła artystyczne pobierz przez git archive z gałęzi feature/stick_rush_fighter_art do katalogu tymczasowego. Zapisz SHA. Nie scalaj gałęzi artystycznej.
2. Utrwal bazę i przeprowadź testy. Zintegruj atlasy i zachowaj istniejące szkielety, hitboxy oraz timing. Nie modyfikuj symulacji, PvP, zapisów ani odblokowań. Sprawdź generowanie, portrety, wybór postaci, sceny kampanii, offline i aktualizację z poprzedniej wersji. Nie podmieniaj wszystkich ubrań tą samą grafiką. Domyślne atlasy nie zawierają wariantów 1–9. Zachowaj odrębne wzory i identyfikatory strojów. Sprawdź każdy z nich i jawnie opisz różnice.
3. Na telefonie sprawdź przede wszystkim lewy słupek i pień za Bykiem. Popraw separację sylwetki subtelnym światłem krawędziowym albo lokalnym kontrastem, bez neonu. Zadbaj o wyraźny czerwony gest szarfy, szczególnie w biegu. Sprawdź brak odcięcia rogów, dubli włosów, przeskoku wielkości twarzy przy blink/fierce/hurt, przenikania naramiennika przez maskę i szczelin rękawicy. Popraw atlas lub mocowanie w razie defektu. Nie zmieniaj fizyki żeby ukryć wadę.
4. Sprawdź obie strony i walkę lustrzaną, z HUD i bez. Zestaw 844×390, 740×360, 936×390, 1280×720, 1024×768. Porównaj kadr bazowy z ostrożnie bliższym kadrem podczas zwarcia. Wybierz na podstawie czytelności, utrzymania w kadrze skoków, broni, obu wojowników oraz stabilności kamery. Bez globalnego powiększenia sprite’ów. Odrzuć zmianę kamery przy pogorszeniu sterowania lub śledzenia.
5. Zbuduj grę, wykonaj Vitest, Playwright, testy ruchu i test integralności atlasów, uruchom Studio i Motion film na końcowym SHA. Jeżeli stacked PR nie uruchamia workflow przez filtr main, wykonaj odpowiednie skrypty lokalnie i opisz to. Pokaż porównania przed/po i nagrania z biegu, zwrotu, gardy, kontaktu, pudła, wybicia, upadku, wstawania oraz szarfy jako narzędzia. Sprawdź w tempie 1× i 0,25×. Porównaj p95, transfer i pamięć, bez ekstrapolacji na telefon.
6. Zwróć PR, SHA, materiały i pozostałe usterki. Nie scalaj i nie publikuj. Bez nowego HUD, zmian zasad ani płatnych usług.
