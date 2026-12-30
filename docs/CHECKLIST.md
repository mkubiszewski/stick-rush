# Audyt z 29.12: punkt po punkcie

Pełna lista 150 punktów z dokumentu właściciela: [ROADMAP.md](ROADMAP.md). Ten plik zostaje jako skrót wcześniejszego audytu.

Bez spoilerów. Trzy stany: **jest** (działa i ma próbę lub obejrzany wynik), **na telefonie** (zrobione, ale prawdę powie dopiero urządzenie), **ludzie** (nie da się tego rozstrzygnąć bez graczy). Nie ma tu ocen: komputer nie wystawia sobie 10/10.

| Obszar | Co zrobione | Dowód | Stan |
|---|---|---|---|
| Grafika | Światło na krawędziach postaci i cienie zależne od miejsca, malowane tła wszystkich aren, kilka planów głębi, wiatr na włosach i szarfie, ślady walki zostają do końca rundy, otoczenie reaguje na ciosy, osobna paleta każdego rozdziału | `brawl-light.js`, `scarf`, `motion` | jest; czy każda stopklatka jest ładna — ludzie |
| Postacie | Sześć sylwetek z własnymi proporcjami i dwoma zachowaniami w bezczynności, mimika, spojrzenia, brud, rozdarcia, siniaki i zmęczenie narastające w walce, osobne reakcje na wygraną i porażkę | `motion`, `brawl` | jest; czy ktoś ustawi bohaterkę na tapecie — ludzie |
| Animacje | Przeniesienie ciężaru, zapowiedź i dokończenie ciosu, skręt bioder i barków, stopa trzyma podłoże, start, hamowanie, lądowania według wysokości, reakcja zależna od miejsca i kierunku trafienia, bezwładne ciało po nokaucie, ratowanie się przed upadkiem | `stride`, `motion` | jest |
| Walka | Zatrzymanie klatki według siły, wstrząs w kierunku ciosu, idealny unik, parada i kontra, serie w powietrzu, odbicia od ścian, łapanie rzeczy, szarfa w środku serii, trójkąt cios – chwyt – blok, wyjście z serii po 170 klatkach bez kontroli. Wcześniejszy wpis o końcu niekończących się serii był nieprawdziwy: seria mogła trwać 14,7 s, teraz najwyżej 7,1 s z przerwami | `trade`, `lock`, `ladder`, `punish` | jest; czy jest głęboka — ludzie |
| Szarfa | Pęd z biegu na linę i z powrotem, przyciąganie, dociąganie się do cięższych, zmiana kierunku lotu, ratunek przed upadkiem, rozbrojenie, przechwycenie, ratowanie drugiej osoby, własna fizyka i dźwięk; jeden przycisk | `scarf`, `flow`, `course` | jest |
| Fabuła | Jeden konflikt, przeciwnik z powodami, bohaterka z wadą, konsekwencje, scena zmieniająca sens wcześniejszych, finał rozstrzygany tą samą mechaniką bez ekranu wyboru, sześć zakończeń | `world`, cztery trasy `route` | jest; czy porusza — ludzie |
| Dialogi i reżyseria | Wycięte kwestie opisujące obraz, wchodzenie w słowo, cisza jako ujęcie, zbliżenia, reakcja słuchacza, sceny bez słów, drobne rozmowy w biegu; kwestia zostaje na ekranie, aż da się ją przeczytać (wyjątki: 4%) | `saga`, `lang`, `route` | jest |
| Kampania | Każdy rozdział ma własną czynność i jedną własną sekwencję (kontrakty w `docs/spoilers/`) | `side`, `route` | jest |
| Dźwięk | Temat główny i motywy, muzyka reagująca na walkę, uderzenia z warstw, podłoża i stal, oddech według wysiłku, stereo, napięcie szarfy, cisza przed ważną chwilą | `sound` | miks na głośniku — na telefonie |
| PvP | Link bez rejestracji, natychmiastowy rewanż, przewidywanie i łagodna korekta, próby przy 50, 100, 150 i 200 ms, wyrównany czas reakcji gospodarza i gościa (mediana przewagi 0–1 klatki do 200 ms, w symulacji), powrót po zerwaniu, ranking znajomych i historia, powtórki, lekcja po przegranej, bez płatnych przewag | `brawl-web`, `even` | sieć symulowana; dwa prawdziwe telefony — na telefonie |
| Interfejs | Przesuwane przyciski i ich wielkość, układ prosty i leworęczny, miejsce na wyspę, brak skoków układu, natychmiastowe wznowienie, osobne wstrząsy, kamera i spokojny obraz | `ui`, `brawl-touch`, `solo` | jest |
| Powody do powrotu | Bieg na czas z duchem i linkiem do znajomego, osiem sztuczek, turniej, stroje, zapis najlepszej akcji; bez energii, kar za nieobecność i reklam | `course`, `run-web`, `road` | czy wracają — ludzie |

## Liczby

Chromium na zwykłym procesorze, bez karty graficznej. To porównuje wersje ze sobą, nie zastępuje telefonu. Powtórzenie: `node tests/perf.cjs`.

| Cel | Zmierzone tutaj | iPhone 13 |
|---|---|---|
| 60 klatek, budżet 16,7 ms | kod klatki: mediana 3–5 ms | niezmierzone |
| P99 poniżej 25 ms | 7–15 ms w czterech scenach, najdłuższa klatka 20 ms. Gdy urządzenie nie nadąża, zmiana ostrości kosztuje jedną klatkę 27–110 ms (było 245–338) | niezmierzone |
| Dotyk do reakcji poniżej 65 ms | 4–6 ms od zdarzenia do narysowanej klatki, bez opóźnienia ekranu i systemu | niezmierzone |
| Zimny start poniżej 3 s | menu 2,2 s przy 9 Mb/s; napisy po 0,3 s, a wczesne dotknięcie nie przepada. Procesor cztery razy wolniejszy: 4,7 s | niezmierzone |
| Powtórzenie walki poniżej 1 s | 0,92 s do odzyskania kontroli (było 1,41 s) | ten sam licznik klatek |
| 45 minut bez pogorszenia | walki bez przerwy w przyspieszeniu: pamięć po rozgrzaniu 8–9 MB od początku do końca, czas kroku bez wzrostu, zero błędów | temperatura i bateria niezmierzone |
| 0 utraconych zapisów | uszkodzony zapis wraca z kopii w próbach; w prawdziwym użyciu niezmierzone | niezmierzone |

## Kryteria z ludźmi

Dziesięć osób: 9 opanowuje podstawy bez pomocy, 8 chce jeszcze jednej walki, 7 następnego dnia opisuje konkretną chwilę kampanii, 6 wraca następnego dnia, co najmniej 3 same wysyłają grę znajomemu. Nikt jeszcze nie grał. Formularz: [PLAYTEST.md](PLAYTEST.md).
