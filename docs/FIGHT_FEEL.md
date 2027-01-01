# Fight Feel · Sprint 03

Dotyczy wersji 2 (`game/`), 01.01.2027. Baza `44e689c`. Bez ingerencji w symulację, fizykę, okna trafień, zapisy i protokół sieciowy.

## Co zmieniono

- **HUD (tusz, pergamin i wypalane złoto).** Nowa oprawa pasków i portretów w `src/ui/hud.ts` i `src/ui/style.css`: ścięte paski HP z podziałkami 25/50/75%, pergaminowy ślad obrażeń (płynnie doganiający bieżący stan), reakcja portretu i paska na cios, stonowana wytrzymałość, żarząca się Furia z pełnym złotym rozbłyskiem, diamentowy herb rundy z nazwą areny, kompaktowy przycisk pauzy (cel dotyku 44×44 px) i stemple komunikatów (`Walka!`, `Parada!`, `Kontra!`, `K.O.`). Zapisy DOM tylko przy faktycznej zmianie stanu.
- **Sterowanie dotykowe.** Ergonomiczny łuk prawego kciuka (`src/input/touch.ts`, `src/ui/style.css`): Cios jako główna kotwica kciuka, subtelne przyciski tusz-złoto, złoty sygnał pełnej Furii, delikatna wskazówka pozycji joysticka w spoczynku, pływający drążek z histerezą kierunków (`DEAD_ON/OFF`, `TALL_ON/OFF`) i diodami kierunkowymi. Pozycje przycisków i strefy drążka są buforowane (zero `getBoundingClientRect` w trakcie przeciągania).
- **Ciężar uderzeń i reakcje.** `src/view/fighter.ts` wykorzystuje poziomy siły `e.w` (1/2/3) oraz trafienia w pancerz (`e.arm`): kierunkowe drganie ofiary w czasie hitstopu, krótkie wizualne ugięcie (squash) bez ruszania szkieletu zasad, dwustopniowy błysk (pergaminowe złoto → żar) oraz osobny błysk bloku i parady, mocniejsze smagnięcie szarfy i tkanin, pył poślizgu spod pięt podczas odrzutu po ziemi.
- **Kamera pojedynku.** `src/view/camera.ts` utrzymuje nieruchomy obraz przy lekkich ciosach, akcentuje mocne uderzenia, parady i wykończenia kierunkowym pchnięciem i kontrolowanym zbliżeniem (punch-zoom z twardym limitem) oraz płynniej prowadzi wysokość w wymianach w powietrzu. Tryb spokojny (`motion = 0`) wyłącza wszystkie akcenty.
- **VFX (tusz, pył, smugi, wykończenia).** Nowe grafiki w atlasie `kit` (`ink0`–`ink2`, `slash`, `ringFx`, bez dodatkowych tekstur): rozpryski tuszu sumi i karmazynu kierowane wektorem ciosu, kaligraficzne cięcia, pierścienie Enso przy mocnych ciosach i paradach, płaski pył z desek, dwuwarstwowe smugi (tusz + wypalane złoto) i charakterystyczne wykończenie K.O. z ukośnym cięciem tuszem oraz krótką winietą uderzenia.
- **Wydajność pod 60 FPS na telefonie.** Rozdział warstw `normal` / `add` w `src/view/particles.ts` (utrzymanie wsadów WebGL), bezalokacyjny emiter `burst()`, czyszczenie tylko użytej części bufora indeksów w `src/anim/figure.ts`, brak alokacji obiektów tkanin w pętli `render`, oraz adaptacyjne obniżanie rozdzielczości/gęstości cząstek w `src/game/loop.ts` i `src/main.ts` przy utrwalonym spadku klatek.

## Pomiary

Chromium bez karty graficznej (SwiftShader), 844×390, walka w Dojo (`node .github/studio/profile.cjs`). **To nie jest wynik fizycznego telefonu** — służy porównaniu kosztu skryptów i wywołań rysowania przed i po sprincie.

| Miara (walka w Dojo) | Przed (`44e689c`) | Po (Sprint 03) |
|---|---|---|
| Wywołania rysowania na klatkę (`drawsPerFrame`) | 32,8 | 18,2 |
| Koszt `tick` (ms/s) | 11,5 | 8,4 |
| Koszt `render` (ms/s) | 9,8 | 8,3 |
| Wysyłka `gpu` (ms/s) | 18,3 | 15,9 |
| Przydział pamięci (`heapKBPerSecond`) | 3734 KB/s | 3636 KB/s |

## Sprawdzanie

- `cd game && npm run typecheck && npm test`: 14 plików, 142 testy (w tym nowe `tests/feel.test.ts` oraz istniejące `motion`, `contact`, `biomechanics`, `camera`, `arena`, `painted`, `net`, `story`).
- `cd game && npm run e2e`: 26 testów (desktop + phone, układy dotyku pełny, leworęczny i prosty, Dojo offline i utrata kontekstu WebGL).
- `node .github/studio/arena.cjs game ...`: 5 rozmiarów ekranu, odchylenie linii styku 0 px, zero otwartych krawędzi.
- **Niesprawdzone:** fizyczny telefon (iPhone / Android), prawdziwe GPU, odczucie kciuka na szkle, odsłuch audio i temperatura po dłuższej sesji.
