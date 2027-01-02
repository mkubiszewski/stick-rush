# Dziennik produkcji

## 2026-12-27 · Rozróba i opóźnienie gościa

**Zlecenie właściciela:** nowe PvP na wieczór, kombosy lepsze od spamu, naprawa mulenia u gościa, scalenie do `main`. Baza `d1cf42f`. [Plan](archive/BRAWL_PLAN.md).

**Pojedynek, gość:** własny ruch widoczny po 1 klatce zamiast mediany 14 klatek (227 ms) przy 80 ms w jedną stronę, wahaniach do 30 ms i 3% strat (`node tests/pvp-net.cjs`). **Rozróba:** `node tests/brawl.cjs` (reguły, 14 broni, 24 karty, całe mecze botów; w 150 klatkach spam 28, kombos 100 obrażeń), `node tests/brawl-web.cjs` (jeden ekran, online, powrót po zerwaniu; reakcja gościa 10–18 ms), także na prawdziwym PeerJS i WebRTC lokalnie. `ring.cjs`, `tests/arena.html`, start kampanii i offline OK. Cache 47→48.

**Niesprawdzone:** fizyczne telefony, Safari, pady, publiczny serwer PeerJS i dwie różne sieci domowe, ocena brzmienia. Balans mierzyły boty, nie ludzie.

## 2026-12-27 · P05 · Kontra i rzut

Baza `35901a3`. Po paradzie obrońca ma 40 kroków na J (kontra, 16 HP) lub K (rzut za plecy, 12 HP). Czas rundy i zagrożenia stoją podczas wyboru i wykonania. Dotychczasowy blok bez parady nie otwiera wyboru. Protokół v5, symulacja 60 Hz.

Chromium 844×390, dwie karty z testowym kanałem lokalnym. Z zadanej pozycji i parady gość wykonał rzut przyciskiem, obie karty potwierdziły 88 HP. Pauza, powtórka i następna runda OK. Testy ring.cjs obejmują obie strony, wygaśnięcie wyboru, bombę, KO, wyjście z narożnika i wyrzucenie rywala. Składnia, diff, 144 symulacje, arena.html OK. Cache 47 i miks z próbką zastępczą zamiast MP3 OK. Bez fizycznych urządzeń i publicznego WebRTC. Cofnięcie przez revert przyrostu.

## 2026-12-27 · P04 · Mocne trafienia PvP

Baza `e0d75b0`. Mocny z ziemi wybija, z wysokości 45 jednostek zmienia się w Młot. Efekty krwi odtwarzane lokalnie z maksymalnie ośmiu śladów na rundę. Przełącznik w pauzie używa ustawienia rushRed z kampanii. Zachowane 60 Hz symulacji i 30 regularnych aktualizacji/s. Obaj gracze potrzebują v4.

Chromium 844×390, dwie karty z testowym kanałem lokalnym. Pełna runda z przycisków od 100 do 0 HP, pauza, przełącznik krwi, wynik 1–0 po obu stronach, powtórka i czysta kolejna runda OK. Naprawiono ujemny indeks pierwszej klatki powtórki i rysowanie zawodnika po upadku. Test 720 klatek KO z efektami i bez, składnia, diff, tests/ring.cjs, 144 symulacje i tests/arena.html OK. Cache 46 i miks przeszły z próbką zastępczą zamiast MP3. Bez fizycznych urządzeń i publicznego WebRTC. Cofnięcie przez revert przyrostu.

## 2026-12-27 · P03 · Rush i drugi skok

Baza `6b0bde5`. W P02 pierwsze U z pozycji startowej dawało 0 obrażeń przy pustym pasku i 26 przy pełnym. W P03 obie strony zaczynają z pełnym paskiem, który odzyskują po maksymalnie 10 sekundach aktywnej symulacji. Ruch pionowy obejmuje drugie wybicie, korektę w powietrzu i zejście Rushem. Zachowane 60 Hz symulacji i 30 regularnych aktualizacji/s. Obaj gracze potrzebują v3.

Chromium z lokalnym kanałem testowym, dwie karty. Dotykowy Rush gościa, dwa skoki i Rush gospodarza z powietrza po 26 obrażeń, następnie pauza, rewanż i rozłączenie OK. Składnia, diff, tests/ring.cjs, 144 symulacje i tests/arena.html OK. Test miksu i cache 45 z próbką zastępczą zamiast MP3 OK. Bez testów fizycznych urządzeń i publicznego WebRTC. Cofnięcie przez revert przyrostu.

## 2026-12-27 · P02 · Warianty PvP

Baza `be1cfd5`. Oprócz areny przegrany wybiera zasadę. Pierwsza runda domyślnie z bombą. Oba urządzenia muszą używać wersji protokołu v2. Unik przez rywala, animowane KO, lokalna powtórka do 61 próbek. Symulacja 60 Hz i wysyłka do 30 regularnych stanów/s jak w P01. Cofnięcie przez revert przyrostu.

Chromium, lokalna sygnalizacja i kanał testowy w dwóch kartach. Wybór zasad, trafienie, pauza, trzy skrócone rundy, powtórka, rewanż i rozłączenie OK. Sprawdzono kadrowanie 390×844, 844×390 i 667×375. Składnia, diff, tests/ring.cjs, 144 symulacje kombinacji stylów, aren i zasad oraz tests/arena.html OK. Cache 44 i test miksu z lokalną próbką w miejscu MP3 OK. Brak testu internetowego i fizycznych telefonów.

## 2026-12-27 · P01 · PvP

Baza `0fac201`. Osobne wejście z menu, zaproszenie linkiem lub kodem. PeerJS Cloud za zgodą użytkownika, biblioteka 1.5.5 z kontrolą integralności ładowana przy łączeniu. Gospodarz symuluje 60 Hz, do 30 regularnych aktualizacji/s. Bez zmian zapisu kampanii. Cofnięcie przez revert przyrostu.

Chromium, dwie karty z testową sygnalizacją i kanałem lokalnym zamiast RTCDataChannel — zaproszenie, wybór, cios, pauza, trzy skrócone rundy, rewanż, rozłączenie OK. Natywny WebRTC w środowisku testowym wymienił SDP bez kandydatów ICE. Do potwierdzenia przez internet i na telefonach. `node tests/ring.cjs`, składnia, diff i tests/arena.html OK. Cache 43 oraz siedem pomiarów miksu OK z próbką testową zamiast niedostępnego lokalnie MP3. Pliki audio bez zmian.

## 2026-12-23 · M04 · przejścia w serii

**Integracja OK:** `980ed41`, `feature/M04_serie` → `feature/stick_rush_m04` na bazie M03. Powtórzono diff, składnię, ruch, F01–F05, ślad (180 porównań), gesty, HUD (120 scen), błysk, ofertę, G0 offline 42, balans 6/6 i kombinacje ±B02. Cofnięcie M04: `git revert 980ed41` i G0.

**Karta OK:** Chromium, Bokser, J → K: skok pięści w kroku 1/120 s z 28,62 do 0,32 jednostki; po zmianie obie strony 0,32, pełny wyprost bez różnicy, rywal 73 HP. Jedna korekta: ujemny licznik ogłuszenia nie blokuje przejścia. Obejrzano serię w zwolnieniu, 145 klatek 1080×600 przy 30 Hz: ślad HP, pozycji i szkieletów identyczny bajt w bajt. Ruch, F01–F05, ślad kampanii, G0 offline 42, kombinacje ±B02, składnia i diff OK. Bez próby na fizycznym telefonie.

Kontrakt: czyste `9772df4`, G0 offline 41, ruch, składnia, diff i kombinacje ±B02 OK. Bokser, J → K po 1/6 s: ograniczyć skok pięści na granicy ciosów do 6 jednostek w kroku 1/120 s, wygasić przejście przed pełnym wyprostem, zachować ślad fizyki. Obie strony, bez nowych wejść. Jeden przyrost, do dwóch korekt w pozostałym budżecie 5000 AI Credits (saldo niewidoczne). Zgoda na push M03 i M04 po integracji.

## 2026-12-23 · M03 · reakcje na kontakt

**Integracja OK:** `d1272fc`, `feature/M03_reakcje` → `feature/stick_rush_m03`. Powtórzono diff, składnię, ruch, F01–F05, ślad (180 porównań), gesty, HUD (120 scen), błysk, ofertę, G0 offline 41, balans 6/6 i kombinacje ±B02. Bez zmian main i publikacji. Cofnięcie: `git revert d1272fc` i G0.

**Karta OK:** `tests/motion.cjs` przed: brak różnic po samym impulsie. Po: obie strony, trzy strefy i wygaszenie OK. Jedna korekta ogranicza wychylenie głowy w zwarciu. Chromium 1080×600, Fight Night → Bokser, J → K i odpowiedź: 145 klatek przy 30 Hz, porównano obraz w zwolnieniu, ślad HP, pozycji i szkieletów identyczny bajt w bajt. Ruch, F01–F05, ślad kampanii, G0 offline 41, kombinacje ±B02, składnia i diff OK. Bez próby na fizycznym telefonie.

Kontrakt: czyste `e770ede`, G0 offline 40, ruch, składnia, diff i kombinacje ±B02 OK. Próba: ten sam impuls z obu stron, bez kroku fizyki. Po 60 ms głowa ma odskoczyć, tułów zgiąć się, po niskim trafieniu kolano ma się ugiąć; po 300 ms brak dodatkowej deformacji. Porównać przebieg wymiany przed i po. Jeden przyrost, do dwóch korekt w ramach limitu 5000 AI Credits (saldo niewidoczne), bez publikacji.

## 2026-12-23 · M02 · wspólny ruch walki

**Integracja OK:** `5b75de5`, `feature/M02_wspolny_ruch` → `feature/stick_rush_m02` na bazie M01. Powtórzono diff, składnię, ruch, F01–F05, ślad (180 porównań), gesty, HUD (120 scen), błysk, ofertę, G0 offline 40, balans 6/6 i kombinacje ±B02. Cofnięcie M02: `git revert 5b75de5` i G0.

**Karta OK:** `tests/motion.cjs` przed: kampania nie używała M01 po żadnej stronie; po: wspólne pozy obu stron w pięciu scenariuszach, oddzielne od szkieletu fizyki. Obejrzano klatki J → K w Chromium 1080×600 (kampania, próba dnia, pojedynek, arena). Osobne animacje broni, chwytów, stworzeń i sekwencji specjalnych; kamery i reguły trybów bez zmian. Jedna korekta: bez kopiowania całej postaci, poprawa kroku i dystansu w powietrzu. Regresja OK, po korekcie powtórzono ruch, G0 offline 40, składnię, diff i kombinacje ±B02. Bez fizycznego telefonu.

Kontrakt: czyste `20474be`, G0 offline 39, składnia, diff, ruch i kombinacje ±B02 OK. Przed zmianą tylko sparingi i Fight Night wywołują pozę M01. Sprawdzić w ruchu kampanię, próbę dnia, klasyczny pojedynek i oba silniki areny: wspólne przenoszenie ciężaru, garda, kontakt i powrót, bez podmiany symulacji, specjalnych akcji ani sterowania. Jeden przyrost, do dwóch korekt, w ramach 5000 AI Credits (saldo niewidoczne). Zgoda na main po integracji.

## 2026-12-23 · M01 · ruch w pojedynkach

**Integracja OK:** `fcf4003`, `fix/M01_ruch` → `feature/stick_rush_m01`. Powtórzono diff, składnię, ruch, F01–F05, ślad, gesty, HUD, błysk, ofertę, G0 offline 39, balans 6/6 i kombinacje ±B02. Bez zmian main i publikacji. Cofnięcie: `git revert fcf4003` i G0.

Kontrakt: czyste `996746f`, składnia, diff, G0 offline 38, F05 i kombinacje ±B02 OK. Próba: nagrać prosty, kop, odpowiedź Boksera i powrót do gardy. Utrzymać stopę podporową na ziemi, płynnie przenosić ciężar, rozróżnić zamach, kontakt i powrót bez zmiany trajektorii trafień, czasu ani HP. Porównać ślad i obraz. Jeden przyrost, do dwóch korekt, limit sesji 5000 AI Credits (saldo niewidoczne), bez publikacji.

**Karta OK:** Fight Night i sparingi: przeniesienie ciężaru, garda, kop i reakcje na trafienia, zbliżenie kamery. Dwie korekty: separacja głów i odrzut; stabilizacja podpory i prowadzenie kolana. Chromium 1080×600, 30 Hz: porównano obraz tej samej wymiany z Bokserem, ślad HP, pozycji i rigów obu postaci identyczny przez 145 klatek. `node tests/motion.cjs` OK (844×390 i 390×844, obie strony, 30/60/120 Hz). Regresja OK, po drugiej korekcie ponowiono ruch, F01–F05, G0 offline 39, kombinacje ±B02, składnię i diff. Emulacja, bez fizycznego telefonu.

## 2026-12-23 · F05 · adaptacja w Fight Night

**Integracja OK:** `7224133`, `feature/F05_adaptacja` → `feature/stick_rush_f05`. Powtórzono diff, składnię, F01–F05, ślad, gesty, HUD, błysk, ofertę, G0 offline 38, balans 6/6 i kombinacje ±B02. Bez zmian main i publikacji. Cofnięcie: `git revert 7224133` i G0.

**Karta OK.** `node tests/adapt.cjs`: pięciu rywali × 30/60/120 Hz. Stara taktyka: 2/3, kolejny kop zablokowany. Wariant z prostym i zmianą po odczycie: 8/8, 2:0, pamięć między rundami. To nadal idealny automat, nie pomiar trudności dla ludzi. Seria J → K za 31, zwód dwoma palcami usuwa przygotowaną osłonę, trzy szybkie pudła zatrzymują atak na 0,92 s bez odebrania gardy. W próbie pudeł zwiększono odstęp 310 → 520, bo bokser faktycznie wchodził pod trzeci cios. Obejrzano sygnał i blok w ruchu w emulacji 667×375, nie na telefonie. Kontrola pojedynczego naliczania błędu, doprecyzowanie podpowiedzi i próby zwodu. F01–F05, ślad, gesty, HUD, błysk, oferta, G0 offline 38, balans 6/6 i kombinacje ±B02 OK.

Kontrakt: czyste `5df3e0b`, diff, składnia, G0 offline 37, F04 i kombinacje ±B02 OK. Próba F04: parada/odskok i wysoki kop dały 40/40 kontr. Po dwóch takich samych kontrach rywal ma pokazać osłonę przed kolejnym ciosem, pamiętać ją przez rundy, ale nie przez rewanż. Zmiana ataku lub zwód otwiera drogę. Sprawdzić serię pięść → kop, koszt pustych zamachów, wszystkich rywali, dotyk i klawiaturę. Jeden przyrost, do dwóch korekt, limit sesji 5000 AI Credits (saldo niewidoczne). Bez kariery, zmian kampanii i publikacji.

## 2026-12-23 · F04 · Fight Night

**Integracja OK:** `ee1fb93`, `feature/F04_fight_night` → `feature/stick_rush_f04`. Powtórzone bramki karty i kontrola diffu OK. Dodatkowa próba 120 Hz bez zmiany HP: parada przy <115 ms do trafienia (odskok na chwyt), kierunek do rywala + K w odsłonięciu; wszystkie pięć meczów 2:0, 40/40 kontr. Do oceny z graczami: jedna taktyka wystarczy przy idealnym czasie reakcji. Bez publikacji i zmian main. Cofnięcie: `git revert ee1fb93` i G0.

**Karta OK.** Z menu FIGHT NIGHT → szybka walka lub turniej. Wyniki w pamięci meczu, rewanż z bieżącym rywalem. `node tests/fight.cjs`: pauza, trafienie, porażka 0:2 bez obrony, rewanż, pięć wyników 2:1 (wymuszone końcówki, w tym kontra dotykowa przy 1 HP), powrót do areny i klasyka, start turnieju offline. Emulacja Chromium 844×389 i podgląd KO w ruchu 667×375 z obrotem do 390×844, bez testu na sprzęcie. Korekta 1: test gestów wykrył zły zasób pod `index.html` w cache; przywrócono stronę na pierwszą pozycję, dodano próbę offline, poprawiono lądowanie. Korekta 2: przejście z kopnięcia do celebracji i rozbłysk KO. F01–F04, ślad, gesty, HUD, błysk, oferta, G0 offline 37, balans 6/6, kombinacje ±B02 OK.

Kontrakt: czyste `539cac8`, składnia, diff, G0 offline 36, rywale i kombinacje ±B02 OK. W F03 po pierwszym KO jest tylko rewanż. Z menu uruchomić szybki mecz lub pięciu rywali po kolei, obejrzeć VS, odliczanie i KO, wygrać 2:1, przegrać i ponowić, sprawdzić statystyki, pauzę i powrót do klasyka. Jeden przyrost, dwie korekty, bez zapisu kariery, zależności i publikacji. Limit sesji 5000 AI Credits, saldo niewidoczne.

## 2026-12-23 · F03 · rywale

**Integracja OK:** `07a76f1`, `feature/F03_rywale` → `feature/stick_rush_f03`. Powtórzono kontrolę diffu, składnię, F03, F02, F01, ślad, gesty, HUD, błysk, ofertę, G0 z offline 36, balans 6/6 oraz kombinacje z B02 i bez. Bez zmiany `main` i publikacji. Cofnięcie: `git revert 07a76f1` i G0.

**Karta OK.** `?f03=1` → Pojedynek 2.2 · Rywale → lista na górze lub Arena testowa → wybór rywala. Bokser łączy trzy proste, Kickbokser po kopnięciu odchodzi i zmienia poziom, Zapaśnik rzuca przez blok, Berserker po szarży ma długą przerwę. Technik dostępny bez zmian zasad. Korekta 1: dłuższy rozbieg Berserkera; próba wydłużenia pamięci Zapaśnika nie usunęła zwycięstwa samym J (30:0). Korekta 2: cofnięto zmianę pamięci, przy chwycie rywala zablokowany prosty nie wypycha już gracza poza zasięg (0:37).

`node tests/rivals.cjs` OK: 4 style × 4 zachowania × 2 strony × 30/60/120 Hz, bez audio i drgań, rewanż i powrót do Technika. Bezczynność i samo J przegrywają ze wszystkimi. Próba dodatkowa: automatyczna parada (odskok na chwyt) i wysokie kopnięcie wygrywają 100:0 z każdym nowym rywalem; ludzka ocena trudności otwarta. Obejrzano ruch w emulacji 844×389 Chrome 158, nie na fizycznym telefonie. G0, F01, F02, ślad, gesty, HUD, błysk, oferta, balans 6/6, kombinacje ±B02 OK. Po aktywacji offline 35 → 36, pauza i klasyczny trening OK.

Kontrakt przed zmianą: czysty `fc54a95`, diff, składnia, Technik i G0 offline 35 OK. Próba porażki: tylko Technik obsługuje kierunkowe techniki gracza, brak rywala atakującego chwytem, kopnięciem lub szarżą. W jednej arenie wybrać pięć stylów, rozpoznać atak bez dźwięku, uniknąć go, ponowić bez zmiany rywala. Sprawdzić obie strony, 30/60/120 Hz, trafienia i pudła. Jeden przyrost, do dwóch korekt, bez nowych zależności, publikacji i zmian main. Limit sesji 5000 AI Credits, saldo niewidoczne.

## 2026-12-23 · F02 + F03 · Technik

**Integracja OK:** `bbc2405`, `feature/F02_technik` → `feature/stick_rush_f02`. Powtórzono diff, składnię, Technik, F01, ślad, gesty, HUD, błysk, ofertę, G0 z offline 35, balans 6/6 oraz kombinacje z B02 i bez. Bez zmiany main i publikacji. Cofnięcie: `git revert bbc2405` i G0.

**Karta OK.** `?f02=1` → Pojedynek 2.1 · Technik lub wybór w Arenie testowej. W stronę rywala + J/K/L: tylny prosty, wysokie kopnięcie, doskok. W tył: sierpowy, kopnięcie obrotowe, odskok. W locie kierunek + K daje kopnięcie z wyskoku. H w zwarciu obala, z kierunkiem rzuca. Neutralne J/K/L, R, S i przytrzymanie J jak w F01. Na dotyku drążek + przycisk, gesty pionowe na pięści. Technik reaguje na powtarzane pary, wycofuje się po trafieniu, przyspiesza po pudle i atakuje nisko przy gardzie.

Korekta 1: wysoki kop nie przechodził poziomego filtra, a kop z wyskoku przelatywał nad rywalem. Korekta 2: test po przeniesieniu zawodników zachowywał stare pozycje stóp; ustawiono symetryczną bazę i krok oddechu z zegara symulacji. `node tests/technique.cjs`: obie strony, 30/60/120 Hz, bez dźwięku i drgań, zgodne wyniki. Chwyt 67/68 działa, 69 pudło. Obalenie 13, rzut 19, parada → sierpowy 26. Spam J przegrywa 0:64, J/S nadal wygrywa, ale z 52 HP (trzy odczyty pary). Powtórzona obserwacja w ruchu, w tym drążek i przyciski w emulacji 844×389 Chrome 158, nie sprzęt. G0, F01, ślad, gesty, HUD, błysk, oferta, balans 6/6, kombinacje ±B02 OK. Po aktywacji cache 35 zastąpił 34; offline, pauza i klasyczny trening OK.

Kontrakt przed implementacją: czysty `a636099`, diff, składnia, G0 offline 34 i F01 OK po uruchomieniu lokalnego HTTP. Próba porażki: J/S co 24 kroki wygrywa 100:0, kierunek nie zmienia rodzaju ciosu, H nie działa. Osobny wariant na jednej arenie: kierunek przy naciśnięciu wybiera technikę, krok lub rzut. Jeden Technik reaguje na zakończone akcje i powtarzane pary, nie na kolejkę. Porównanie 30/60/120 Hz z obu stron, próba chwytu, pudła, kontry i dotyku. Jeden przyrost, maks. dwie korekty, bez zależności i publikacji. Limit sesji 5000 AI Credits, saldo niedostępne.

## 2026-12-23 · F01 · prototyp pojedynku

**Integracja OK:** `95cba91`, `feature/F01_combat_lab` → `feature/stick_rush_f01`. Powtórzono diff, składnię, F01, ślad, gesty, HUD, błysk, ofertę, G0 z offline 34, balans 6/6 i kombinacje w obu wariantach. Po aktywacji workera pozostał tylko cache 34; pauza, powrót do treningu i starej fizyki OK. Lokalny fast-forward do main, bez publikacji. Wycofanie: `git revert 95cba91` i G0.

**Karta OK.** Arena testowa → Pojedynek 2.0 lub `?f01=1` → Pojedynek 2.0. A/D ruch, W skok, J prosty (przytrzymanie: mocny), K kopnięcie (w locie: atak w dół), R/S wybicie/podcięcie (na dotyku gest pięścią w górę/dół), L garda. Parada przez pierwsze 150 ms, potem niski cios omija blok. Rewanż przyciskiem lub Enter. Bez chwytu i drabinki w tym prototypie.

Korekta 1: samo S wygrywało bez strat, rywal teraz broni powtórek. Korekta 2: odstęp podpowiedzi na dotyku, pamięć powtórki 1,6 s i dłuższe kopnięcie. Próba skrócenia prostego odrzucona (56 vs 62 HP po odbiciu stron). `node tests/sparring.cjs`: 30/60/120 Hz, obie strony, bez audio i wibracji; spam J i S przegrywa (rywal 82 i 88 HP), zmienne J/S wygrywa (100 HP); J→K 27 obrażeń, kontra 18, okno ±1 krok, pudło, lot i rewanż OK. To porównanie stałych wejść, nie ocena frajdy. Ruch obejrzany w Chrome 158, emulacja 844×389, bez potwierdzenia na urządzeniu. G0, ślad, gesty, HUD, błysk, oferta, balans 6/6 i kombinacje z B02 i bez OK. Offline 33→34 sprawdzony po przejęciu strony przez nowy worker; wcześniejsze odświeżenie podczas instalacji wciąż ładowało starą wersję.

Kontrakt przed zmianą: `f7d67bb`, czysty main, składnia, diff i G0 z offline 33 OK. Próba porażki: na Arenie kolejne J automatycznie wybierają trzy różne ruchy, L wykonuje doskok zamiast zatrzymać cios. W osobnym pojedynku J ma być zawsze prostym, K kopnięciem, L gardą z krótką paradą. Po bloku rywala można zmienić poziom ataku lub przełamać gardę zamiast powtarzać J. Jeden rywal, rewanż, bez zmian kampanii. Budżet: jeden przyrost, do dwóch korekt, cel do 25% pozostałych AI Credits (brak odczytu salda, bez przeliczania na tokeny).

## 2026-12-23 · B02 · sylwetka w gardzie

**Poprawka OK:** `217756d`, `fix/B02_standing_guard` → `feature/stick_rush_b02`. Rysowanie unosi biodra i prostuje tylną nogę, bez zapisu do szkieletu symulacji. Porównanie klatek 2/9/15 i 2/14/26 w `/tmp/b02-compare.jpg`, podgląd w ruchu `/tmp/stick-rush-stance.gif`. Przy zamachu kolano nie dotyka już podłoża, stopy pozostają na miejscu. Tak jak przed zmianą porażka przy 10 HP po 18/30 ujęciach, HP przeciwników 82/133. Na karcie i integracji: diff, składnia, G0 z offline 30, ślad 180 bez flagi i 180 z flagą, balans 6/6 OK. Chrome 158 Linux, rAF 16,7/16,7 ms, ostrzeżenia bazowe. Zgoda na push do main dotyczy wariantu `?b02=1`; ocena czytelności przez gracza nadal otwarta. Cofnięcie poprawki: `git revert 217756d` i G0.

**Kontrakt:** czyste `787668b`, G0 OK. W próbie bez HUD z 10 HP przy cofnięciu broni tylne kolano zbliża się do podłoża, zawodnicy wyglądają jakby klęczeli. Porównać te same klatki przed i po: wyższa miednica i wyraźne podudzie przy obciążeniu obu stóp. Bez zmiany symulacji, punktów kontaktu, podcięcia, upadku i poddania. Do 25 minut, dwie poprawki, wspólny limit kredytów bez miernika.

## 2026-12-23 · B02 · postawy i kontakt

**DO WERYFIKACJI — bez scalenia do main.** `feature/B02_stances` → `feature/stick_rush_b02`, `1d42ce1`. Przy `?b02=1` w trzecim starciu kolos zastępuje jednego przeciwnika. Szermierz traci gardę po obejściu lub rozbrojeniu, kolos po podcięciu lub chybieniu młotem (550 ms). Blok: 22 ms, bez sumowania pauz. Pudło: 110/280 ms wyhamowania. Ochrona podpory przez 320 ms po wstaniu.

**Pomiar:** `node tests/balance.cjs`, układ i kolejność jak w pierwszym przyroście. Szermierz L od 36, kolos L w 70, potem od 270; po ostatniej paradzie ruch i H jak w skrypcie odniesienia. J: szermierz 0/52, 0/52, 0/52; kolos 0/49, 0/49, 0/49. Plan: szermierz 1/100, 1/100, 1/80; kolos 1/100, 1/100, 0/92. **6/6** według reguły rozwiązani → HP, ostatnia próba wyłącznie dzięki HP. Bez flagi 0/6. Identyczne wyniki 30/60/120 Hz, lustrzane 60 Hz. Dwie korekty sceny lustrzanej: przenieść też broń na ziemi i odbić położenie skrzyni oraz odbojnika. Bez zmian ustawienia odniesienia.

**Karta i integracja:** diff, składnia, balans, ślad (180 porównań osobno bez i z B02, granice ±1), gesty, próba telefonu w emulacji, HUD 120, Błysk, wybór 48, arena, audio, dymny i offline OK. Chrome 158 Linux, integracja 120 rAF mediana/p95 16,7/16,8 ms, ostrzeżenia bazowe. Aktualizacja lokalna 27→29: przed zmianą kontrolera możliwy stary kod; po `controllerchange` offline rekord 321, obie postawy, pięciu w rezerwie. Cofnięcie przyrostu: `git revert 1d42ce1` i G0.

**Próba ręczna:** `setup` z testu balansu, środek, 10 HP gracza, J co 180 ms aż do porażki, klatki przed HUD co 4 kroki i przy porażce. Lokalny podgląd `/tmp/stick-rush-b02.gif` (844×389, zwolniony). Odpowiedź „Nie lub brak podglądu” nie potwierdza rozpoznania błędu. Powtórzyć ocenę z graczem po udostępnieniu widocznego podglądu, bez sugerowania odpowiedzi.

**Kontrakt:** czyste `1c21e1d`, G0 OK. `node tests/balance.cjs`: J co 180 ms rozwiązuje 6/6 bez straty HP, plan wygrywa 0/6. Zachować próbę porównawczą, dodać stały rytm dwóch parad kolosa. W `?b02=1` frontalne J nie anuluje przygotowania obu postaw, obejście lub rozbrojenie szermierza i podcięcie lub pudło kolosa otwierają obronę. Sprawdzić ≥4/6, obie strony, strefy, koszt pudła i pauzę. Do 60 minut, dwie poprawki, wspólne 5000 Copilot AI Credits bez miernika.

## 2026-12-23 · B02 · inicjatywa w grupie

**Pierwszy przyrost OK, B02 w toku.** `feature/B02_attack_lead` → `feature/stick_rush_b02`, `5af133d`, lokalnie. `node tests/balance.cjs`: kolos i partner po przeciwnych stronach, obaj 90 jednostek od gracza. Przed: partner zaczynał 301 ms za wcześnie, 53 wspólne kroki. Po: 0 wspólnych kroków, 122 ms symulacji przerwy z obu stron. Sprawdzone: kontra szermierza, flanka, tarcza, chwyt, zwolnienie po utracie HP prowadzącego, zakres i próba dnia. Jedna poprawka: wejście od krawędzi przed zamachem. W ruchu 844×390, emulacja, zmiana prowadzącego 0,75975 → 0,88175 s, `/tmp/b02-lead.jpg`.

**Pomiar balansu, nie odbiór:** 720 kroków lub do rozwiązania spotkania. J co 180 ms kontra stały skrypt L → ruch → H od kroku 36 co 216 kroków. Rozwiązani/HP dla J: 1/100, 1/100, 2/100 dla obu postaw (środek, ściana, partner). Skrypt w B02: szermierz 1/100, 1/100, 1/80; kolos 0/100, 0/88, 1/92. Identycznie przy 30/60/120 Hz prezentacji. **0/6 wygranych skryptu, próg ≥4/6 niespełniony.** Pierwszy Błysk skryptu jest za wczesny dla ciężkiego zamachu. Następnie sprawdzić alternatywne sekwencje dopasowane do postaw, reakcje stref, koszt pudła i hitstop. Zachować próbę odniesienia. Czytelność po porażce bez HUD do weryfikacji z graczem.

**Regresja karty i integracji:** diff, składnia, balans (inicjatywa), ślad 180, gesty, próba telefonu, HUD 120, Błysk, wybór 48, arena, audio, dymny i offline OK. Chrome 158 Linux, 120 rAF mediana/p95 16,7/16,7 ms, ostrzeżenia bazowe. Lokalna aktualizacja 27→28, ten sam profil offline, rekord 321 i jeden prowadzący po wejściu w kampanię. Cofnięcie: `git revert 5af133d` i G0. Bez publikacji.

**Kontrakt:** czyste `36ebefd`, G0 i 180 porównań B01 OK. Do 45 minut, maks. dwie poprawki, wspólne 5000 Copilot AI Credits bez odczytu. Tylko lokalny wariant `?b02=1` w pierwszych trzech starciach kampanii. Przygotuj ciężki zamach i partnera po przeciwnej stronie. Nie zaczynaj drugiego zamachu w trakcie pierwszego ani przez 120 ms symulacji po jego zakończeniu. Sprawdź też kontrę, osłonę i flankę. Zmierz sześć ustawień z [projektu walki](archive/COMBAT_DESIGN.md) przed strojeniem postaw. Bez zmian domyślnej kampanii, pojedynku, laboratorium i próby dnia.

## 2026-12-23 · B01 · odbiór adaptera kampanii

**B01 DONE · G0 i G2 web.** `feature/B01_special_windows` → `feature/stick_rush_b01`, `60d1de5`. Przed: hak, rzut przeciwnika i trzy ataki stworzeń odejmowały HP bez wpisu; ciężki cios miał wpis. Po: jeden kontakt w kroku utraty HP dla wszystkich sześciu przypadków, także po zmianie strony. Chwyt w kroku 1 i obrażenia w 24; przerwanie bez utraty HP. Blok, unik, odbicie, redukcja obrażeń i dwa sposoby uwolnienia mają osobne próby. Sygnały uderzeń zawierają materiał.

**Dowód:** [instrukcja](archive/QUALITY_GATES.md#b01--ślad-kampanii), `node tests/trace.cjs`: 30 referencji kampanii, 180 porównań, 12 prób granic Błysku i 12 prób aktywności ciosu (20% i 58% ±1 krok, wymuszony kontakt geometryczny). Niezmienny wynik przy 30/60/120 Hz prezentacji, bez odczytu, bez rysowania i po podwójnym rysowaniu. Karta i integracja: diff, składnia, gesty, test telefonu, HUD 120, Błysk 62 + 18 i 6 pudeł, wybór 48, arena, audio 7, dymny i offline OK. Chrome 158 Linux, integracja 120 rAF mediana/p95 16,7/16,7 ms, ostrzeżenia bazowe.

**Aktualizacja:** lokalne przejście z `1f4df35` (cache 23) do 27, ten sam profil offline, rekord 321. W ruchu 844×390, emulowany dotyk, rzut z 65 jednostek z efektami oraz bez rysowania efektów, dźwięku i drgań: po 48 krokach 89 HP, wynik i combo 0, te same kroki chwytu i trafienia. Kadry `/tmp/b01-grab.jpg`. To nie jest G5 ani pełne przejście kampanii. Domyślnie stara kampania; diagnostyka tylko z `?b01=1`. Cofnięcie całego B01: na osobnej gałęzi odwróć kolejno `60d1de5`, `b909aff`, `111c957`, `4374da9`, nadaj nową wersję cache i powtórz G0.

**Kontrakt:** czyste `c859e37`, G0 i 108 porównań OK. Do 45 minut i dwóch poprawek, wspólny limit 5000 Copilot AI Credits bez miernika. W kampanii `?b01=1` ustaw hak, chwyt i szarżę, wyłącz początkową ochronę. Oczekiwany jeden kontakt przy zmianie HP, żadnego przy przerwanym rzucie. Odróżnij obronę od obrażeń; sprawdź obie strony i granice aktywności ciosu ±1 krok. Porównaj z domyślną kampanią, również bez odczytu i przy zmiennym rysowaniu. Bez zmian balansu. Po zielonej integracji zgoda użytkownika na publikację B01 na `main`.

## 2026-12-23 · B01 · pocisk i parada

**Trzeci przyrost OK, B01 w toku.** `feature/B01_projectile_parry` → `feature/stick_rush_b01`, `b909aff`. Przed: kamień z 100 jednostek przy prędkości 630 dawał 91 HP albo po Błysku 100 HP i jedną blokadę, bez wpisu w śladzie. Po: jeden kontakt w kroku 15 albo jedna reakcja w kroku 1, bez dodatkowych obrażeń. `tests/trace.cjs`: 18 referencji, 108 porównań, 12 prób granicznych z podwójnym HUD i ponowieniem akcji. Na granicy 158 kamień poza oknem, przy 0,29 s jab w oknie. W testach przy 30/120 Hz wymuszono odpowiednio 0,01/0,99 zamiast losowań, przy 60 Hz normalne losowania. Wyniki identyczne w tych scenariuszach, bez wymiany generatora w grze.

**Regresja karty i integracji:** składnia, diff, ślad, gesty, próba telefonu, HUD 120, Błysk, wybór 48, arena, audio 7, dymny i offline OK. Chrome 158 Linux, integracja 120 rAF mediana/p95 16,7/16,8 ms, ostrzeżenia bazowe. Aktualizacja lokalna 25→26 w jednym profilu, offline rekord 321. Emulacja 844×390 z działającym zegarem, po 48 krokach z efektami i bez rysowania efektów, audio i wibracji: 100 HP, jedna parada, zero kamieni, kadr `/tmp/b01-stone.png`. Pozostały inne reakcje specjalne i okna ataków. Cofnięcie: `git revert b909aff` i G0. Bez publikacji.

**Kontrakt:** czyste `b291c33`, G0 i 72 porównania OK. Do 35 minut, dwie poprawki, wspólne 5000 Copilot AI Credits bez odczytu. W `?b01=1` wypuść kamień z obu stron przy wyłączonej ochronie startowej. Trafienie ma dać jeden kontakt i −9 HP, skuteczny Błysk jedną reakcję bez obrażeń, odczyt HUD ani pudło żadnego zdarzenia walki. Sprawdź ±1 krok wokół 158 jednostek i 0,29 s, porównaj z kampanią przy 30/60/120 Hz bez zmiany okien i kolejności rozliczania.

## 2026-12-23 · B01 · cios przeciwnika i lot

**Drugi przyrost OK, B01 w toku.** `feature/B01_incoming_flight` → `feature/stick_rush_b01`, `111c957`, lokalnie. Przed: jab z 85 po wyłączeniu ochrony startowej zmniejszał HP do 92 bez kontaktu w śladzie; rzut i domino dawały sygnały w krokach 1 i 11 bez kontaktów. Po: `node tests/trace.cjs` 12 referencji, 72 porównania, trafienia zgodne z krokami zmian HP. Dodatkowo dwa cele jednego lotu bez powtórzeń i dwie fazy rzutu o ścianę. Dwie iteracje: rozdzielenie faz ściany i wydłużenie prób rzutu z 48 do 120 kroków, aby objąć także skrzynię i odbojnik.

**Próba w ruchu:** Chrome 158, emulacja 844×390, rzut w prawo ze środka, drugi cel +148. Pierwsze odczyty po różnym czasie dały 97 i 148 pkt. Po synchronizacji na kroku 120, z efektami oraz bez rysowania efektów i sygnałów uderzenia: w obu próbach kontakty 1/11/52, HP 100/29/41, wynik 148, combo 3. Kadry `/tmp/b01-motion.jpg`. Nie jest to test sprzętowy.

**Karta i integracja:** diff, składnia, ślad, gesty, próba telefonu, HUD 120, Błysk, wybór 48, arena, audio, dymny i offline OK, cache 25 w świeżym profilu. Integracja 120 rAF mediana/p95 16,7/16,8 ms, ostrzeżenia bazowe. Cofnięcie: `git revert 111c957` i G0. Pozostają m.in. pociski, specjalne reakcje, granice okien i izolacja losowości prezentacji.

**Kontrakt:** czyste `1ac35c9`, G0 i ślad OK. Do 40 minut, dwie poprawki, wspólne 5000 Copilot AI Credits bez odczytu. W `?b01=1` ustaw jab w zasięgu oraz poza nim, następnie osobno puść chwyt w kierunku drugiego celu. Oczekiwane: jeden kontakt dla trafienia, zero dla pudła, osobne fazy rzutu i zderzenia, zgodność HP, combo i wyniku z kampanią w obu kierunkach przy 30/60/120 Hz. Bez zmiany fizyki.

## 2026-12-23 · B01 · ślad wejść i kontaktów gracza

**Pierwszy przyrost OK, B01 w toku.** `feature/B01_combat_trace` → `feature/stick_rush_b01`, `4374da9`, lokalnie. Podwójne wywołanie `applyContact` dla tego samego zamachu i celu na granicy funkcji: przed 75→66→57 HP, po 75→66 i combo 1. Nie jest to dowód częstotliwości błędu w grze. `node tests/trace.cjs`: 6 scenariuszy referencyjnych, 36 porównań po 48 kroków 1/120 s, oba kierunki, trafienie, pudło, wir na dwa cele, odczyt i rysowanie w różnych rytmach. Klawiatura, dotyk i anulowanie OK. Jedna poprawka testu: zatrzymanie rAF przed załadowaniem gry, aby oczekująca klatka nie zużyła wejścia.

**Regresja na karcie i integracji:** diff, składnia, ślad, gesty (20 cykli i 4 obroty), próba telefonu z kontrolą błędów, HUD 120, Błysk, wybór po paradzie 48, arena, audio 7, dymny i offline OK. Chrome 158 Linux, integracja: 120 rAF mediana/p95 16,7/16,7 ms. Ostrzeżenia jak w bazie. Lokalna aktualizacja cache 23→24 w jednym profilu, offline rekord 321. Emulowany dotyk 844×390, `?b01=1`, działający zegar, WYBIJ z odległości 52: z efektami i bez nich HP gracza/celu 100/57, wynik 18, combo 1. Kadry `/tmp/rush-b01-true.png` i `/tmp/rush-b01-false.png`.

**Pozostało:** kontakty przeciwników, rzuty i kolizje w locie, pozostałe reakcje oraz izolacja losowości efektów. Ślad ostatniego kroku nie jest pełną powtórką. Cofnięcie: `git revert 4374da9` i G0.

**Wejście:** użytkownik potwierdził działanie po udostępnieniu A03. Nie znamy modelu, iOS ani wariantów haptyki; nie jest to G5. A02 i A04 zielone w przeglądarce. Baza `1f4df35`, czysty main, G0 OK. Pierwszy przyrost B01, do 60 min i dwóch poprawek, wspólny limit 5000 Copilot AI Credits bez odczytu.

**Kontrakt:** w opcjonalnym trybie `?b01=1` odtwórz te same przyciski w kampanii. Powtórne zgłoszenie tego samego kontaktu nie odejmuje HP, dwie fale wiru mają różne ID, anulowanie nie atakuje. Porównaj kroki, kontakty, HP i wynik przy 30/60/120 Hz, z obserwacją i bez, także po podwójnym rysowaniu. Domyślnie pozostaw starą kampanię. Nie zmieniaj okien, fizyki ani zapisu.

## 2026-12-23 · A03 · próba na telefonie

**Narzędzie QA DONE, A03 DO WERYFIKACJI na urządzeniu.** `feature/A03_device_check` → `feature/stick_rush_rotation`, `5084ad0`. W Safari otwórz próbę przez HTTP z tej gałęzi, odblokuj obrót. Trzymaj prawą stronę drążka i ATAK do komunikatu, obróć, puść, stuknij ATAK. Powtórz chwyt do automatycznej pauzy, puść, wybierz WRÓĆ, stuknij ATAK. Zanotuj wynik, model i wersję iOS. Odśwież, zmień wibracje ikoną przed próbą i powtórz w przeciwnym kierunku. Test zatrzymuje symulację i bada kolejkę, nie siłę drgań ani płynność walki. Nie zastępuje próby w grze.

**Dowód:** Chrome 158, CDP. Po obrocie `pointerup` mógł trafić poza ramkę, dlatego liczba palców pochodzi z `touchend`/`touchcancel`. Dwie iteracje: zwolnienie kontaktów i wykrycie braku nowego ciosu. `node tests/gestures.cjs` wykrywa wyłączoną obsługę obrotu i skasowany cios po wznowieniu, bez usterek kończy się A03 OK. Dodatkowo symulacja przełącznika z obiema wartościami haptyki (dotyk po współrzędnych, bo aktywny przełącznik zasłania przycisk). Na karcie i integracji port 8001 jak poprzednio, diff, składnia, gesty, HUD, Błysk, wybór, arena, audio 7, dymny i offline OK. Integracja: 120 rAF mediana/p95 16,7/16,8 ms. Bez zmian runtime, cache 23. Cofnięcie: `git revert 5084ad0` i G0. B01 czeka na próbę sprzętową.

**Kontrakt:** `47b447b`, czysta baza po G0. Do 25 minut, maks. dwie poprawki, wspólny limit 5000 Copilot AI Credits bez odczytu. Przed: `tests/touch.html` 404, test CDP wymaga komputera. Po: w Safari bez konsoli sprawdź obrót i pauzę z ruchem oraz ładowaniem, następnie pojedynczy ATAK. Sam obrót bez gestu nie zalicza próby. Bez zmian aplikacji, zależności ani cache.

## 2026-12-23 · A03 · obrót podczas gestu

**G1 web OK, DO WERYFIKACJI na iPhonie** · `fix/A03_rotation` → `feature/stick_rush_rotation`, `c33f604`. Przed: po obrocie 667×375 → 375×667 ruch i ładowanie nadal aktywne, jedna klasa `down`. Po jednej poprawce: `node tests/gestures.cjs` 20 wcześniejszych cykli i 4 obroty z dwoma kontaktami OK, zmiana wysokości o 5 px zachowuje gest. Na karcie i integracji: HTTP na porcie 8001 (zamiast 8000 w adresach testów), diff, składnia, HUD 120, Błysk, wybór 48, arena, audio 7, dymny i offline OK. Integracja: 120 rAF mediana/p95 16,7/16,7 ms, ostrzeżenia jak A01.

Chrome 158 z emulacją dotyku, aktywacja cache 22→23, offline rekord 321, działający zegar 844×390 → 390×844: zero aktywnych gestów i pusta kolejka po puszczeniu (`/tmp/a03-rotation.png`). Na iPhonie w Safari powtórz kontrakt w obu kierunkach z wibracjami oraz bez, również pauzę z A03. Bez potwierdzenia urządzenia nie zamykam A03 ani nie rozpoczynam B01. Cofnięcie: `git revert c33f604` i G0. Bez publikacji; kredyty bez odczytu.

**Kontrakt:** `0353df8`, czysta baza, G0 i gesty OK. Do 25 minut, maks. dwie poprawki, wspólny limit 5000 Copilot AI Credits bez odczytu. Trzymaj ruch i ATAK przez 0,35 s, obróć ekran, przesuń i puść stare kontakty. Oczekiwane: brak ruchu, ładowania, klas `down` i zleconego ataku; następny dotyk daje jeden cios. Zmiana wysokości bez obrotu nie powinna przerywać gestu.

## 2026-12-23 · A05 · wybór po paradzie

**DONE (G2 w zakresie podpowiedzi)** · `feature/A05_parry_hint` → `feature/stick_rush_a01_a02`, `9298228`. Przed: `node tests/offer.cjs` zatrzymał się na wierszu bez czekania i czasu. Po: 48 prób OK (dotyk/klawiatura × dwie strony × czekanie/H/J/retry × prezentacja 30/60/120 Hz przy kroku 1/120 s), bez różnic wyniku, HP i kroku rozstrzygnięcia między częstotliwościami. Gdy kończy się kontra, pozostaje zwykły atak. Licznik podaje czas gry, nie zegara ściennego.

**Zamknięcie A, 09:04 UTC:** na karcie i integracji diff, składnia, wybór, HUD 120 scen, gesty 20 cykli, Błysk, arena, audio 7, dymny i offline OK. Integracja: 120 rAF mediana/p95 16,7/16,7 ms, komunikaty zastane jak A01. HTTP jak A01, Chrome 158, cache 21→22, po aktywacji offline wynik 321 zachowany. W pierwszym starciu ustawiono napastnika +52, zamach 0,27 s, działający zegar, dźwięk i drgania wyłączone. Dotknij BŁYSK, następnie czekaj (844×390), ROZBRÓJ (390×844) lub ATAK (667×375): ocalenie, rozbrojenie, kontra. Kadry `/tmp/rush-g1/offer-<szerokość>.png`. Cofnięcie A05: `git revert 9298228` i G0. Brak zmian poza integracją w zakresie A. Pozostaje A03 na fizycznym iPhonie oraz kontrola HUD w Safari; nie rozpoczęto B. Lokalny `main` na `124249c`, wysyłka zablokowana brakiem logowania. Kredyty bez odczytu.

**Kontrakt:** `b8e1504`, czysta baza po G0, A02 web i A04 zielone. Limit 45 min, maks. dwie poprawki, wspólny limit 5000 Copilot AI Credits bez odczytu. Po L przy zamachu z obu stron jeden wiersz pokazuje czekanie z malejącym czasem symulacji, rozbrojenie i kontrę tylko w jej oknie. Po odczekaniu, H, trafieniu J albo ponowieniu znika. Bez zmian walki; 30/60/120 Hz prezentacji, bez dźwięku i drgań.

## 2026-12-23 · A02 · uzupełnienie G1

**DONE w zakresie web G1**, `fix/A02_contrast` → `feature/stick_rush_a01_a02`, `dce52be`. Przed: wyłączone wibracje na bieli 2,93:1. Po jednej poprawce (przekreślenie zamiast przezroczystości) minimum ikon 10,37:1; próbki tła przy kotwicach tekstu ≥12,82:1. Na karcie i integracji: `node tests/hud.cjs` 120 scen, gesty, Błysk, G0 OK, 120 rAF integracji 16,7/16,8 ms mediana/p95. Chrome 158, cache 20→21 po aktywacji, offline wynik 321, w walce dotknij obu ikon, kadr `/tmp/rush-g1/live.png`. Obrót jak w A02. Fizyczny iPhone/Safari nadal niesprawdzony. Cofnięcie: `git revert dce52be` i G0.

**Kontrakt:** czysta baza `124249c`, G0, gesty, Błysk i HUD OK. Do 30 min w pozostałym czasie A02, maks. dwie poprawki, wspólny limit 5000 Copilot AI Credits bez odczytu. Wyłącz dźwięk i wibracje, porównaj ikony na jasnym i ciemnym tle (≥3:1). Zmierz kolor napisów względem tła Canvas przed rysowaniem (≥4,5:1). Bez zmian logiki sterowania.

## 2026-12-23 · A04 · priorytet Błysku

**Kontrakt:** czysta `feature/stick_rush_a01_a02` przy `efed432`, 08:48 UTC, 105 min, maks. dwie poprawki, wspólny limit 5000 Copilot AI Credits bez odczytu. G0, 20 cykli gestów i HUD OK. Przy aktywnym pościgu (żywy cel po wybiciu, wysokość ≥32) i przeszkodzie sprawdzić L z gotowym ciosem, nadlatującym pociskiem i bez zagrożenia. Dwa odczyty nie zmieniają stanu, jeden L daje jedną paradę, poza oknem pozostaje pościg → przeszkoda → doskok. Bez zmian fizyki, okien i obrażeń.

**A04 · DONE (G2 w zakresie Błysku)** · `feature/A04_blink` → `feature/stick_rush_a01_a02`, `a78633e`, koniec 08:53 UTC. Przed: 8/24 konfliktów, przy aktywnym pościgu L ignorowało gotowy cios lub pocisk po obu stronach, z przeszkodą i bez. Po: wspólny czysty odczyt celu, ta sama decyzja dla przycisku, znacznika i wskazówki przeszkody; zużycie pocisku tylko w wykonanej paradzie. `node tests/blink.cjs` w środowisku A01: 62 próby macierzy i granic OK, w tym zablokowany ruch, martwy właściciel, powtórzony odczyt i podwójne L. Dodatkowo 18 K → L i 6 pudeł, obie strony, render co 4/2/1 kroki symulacji 120 Hz, wyłączone dźwięk i haptyka. Identyczne HP, rozstrzygnięcia i liczby kroków między częstotliwościami. Próba z dystansu 75 zależała od strony przy niezmienionym zwrocie wroga; test ustawia zwrot ku graczowi, trafienie z 52, pewne pudło z 300. Nie zmieniano zasięgu.

**Regresja:** na karcie i integracji diff, składnia, Błysk, gesty, HUD, arena, audio (7), dymny i offline OK, komunikaty zastane jak A01. Integracja: 120 rAF mediana/p95 16,7/16,8 ms. Chrome 158, dotyk emulowany 844×390, aktywacja cache 19→20, offline zachowany wynik kontrolny 321. W pierwszym starciu dotknij WYBIJ, po wybiciu BŁYSK: bez sygnału pościg, przy zamachu drugiego wroga jedna parada. Próba z działającym zegarem i ustawionymi aktorami, kadry `/tmp/rush-a04-false.png` i `/tmp/rush-a04-true.png`. Nie badano fizycznego telefonu. Cofnięcie: `git revert a78633e` i G0. Kredyty bez odczytu. A05 wymaga też zielonej A02, nadal do weryfikacji G1.

## 2026-12-23 · A03 · gesty

**Kontrakt przed zmianą:** `a3068b2`, czysta `feature/stick_rush_a01_a02`, 08:43 UTC, limit 105 min i do dwóch poprawek, wspólny limit 5000 Copilot AI Credits bez odczytu. G0 i 120 scen HUD OK po uruchomieniu lokalnego HTTP. Przytrzymaj J przez 0,35 s, dołóż i puść drugi palec na J: czas i właściciel mają pozostać bez zmian. Pauza podczas ruchu i J ma natychmiast usunąć `down`, bieg i ładowanie. Po wznowieniu puszczenie starego gestu, cancel i utrata capture nie mogą zlecić ataku; swipe ma zlecić jeden ruch. 20 cykli, bez zmiany progów.

**A03 · DO WERYFIKACJI na urządzeniu** · `feature/A03_gestures` → `feature/stick_rush_a01_a02`, zielony `1ed7518`, koniec 08:48 UTC. Przed: po puszczeniu drugiego palca `[charging,heldTime,down]` = `[false,0,false]` zamiast `[true,0.35,true]`; po pauzie 1 przycisk `down`. Po jednej zmianie: pierwszy wskaźnik zachowuje przycisk, zmiana ekranu anuluje gest, swipe nie kończy J ponownie. Progi ładowania bez zmian.

**Dowód:** HTTP i środowisko jak A01. `node tests/gestures.cjs` (Chrome 158, CDP, zatrzymane klatki, ręczne `drive`): 5 cykli × 4 rozmiary G1, obie kolejności puszczenia, jednoczesny ruch i J, pauza, swipe, anulowanie, utrata capture, następny atak OK. Dodatkowo przy działającym zegarze 844×390 ruch + J + drugi palec na J → pauza → wznowienie → puszczenie: kolejka pusta, zero aktywnych gestów, bieg i ładowanie wyłączone (`/tmp/rush-a03-live.png` podczas ładowania). Po aktywacji cache 18→19 offline wynik kontrolny 321 zachowany. Na karcie i integracji diff, składnia, gesty, `node tests/hud.cjs` (120 scen), `node tests/baseline.cjs` (arena, audio 7, dymny, offline) OK; na integracji 120 rAF mediana/p95 16,7/16,7 ms, ostrzeżenia jak A01. Brak fizycznego multitouch i Safari z przełącznikiem haptyki; powtórzyć gesty na iPhonie. A04 niezależna. Cofnięcie: `git revert 1ed7518` i G0. Zużycie kredytów nieznane.

## 2026-12-23 · A01/A02 · QA i integracja

**Baza:** `27a615a4712cd3fb97f7f6a4c1c68e6ff4575968`, czysta `feature/A01_baseline` → `feature/stick_rush_a01_a02`. Start 08:25 UTC. Limit sesji 5000 GitHub Copilot AI Credits, brak odczytu rozliczeń. Zakres tylko A01 (45 min) i A02 (2 h), do dwóch poprawek na kartę.

**A01 · pomiar:** Linux, Chrome 158.0.8127.88 headless, emulacja dotyku, cache 17. G0: diff i składnia OK, arena OK, audio 7 sygnałów + OK. Zastane: favicon 404, blokada vibrate w iframe bez gestu. HTTP wg [G0](archive/QUALITY_GATES.md), zewnętrzny `playwright-core` na `NODE_PATH`, `CHROME` wskazuje binarkę; `SHOTS=/tmp/rush-a01 node tests/baseline.cjs`. Kampania → dwa razy #pathA → J co 20 klatek; 120 odstępów rAF, mediana/p95 16,7/16,7 ms. Kadry `/tmp/rush-a01/844.png` i `/tmp/rush-a01/390.png` (lokalne, odtwarzalne). Obrót, pauza, wznowienie, HP=0, ponowienie, start pozostałych trybów, ponowne wejście offline; przeciwnik +75, wind 0,15, L, 40 kroków 1/120 s, J. Licznik po kontrze może być ujemny, test sprawdza wygaśnięcie i spadek HP.

**Kontrakt A02:** przed zmianą nav 40×40 / 33×33 CSS px, w pionie wynik wchodzi na belkę, pomoc pod ULT; w poziomie ustawić napastnika pod prawymi akcjami. Po zmianie ≥44×44, etykiety i ostrzeżenie poza przyciskami w trzech pozycjach G1, także po obrocie. Bez zmian kamery i walki.

**A01 · DONE (pomiar przeglądarkowy)** `8039a1a`. **A02 · DO WERYFIKACJI** `860b86f` (zielona integracja przeglądarkowa). `SHOTS=/tmp/rush-a02 node tests/hud.cjs` przed: m.in. 844 ostrzeżenie/ULT, pion pomoc/joystick i pomoc/ULT, za mała nawigacja. Po: 120/120 scen bez badanych przecięć (5 rozmiarów G1 × brak/lewe/prawe 44 px × 5/50/78/95% szerokości × dwa czasy zamachu). Nawigacja 44×44 CSS px, osobny wiersz tytułu w pionie, pomoc poza padem, pozycja znaku liczona po transformacji kamery. Kadry lokalne `hud-<szerokość>.png` w katalogach obu prób. Obrót 844→390 przy prawej ścianie podczas sygnału, L → parada (`/tmp/rush-a02/rotate2.png`). Bez zmian symulacji.

**Zamknięcie 08:32 UTC:** na `feature/stick_rush_a01_a02` powtórzono diff, składnię JS i CJS, oba skrypty testowe: OK. 120 rAF mediana/p95 16,7/16,7 ms. Audio: 7 pomiarów, nie odsłuch. Offline po przeładowaniu OK. Aktualizacja 17→18 w tym samym profilu, dwie próby: przy natychmiastowym przeładowaniu widoczny stary HUD, po `controllerchange` i aktywacji nowy HUD offline, 16 zasobów, wynik kontrolny 321 zachowany. Nie zakładać, że sama obecność nowego cache oznacza aktywację. Nadal występują komunikaty bazowe i błąd sieci podczas pracy offline, bez wyjątku strony.

Uruchomienie: `python3 -m http.server 8000 --bind 127.0.0.1`, kampania → pierwsze starcie. Cofnięcie A02: `git revert 860b86f` na integracji i ponowne G0. Brak zmian poza integracją. Nie wykonano próby fizycznego dotyku, Safari ani pełnego pomiaru kontrastu; przed zamknięciem G1 sprawdzić na urządzeniu obie orientacje, wycięcia i kontrast. Następna niezależna karta: A03. Zużycie kredytów nieznane.

## 2026-12-27 · Rozróba, druga wersja / praca solo

**Baza → integracja:** `210a8ea` → `claude/magical-hopper-g8316h` → `main` (zgoda właściciela). Cache 49, pokoje online w wersji 2.

**Cel:** wolniejsza walka z ciężarem ciosów, bezpieczne areny, sekwencje, czytelne sterowanie dotykiem. Zakres: [plan](archive/BRAWL_PLAN.md).

**Testy:** `brawl.cjs` (w tym 18 meczów botów), `brawl-web.cjs` z siecią symulowaną i z prawdziwym PeerJS, `pvp-net.cjs`, `ring.cjs`, `arena.html`, start offline i kampania: przechodzą. Przyciski: dotknięcie w obrębie każdego trafia we właściwy na trzech emulowanych telefonach. Naprawiono kolizję, która przenosiła postać z boku ściany na jej szczyt i zatrzymywała falę.

**Nie wykonano:** fizyczny telefon, Safari, pad, publiczny serwer PeerJS, strojenie długości rund z ludźmi. Cofnięcie: `git revert` tego commita.

## 2026-12-27 · Otwarty świat / praca solo

**Baza → integracja:** `f3346e3` → `claude/magical-hopper-g8316h` → `main` (zgoda właściciela, także na usunięcie poprzedniej kampanii). Cache 50, pokoje online w wersji 3.

**Zakres:** dziewięć połączonych miejsc, siedem walk z bossami, zadania poboczne, wybory i zakończenia, zapis, gra solo, lokalnie i online. Zakres opisuje [OPEN_WORLD](OPEN_WORLD.md). Poprzednia kampania zniknęła z menu. Jej kod został, bo dzieli silnik z Pojedynkiem i Fight Night. Zapisów nie kasowano.

**Testy:** `saga.cjs` (zasady, dwa pełne przejścia robotów), `brawl.cjs`, `brawl-web.cjs` z siecią symulowaną i prawdziwym PeerJS (wspólna rozmowa, ruch gościa, podróż, zapis), `pvp-net.cjs`, `ring.cjs`, `arena.html`, start offline: przechodzą. Poprawiono sojuszników blokujących drogę i migawki sieciowe (z 18 do ok. 7 kB).

**Nie wykonano:** fizyczny telefon, Safari, pad, publiczny serwer PeerJS, odsłuch muzyki, przejście świata przez człowieka. Trudność strojono wyłącznie robotami. Cofnięcie: `git revert` tego commita.

## 2026-12-27 · Siła uderzenia / praca solo

**Baza → integracja:** `6bc9354` → `claude/magical-hopper-g8316h`. Cache 51.

**Zakres:** finiszer, K.O., pęknięcie zbroi i furia zatrzymują świat na dwukolorowym kadrze, potem rusza fala, stożki powietrza i gruz, a ziemia pęka. Szybkie ciała zostawiają powidoki, pełna furia ma aurę. Furia dostała serię dziewięciu szybkich ciosów i pauzę przed ostatnim, obrażenia bez zmian. Migający kadr najwyżej raz na sekundę, przełącznik **Błyski** w pauzie.

**Testy:** `brawl.cjs`, `saga.cjs`, `brawl-web.cjs`, `ring.cjs`, `pvp-net.cjs`, `arena.html`, offline: przechodzą. Kadry finału furii i K.O. obejrzane klatka po klatce. **Nie wykonano:** odsłuch, fizyczny telefon.

## 2026-12-27 · Przyciski RZUT i FURIA / praca solo

**Baza → integracja:** `92736dd` + PR #7 → `claude/magical-hopper-g8316h` → `main` (polecenie właściciela). Cache 52.

**Objaw → przyczyna:** dwa najmniejsze przyciski nie działały. (1) Pionowo i przy rozmiarze „duże” wychodziły poza strefę dotyku. (2) Rzut łapał tylko poniżej ok. 60 px, w jednym kroku. (3) Furia przepadała, gdy wciśnięto ją w locie, w trakcie ciosu lub ogłuszenia.

**Zmiana:** równa siatka sześciu przycisków (pionowo dwie kolumny), strefa dotyku liczona z ich rozmiaru, kadr omija przyciski. Rzut podchodzi i łapie przez kilka klatek, furia i rzut czekają na pierwszy możliwy moment.

**Testy:** nowy `brawl-touch.cjs` (4 emulowane ekrany × 3 rozmiary × 6 przycisków), pozostałe bez regresji. **Nie wykonano:** fizyczny telefon.

## 2026-12-27 · Jakość jak do sklepu / praca solo

**Baza → integracja:** `1dc3d9a` → `claude/magical-hopper-g8316h` → `main` (polecenie właściciela). Cache 53. Pokoje online `v4`, starsza wersja nie połączy się z nową.

**PvP i walka:** sześciu wojowników (boty: 45–60% wygranych każdy), wybór areny, plansza VS, piłka meczowa, starcia ciosów, siłowanie na Furię, bot „mistrz”, turniej z gwiazdkami, szkoła walki.

**Znalezione przez testy i naprawione:** stuknięcie Uniku dawało 3 klatki parady zamiast 10; dwie Furie przelatywały przez siebie.

**Kampania:** oceny walk, Nowa gra+, procent ukończenia, wskazówka po porażce, sprawdzany zapis z kopią.

**Oprawa:** krótsze menu, ustawienia z osobną głośnością, prywatność i pomoc, nowa ikona, PeerJS w plikach gry zamiast z CDN (ta sama suma kontrolna).

**Nie wykonano:** fizyczny telefon, Safari, odsłuch, aplikacja natywna, tłumaczenie na angielski. Pochodzenie próbek `hit1–3.wav` wymaga potwierdzenia przed sklepem.

## 2026-12-27 · Płynne ciosy / praca solo

**Baza → integracja:** `54930db` → `claude/magical-hopper-g8316h` → `main` (polecenie właściciela). Cache 54. Zmieniony tylko obraz: `brawl-pose.js`, `brawl-view.js`. Czasy, zasięgi i obrażenia bez zmian.

**Zmiana:** cios idzie od bioder do pięści, ma zamach, przeciągnięcie i zaczyna się z bieżącej pozy. Postawy na sprężynach, trafiony odgina się od siły ciosu, w stop-klatce ciało nadal pracuje. Kończyny zwężane, obrót z głębią, smuga liczona cztery razy na klatkę, cienie ruchu przy mocnych ciosach.

**Nie wykonano:** fizyczny telefon, Safari.

## 2026-12-27 · Droga, zlecenia i nowa szata / praca solo

**Baza → integracja:** `5f36f19` → `claude/magical-hopper-g8316h` → `main` (polecenie właściciela). Cache 55. Pokoje online `v5`, starsza wersja nie połączy się z nową.

**PvP:** poziomy, zadania bez terminów, 35 wyglądów bez wpływu na walkę, trwały bilans dwóch graczy, przegrany wybiera arenę, powtórka ostatniego ciosu. Bez kar za nieobecność i bez liczników czasu.

**Kampania:** dwie krainy z bossami, osiem zleceń i jedno bez końca, dziesięć relikwii, towarzysze, zdarzenia na drodze, piąte zakończenie. Robot przechodzi cały świat (34 min gry, 8 zleceń).

**Szata:** jeden kierunek (plakat tuszem na papierze) dla menu, HUD, dialogów, mapy, przycisków i ikony. Tekstury powstają w `look.js`, bez plików graficznych. Dwa kroje OFL w `fonts/` (124 kB), bez usług zewnętrznych.

**Znalezione i naprawione:** gałka ruchu bez stylu po przeniesieniu CSS (test dotyku sprawdza ją teraz), karty wychodzące poza telefon w pionie.

**Nie wykonano:** fizyczny telefon, Safari, odsłuch nowych dźwięków. Starsze tryby zachowały dawny wygląd.

## 2026-12-27 · Malowany świat i postacie / praca solo

**Baza → integracja:** `65d41f3` → `claude/magical-hopper-g8316h` → `main` (polecenie właściciela). Cache 56. Tylko obraz: symulacja, zapis i protokół sieciowy bez zmian.

**Świat:** 12 miejsc malowanych od nowa (`saga-paint.js`): niebo, 3–4 plany z mgłą, grunt, światło, pogoda i nieostry pierwszy plan, osobno dzień i noc. Warstwy powstają raz po wejściu do miejsca, potem są tylko przesuwane. Sześć aren PvP korzysta z tych samych obrazów. Gdy telefon nie nadąża, znikają smugi światła i połowa pogody.

**Ruch:** `saga-life.js` dodaje zwierzęta, które uciekają, przechodniów schodzących z drogi przy walce, flagi, maszyny, łodzie, ogień i trawę uginającą się pod nogami.

**Postacie:** `figure.js`, smukłe sylwetki tuszem, jeden kolor i światło na krawędzi. Rodzaj wroga widać po obrysie. Pierwsza, bardziej rysunkowa wersja odrzucona na prośbę właściciela.

**Testy:** nowy `tests/world.cjs` (24 obrazy, pion i poziom), pełna regresja zielona, przejście całej kampanii bez zmian (33,8 min).

**Nie wykonano:** fizyczny telefon, Safari, pomiar płynności na prawdziwej karcie graficznej. Rozróba na mapach z przepaściami zachowała prostsze tła.

## 2026-12-27 · Klimat świata / praca solo

**Baza → integracja:** `433452a` → `claude/magical-hopper-g8316h` → `main` (polecenie właściciela). Cache 57. Tylko obraz i układ napisów, symulacja bez zmian.

**Wzorce:** Ori (malowane warstwy, każda oświetlona osobno), Hollow Knight (spokojna paleta, mocny kontrast tylko tam, gdzie się gra), Planet of Lana (odsunięta kamera i skala). Przejęte zasady, nie grafika.

**Zmiana:** w każdym miejscu jedna ogromna rzecz w tle; dalsze plany bledsze i bardziej miękkie, światło na krawędziach; ciemna ziemia z jasną górną krawędzią; kładki pasujące do miejsca; pnie i słupy przy obiektywie, które znikają, gdy w pobliżu jest wróg lub drugi gracz. Kamera w kampanii dalej od bohatera. Poziom, monety i cel pokazują się po zmianie i gasną; podpowiedź akcji jest nad głową bohatera.

**Testy:** pełna regresja zielona. `solo.cjs` bywał czerwony także na `433452a`: programowe rysowanie gubiło klatki i rytm klawiszy. Szkoła w teście działa teraz w oknie 640×360, potem 4/4 zielone.

**Nie wykonano:** fizyczny telefon, Safari, pomiar na prawdziwej karcie graficznej.

## 2026-12-27 · Interfejs pod wydanie / praca solo

**Baza → integracja:** `aa1c280` → `claude/magical-hopper-g8316h` → `main` (polecenie właściciela). Cache 58. Symulacja, zapis i protokół sieciowy bez zmian.

**Jeden styl:** ciemne szkło, cienkie złote linie, jedna czerwień. Papier, pociągnięcia pędzla i postrzępione ramki usunięte. Krój tytułów Marcellus (OFL, 22 kB) zamiast Dela Gothic One, drobny tekst dalej Barlow Condensed.

**Ekrany:** tło menu maluje silnik gry (`title.js`), kampania pokazuje miejsce zapisu. Przyciski „Start”, „Gotowe”, „Rewanż” i „Wróć” trzymają się dolnej krawędzi, wcześniej na telefonie w poziomie były ucięte. Nowe ikony aplikacji.

**Walka:** cienkie paski, medaliony, czytelniejsze napisy na telefonie, licznik serii, ekran przed walką z sylwetkami. Przyciski dotykowe: czerwony atak, złota furia z pierścieniem ładowania, reszta neutralna; najmniejszy ma 86 px przy normalnym rozmiarze.

**Testy:** pełna regresja zielona. W `brawl-web.cjs` poprawiony wyścig: wybór areny myszą jest już zgodą na rewanż, test nie klika potem wyłączonego przycisku.

**Nie wykonano:** fizyczny telefon, Safari. Starsze tryby zachowały dawny wygląd.

## 2026-12-27 · Szarfa, jeden silnik, angielski, iOS / praca solo

**Baza → integracja:** `a7fbf1c` → `claude/awesome-dirac-7xaihy` → `main` (polecenie właściciela). Cache 63, protokół online `v6`.

**Zmiana:** nowa mechanika szarfy; menu prowadzi do Kampanii i PvP; stary silnik i jego testy usunięte; pełna wersja angielska; aplikacja iOS; kamera nie chowa rywala za przyciskami ani pod kładką; na iOS muzyka słucha suwaka głośności.

**Recenzja (osobny agent, sam kod):** potwierdzony i naprawiony darmowy kopniak po przerwanym locie; złapany nie zbiera już broni; licencja otwiera się w miejscu; legenda pada kompletna.

**Własne błędy znalezione na zrzutach:** kamera karuzeli czytała nieistniejące pole; licznik wrogów wchodził pod pauzę; dwa różne napisy miały jedno tłumaczenie.

**Testy:** pełna regresja zielona (`lang`, `brawl`, `scarf`, `road`, `saga`, `world`, `solo`, `brawl-web`, `brawl-touch`). `brawl-touch` bywał czerwony, bo mierzył Furię w trakcie drgnięcia; teraz czeka.

**iOS:** wersja Release bez podpisu buduje się, gra działa na symulatorze iPhone'a (menu i walka ze Szkoły). Wcześniejsze próby przekraczały czas, bo symulator się zawieszał.

**Nie wykonano:** fizyczny telefon, iPad, Safari, odsłuch, gracze spoza projektu. Stan i ocena: [STATE.md](STATE.md).

## 2026-12-28 · Druga duża runda / integrator i agenci

**Baza → integracja:** `6a9e3ea` → `claude/awesome-dirac-7xaihy` → `main` (polecenie właściciela). Cache 65, protokół online `v8`, więc starsza otwarta wersja nie połączy się z nową.

**Zmiana:** szarfa na obręczach i odbijanie pocisków; dystans ciał; nowa animacja, materiał szarfy i menu; układy dotykowe; szkoła bez okienek; klip z walki; kampania: grany początek, zasady krain, pięć granych epilogów, zapis w połowie wieczoru; automatyczne obniżanie rozdzielczości.

**Recenzje:** dwa osobne agenty na działającej grze, 15 i 14 uwag. Wyniki i to, co z nich zrobiono: [STATE.md](STATE.md).

**Błąd znaleziony przy scalaniu:** w cichych scenach przyciski bez funkcji nie znikały, bo „żaden” i „wszystkie” miały ten sam znacznik. Pilnuje tego `brawl-touch.cjs endings`, które przechodzi też wszystkie zakończenia w przeglądarce.

**Testy:** pełna regresja zielona (`lang`, `brawl`, `scarf`, `balance`, `motion`, `road`, `saga`, `world`, `solo`, `brawl-web`, `brawl-touch`).

**Nie wykonano:** fizyczny telefon, Safari, odsłuch, gracze spoza projektu, ponowna ocena po poprawkach. Epilogi i zasady krain oglądane ze stanów przygotowanych, cała kampania przechodzona przez boty.

## 2026-12-29 · Nowa kampania / integrator i agenci

**Baza → integracja:** `9326ffc` → `claude/awesome-dirac-7xaihy` → `main` (polecenie właściciela). Cache 66, protokół online `v9`.

**Zmiana:** kampania napisana od nowa: dziewięć rozdziałów, siedem historii pobocznych, sześć zakończeń, dziennik z mapą, menu pamiętające przejście, nowa muzyka i miejsca, angielski, nowe zdjęcia i film do sklepu. PvP bez zmian zasad. Silnik rozdziałów: [CHAPTERS.md](CHAPTERS.md).

**Etapy:** pięć niezależnych pomysłów i wybór → księga świata → narzędzia → pierwsze 30 minut → reszta → obraz i dźwięk → pełne przejścia → dwie rundy trzech krytyków. Oceny i braki: [STATE.md](STATE.md).

**Błędy znalezione w próbach:** upadek postaci pobocznej wywracał grę; nieruchomy drugi gracz blokował scenę; biegnący bohater zaczepiał szarfą obręcz za plecami i wracał; podpowiedź i dymek nachodziły na siebie na telefonie. Wszystkie naprawione.

**Testy:** pełna regresja zielona (`lang`, `brawl`, `scarf`, `balance`, `motion`, `road`, `saga`, `world`, `solo`, `brawl-web`, `brawl-touch`). `route.cjs`: cztery sposoby gry, także z wczytywaniem zapisu i dla dwóch osób, wszystkie zakończenia. `side.cjs`: siedem historii, trzy warianty. Losowe klawisze na każdej scenie rozdziałów: bez awarii. Aktualizacja ze starej wersji i start bez internetu sprawdzone w Chromium.

**Nie wykonano:** fizyczny telefon, Safari, odsłuch, gracze spoza projektu, pomiar czasu gry człowieka.

## 2026-12-29 · Równy bieg i zmiana kierunku

Baza bff59af. Na życzenie właściciela integracja do main. Cache 67, protokół v10. Na zwykłym podłożu podczas biegu bez ataku zachowujemy średnią prędkość z dwóch kroków. W Dojo przy trzymaniu kierunku Szarfa miała naprzemiennie 5,3 i 4,664 jednostki na krok, teraz ma 4,982. Nawrót w tej samej próbie trwa 4 zamiast 6 kroków. Pierwszą próbę ze stałą prędkością maksymalną odrzucił test ruchu.

DONE · `node tests/stride.cjs` (6 postaci, oba kierunki, lód i lot), testy z README, 4 trasy i 7 historii, Chromium z emulacją dotyku oraz dwie karty z symulowaną siecią. Test rewanżu zatrzymywał się też na bazie, teraz zamyka nagrody przed wyborem areny. Bez próby na fizycznym telefonie i przez publiczny serwer. Cofnięcie przez revert całego zestawu ze zmianą numeru cache na kolejny.

## 2026-12-29 · Etap 1: ruch jako zabawa

Baza 5229894. Kierunek z oceny właściciela: najpierw ruch i walka, potem grafika, wydajność, kampania i PvP. Fabuła, liczba rozdziałów i nowe systemy zamrożone. Cache 68, protokół v11 (zmiana zasad ruchu, stare i nowe wersje się nie połączą).

**Zmiana:** obręcz zachowuje prędkość wejścia, da się na niej rozpędzić i zrobić pełną pętlę. Trzymana szarfa łapie w locie następną obręcz. Odbicie od przeciwnika w dowolną stronę, raz na lot. Rozpęd zostaje po lądowaniu, a puszczenie kierunku nadal zatrzymuje. Odbicie od ściany oddaje prędkość. Cios z rozpędu jest do 45% mocniejszy. Ciało leży na linie, a kamera wyprzedza lot. **Plac zabaw** w menu PvP: obręcze, ściany, szyby, trzy manekiny i jedna podpowiedź naraz.

**Pomiar w symulacji:** 1660 jednostek po obręczach w 175 kroków, biegiem 333 (wyliczone z prędkości 4,982). Kopniak w locie 7,0 obrażeń, z pełnego rozpędu 9,8.

DONE · `flow.cjs` (nowy, dziewięć prób) i testy z README, osiem tras, siedem historii, Chromium z emulacją dotyku, dwie karty z symulowaną siecią. **Nie wykonano:** fizyczny telefon, odsłuch, próba z ludźmi. To, czy ruch bawi przez 15 minut, mogą ocenić tylko gracze.

## 2026-12-29 · Etapy 2–5: postacie, reżyseria, tempo, nagrody, PvP

Baza acd79d7. Na życzenie właściciela wszystkie pozostałe etapy w jednym zestawie. Cache 69, protokół v12 (zmiana zasad, stare i nowe wersje się nie połączą).

**Zmiana:** nowe postacie z twarzami, mimiką i ubraniami. Portret mówiącego przy każdej kwestii, gesty, kadry rozmów. Bezwładne upadki, odbicie ciała od ziemi, przewracanie innych lecącym ciałem. Na spokojnej drodze szybszy bieg i przedmiot do odbijania. Dziewięć strojów na drodze poziomów. Przycisk szarfy i obręcz świecą, gdy jest co złapać. Gra sama wybiera najlepszą akcję i pozwala ją wysłać. Gość wraca na swoje miejsce po odświeżeniu strony i ma minutę zamiast 25 s na powrót, a ekran telefonu nie gaśnie w pokoju. Naprawione: drugi gracz stojący w miejscu blokował pierwszego w powietrzu, podpowiedź na pionowym telefonie wchodziła pod przyciski.

**Pomiar:** przerwy bez zajęcia zwykle do 15–20 s zamiast 30–90 s (bot na dwóch trasach). Najlepsza akcja około 0,5–0,7 raza na minutę walki botów. Podświetlona obręcz złapana 26 razy na 28. Koszt klatki w [stanie](STATE.md#pomiary).

DONE · testy z README (nowe: `toys.cjs`, `moments.cjs`), cztery trasy, siedem historii we dwoje, Chromium z emulacją dotyku, dwie karty z symulowaną siecią. **Nie wykonano:** fizyczny telefon, publiczny serwer PeerJS, odsłuch, próba z ludźmi, ponowna recenzja. Cofnięcie przez revert całego zestawu z kolejnym numerem cache.

## 2026-12-29 · Uwagi po recenzji v69: ciało, reżyseria, pierwsza minuta, samouczek, telefon

Baza cfb9c5f. Jeden zestaw, bez nowych mechanik. Cache 70, protokół v13 (nowe obręcze na placu i poprawka szarfy, stare i nowe wersje się nie połączą).

| Uwaga recenzenta | Zmiana | Próba |
|---|---|---|
| Postacie jak z osobnych części | Zginany tułów (nowy punkt w pasie), osobne biodra, przenoszenie ciężaru, hamowanie piętą i dojście do pozycji, głębsze lądowanie, żywsze pozy w locie, głowa zwraca się do rozmówcy | `motion.cjs`, arkusze klatek |
| Emocje tylko w dialogach | Oddech przed ciężkimi słowami, ujęcie na słuchającym po rozmowie, ulga po złapaniu i cisza po stracie, strach o spadającego | Chromium |
| Pierwsze 60 sekund | Kampania zaczyna się od grywalnego lotu na szarfie, bez słów i bez możliwości przegranej. W pierwszych scenach widać tylko potrzebne przyciski | `toys.cjs`: przechodzi bez klawiszy, pierwszy chwyt poniżej 1,5 s |
| Lekcja 2 zaliczana samym ciosem | Cios liczy się tylko do 110 kroków po przyciągnięciu, po samym ciosie gra przypomina o szarfie | `solo.cjs school` |
| Obręcz niewidoczna na placu | Trzy nowe obręcze, pierwsza przy starcie | `flow.cjs`, `brawl-touch.cjs yard` |
| Jeden ekran przed grą online | Pojedynek online jest pierwszy i główny, jeden ekran na końcu | `brawl-web.cjs`, zrzuty 844×390 i 390×844 |
| Za dużo na małym ekranie | Na telefonie znikają nazwy ciosów i liczba obrażeń, kamera bliżej, krótsze menu PvP | zrzuty |

**Znalezione po drodze:** szarfa rzucona w biegu tuż przed skokiem gubiła obręcz mimo trzymania. Teraz ją łapie, jeśli w zasięgu nie ma rywala (`flow.cjs`).

**Pomiar** (Chromium bez karty graficznej): mediana klatki 3,2–4,9 ms, p95 5,8–8,6 ms.

DONE · testy z README, pięć tras jednoosobowych, jedna we dwoje, siedem historii, Chromium z emulacją dotyku, dwie karty z symulowaną siecią. Test kampanii przez sieć dwa razy przekroczył czas pod obciążeniem. Powód był w teście i istniał już w bazie: gość po puszczeniu klawisza odjeżdżał 34–42 jednostki przy zasięgu rozmowy 44. Test czeka teraz, aż gość stanie. **Nie wykonano:** fizyczny telefon, publiczny serwer PeerJS, odsłuch, próba z ludźmi, ponowna recenzja. Cofnięcie przez revert całego zestawu z kolejnym numerem cache.

## 2026-12-29 · recenzja 8/10 / integrator, obraz, fabuła, QA

**Baza → integracja:** 8369492 → `claude/awesome-dirac-7xaihy`, `main` · **środowisko:** Linux, Chromium bez karty graficznej, emulacja telefonu · cache 71, online `v14` (inna numeracja map, obie strony muszą odświeżyć).

| Uwaga | Rezultat | Dowód |
|---|---|---|
| Postacie jak z kreskówki | Sześciu wojowników z własną fryzurą, twarzą, karnacją i strojem, mniejsze głowy, kanciaste rysy, postawa w menu | zrzuty obu układów, `motion.cjs` |
| Otwarcie gra się samo | Bez klawisza stoi w miejscu, jeden przycisk przeprowadza przez całość, ostatnie puszczenie daje długi lot | `toys.cjs`: 1500 kroków bez klawisza, jeden przycisk, jedna i dwie osoby |
| Historia bez zmian | Motyw otwarcia wraca dwa razy i jest osią bohaterki, nowe kwestie po polsku i angielsku | `lang.cjs`, pięć tras |
| Telefon i online | Niesprawdzone. Arkusz [PLAYTEST](PLAYTEST.md) | brak |

**Pomiar** (Chromium bez karty graficznej): mediana klatki 3,2–5,3 ms, p95 5,7–8,5 ms.

DONE · testy z README, pięć tras jednoosobowych, jedna we dwoje, siedem historii, Chromium z emulacją dotyku, dwie karty z symulowaną siecią. Odświeżone obrazy i film do sklepu, niczego nie wysłano. **Nie wykonano:** fizyczny telefon, publiczny serwer PeerJS, odsłuch, próba z ludźmi, ponowna recenzja. Cofnięcie: `git revert` tego commitu.

## 2026-12-29 · audyt, etap 1: walka / walka, obraz, dźwięk, QA

Unik w klatkach ciosu daje „idealny unik": rywal przelatuje i traci równowagę, 26 klatek zwolnienia (tylko 1 na 1 i kampania), potem do 55 klatek na kontrę (obrażenia ×1,6 + 5, raz). Ta sama kontra przysługuje po paradzie. Przed zmianą unik dawał wyłącznie nietykalność. Boty średnie i trudne czasem unikają i karzą. Nowa lekcja szkoły, dwa zadania Drogi, osobny kolor, dźwięk, chwila ciszy, wibracja zadanych ciosów według wagi. Odłamki szyby opadają po kolei. Protokół v15, cache 72. `tests/punish.cjs` i pełny zestaw bez przeglądarki OK, szkoła, web i dotyk OK. Wibracji i dźwięku nie sprawdzono na telefonie.

## 2026-12-29 · audyt, etap 2: szarfa / walka, QA

Z listy audytu istniały już i mają testy: pęd, przyciąganie, dolot do ciężkich, obrót i rzut, rozbrajanie, przechwycenie przedmiotu i pocisku, węzeł, obręcze, powrót po rzucie. Dodano dwa braki. Nad przepaścią sama szarfa znajduje najbliższą krawędź i wciąga na nią (wcześniej leciała poziomo w pustkę). W zespole wyciąga przyjaciela z chwytu, z lotu po ciosie albo znad przepaści, zanim poszuka rywala. Boty też łapią krawędź. Bez nowych przycisków. Nowe próby w `tests/scarf.cjs`. Protokół v16, cache 73, pełny zestaw bez przeglądarki OK.

## 2026-12-29 · audyt, etap 3: animacje / obraz, QA

Obejrzane klatka po klatce w `tests/motion.html` (nowe próby: spadek z wysoka, spadek w biegu, lekki i ciężki cios). Lądowanie z wysoka na jednej ręce, z biegu z pochyleniem i wymachem, z niska jak dotąd. Hamowanie zależne od ciężaru i postawy. Chwianie na krawędzi. Wciąganie się na krawędź. Wielkość reakcji na cios zależy od siły i mija przed odzyskaniem sterowania. Naprawiony błąd: ciało po wyrzuceniu prostowało się na 3 klatki tuż przed upadkiem na plecy; teraz pada na bliższy bok, plecami albo na brzuch, i ma dwa sposoby wstawania. Bez zmian symulacji. Cache 74.

## 2026-12-29 · audyt, etap 4: światło i grafika / obraz, integrator, QA

`brawl-light.js`: każda postać ma jasną krawędź od strony słońca lub księżyca i cień po drugiej; mocny cios na moment oświetla wszystkich swoim kolorem. Szesnaście starszych aren (płaskie prostokąty) przeniesionych do malowanego świata; Kosmos zachował własne niebo. Cień miękki odchylony od światła i osobny pod stopami, teraz na każdej arenie. Ślady uderzeń zostają na ziemi do końca rundy (było 5 s). Mocny cios podrywa liście, śnieg, iskry albo krople zależnie od miejsca i kołysze latarniami. Koszt na czterokrotnie spowolnionym procesorze bez karty graficznej: mediana 3,5 → 9 ms (1 na 1), 7,4 → 12 ms (rozdział 1); gdy klatki się spóźniają, światło gaśnie samo. Pierwsza wersja kosztowała 20–28 ms i została odrzucona. Nie zmierzono na telefonie. Cache 75.

## 2026-12-29 · audyt, etap 5: postacie / obraz, QA

Ślady walki na ciele: rozdarcia i siniak od 75%, 50% i 25% życia, błoto po upadkach, pot po długim wysiłku; krew tylko przy włączonej krwi. W opowieści droga zostawia łatę, bandaż i strzępy na końcach szarfy. Każdy z sześciu zawodników ma drugi własny nawyk w spoczynku, na zmianę z pierwszym. Czarne sylwetki sześciu obejrzane obok siebie: rozróżnialne postawą, włosami i nakryciem. Próba botów: dla fal granica czasu rundy 12000 kroków zamiast 6300, bo drużyna ratująca się szarfą dochodzi do 21. fali i słabe boty dłużej ją kończą (1 przypadek na 7 uruchomień). Cache 76.

## 2026-12-29 · audyt, etap 6: dźwięk / dźwięk, QA

W walce: cios słychać z tej strony, z której padł; lądowanie i kroki brzmią inaczej na drewnie, kamieniu, metalu, trawie i śniegu; miecz i młot mają własny metal, pancerz odpowiada dźwiękiem. Napięta szarfa śpiewa tym wyżej, im szybciej niesie, i milknie po puszczeniu. Oddech rośnie z wysiłkiem i przy resztce życia. Utwór walki czeka za zasłoną (filtr) i otwiera się wraz z ciosami, przy resztce życia dochodzi serce, po nokaucie zapada cisza. Sześciu zawodników ma po pięć własnych nut zwycięstwa. Miejsca mają rzadkie odgłosy z lewej lub prawej. Łagodny przester dodaje alikwoty basu dla głośnika telefonu. Nowy test `tests/sound.cjs` liczy dźwięk bez głośników: strony, podłoża, brak przesterowania, napięcie, motywy. Nie odsłuchano uchem ani na telefonie. Cache 77.

## 2026-12-29 · audyt, etap 7: PvP / integrator, walka, QA

Ranking znajomych: każdy zaczyna od 1000 punktów, wygrana z mocniejszym daje więcej, liczone tylko na tym urządzeniu, bez kont i serwera. Nowy ekran „Rywale" (dotknij wyniku w menu PvP): tabela i do 20 ostatnich pojedynków wybranej pary z wynikiem i datą. Po przegranej ekran mówi, co zabrało najwięcej życia (procent obrażeń), jak na to odpowiedzieć i ile punktów oddaje rewanż; przycisk „Jeszcze raz" pulsuje. Sieć: `node tests/brawl-web.cjs rtt` gra ten sam pojedynek przy 50, 100, 150 i 200 ms. Próba znalazła wadę: gdy rywal zawracał, gość widział skok do 68 px na krok; teraz najwyżej 13 px. Ruch gościa 25–33 ms, sekunda ciszy w sieci bez rozłączenia i bez różnicy położenia. To symulacja sieci na jednym komputerze, nie dwa telefony. Cache 78.

## 2026-12-29 · audyt, etap 8: interfejs / integrator, QA

Przyciski można ustawić palcem, osobno dla każdego układu i ułożenia telefonu; nie da się ich nałożyć na siebie, drążek zawsze ma co najmniej 30% szerokości. Wstrząsy (pełne, łagodne, brak) i kamera (żywa, spokojna) mają osobne ustawienia. Naprawione: paski życia i zegar chowały się pod wyspą i w zaokrąglonych rogach iPhone'a; menu główne przesuwało się po wczytaniu pisma (przesunięcie układu 0,080 → 0,011). Nowy test `tests/ui.cjs`: przeciąganie i dotyk na nowym miejscu na trzech ekranach, odrzucanie nakładania, zapis po odświeżeniu, brak skoków układu na sześciu ekranach. Emulacja, nie telefon. Cache 79.

## 2026-12-29 · audyt, etap 9: fabuła, dialogi, reżyseria / fabuła, integrator

Kwestie, które tylko opisywały obraz, wycięte albo zastąpione ciszą. Rozmówcy wchodzą sobie w słowo (kwestia urwana myślnikiem nie czeka na przycisk). Cisza jest osobnym ujęciem: znika ramka tekstu i zostają twarze. Czternaście drobnych rozmów i oględzin nie zatrzymuje już gry; ponowne naciśnięcie przewija odpowiedź. Próby: urwana kwestia, cisza i rozmowa w biegu w `tests/saga.cjs`; pełna kampania czterema trasami i siedem historii pobocznych (zwykła, bezczynna, dwie osoby) bez błędów. Protokół online v17: obaj gracze muszą odświeżyć grę. Cache 80.

## 2026-12-29 · audyt, etap 10: powody do powrotu / integrator, QA

Plac zabaw ma bieg na czas od flagi do flagi: zegar, złoto (10 s), srebro (14 s), brąz (22 s), duch najlepszego przejścia i różnica w setnych. „Jeszcze raz” stawia na starcie bez menu. Własne przejście można wysłać linkiem; znajomy ściga się z jego duchem, bez konta i bez serwera, a uszkodzony link jest odrzucany. Osiem sztuczek do wymyślenia, każda wykonana w teście samymi klawiszami. Pełny bieg obręczami w teście: 8,65 s, pieszo 23 s. Usunięty z repozytorium zbędny podgląd roboczy. Nowe testy `tests/course.cjs`, `tests/run-web.cjs`. Cache 81.

## 2026-12-29 · audyt, etap 11–12: wydajność i lista kontrolna / integrator, QA

Nowy pomiar `tests/perf.cjs` (klatki, start, dotyk, długa sesja). P99 kodu klatki 7–15 ms w czterech scenach. Rewanż oddaje kontrolę po 0,92 s zamiast 1,41 s. Polska wersja nie pobiera angielskich słowników: 17 plików i ok. 77 kB mniej; menu przy 9 Mb/s po 2,2 s. Dotknięcie przycisku przed wczytaniem skryptów nie przepada. 45 minut walk w przyspieszeniu: pamięć stoi na 8–9 MB, bez błędów. Chromium bez karty graficznej, nie telefon. Punkty audytu wraz z tym, czego nie da się tu sprawdzić: [CHECKLIST.md](CHECKLIST.md); progi dla dziesięciu graczy w [PLAYTEST.md](PLAYTEST.md). Cache 82.

## 2026-12-29 · niezależny audyt, pętla 1: walka / walka, QA

Baza `71abb04`, zestaw zastany w całości zielony. Każda wada najpierw zmierzona, potem test, który nie przechodził.

| Wada | Jak zaobserwowana | Zmiana | Po zmianie |
|---|---|---|---|
| Chwyt był najlepszą odpowiedzią na wszystko | 20 opcji na 20 w zwarciu: chwyt nie przegrywał z żadną. Tabela ruchów podawała 4 klatki zamachu, kod łapał od zerowej | Zamach 6 klatek, nie łapie skaczącego | cios zatrzymuje chwyt, chwyt otwiera blok, skok go omija (`tests/trade.cjs`) |
| Seria bez końca | Atak i Unik klepane razem: 14,7 s bez kontroli; 100% wygranych z modelem świadomego gracza | Dwa pościgi na serię, rzut słabnie w serii, po 170 klatkach bez kontroli następny cios uwalnia, koniec serii chroni aż do odzyskania ciała | najwyżej 7,1 s, i to z przerwami; ta sama taktyka 37% (`tests/lock.cjs`) |
| Pierwszy rywal nie był pierwszym rywalem | Kto stoi, ginął w 18 s; kto tylko uderza, wygrywał 1% rund; świadomy gracz 57% | Boty robią przerwę po ataku i rzadziej ciągną serie; wyrywają się z chwytu | 30 s, 44%, 93% (`tests/ladder.cjs`) |

Modele graczy to programy, nie ludzie. Na drugim szczeblu przypadkowe klikanie nadal dorównuje wiedzy (58% i 59%). Odrzucona próba: bot cofający się w przerwie, bo karał myślącego bardziej niż klikającego. Protokół online v18, cache 83. Pełny zestaw, cztery trasy, siedem historii i online OK.

## 2026-12-29 · niezależny audyt, pętla 2: online / integrator, QA

Dotychczasowe próby online pytały, czy gość szybko widzi siebie. Nikt nie pytał, czy może się obronić. Nowa próba `tests/even.cjs`: dwie strony w przeglądarce, sieć symulowana, mediana kilku powtórzeń. Przed zmianą → po zmianie:

| RTT | Zamach gospodarza widoczny u gościa | Przewaga gospodarza w czasie na reakcję | Kto zaczyna wcześniej przy równym naciśnięciu | Własny cios gospodarza |
|---|---|---|---|---|
| 50 ms | 16 → 82 ms | 145 → −11 ms | gospodarz o 5 → 0 klatek | 31 → 101 ms |
| 100 ms | 0 → 55 ms | 135 → 17 ms | 6 → 3 | 26 → 96 ms |
| 150 ms | 0 → 0 ms | 148 → 83 ms | 8 → 2 | 24 → 97 ms |

Przyciski ciosów, bloku i szarfy gospodarza czekają pół drogi pakietu (najwyżej 5 klatek), a gość dostaje je z wyprzedzeniem. Bieg i skok nie czekają. Zbędny zapas w kolejce gościa jest co sekundę skracany. Kampania dla dwojga bez zmian. Cena: gospodarz czuje własne ciosy później; przy 150 ms gość nadal nie zobaczy mocnego kopnięcia na czas. Próg „trafienie widoczne" w `brawl-web` zaciśnięty z RTT × 1,5 + 330 do 250 ms (zmierzone 124–170). To nie są dwa telefony. Protokół v19, cache 84.

## 29.12 · pętla 3: obraz i płynność

Baza `ae5d1dc`. Obejrzane: 12 losowych chwil walki, 15 map i osiem ekranów na trzech rozmiarach telefonu.

- **Przycięcie przy obniżeniu ostrości.** Przyczyna: tło malowano od nowa dla każdej ostrości, 29 płócien na raz. Teraz jest malowane raz, dla pełnego ekranu. Trzy kolejne zmiany z pełnym rysowaniem: 338, 245 i 282 ms → 110, 44 i 27 ms. Koszt: 19 zamiast 16 ms na klatkę przy najniższej ostrości. Próba: `tests/smooth.cjs` (stara wersja nie przechodzi).
- **Drobne postacie.** Na mapach z platformami kamera telefonu trzymała oddalenie z komputera. Dwie postacie blisko siebie zajmują teraz około dwa razy więcej pikseli; gdy się rozchodzą, kadr odjeżdża jak dotąd. Koszt: przy zwarciu widać mniej mapy.
- **Postać a tło.** Poświata za wojownikiem jest jaśniejsza. Kontrast wzrósł na 14 z 15 map (najsłabszy Tartak 1,34 → 1,43), spadł na Lodowisku 1,73 → 1,56, gdzie ciemna postać na śniegu nadal jest czytelna.
- **Napisy i gwiazdki.** To samo słowo w tym samym miejscu zastępuje poprzednie. Puste gwiazdki w turnieju są szare; złote obrysy wyglądały na zdobyte.
- Zostawione: układ ekranów, postacie, efekty. Oglądanie nie dało powodu do zmian.

Liczby pochodzą z Chromium z płótnem liczonym przez procesor, nie z telefonu.

## 30.12 · pętla 4: kampania

Baza: commit pętli 3. Cztery trasy przez całą kampanię, trzy poziomy trudności, siedem historii pobocznych. Przeczytany cały scenariusz głównej historii. Tekstu nie zmieniano: nie znalazłem dowodu, że to on jest problemem.

- **Kwestie znikały, zanim dało się je przeczytać.** 60 z 460 kwestii mówionych w ruchu (13%) wymagało ponad 26 znaków na sekundę, bo ucinała je następna kwestia, rozmowa albo zmiana sceny. Teraz następna czeka, a scena zamyka się po ostatnim zdaniu. Zostaje 17–21 z około 470 (4%); część z nich przerywa sam automat, bo stale wciska przyciski. Mediana tempa: 18 → 16 znaków na sekundę. Trasy trwają prawie tyle samo. Koszt: przed zmianą sceny postać może stać najwyżej 4,3 s. Próba: `tests/route.cjs`.
- **Siatka bez wyjścia (ch4).** Z 132 miejsc nad dolną siatką 46 odbijało gracza bez końca pod grubą podłogą, jeśli sam nie skręcił. Teraz 0. Wykryła to trasa na poziomie łatwym.
- **„Trudny" nie był trudny.** Automat wciskający sam atak przechodził od rozdziału 3 do końca bez porażki i zwykle tracił mniej niż jedną trzecią życia. Od rozdziału 3 poziom trudny ma teraz ciosy mocniejsze 2,2 raza i wytrzymalszych przeciwników (×1,25). Cztery przebiegi, najniższy stan życia od rozdziału 3: 8, 62, 52 i poniżej 1% (przed zmianą 68, 56, 64 i 82%), bez porażki, wszystkie do ukończenia. Atakowanie bez obrony nadal wystarcza, tylko kosztuje więcej.
- **Zostawione:** poziom normalny. Też jest łatwy (automat traci najwyżej 21% życia naraz), ale automat biega i celuje lepiej niż nowy gracz. Rozstrzygną to ludzie.
- **Korekta do pętli 2:** przewaga gospodarza przy równym naciśnięciu dla 150 ms to 2–4 klatki, nie stałe 2. Próg próby dla tego opóźnienia: 5. Przed pętlą 2 było 8. Próby `even` i `brawl-web` trzeba uruchamiać osobno; pod obciążeniem mierzą komputer, nie grę.

Regresja: wszystkie próby z README, cztery trasy, siedem historii pobocznych, `perf frames` (p99 4–11 ms). Trasa `kind` na trudnym nie przechodzi ch4, także w wersji 82: automat stoi w rogu i się nie broni. Dźwięk sprawdzony tylko programowo, nikt go nie odsłuchał. Protokół v20, cache 86.

## 30.12 · droga do 10/10

Baza `37c2696`. Punkt po punkcie: [ROADMAP.md](ROADMAP.md). Tu tylko przed → po i to, co się nie udało.

| Obszar | Przed | Po | Próba |
|---|---|---|---|
| Miejsce przy stole, równe siły | 64–68% dla lewej | 49–51% | `ladder 600`, 19 200 walk |
| Utrata kontroli p99 / najdłużej | 4–6,4 s / 8,5 s | 2,0–2,3 s / ok. 3,6 s | walki modeli |
| Przewaga gospodarza, RTT 150 | 2–4 klatki | mediana 0–1 | `line`, 96 łączy |
| Obręcze | 7 z 24 aren | 24 z 24 | `rings` |
| Sam atak, grupy, dalszy rozdział | 100% na każdym poziomie | 0% na normalnym i trudnym | `groups` |
| Obrażenia na trudnym | ×2,75 | ×1,8, reszta to zachowanie | `groups` |
| Dłonie przy paradzie, przewrót | ruch 3, głowa 13 px pod podłogą | ruch 48, 16 px nad | `motion` |
| Wznowienie kampanii | 2 dotknięcia | 1 | `ux` |

**Znalezione błędy.** Spóźniona wiadomość o pokoju wyrzucała gościa z trwającego meczu. Nazwa ciosu z poprzedniej walki pojawiała się w następnej. Podłoże w kampanii brzmiało zawsze jak drewno.

**Moje błędy, złapane przez próby przed publikacją.** Nowa funkcja w `brawl-app.js` nazywała się tak samo jak rozliczenie meczu i po cichu je zastąpiła: znikały punkty i bilans z rywalem. `lang` pilnuje teraz podwójnych nazw. Ściana placu zabaw używała niezdefiniowanej funkcji.

**Próby.** `solo` zawodziła na zajętej maszynie, w starej wersji tak samo: rytm serii szedł przez osobne wywołania. Klawisze idą teraz według zegara gry, warunki zaliczenia bez zmian.

**Nie udało się.** Modele kompetentny i ekspert nie sięgają progów z dokumentu. Obręcze obniżyły ich wyniki o 3–9 punktów, bo modele ich nie używają. Na trudnym losowe wciskanie wygrywa z grupami częściej (60% z 240 prób) niż model kompetentny (39%) i ekspert (54%). Trasa `kind`, która z zasady nie walczy, na trudnym staje w ch3; tak samo było przed zmianami.

**Obejrzane:** 150 losowych kadrów i wszystkie areny z obręczami, arkusze ruchu, twarze, menu w pionie i poziomie. Oceniał autor zmian. Dźwięk tylko zmierzony, nikt go nie odsłuchał. Telefonu nie było.

Protokół v22, cache 88.

## 2026-12-30 · wersja 2, pierwszy grywalny przekrój

**Baza:** `14f9a09` · gałąź `claude/dazzling-rubin-qc3gze` · Chromium bez karty graficznej, 1280×720 i 844×390 z emulacją dotyku. Telefonu nie było.

**Zrobione:** silnik, sterownik ruchu, sześć postaci, 25 aren w sześciu nastrojach, efekty, muzyka, menu, HUD, dotyk, pady, zapisy, rollback, 24 rysunki kart, projekty Android i iOS, CI.

| Próba | Wynik |
|---|---|
| `tsc`, `vitest` | czysto, 18 z 18 |
| Playwright, 8 scenariuszy | 8 z 8, także przypięte do jednego procesora |
| Rollback, 60 ms w jedną stronę, wahania 30 ms, 12% strat | sumy kontrolne zgodne |
| Koszt, czterech walczących, mediana / p99 | zasady 0 / 0,5 ms, przygotowanie klatki 0,1 / 0,5 ms, średnio 39 wywołań rysowania, najwięcej 78. Czasu GPU nie zmierzono |
| Paczka | 6,1 MB bez `classic/` |
| Testy pierwszego wydania (17 w Node) | 16 przechodzi, `ladder` nie, patrz niżej |

**Znalezione przy oglądaniu i próbach.** Escape nie zamykał pauzy. Shadery z wartościami `highp` i `mediump` nie kompilowały się na arenach z lawą. Nadlatujący cios pokazywał kadr sprzed trafienia. Pierwsze przebiegi testów w CI mierzyły czas zegarem zamiast krokami gry i padały na wolnej maszynie.

**`ladder` i `scarf`, sprawa dla właściciela.** `tests/players.cjs` zapamiętywał `Math.random`, zanim `ladder.cjs` podstawił własny los, więc „te same kości" nigdy nie były prawdą i wynik zmieniał się z biegu na bieg (50–63%). Kolejność naprawiona, wynik jest teraz powtarzalny: model kompetentny wygrywa z drugim botem 59%, próg to 60%, więc domyślny bieg **zawodzi**. Pełny bieg (600) daje 61% i przechodzi. Progu ani ziarna nie zmieniono: trzeba zdecydować, czy wzmocnić model, osłabić bota, czy zwiększyć próbę. `scarf` zawodzi losowo, 2 z 12 biegów, na `fling>3`; tak samo było przed zmianami.

**Nieprzeniesione:** kampania, bieg na czas, szkoła, turniej, stroje, powtórki. **Niesprawdzone:** mecz przez internet, porównanie z siecią v22, prawdziwy GPU, telefony, gamepad, brzmienie. Nikt poza autorem zmian nie grał.

**Cofnięcie:** wszystko jest w `game/`, `.github/workflows/game.yml` i drobnych zmianach w `ios/` oraz `tests/ladder.cjs`. Pierwsze wydanie nie zależy od żadnego z tych plików.

## 2026-12-30 · wersja 2, cała gra

**Baza:** `ae7f48a` · gałąź `claude/dazzling-rubin-qc3gze` · Chromium bez karty graficznej, 640×360, 740×360 z emulacją dotyku i 1280×720. Telefonu nie było. Pliki pierwszego wydania bez zmian.

**Zrobione:** kampania, szkoła, turniej, bieg na czas, stroje, powtórka i film, pokoje do czterech osób, układy dotyku, offline w dwóch częściach.

| Próba | Wynik |
|---|---|
| `tsc`, `vitest` | czysto, 42 z 42 |
| Playwright | 17 z 17, dwa pominięte z założenia (tylko dotyk) |
| Kampania, 13 biegów botów na nowych zasadach | 12 przechodzi. `kind`, który z zasady nie walczy, nie kończy w limicie czasu |
| Testy pierwszego wydania (17 w Node) | 16 przechodzi, `ladder` 59% przy progu 60%, jak przed zmianami |
| Zapis tuż przed zamknięciem strony, 10 prób | zgubione 9 → 0 |

**Sieć, stara i nowa.** Stara: `tests/even.cjs` w dwóch stronach przeglądarki. Nowa: `tests/netfeel.test.ts` na sztucznym zegarze, bez rysowania. Metody się różnią, więc to porównanie orientacyjne.

| RTT | Własny cios, stara (gospodarz / gość) | nowa | Zamach widoczny przed trafieniem, stara | nowa | Kto zaczyna wcześniej, stara | nowa |
|---|---|---|---|---|---|---|
| 50 | 21 / 27 ms | 33 | 175 / 145 ms | 200 | 0 klatek | 0 |
| 100 | 20 / 25 ms | 33 | 139 / 121 ms | 167 | 0 | 0 |
| 150 | 25 / 24 ms | 33 | 117 / 101 ms | 150 | gospodarz o 2 | 0 |

Nowa sieć traci około 10 ms na własnym ciosie, a oddaje 25–50 ms więcej na reakcję i równe szanse obu stron. Opóźnienie wejścia zmniejszono dlatego z dwóch kroków do jednego.

**Znalezione.** Zapisy ginęły przy szybkim zamknięciu strony: wykrył to zawodny test w CI, a nie oglądanie. Smugi ciosów były kanciaste. Jedna postać siedziała w powietrzu, walizka wchodziła w podłogę. Test dotyku zależał od tego, czy przeciwnik akurat trafi.

**CI.** Bieg iOS na `main` dla `ae7f48a` nie ruszył, bo GitHub nie przydzielił maszyny z macOS.

**Niesprawdzone:** mecz przez internet, prawdziwy GPU, telefony, gamepad, brzmienie, gra ludzi.

**Publikacja.** Po zgodzie właściciela strona kieruje do `play/`. Sprawdzone przed wysłaniem na kopii strony: stary adres, link z biegiem, skrót, zaproszenie do pokoju pierwszego wydania i `classic/`, bez brakujących plików. `.nojekyll` jest potrzebny, bo Pages pomija pliki zaczynające się od `_`.

**Decyzje właściciela:** próg `ladder`, prawa do `nightfall.mp3` i `hit1–3.wav` (nowy silnik ich nie używa, są tylko w `classic/`).

## 2026-12-30 · Sprint 01 · ruch i czucie walki

**Baza → integracja:** `d4b7c69` → `feature/stick_rush_sprint01`, PR do `main` bez scalania. **Środowisko:** Chromium bez karty graficznej, 844×390 i 960×540. Żadnego telefonu.

**Stan wejściowy.** Baza: `tsc` czysto, Vitest 42/42. Zgłoszenie odtworzone co do kroku: po puszczeniu biegu stopa spadała o 15,06 jednostki w kroku 21.

| ID / stan | Objaw → rezultat | Dowód |
|---|---|---|
| M1 nagrywanie · DONE | skrypt brał podgląd postaci za walkę → bramka sprawdza scenę, fazę, podłoże i reakcję na klawisz | workflow Motion film, ta sama próba na bazie i kandydacie |
| M2 chód i bieg · DO WERYFIKACJI | stopy żyły w układzie ciała i przy obrocie traciły pozycję → stoją w świecie | [MOTION.md](MOTION.md), `motion.test.ts` |
| M3 ciosy i reakcje · DO WERYFIKACJI | wszystkie części ciała ruszały naraz, trafiony bielał i znikał → biodra przed barkiem i pięścią, ciało oddaje kierunek, siłę i masę | plansze w `docs/motion/` |
| M4 kamera · DO WERYFIKACJI | zbliżenie falowało z odległością → kadr otwiera się od razu, zamyka dopiero po decyzji, cios pcha go raz w swoją stronę | `camera.test.ts` |
| M5 dźwięk · DO WERYFIKACJI | kroki z osobnego licznika co sześć kroków → z kontaktu stopy, świst tuż przed trafieniem | test kontaktów. Nikt nie słuchał |
| M6 wydajność · DONE | pauza rysowała bez przerwy, tkaniny zaśmiecały pamięć → pauza stoi, przydział −11% w menu i −18% w walce | `profile.cjs`, trzy przebiegi |

**Przegląd własny (1 z 2 poprawek).** Autor ocenił sam siebie, to nie jest niezależna recenzja. Znalezione na nagraniu, nie w testach: leżący miał nogi w podłodze, kucyk składał się na czubku głowy po lądowaniu, hamowanie było za wąskie, smuga kopnięcia miała ściętą krawędź. Wszystkie poprawione, na leżenie jest test.

**Regresja:** Vitest 75/75, `tsc` czysto, Playwright 17 zaliczonych i 2 pominięte jak na bazie. Pierwsze wydanie bez zmian w plikach, siedem jego testów przeszło. Zasady walki, `SimVersion`, `PROTOCOL` i zapisy bez zmian.

**Widoczne braki:** wojownik w biegu nadal ma jedną głowę z profilu, więc zwrot to dwa kroki zwężenia, a nie prawdziwy obrót. Rzadsze ciosy (młot, katana, meteor) dostały tylko wspólne poprawki. Klipy kampanii poza chodem nie były przerysowane. Przy wstawaniu but wchodzi w podłogę na 14 jednostek, tak samo jak na bazie.

**Niesprawdzone:** iPhone i Android, prawdziwa karta graficzna, brzmienie kroków, ocena człowieka.

**Cofnięcie:** `git revert` zatwierdzeń gałęzi, bez wpływu na zapisy.

## 2026-12-30 · Sprint 01B · poprawki po recenzji zewnętrznej

**Baza → integracja:** `1bfad71` → ta sama gałąź i PR #10, bez scalania. **Środowisko:** Chromium bez karty graficznej. Żadnego telefonu.

**Stan wejściowy.** Vitest 75/75. Liczby recenzenta odtworzone co do setnej: kolano 64,91°, but 12,7 pod podłogą w kroku 109, mediana 4,13 i najgorzej 5,21.

| ID / stan | Objaw → rezultat | Dowód |
|---|---|---|
| P1 kopnięcia · DO WERYFIKACJI | stopa szła po prostej obok biodra, kolano składało się w jednym kroku → noga rysowana kątami, 65° → 26° | `contact.test.ts`, `docs/motion/kick.jpg` |
| P2 podłoga · DO WERYFIKACJI | przy wstawaniu but 12,7 pod ziemią → 0,6; nowe wstawanie i granica dla pięty i palców osobno | trzy rozmiary, sześć postaci, wczesne wstanie |
| P3 blok · DO WERYFIKACJI | brak odpowiedzi → osobna reakcja na lekki i mocny cios, powrót do gardy | testy ugięcia rąk, tułowia, bioder i ciężaru |
| P4 obrót · DO WERYFIKACJI | odbicie z profilu ze zwężeniem → rysunki z przodu, bez zwężenia | `docs/motion/turn.jpg` |
| P5 puszczenie biegu · DONE | brak testu → 31 chwil × 6 postaci × 3 rozmiary × 2 strony; przy okazji usunięta zamiana nóg przy obrocie | mediana 3,57, najgorzej 4,40 |

**Sprostowanie do sprintu 01.** Poprzedni raport podał pogorszenie kolana tylko dla launch. Pogorszyły się też axe (65 → 77), knee (40 → 61) i flash (43 → 55). Wszystkie są teraz lepsze niż na bazie.

**Znalezione przez własny test:** nowe kopnięcie z powietrza miało w fazie trafienia pusty kąt kolana, więc noga znikała. Poprawione przed wysłaniem, test sprawdza teraz każdą liczbę każdego klipu.

**Regresja:** Vitest 123/123, `tsc` czysto, Playwright 17 zaliczonych i 2 pominięte jak wcześniej. Pierwsze wydanie bez zmian w plikach. Jego `scarf.cjs` jest chwiejny: boty losują, wynik 3–9 przy progu ponad 3, trzy z pięciu przebiegów nie przeszły, na bazie dwa z dwóch przeszły; plik i silnik są identyczne. Zasady, `SimVersion`, `PROTOCOL` i zapisy bez zmian.

**Widoczne braki:** mieszkańcy kampanii nie mają rysunków z przodu, przy zwrocie są odbijani w połowie z lekkim zwężeniem. Katana, młot i meteor mają tylko wspólne poprawki. Arkusze żurawia i iskry urosły z 1024×1024 do 2048×1024.

**Niesprawdzone:** iPhone i Android, prawdziwa karta graficzna, ocena człowieka.

**Cofnięcie:** `git revert` zatwierdzeń 01B, bez wpływu na zapisy.

## 2026-12-30 · Sprint 02A · arena Dojo

**Baza → integracja:** `d583349` → `feature/stick_rush_dojo_stage`, bez scalania. Grafika z `ffffccf`, jej gałąź bez zmian. **Środowisko:** Chromium bez karty graficznej. Żadnego telefonu.

**Stan wejściowy.** Vitest 123/123.

| ID / stan | Objaw → rezultat | Dowód |
|---|---|---|
| A1 obraz · DO WERYFIKACJI | fioletowe Dojo → pięć warstw Ink & Ash, stopy na linii styku | [ARENA.md](ARENA.md), `arena.cjs` |
| A2 brzegi · DO WERYFIKACJI | ucięta sosna, poręcze i pomost → dokończone całymi gałęziami, korą i słupem z tych samych tekstur; niezależny przegląd odrzucił dwie wcześniejsze wersje | pięć rozmiarów, obie ściany |
| A3 wczytywanie · DONE | stara sesja mogła narysować starą mapę w trakcie wczytywania nowej → arena jest gotowa przed zmianą obrazu | `arena.test.ts`, `arena.spec.ts` |
| A4 brak pliku · DONE | po awarii i ponownym wejściu do Dojo nowy pomost zostawał pod starym niebem ze zwolnionymi teksturami → jedna decyzja dla całej areny | test najpierw nie przeszedł, po poprawce przechodzi |
| A5 koszt · DONE | pierwsza wersja była wolniejsza o 20–25% w p95 → rysowanie tylko tego, co widać, p95 jak na bazie | [pomiary](ARENA.md#pomiary) |

**Regresja:** Vitest 132/132, `tsc` czysto, Playwright 24 zaliczone i 2 pominięte (dotyk poza projektem telefonu, jak wcześniej). Test dotyku zaglądał do gry co sekundę i zauważał walkę po pierwszym ciosie przeciwnika; zagląda teraz częściej, wymagania bez zmian. Zasady, `SimVersion`, `PROTOCOL`, zapisy, kampania i sterowanie bez zmian. `play/` bez zmian.

**Niesprawdzone:** iPhone i Android, prawdziwa karta graficzna, ocena człowieka.

**Cofnięcie:** `git revert` zatwierdzeń 02A, bez wpływu na zapisy.

## Szablon

## RRRR-MM-DD · sesja / rola

**Baza → integracja:** SHA, gałąź, ostatni zielony SHA · **czas:** start/koniec UTC, limit, zużycie · **środowisko:** przeglądarka/system, ekran, typ wejścia, cache, telefon lub emulacja.

**Stan wejściowy:** G0, znane odchylenia, cel odczuwalny przez gracza.

| ID / stan | Objaw → rezultat | Zmiana / SHA | Auto: komenda, wynik przed → po | Ręcznie: kroki, urządzenie, dowód | Bramka / decyzja |
|---|---|---|---|---|---|
| … | … | … | … | … | … |

Stany: `DONE` · `DO WERYFIKACJI` · `BLOKADA` · `COFNIĘTE` · `POMINIĘTE`. Dla wyniku innego niż `DONE` podaj powód, liczbę prób, wpływ na zależności i warunek powrotu.

**Zamknięcie:** wersja do uruchomienia i kroki · końcowa regresja · pomiary z jednostkami i liczebnością · zmiany pozostawione poza integracją · sposób cofnięcia · niewykonane próby · najważniejsza następna karta.

## 2026-12-31 · 02B · Szarfa i Byk

Baza Dojo 7052e1a. [Zmiany, kadry i odtworzenie](FIGHTERS.md). Odtworzono integrację z atlasów 9835a12. Build, 134 testy Vitest i 24 testy Playwright przeszły. Dwa scenariusze dotykowe pominięte w projekcie desktopowym przeszły w mobilnym. W 70 ujęciach 5 ekranów bez otwartych krawędzi, maksymalna różnica linii podłoża 0 px. Osobno 56 ujęć z HUD w czterech parach na ekranie 844 × 390. Przetestowano aktualizację cache z #11 i odczyt obu atlasów offline. Do weryfikacji na telefonie. Bez publikacji.

## 2026-12-31 · Sprint 02 · integracja 02A, 02B i 02C

Na main 80ddc90 jest arena z #11 i źródła z #13. Zamknięty #12 trafił do gałęzi Dojo po odłączeniu jej historii od main. Przywrócono jego integrację w grze na wspólnej gałęzi z zachowaniem źródeł. Szczegóły w [opisie Dojo](ARENA.md), [strojach](FIGHTERS.md) i [pomiarach ruchu](MOTION.md).

W biegu łokcie przechodzą pod barkami. Wyższe prowadzenie stopy dotyczy Szarfy i Byka. Reakcja na cios w głowę jest krótsza w zakresie obrotu. Odrzut drugiego prostego działa na dalszą dłoń. Reguły, zasięgi i okna trafień bez zmian.

Build, 138 testów Vitest, 24 próby Playwright w Chromium, dwie kopie testów dotykowych pominięte na desktopie. W 1032 parach próbek z dziewięciu scen dla obu wojowników zgodne były zarejestrowane pola symulacji (x, vx, akcja, wiek akcji, ogłuszenie obu zawodników i zatrzymanie). W pojedynczych ujęciach różnią się współrzędne ekranowe i skala kamery. Bez deklaracji płynności na fizycznym urządzeniu. Przed wydaniem sprawdzić dotyk, czytelność gestów i stabilność klatek na iPhonie. Wycofanie przez odwrócenie PR integracyjnego na main.

## 2027-01-02 · Integracja sprintu 03 po kampanii 04

Baza `53386be`. Zachowano kampanię, kamerę, animacje i efekty z głównej gałęzi. [Dojo na telefonie w emulacji](arena/sprint03.jpg) od góry pokazuje wersję bazową, nowy układ i mocny cios. Zbliżenie portretów, przyciski o średnicy co najmniej 44 px i odróżniony kolorem cios podstawowy. Drugi palec nie przejmuje drążka. Dotknięcie ponad 12 px od przycisków nie uruchamia akcji. Utrata aktywności czyści gesty.

Po pięciu kolejnych stabilnych oknach po 120 klatek gra przywraca jakość najpierw cząstek, potem obrazu. Tryb spokojny zachowuje limit cząstek. Bez zmian w regułach walki.

Baza 147 testów, po integracji 149 testów Vitest. Lokalna aktualizacja cache z 976a08cc0284 do b282b4a2e0b4 i otwarcie walki offline w Chromium z ręczną rejestracją workera. Porównanie całego `play/` z kompilacją w testach Playwright. Wciąż do oceny na sprzęcie pozostają płynność, temperatura i wygoda sterowania.
