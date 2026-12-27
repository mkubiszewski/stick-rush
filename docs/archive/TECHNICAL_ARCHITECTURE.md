# Architektura · ewolucja bez wymiany silnika

**Dzisiaj:** statyczna strona, wspólny zakres skryptów, DOM i Canvas 2D. **Cel:** zachować tani start i wyodrębniać granice dopiero przy drugiej potrzebie użycia. Nie zakładaj bundlera, serwera, TypeScript ani silnika natywnego. Poniższe nazwy to projekt kontraktów, nie istniejące API.

## Jedna odpowiedzialność za wynik

| Właściciel | Wejście → wynik | Niezmiennik |
|---|---|---|
| `index.html` · wejście i cykl życia | `Intent {seq, source, pointerId, action, phase, direction, atMs}` → istniejące `press` / `releaseKey` | `phase` = start, end lub cancel. Jedno ID obsługuje gest do końca. `cancel` nie jest puszczeniem ataku. Klawiatura, dotyk i opcjonalny kontroler prowadzą do tych samych intencji. |
| `path.js` + `combat.js` · decyzja | `peekThreat(state)` → brak albo `{id, kind, ticksLeft}`; `resolveBlink(intent,state)` → jedna akcja | Odczyt czysty. Tylko wykonanie oznacza pocisk jako zużyty. Odrzucone wejście nie powoduje kontaktu. |
| `arena.js` · symulacja | `Contact {tick, attackId, targetId, zone, point, impulse, material}` → zatwierdzony wynik | Raz na `(attackId,targetId)` dla danego zamachu; kolejne fazy wielohitu mają własne ID. Jednostki świata, nie piksele CSS. Zegar kroku nie zależy od audio. |
| `scenery.js` · przestrzeń | `Room {id, bounds, supports, props, exits}`; `Exit {id, to, condition, spawn}` → następny pokój | Stabilne ID, pozycje niezależne od obrotu ekranu. Co najmniej jedno dostępne wyjście po rozwiązaniu konfliktu. |
| `path.js` · wynik; `narrative.js` · interpretacja | `Outcome {runId, roomId, visit, releasedIds, fallenIds, machineStates, exitId, techniqueId}` → fakty, obsada i zapis | Rozłączne zbiory; nie licz pominiętej rezerwy jako zabitych. Tylko raz na `(runId,roomId,visit)`; retry nie jest nową wizytą. |
| Rysowanie, `sound.js`, `highlights.js` | `Cue {tick, eventId, kind, strength, worldPoint, material}` → prezentacja | Tylko po zatwierdzeniu; konsument nie zmienia HP, AI ani postępu. Eksport czyta te same zdarzenia i respektuje mute. |

**Przepływ B01:** odczyt intencji → krok 1/120 s poza lab → kontakty i reakcje → kolejka wyników → jeden odczyt przez prezentację. Nie dodawaj globalnej szyny zdarzeń: zacznij od zwykłych funkcji i krótkiej tablicy na krok. Wywołanie rysowania dwa razy nie może wywołać dwóch dźwięków. Zachowaj `fighter(...,simulate)` do czasu testu porównującego punkty szkieletu. Rozdziel losowość prób testowych od pyłu, nie zmieniaj całej losowości gry w A.

**Wejście i kamera:** czas zdarzenia monotoniczny, czas okien walki w symulacji. Mierz osobno kontakt palca → potwierdzenie przycisku i zaakceptowana intencja → pierwsza poza. Przy ładowaniu ciosu drugie opóźnienie licz od puszczenia. Przelicz `clientX/Y` przez aktualny prostokąt Canvas i odwrotną macierz kamery. Zarezerwuj obszary DOM po `resize` i zmianie safe areas. Nie przesuwaj hitboksów dla HUD.

## Przejście i odporność zapisu B04/B08

1. Tylko odcinek B używa `fight → clear → traverse → commit → arrive`. `clear` kończy ataki, nie aktualizuje drugi raz `road`. `traverse` zachowuje ruch; przed progiem można wrócić. Przypadek przerwania przed zatwierdzeniem wraca do ostatniego bezpiecznego wejścia.
2. Zbuduj następny snapshot z kopii: `schemaVersion`, `generation`, wersja zawartości, ID przebiegu/pokoju/wejścia, ostatni zatwierdzony wynik, HP, wyposażenie, energia, technika lub oczekujący wybór, fakty historii, historia ruchów i stan nauki. `Map`/`Set` jako listy. Bez DOM, aktywnych pocisków, zegara audio i żywych referencji. Osobne ustawienia i próba dnia.
3. Mały JSON poza gorącą pętlą: dwa lokalne sloty `rush.run.a/b`. Zapisz nową generację do starszego slotu, odczytaj i zwaliduj typy, zakresy oraz ID. Najnowsza poprawna generacja wygrywa. Po sukcesie pokaż zapis i przełącz stan; po błędzie nie kasuj starej wersji, pokaż „Nie zapisano”, ponów lub pozwól świadomie grać w RAM. Nie zapisuj nad nieznaną nowszą wersją.
4. Przy starcie migruj kopię starszego schematu, nigdy oryginał w miejscu. Stare rekordy i preferencje zachowaj. Przy braku save pokaż nową grę, przy uszkodzeniu obu slotów wyjaśnij błąd bez automatycznego resetu. Wersja C musi umieć mapować usunięte pokoje na bezpieczne wejścia. Nie obiecuj synchronizacji między Safari i aplikacją.

## Telefon i wdrożenie

`visibilitychange`, `pagehide`, utrata aktywności powłoki → jedna idempotentna pauza, anuluj gesty, zatrzymaj audio i nagrywanie. Po powrocie zresetuj czas klatki i poproś o gest wznowienia; brak automatycznego ataku. Zapis na progu, nie dopiero przy zamknięciu. Testuj połączenie, zmianę wyjścia, obrót i powrót z pamięci podręcznej strony.

Mierz osobno symulację, rysowanie i `replay.capture`. Ogranicz w kolejności: kadry powtórki i ich rozdzielczość, pył, rozdzielczość tła, skalę Canvas. Nie obniżaj częstotliwości kontaktów ani ostrzeżeń. Dodaj przełącznik wyłączający rejestrację przy braku budżetu. Zmiana jakości z histerezą, bez oscylacji co klatkę.

W PWA sprawdzaj zgodny zestaw HTML/JS/audio po aktualizacji `sw.js` i offline. W C01 porównaj powłokę WKWebView z **zasobami w pakiecie**, bez zależności od service workera i bez pobierania kodu. Granica natywna tylko dla cyklu życia, trwałego zapisu, haptyki, udostępniania i ewentualnie Game Controller. Nowy renderer rozważ dopiero, gdy profil urządzenia po dwóch mierzalnych optymalizacjach nadal nie przechodzi [G5](QUALITY_GATES.md); najpierw prototyp jednej sceny, nie migracja całej gry.
