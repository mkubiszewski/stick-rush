# Droga do 10/10: wszystkie 150 punktów

Bez spoilerów. Punkty pochodzą z dokumentu właściciela, każdy ma stan i dowód.

- **jest**: działa i ma próbę albo obejrzany wynik. To nie jest ocena jakości.
- **częściowo**: działa, ale wymaganie mówi więcej. Różnica jest w ostatniej kolumnie.
- **telefon**: bez urządzenia nie da się tego sprawdzić.
- **ludzie**: bez graczy nie da się tego rozstrzygnąć. Służy do tego [PLAYTEST.md](PLAYTEST.md).

Stan: jest 131, częściowo 7, telefon 4, ludzie 8. Autor zmian nie wystawia sobie oceny. Nazwy w kolumnie „Dowód” to pliki z `tests/`.

## Cele liczbowe

| Cel | Wynik | Spełniony |
|---|---|---|
| Sam atak z botem 1/2/3/Mistrzem: 35–55 / 5–20 / <5 / <1% | 43 / 10 / 1 / 0 | tak |
| Losowe wciskanie: 60–80 / 20–40 / <10 / <3% | 93 / 29 / 6 / 1 | 3 z 4 |
| Kompetentny: >90 / 70–90 / 40–65 / 15–35% | 94 / 61 / 32 / 11 | **1 z 4** |
| Ekspert: >95 / >90 / >75 / 50–70% | 96 / 76 / 53 / 27 | **1 z 4** |
| Co najmniej 10 000 walk | 19 200 | tak |
| Zmiana stron 48–52% | 48–52% | tak |
| Typowa utrata kontroli <1,5 s | mediana 0,27–0,38 s, p90 1,05–1,35 s | tak |
| Najdłuższa gwarantowana <3 s | 2,3–2,8 s przy obronie, 4,5 s u kogoś, kto nic nie robi | częściowo |
| Nieskończone serie: 0 | 0 | tak |
| Przewaga gospodarza ≤1/1/2/3 klatki przy 50/100/150/200 ms | mediana 0–1 w 96 łączach | tak, symulacja |
| Klatka P95 ≤18 ms, P99 ≤25 ms | kod klatki: P95 4–11 ms, P99 5–12 ms, najdłuższa 21 ms | na komputerze; telefon niezmierzony |
| Dotyk do obrazu: mediana ≤50, P95 ≤80 ms | 5 i 8 ms bez opóźnienia ekranu | na komputerze |
| Zimny start <2 s | menu 1,9 s, w grze 3,0 s. Procesor cztery razy wolniejszy: 3,4 i 9,4 s | **tylko menu na szybkim** |
| Rewanż <1 s | 0,9 s do odzyskania kontroli | tak |
| 60 minut bez pogorszenia | pamięć 8 → 9 MB, czas kroku bez wzrostu, zero błędów (w przyspieszeniu) | na komputerze |
| Dotknięcia: kampania 1, sparing ≤2, zaproszenie ≤3, rewanż 1, wznowienie 1 | 1 / 2 / 3 / 1 / 1 (wznowienie było 2) | tak |

Modele kompetentny i ekspert nie sięgają celów. To programy z opóźnieniem reakcji, więc wynik mówi tyle samo o nich, co o botach. Po dodaniu obręczy na 17 arenach straciły jeszcze 3–9 punktów, bo ich nie używają, a boty tak. Nie osłabiłem botów, żeby liczba się zgodziła, bo dokument zabrania strojenia pod modele. Rozstrzygną to mecze ludzi.

## Kampania: grupy przeciwników

Pięć grup na jednym pasku życia, bez leczenia, 240 prób. Udział ukończonych, `tests/groups.cjs`. W wierszu „przed” sam atak wygrywał wszystko.

| Miejsce i poziom | Sam atak | Losowo | Kompetentny | Ekspert |
|---|---|---|---|---|
| przed zmianą, każdy poziom | 100 | – | – | – |
| początek, normalny | 81 | 100 | 100 | 100 |
| dalej, normalny | 0 | 100 | 99 | 100 |
| początek, trudny | 12 | 100 | 98 | 99 |
| dalej, trudny | 0 | 60 | 39 | 54 |

**Nierozwiązane:** na trudnym losowe wciskanie wypada w modelu lepiej niż gra kompetentna. Modele powstały do pojedynków i słabo ustawiają się wobec grupy. W prawdziwej kampanii między grupami jest leczenie i zapis. Poziom łatwy przechodzi każdy.

## Czego nie da się dokończyć bez właściciela

1. Pomiar na iPhonie: płynność, temperatura, bateria, haptyka, miks na głośniku.
2. Próba z ludźmi. Bez niej nie ma podstaw do żadnej oceny powyżej obecnej.
3. Mecz online na dwóch telefonach w prawdziwej sieci.
4. Prawa do `nightfall.mp3` i `hit1–3.wav`.

## 1. Szarfa

| Nr | Wymaganie | Stan | Dowód | Czego brakuje |
|---|---|---|---|---|
| 1.1 | Pełne zachowanie pędu podczas przechodzenia pomiędzy biegiem, skokiem, szarfą i atakiem | jest | `flow`, `course`: bieg → obręcz → ściana → szyba bez utraty prędkości | — |
| 1.2 | Możliwość kreatywnego łączenia istniejących mechanik | jest | `scarf`, `flow`: szarfa w środku serii, osiem sztuczek, odbicie od rywala | — |
| 1.3 | Fizycznie spójne interakcje z przeciwnikami, bronią i otoczeniem | jest | `scarf`: ciężar, węzeł, rozbrojenie, przechwycenie, odbicie pocisku | — |
| 1.4 | Każda arena oferuje unikalne możliwości wykorzystania szarfy | jest | nowe: 17 z 24 aren nie miało żadnej obręczy. Teraz mają wszystkie, rozstawione nad tym, co na danej arenie dzieli walczących; `rings` dolatuje do każdej samymi klawiszami | na sześciu arenach zamkniętych różni się głównie rozstaw |
| 1.5 | Zachowanie szarfy jest przewidywalne po poznaniu podstaw | ludzie | jeden przycisk, `Brawl.offers` podświetla cel, lekcje w Szkole | przewidywalność potwierdzi dopiero człowiek |
| 1.6 | Szarfa odgrywa istotną rolę emocjonalną w kampanii | jest | trzy powroty motywu lotu w kampanii, finał bez ekranu wyboru (`route`) | siłę emocji ocenią ludzie |
| 1.7 | Najbardziej widowiskowe akcje wynikają bezpośrednio z umiejętności gracza | jest | `moments`: gra wybiera tylko akcje wykonane przez gracza | — |

## 2. Grafika i otoczenie

| Nr | Wymaganie | Stan | Dowód | Czego brakuje |
|---|---|---|---|---|
| 2.1 | Indywidualna reżyseria światła każdej areny | jest | 24 areny, każda z własnym światłem i paletą. Kosmos był płaski, dostał własny malowany świat | — |
| 2.2 | Spójne oświetlenie bohaterów, obiektów i tła | jest | poświata krawędzi i cień postaci z koloru miejsca | — |
| 2.3 | Atmosferyczna perspektywa i wieloplanowa głębia | jest | 3–4 plany głębi na każdej arenie i w każdym rozdziale | — |
| 2.4 | Naturalny ruch elementów otoczenia | jest | liście, śnieg, deszcz, chmury, trawa, włosy, szarfa | — |
| 2.5 | Wiarygodne reakcje świata na walkę | jest | pył, odłamki, drżenie rzeczy blisko ciosu | — |
| 2.6 | Ślady uszkodzeń pozostające po starciach | jest | pęknięcia i rysy do końca rundy, wygląd zależny od podłoża | — |
| 2.7 | Materiały reagujące inaczej na uderzenia | jest | nowe: drewno, kamień, metal, trawa, śnieg mają osobny pył, gruz, ślad i dźwięk (`sound`) | — |
| 2.8 | Unikalna paleta kolorystyczna i kompozycja każdej lokacji | jest | audyt 150 losowych kadrów (60 z aren, 90 z kampanii) | oceniał autor zmian, nie grafik z zewnątrz |
| 2.9 | Brak wizualnego chaosu podczas najbardziej intensywnych starć | częściowo | wspólne napisy się nie mnożą, spokojny obraz do wyboru | najtłoczniejsze kadry na małym telefonie trzeba obejrzeć w ręku |

## 3. Postacie

| Nr | Wymaganie | Stan | Dowód | Czego brakuje |
|---|---|---|---|---|
| 3.1 | Stworzenie spójnego dokumentu artystycznego postaci | jest | [CHARACTERS.md](CHARACTERS.md) | — |
| 3.2 | Unikalna sylwetka każdego wojownika | jest | sześć sylwetek z własną bryłą i nakryciem głowy | — |
| 3.3 | Charakterystyczne proporcje, sposób stania i poruszania się | jest | tabela proporcji, postawy, kroku i rytmu w `brawl-pose.js`; `motion` | — |
| 3.4 | Wyraźne różnice wieku, temperamentu i doświadczenia | częściowo | dzieci, dorośli i starsi mają inne bryły i tempo | sześciu wojowników PvP różni się bardziej temperamentem niż wiekiem |
| 3.5 | Indywidualna mimika podczas walki i rozmów | jest | nowe: 12 różnych min, każda kwestia bohaterki (427) ma zapisaną minę | — |
| 3.6 | Naturalna praca oczu, brwi, ust i głowy | jest | oczy, powieki, brwi, usta mówiące z zachowaniem uczucia, spojrzenie na rozmówcę | — |
| 3.7 | Ubrania odzwierciedlające historię postaci | częściowo | stroje i rekwizyty osób z kampanii | ubrania wojowników PvP nie mają opowiedzianej historii |
| 3.8 | Indywidualne gesty i nawyki | jest | dwa zwyczaje w bezczynności, wejście, wygrana i porażka każdego wojownika | — |
| 3.9 | Wizualna ewolucja bohaterów w kampanii | jest | postawa, gesty i dłonie bohaterki zmieniają się po ustalonych rozdziałach | — |
| 3.10 | Zmęczenie i obrażenia wpływające na wygląd oraz zachowanie | jest | zgarbienie, oddech, wolniejszy rytm, brud, rozdarcia, siniaki | zmęczenie nie zmienia zasad walki, celowo |

## 4. Animacje

| Nr | Wymaganie | Stan | Dowód | Czego brakuje |
|---|---|---|---|---|
| 4.1 | Naturalne przyspieszanie i hamowanie | jest | `stride`, `motion` | — |
| 4.2 | Przenoszenie ciężaru pomiędzy nogami | jest | `motion` | — |
| 4.3 | Stabilna pozycja stóp podczas kontaktu z podłożem | jest | `motion`: stopa trzyma podłoże | — |
| 4.4 | Rotacja bioder, barków i kręgosłupa | jest | `motion`; arkusze ciosów | — |
| 4.5 | Zmiana długości kroku wraz z prędkością | jest | `stride` | — |
| 4.6 | Dynamiczne wychylenie przy zmianie kierunku | jest | arkusz zwrotu i hamowania | — |
| 4.7 | Zróżnicowane lądowania | jest | lądowanie według wysokości, przewrót toczy się po ziemi (głowa była 13 px pod podłogą, jest 16 nad) | — |
| 4.8 | Indywidualny sposób poruszania się wojowników | jest | tabela `run` każdego wojownika | — |
| 4.9 | Czytelne przygotowanie każdego uderzenia | jest | zamach każdego ciosu; mocne mają dłuższy | — |
| 4.10 | Energia ciosu przechodząca przez całe ciało | jest | biodra, barki, plecy opóźnione względem siebie | — |
| 4.11 | Naturalna kontynuacja ruchu po trafieniu | jest | dokończenie ruchu, zatrzymanie klatki według siły | — |
| 4.12 | Inna animacja po chybieniu, trafieniu i zablokowaniu | jest | nowe: pudło ciągnie ciało dalej, blok je odrzuca (różnica pozy 29, było 0) | — |
| 4.13 | Reakcje zależne od miejsca oraz kierunku trafienia | jest | głowa, tułów, nogi, z przodu i z tyłu; `motion` | — |
| 4.14 | Wiarygodne odzyskiwanie równowagi | jest | zatoczenie, ratowanie równowagi, lądowanie na nogi (JUMP) | — |
| 4.15 | Kontrolowane przejścia pomiędzy animacją a fizyką | jest | bezwładne ciało po nokaucie i powrót do pozy | — |
| 4.16 | Brak gwałtownych przeskoków pomiędzy pozami | jest | `motion`: ciągłość póz mierzona klatka po klatce | — |

## 5. Walka

| Nr | Wymaganie | Stan | Dowód | Czego brakuje |
|---|---|---|---|---|
| 5.1 | Każdy ruch ma określoną przewagę, koszt i kontrę | jest | `trade`: żaden ruch nie wygrywa z każdym innym; szybkość i kary w `punish` | — |
| 5.2 | Każda strategia może zostać pokonana przez odpowiednią odpowiedź | jest | `trade`, `ladder` | — |
| 5.3 | Perfekcyjny unik daje realną przewagę | jest | `punish` | — |
| 5.4 | Perfekcyjna parada otwiera okno na kontratak | jest | `punish` | — |
| 5.5 | Dystans ma równie duże znaczenie jak refleks | jest | `balance`: odległość ramienia, różne zasięgi | — |
| 5.6 | Pozycja względem ścian i platform zmienia możliwości taktyczne | jest | odbicia od ścian, krawędzie, platformy | — |
| 5.7 | Kombinacje można kreatywnie modyfikować | jest | szarfa i skok w środku serii; malejące obrażenia | — |
| 5.8 | Gracz może świadomie poświęcić obrażenia dla lepszej pozycji | częściowo | wymiana ciosów za pozycję jest możliwa | nie zmierzono, czy ktoś robi to świadomie |
| 5.9 | Broń zmienia taktykę walki | jest | broń ma zasięg, ciężar i rzut; można ją odebrać | — |
| 5.10 | Szarfa umożliwia zarówno agresywną, jak i defensywną grę | jest | przyciąganie i lot; ratunek, rozbrojenie, odbicie pocisku | — |
| 5.11 | Istnieją mechanizmy powrotu do walki po utracie inicjatywy | jest | wyrwanie się (FURIA przy pełnej złości) i lądowanie na nogi (JUMP), obie w Szkole | — |

## 6. Utrata kontroli

| Nr | Wymaganie | Stan | Dowód | Czego brakuje |
|---|---|---|---|---|
| 6.1 | Wyeliminować nieskończone kombinacje | jest | `lock`: żadna para ruchów nie trzyma bez końca | — |
| 6.2 | Zbadać wszystkie długie sekwencje utraty kontroli | jest | utrata kontroli w walkach: mediana 0,27–0,38 s, p99 2,0–2,3 s (było 4–6,4) | 2–8% sekwencji trwa ponad 1,5 s. Bierna ofiara: do 4,5 s, broniąca się: 2,3–2,8 s |
| 6.3 | Zaprojektować czytelne możliwości wyrwania się z kombinacji | jest | przycisk wyjścia świeci się, gdy działa | — |
| 6.4 | Zapewnić możliwość obrony przy ścianie | jest | `lock` także przy ścianie | — |
| 6.5 | Ograniczyć skuteczność powtarzanych schematów | jest | powtórzony ruch słabnie; w kampanii przeciwnicy go rozpoznają („ZNAJĄ TO!”) | — |
| 6.6 | Zachować nagrodę za trudne technicznie kombinacje | jest | różnorodna seria zadaje więcej niż powtarzana | — |
| 6.7 | Usunąć dominujące strategie dopiero po ich udowodnieniu | jest | chwyt i przewaga lewej strony osłabione dopiero po pomiarze | — |

## 7. Interfejs

| Nr | Wymaganie | Stan | Dowód | Czego brakuje |
|---|---|---|---|---|
| 7.1 | Każdy ekran ma jedno czytelne główne działanie | jest | jedna czerwona wstęga na ekran | — |
| 7.2 | Spójna typografia, ikonografia i hierarchia | jest | jeden krój, jeden zestaw znaków | — |
| 7.3 | Płynne przejścia między ekranami | jest | przejście wstęgą; `ui`: nic nie skacze | — |
| 7.4 | Natychmiastowe potwierdzenie każdego dotyku | jest | reakcja 5 ms, p95 8 ms (bez opóźnienia ekranu) | — |
| 7.5 | Brak przypadkowego zasłaniania najważniejszych elementów | jest | kamera omija przyciski; `brawl-touch` | — |
| 7.6 | Przewidywalna nawigacja wstecz | jest | `ux`: wstecz prowadzi zawsze poziom wyżej | — |
| 7.7 | Pełne dostosowanie do różnych proporcji ekranów | jest | `ux`: 10 kształtów ekranu od 320×568 do 1180×820, nic nie wystaje | emulacja |
| 7.8 | Ergonomiczne sterowanie dla obu dłoni | jest | układ leworęczny | — |
| 7.9 | Możliwość dostosowania położenia i wielkości przycisków | jest | `ui`: każdy przycisk przesuwany palcem | — |
| 7.10 | Czytelność podczas ekstremalnie intensywnej walki | ludzie | krawędź światła i kolor strony | czytelność w ruchu na małym ekranie |
| 7.11 | Dostępność dla osób z ograniczoną percepcją kolorów | jest | `ux`: strony różnią się o 64 / 82 / 133 (Lab) w trzech rodzajach ślepoty barw | model, nie osoba z daltonizmem. Cztery osoby naraz: najbliższa para 28 |
| 7.12 | Możliwość ograniczenia ruchu kamery i błysków | jest | wstrząsy, kamera i spokojny obraz osobno | — |

## 8. Fabuła (bez szczegółów)

| Nr | Wymaganie | Stan | Dowód | Czego brakuje |
|---|---|---|---|---|
| 8.1 | Pragnienie bohaterki | jest | scena otwarcia i trzy powroty | — |
| 8.2 | Głębsza potrzeba | jest | kontrakt w `docs/spoilers/`, zmiana po środku kampanii | — |
| 8.3 | Wada charakteru | jest | widoczna w zachowaniu od rozdziału 1 | — |
| 8.4 | Błędy z własnej woli | jest | ch1–ch6 | — |
| 8.5 | Konsekwencje błędów | jest | ch7–ch9 | — |
| 8.6 | Widoczna przemiana | jest | postawa, gesty, nowy ruch dłoni | — |
| 8.7 | Posiada własną historię i zrozumiałe motywacje | jest | własna biografia i cel poza bohaterką | — |
| 8.8 | Ma rację przynajmniej w jednej fundamentalnej kwestii | jest | kontrakt | — |
| 8.9 | Stanowi emocjonalne i filozoficzne wyzwanie dla bohaterki | jest | ch7–ch8 | — |
| 8.10 | Istnieje niezależnie od potrzeby dostarczenia finałowej walki | jest | występuje przed finałem i po nim | — |
| 8.11 | Bohaterowie mają wspólne doświadczenia przeżywane przez gracza | jest | sceny grane, nie opowiadane | — |
| 8.12 | Pojawiają się drobne żarty, rytuały i prywatne wspomnienia | jest | powracające gesty i liczby | — |
| 8.13 | Wcześniejsze działania zmieniają późniejsze zachowanie postaci | jest | flagi świata: ch9 czyta 11, ch7 7 | — |
| 8.14 | Relacje zawierają konflikty, przebaczenie i nieporozumienia | jest | ch4–ch8 | — |
| 8.15 | Co najmniej jedna relacja wywołuje autentyczne przywiązanie | ludzie | kilka postaci ma na to szansę; rozstrzygnie próba | przywiązania nie da się zmierzyć bez ludzi |
| 8.16 | Emocjonalny sens wcześniejszych wydarzeń powraca w finale | jest | ch9, wspólny motyw z ch1 | — |
| 8.17 | Konsekwencje wynikają z rzeczywistych działań gracza | jest | `route`: różne zachowanie na trasach daje różne zakończenia bez ekranu wyboru | — |
| 8.18 | Każde zakończenie ma wartość artystyczną | ludzie | sześć osobnych obrazów | wartość artystyczną oceni odbiorca |
| 8.19 | Alternatywne rozwiązania wymagają zrozumienia historii | jest | warunek w zachowaniu, nie w menu | — |
| 8.20 | Epilog pokazuje konsekwencje bez nadmiernego moralizowania | jest | epilog i historia s7, bez komentarza narratora | — |

## 9. Kampania i przeciwnicy

| Nr | Wymaganie | Stan | Dowód | Czego brakuje |
|---|---|---|---|---|
| 9.1 | Każdy typ przeciwnika wymaga trochę innego podejścia | jest | zasłaniający się, ciężcy, miotacze, skaczący: osobne odpowiedzi | — |
| 9.2 | Przeciwnicy mają czytelne intencje | jest | każdy atak ma zapowiedź i znak | — |
| 9.3 | Grupy przeciwników współpracują | jest | nowe: obchodzą z drugiej strony, zasłaniają się przed widocznym ciosem, ustępują sobie miejsca | — |
| 9.4 | Przeciwnicy reagują na nadużywane schematy w przewidywalny sposób | jest | nowe: po 4/3/2 powtórzeniach tej samej serii zasłaniają się i odpowiadają | — |
| 9.5 | Wyższa trudność zmienia inteligencję i taktykę | jest | nowe: poziom zmienia pamięć, obronę, obejście i odpoczynek. Obrażenia na trudnym zmniejszone z ×2,75 do ×1,8 | — |
| 9.6 | Bossowie sprawdzają wcześniej zdobyte umiejętności | jest | każdy wymaga umiejętności z rozdziału (`route`) | — |
| 9.7 | Porażka daje wiedzę potrzebną przy kolejnej próbie | częściowo | PvP mówi po porażce, co zabrało najwięcej życia; w kampanii kolejne porażki po cichu łagodzą walkę | kampania nie nazywa przyczyny porażki, a naukę potwierdzą ludzie |
| 9.8 | Punkty kontrolne eliminują powtarzanie niepotrzebnych fragmentów | jest | zapis po każdej scenie | — |

## 10. PvP online

| Nr | Wymaganie | Stan | Dowód | Czego brakuje |
|---|---|---|---|---|
| 10.1 | Audyt architektury sieciowej | jest | [ARCHITECTURE.md](ARCHITECTURE.md), część Sieć | — |
| 10.2 | Weryfikacja predykcji i korekcji pozycji | jest | korekta p99 najwyżej 2 px przy 200 ms | — |
| 10.3 | Analiza możliwości zastosowania rollback netcode | jest | analiza w [ARCHITECTURE.md](ARCHITECTURE.md): dziś hybryda, warunki przejścia zapisane | — |
| 10.4 | Symetryczne traktowanie wejścia obu graczy | jest | obie strony czekają tyle samo i przewidują tak samo | — |
| 10.5 | Ograniczenie przewagi gospodarza | jest | `line`: 96 łączy, mediana przewagi 0–1 klatki (limit 1/1/2/3) | pojedyncze starcia do 6 klatek przy 200 ms |
| 10.6 | Brak niewidocznych ataków | jest | zapowiedź ciosu dochodzi przed trafieniem; `even` | — |
| 10.7 | Brak teleportacji przy korektach pozycji | jest | `line`: w sześciu łączach zero skoków; w pełnej tabeli 10 razy, po równo u obu stron, jak przy powrocie na arenę po upadku | przyczynę potwierdzono wprost w jednym z tych przypadków |
| 10.8 | Spójne wyniki trafień, uników i parowania | jest | o trafieniu decyduje jeden stan; `even` | — |
| 10.9 | Odporność na zmienne opóźnienie i utratę pakietów | jest | `line`: zmienność do ±50 ms i strata do 5% | łącze symulowane |
| 10.10 | Bezproblemowy powrót po chwilowym zerwaniu połączenia | jest | `brawl-web`: zerwanie i powrót do meczu. Usunięty błąd: spóźniona wiadomość wyrzucała gościa z meczu | — |
| 10.11 | Rewanż bez ponownego tworzenia pokoju | jest | `brawl-web`: rewanż w tym samym pokoju | — |

## 11. Wydajność

| Nr | Wymaganie | Stan | Dowód | Czego brakuje |
|---|---|---|---|---|
| 11.1 | Profilowanie CPU, GPU i pamięci | częściowo | procesor i pamięć: `perf` | układu graficznego nie zmierzono, tu go nie ma |
| 11.2 | Ograniczenie alokacji podczas intensywnej walki | jest | 60 minut w przyspieszeniu: pamięć po rozgrzaniu 8–9 MB, czas kroku bez wzrostu | — |
| 11.3 | Stabilne działanie po nagrzaniu telefonu | telefon | — | wymaga telefonu |
| 11.4 | Dynamiczna jakość grafiki bez zauważalnych zatrzymań | jest | `smooth`: zmiana ostrości nie zatrzymuje gry | — |
| 11.5 | Rozdzielenie symulacji od częstotliwości renderowania | jest | stały krok 60 na sekundę niezależny od rysowania | — |
| 11.6 | Identyczna logika walki na ekranach 60 i 120 Hz | jest | `ux`: 60, 90, 120 Hz i obraz z przycięciami dają co do liczby tę samą walkę | — |
| 11.7 | Testy przerwania gry połączeniem telefonicznym i przejściem do tła | jest | `ux`: ukrycie strony zatrzymuje walkę, powrót niczego nie uruchamia sam | prawdziwe połączenie: telefon |
| 11.8 | Migracja zapisów ze starszych wersji | jest | `solo`: stary, uszkodzony i zapasowy zapis | — |
| 11.9 | Pomiar zużycia baterii | telefon | — | wymaga telefonu |

## 12. Dźwięk i haptyka

| Nr | Wymaganie | Stan | Dowód | Czego brakuje |
|---|---|---|---|---|
| 12.1 | Rozpoznawalny, oryginalny motyw przewodni | jest | temat główny kampanii | menu i PvP używają `nightfall.mp3`, prawa niepotwierdzone |
| 12.2 | Motywy przypisane najważniejszym bohaterom | jest | sześć motywów, `sound` | — |
| 12.3 | Ewolucja muzyki wraz z przemianą bohaterki | jest | opracowanie tematu zmienia się z rozdziałami | — |
| 12.4 | Płynne przejścia pomiędzy eksploracją i walką | jest | przenikanie warstw | — |
| 12.5 | Adaptacyjne warstwy muzyczne | jest | `mood` 0–2 | — |
| 12.6 | Celowe wykorzystanie ciszy | jest | cisza jako ujęcie | — |
| 12.7 | Finałowe przetworzenie motywów poznanych wcześniej | jest | ch9 | — |
| 12.8 | Wielowarstwowe uderzenia o różnej sile | jest | warstwy zależne od siły | — |
| 12.9 | Wyraźnie różne dźwięki trafienia, bloku i parowania | jest | `sound`: trafienie, blok i parada różnią się barwą i głośnością (3–9 w skali log₂) | — |
| 12.10 | Zróżnicowanie materiałów otoczenia | jest | pięć podłoży | — |
| 12.11 | Charakterystyczne brzmienie szarfy | jest | napięcie liny słychać | — |
| 12.12 | Oddech i wysiłek postaci | jest | oddech według wysiłku | — |
| 12.13 | Ograniczenie powtarzalności próbek | jest | nowe: każdy odgłos ma inną wysokość (±6%); melodie i dzwonki stroją | — |
| 12.14 | Brak przesterowania podczas intensywnych kombinacji | jest | szczyt 0,56 przy 14 zdarzeniach naraz | — |
| 12.15 | Czytelny miks na głośniku telefonu i słuchawkach | telefon | powyżej 400 Hz zostaje 28–95% siły dźwięku | nikt nie słuchał na telefonie |
| 12.16 | Haptyka zsynchronizowana z najważniejszymi zdarzeniami | telefon | wibracje w chwili trafienia, bloku i nokautu | siłę i zgranie w czasie trzeba poczuć |

## 13. Powody do powrotu

| Nr | Wymaganie | Stan | Dowód | Czego brakuje |
|---|---|---|---|---|
| 13.1 | Natychmiastowa satysfakcja z ruchu i walki | ludzie | ruch bez opóźnienia, `course` | — |
| 13.2 | Chęć wykonania jeszcze jednej kombinacji | ludzie | 14 lekcji, `moments` | — |
| 13.3 | Chęć natychmiastowego rewanżu | ludzie | jedno dotknięcie, kontrola po 0,9 s | — |
| 13.4 | Ciekawość kolejnej sceny | ludzie | wznowienie jednym dotknięciem | — |
| 13.5 | Opanowywanie kolejnych umiejętności | jest | Szkoła, Turniej, osiem sztuczek | — |
| 13.6 | Poznawanie bohaterów | jest | siedem historii pobocznych | — |
| 13.7 | Rywalizacja ze znajomymi | jest | link, ranking znajomych | — |
| 13.8 | Poprawianie rekordów | jest | bieg na czas z duchem | — |
| 13.9 | Odkrywanie alternatywnych strategii | częściowo | sześciu wojowników, karty, szarfa. Różnorodność strategii u ludzi nieznana | — |
| 13.10 | Wysoki poziom mistrzostwa mechanicznego | jest | z drugim botem model gracza znającego zasady wygrywa dwa razy częściej niż wciskający | — |
| 13.11 | Trwałe rywalizacje między znajomymi | jest | bilans i serie z każdym rywalem | — |
| 13.12 | Różnorodność przebiegu pojedynków | jest | losowe areny, dary i odmiany rund | — |
| 13.13 | Możliwość ponownego przejścia kampanii z innymi konsekwencjami | jest | sześć zakończeń, osobne losy postaci | — |
| 13.14 | Atrakcyjne możliwości personalizacji | jest | stroje za postęp | — |
