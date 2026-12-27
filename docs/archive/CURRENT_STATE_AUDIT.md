# Audyt grywalnej wersji · 22.12.2026

**Baza:** `main` przy `a30cd0c`. Badana kopia zawierała też wymianę audio (`c0a7d6d`): Nightfall, inne próbki, łagodniejsze ściszanie i cache 17 zamiast 16. Poniższe pomiary dotyczyły tej kopii. Nie przypisuj jej dźwięku wersji bazowej. To nie jest pełne przejście kampanii.

## Co zaobserwowano

Lokalny HTTP, Chromium/Playwright. `tests/arena.html` → `OK`; `tests/audio.html` po kliknięciu → `OK`, odczytano sygnał muzyki, trzech ciosów i trzech materiałów. To pomiar sygnału, **nie ocena brzmienia**. Na stronie głównej w tej próbie konsola zgłosiła 404 `favicon.ico`. Wynik stron testowych nie jest audytem wszystkich ostrzeżeń konsoli.

| Próba | Obserwacja | Wniosek |
|---|---|---|
| 844×390, menu → kampania → `gate` → `vow` → gra | Czytelne logo i poza na tle słońca. Przed ruchem dwie plansze; druga może zniknąć sama. | Mocny obraz otwarcia, ale decyzję o paradzie trzeba pamiętać z tekstu. |
| Ten sam rozmiar, wymuszone `touch=true`, `resize()`, atak co 20 klatek przez 120 klatek | W walce po prawej sylwetka wchodzi pod licznik mocy i Błysk. Sześć przycisków akcji; pauza, dźwięk i haptyka po 40×40 CSS px. | **P0**: obrona zasłania obiekt obrony. Potrzebna strefa widoczności, nie tylko większe ikony. |
| Obrót na 390×844 w walce | Sporo nieba, podpowiedź wyboru celu za licznikiem, wynik nachodzi na belkę nazwy. | **P0**: dwa układy informacji, nie proporcjonalne skalowanie. |
| Porażka → ponowienie → pauza → powrót | `lost` → ponowne wejście; `music.paused` odpowiednio `true` i `false`. W cache 16 adresów. | Działa w tej sesji; brak dowodu przetrwania zamknięcia procesu i uruchomienia offline na iOS. |
| Pierwsza walka, 120 odstępów rAF | Mediana i p95 ok. 16,7 ms. Próbka ok. 2 s w przeglądarce desktopowej. | Nie mierzy czasu CPU, opóźnienia palca, kosztu termicznego ani ciężkich fal. |

Nie testowano fizycznego multitouch, słuchawek, Safari, VoiceOver, przerwania telefonem ani instalacji sklepowej. Wymuszenie widoku nie symuluje `pointer:coarse` w CSS ani wycięcia ekranu. Wnioski o frustracji są hipotezami do próby z graczami.

## Co robi kod, a czego nie gwarantuje

| Obszar i dowód w repozytorium | Działa | Luka / skutek dla gracza |
|---|---|---|
| `index.html` (2529 linii), `frame`, `tick`, `combatTick`, `fighter`; `arena.js` | Canvas 2D, DOM, skrypty klasyczne we wspólnym zakresie. Klatka ogranicza deltę do 50 ms, dzieli na ≤9 ms, poza laboratorium akumulator 1/120 s. | Sterowanie, grafika, stany i reguły współdzielą zmienne. `updateSkeleton` używa `fighter` w trybie symulacji. Zmiana pozy może zmienić trafienie; długi zastój nie nadrabia całego czasu. |
| `arena.js`: `sweptContact`, `sampleContact`, `bodyReaction`, `campaignStep`; `index.html`: `impact`, `act` | Kontakt wzdłuż ruchu, strefy ciała, masa, zachwianie, lot, unik, kontratak, rzuty i zatrzymania 22/46/78 ms. | To nie uniwersalna fizyka brył. Ataki obszarowe, pojedynek i tryby laboratorium mają odrębne ścieżki. Wynik treningu nie dowodzi zachowania kampanii. |
| `press`, `releaseKey`, `steer`, `screen`, `pathRun.hud` | Przechwycenie wskaźnika, kierunek i akcja osobno, anulowanie, gest od 17 px, krótki J po puszczeniu, kolejka do dwóch wejść, pauza po ukryciu. CSS częściowo stosuje safe areas. | Jeden `activePointer` na przycisk nadpisywany przez kolejny dotyk. Błysk służy też do pościgu i skoku. `chaseLaunch` sprawdzany przed `danger`; znak HUD i intencja mogą się rozminąć. Potrzebna reprodukcja, nie domniemanie błędu w każdym starciu. |
| `combat.js`: `rememberStrike`, `defend`, `flank`, `rescue`; `path.js`: `parry`, `spare` | Różne trafienia dają płynny pościg, część wrogów przewiduje sekwencje, osłania lub ucieka. Po paradzie możliwe oczekiwanie, rozbrojenie albo kontra. | **P0**: kilka nakładających się sygnałów i spowolnień. Brak danych, czy gracz odróżnia świadome ocalenie od bezczynności i czy spam jest słabszy. |
| `scenery.js`: `layouts`, `smash`, `vault`; `index.html`: `walls`, `physicsGear` | Drewno, metal i szkło mają różne skutki; można odbić się, rzucić w przeszkodę, wykorzystać szarżę i broń. | Dwa rekwizyty na stałych ułamkach szerokości w aktywnych układach. Brak wspólnego modelu podpór, krawędzi, ruchomych maszyn i tras. |
| `march`, `beginPart`, `askGate`, `enterGate`; `narrative.js`: `finish` | 15 grup po 3 obsady. Tekst, światło, głosy i liczniki zależą od zachowania. | **P1**: 45 pozycji danych to nie 45 przestrzeni. Zwiększenie `road`, panel i reset pozycji zastępują drogę. Brak sieci przejść zmieniającej topologię. |
| `path.js`: `conclude`, `reward`, `dailyRoad`; `retryGate` | Pomoc wpływa na rezerwę, zmienia się trudność parad. Sześć technik wybieranych co trzy odcinki do wyczerpania. Data UTC wybiera próbę; wyniki lokalne. | Wybory technik z czasem zbiegają się do kompletu. Stały układ dnia nie jest dowodem deterministycznej symulacji. **P0 dla wydania**: `checkpoint` w RAM, a nie trwały zapis kampanii. |
| `resize`, `scenery`, `weather`, `sash`, `draw`, `highlights.js` | Warstwy krajobrazu, pogoda, ruch tkaniny, dynamiczne kadry, pionowy wycinek powtórki przed HUD. | Efekty konkurują z ostrzeżeniem. 80 klatek × 225×400×4 ≈27,5 MiB surowych pikseli; osobny najlepszy klip może niemal podwoić ten koszt. To oszacowanie, nie zmierzona pamięć procesu. |
| `sound.js`, `directionFrame`, `footwork`, `toll`, `highlights.js:note` | W badanej kopii pętla 72,036 s, skok do 24 s przy bossie, próbki z limitem 100 ms, szum materiałów, Web Audio i odtwarzanie zastępcze. | Jedno stereo, nie warstwy. `footwork` tworzy pył, nie kroki. Dzwon i eksport nadal mają oscylatory. Test amplitudy nie wykrywa zmęczenia pętlą; brak rejestru praw. |
| `sw.js`, manifest, `tests/` | PWA standalone, wersjonowany cache, widoczność dokumentu i dwa testy HTML. | Brak projektu iOS, automatycznej bramki urządzeń, migracji zapisu i pełnego EN. `catch` bez raportu m.in. przy audio i storage utrudnia diagnozę. |

**Decyzja:** najpierw widoczność celu → zgodność sygnału z akcją → czytelny skutek. Potem droga, która pamięta wynik. Nie zaczynać od przepisywania silnika, rozbudowy repertuaru ani produkcji kolejnych fal. [Karty](MASTER_ROADMAP.md)
