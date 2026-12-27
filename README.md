# Stick Rush

[Zagraj w przeglądarce](https://mkubiszewski.github.io/stick-rush/)

Po pierwszym pobraniu gra działa offline. Na Androidzie w Chrome wybierz **⋮ → Dodaj do ekranu głównego → Zainstaluj**, a na iPhonie w Safari **Udostępnij → Do ekranu początkowego**.

Bijatyka 2D na telefon i komputer z otwartym światem dla jednej lub dwóch osób. Osobny tryb Pojedynek pozwala od razu walczyć z Vesperem.

## Uruchomienie lokalne

W katalogu repozytorium wykonaj

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Otwórz [localhost:8000](http://127.0.0.1:8000/). Gra nie wymaga instalowania paczek ani kompilacji. Publikuj przez HTTPS wszystkie pliki gry z katalogu głównego, w tym manifest, ikony i `sw.js`. Przy zmianie zasobów zwiększ numer `version` w `sw.js`, żeby odświeżyć kopię offline.

## Otwarty świat · Czerwona szarfa

W menu wybierz **Otwarty świat**. Można grać samemu, we dwóch na jednym ekranie albo online. Po prologu jedenaście miejsc zwiedza się w dowolnej kolejności, z wyjątkiem finału.

- **Atak** (na telefonie **Użyj**) rozmawia, otwiera drzwi i skrzynie, gdy nikt nie walczy obok. Drogowskazy na skraju mapy prowadzą dalej.
- Latarnia leczy, zmienia porę dnia i pozwala podróżować do innych zapalonych latarni.
- Pauza pokazuje mapę, cel, zadania poboczne i zebrane tropy.
- Doświadczenie daje umiejętności na stałe, monety idą na sklep i odbudowę dojo. Decyzje zmieniają późniejsze walki i jedno z pięciu zakończeń. Odkryte zakończenia i relikwie zostają w Nowej grze+.
- Tablica w Dolnym Mieście daje zlecenia na konkretnych przeciwników. Przy latarni wybierasz dwie relikwie i towarzysza.
- Zapis powstaje sam, w tej przeglądarce. Online świat zapisuje się u osoby, która stworzyła pokój.

Testy: `node tests/saga.cjs`. [Budowa](docs/OPEN_WORLD.md). `saga-story.js` zawiera całą fabułę.

## Rozróba · PvP

W menu wybierz **Rozróba**. Gra od 1 do 4 osób, wolne miejsca mogą zająć boty.

| Tryb | Co to jest |
|---|---|
| Bijatyka | Zamknięte areny, sekwencje ciosów, mało broni. Domyślny |
| Trening | Bez limitu czasu, z listą sekwencji na ekranie |
| Miks | Broń, łagodne mapy i rundy specjalne |
| Szaleństwo | Trudne mapy, pułapki i dużo broni |
| Razem na boty | Wspólna gra przeciw falom |

| | Ruch | Atak | Mocny | Unik / blok | Rzut | Furia |
|---|---|---|---|---|---|---|
| Sam lub online | WASD, Spacja | J / mysz | K / prawy | L | E | U |
| Gracz 1, wspólna klawiatura | WASD | F | G | H | R | V |
| Gracz 2, wspólna klawiatura | strzałki | K | L | ; | O | M |
| Pad | gałka, A | X | Y | B | gałka wciśnięta | LB |

**Błyski** w pauzie wyłączają migające kadry, drgania i zniekształcenia obrazu. Przy systemowym ograniczeniu ruchu są wyłączone od początku.

Furia działa też po wciśnięciu Ataku i Mocnego naraz. Sekwencje są opisane w poczekalni i w pauzie. Online: jedna osoba tworzy pokój i wysyła link.

Na telefonie rzut działa z bliska, a duży przeciwnik zamiast lecieć traci pancerz. Przycisk **Furia** wypełnia się wraz z paskiem i działa, gdy jest pełny. Gdy furia spudłuje, większość paska wraca.

**Wojownicy:** sześciu do wyboru w PvP i turnieju, każdy z jedną mocną stroną i jedną ceną (`Gear.fighters`). **Starcie:** dwa ciosy tej samej wagi odrzucają obu graczy. **Furia na Furię:** kto szybciej wciska, ten wygrywa scenę. **Turniej:** ośmiu rywali i trzy gwiazdki za każdego. **Szkoła walki:** dziewięć lekcji, które sprawdzają wykonanie ruchu (`brawl-solo.js`).

**Twoja droga:** poziomy, zadania bez terminów i wyglądy (smuga, efekt nokautu, tytuł). Niczego nie dają w walce. Bilans z każdym rywalem zostaje na obu urządzeniach, przegrany wybiera arenę rewanżu, a ostatni cios meczu wraca w powtórce (`brawl-road.js`, `brawl-replay.js`).

**Wygląd:** papier, tusz i pieczęcie rysuje `look.js`, style są w `look.css`, `brawl.css` i `front.css`. Kroje pisma leżą w `fonts/` na licencji OFL.

Testy: `node tests/road.cjs` (poziomy, bilans), `node tests/solo.cjs` (szkoła, turniej, zapis), `node tests/brawl.cjs`, `node tests/brawl-touch.cjs` (dotyk), `node tests/world.cjs` (każde miejsce, dzień i noc) i `NODE_PATH=$(npm root -g) node tests/brawl-web.cjs` (wymaga Playwright). [Plan trybu](docs/BRAWL_PLAN.md). Klasyczny pojedynek online jest nadal dostępny z ekranu Rozróby.

## Poprzednia kampania

Zastąpił ją otwarty świat i nie ma jej już w menu. Silnik nadal napędza Pojedynek, Fight Night i Próbę dnia, a testy uruchamiają go przez `/?klasyka=1`.

Naciśnij **Ruszaj**. Decyzje podejmujesz podczas starcia. Gdy zobaczysz złoty znak », naciśnij **Błysk** (L). Poczekaj na opuszczenie gardy albo użyj **Chwytu** (H), żeby rozbroić przeciwnika. Atak (J) pozwala skontrować. Boss wymaga kilku parad. Możesz również przechwycić kamień przed trafieniem.

Jeśli oszczędzisz całą grupę liczącą przynajmniej trzy osoby, ktoś może zatrzymać posiłki w kolejnym starciu. Po wielu zabójstwach trudniej przekonać przeciwników do poddania się. Co trzy wygrane wybierz technikę dotykiem albo klawiszami 1–3, aż poznasz wszystkie sześć.

**Próba dnia** ma wspólny skład wrogów zależny od daty UTC i lokalną tabelę wyników. Po próbie udostępnij link z wynikiem do pobicia. Po zmianie dnia link otwiera menu. Wyniki w linkach są deklarowane przez graczy.

**Powtórka** w pauzie i między starciami odtwarza automatycznie wybrany fragment. Na obsługiwanych urządzeniach możesz wyeksportować pionowy klip. Przy aktywnym dźwięku i obsłudze Web Audio klip dostaje rytmiczny podkład i odgłosy uderzeń. Materiał pozostaje na urządzeniu do chwili udostępnienia.

Kwestię można przewinąć spacją lub Enterem. Po porażce wracasz do początku starcia. Aby poznać historię bez spoilerów, omiń plik `SPOILERS.js`.

Traf trzema różnymi ciosami w krótkich odstępach, żeby uruchomić **Flow**. Czas zwolni na sekundę. Wskaż stronę klawiszem A lub D albo stuknij następny cel. Gdy pojawią się znaczniki, wskaż wroga i zaatakuj. Ronin doskoczy do niego i wykona wybrany cios.

Atakuj w biegu, zmień kierunek tuż przed ciosem albo rzuć przeciwnikiem w stronę pobliskiej ściany. Po wybiciu naciśnij L, żeby ruszyć za nim. Przytrzymany J przełamuje gardę.

Przeciwnicy mają osiem stylów walki. Obserwuj ich ruchy i zmieniaj rytm ataków.

## Walka — V15 i V16

**Kampania i Pojedynek domyślnie używają nowej fizyki.** Zwykły cios musi dosięgnąć celu. Miejsce kontaktu, prędkość i masa wpływają na reakcję ciała. Specjalne sekwencje Vespera, ULT i ataki obszarowe zachowują własne reguły.

W **Arenie testowej** wybierz od 1 do 8 przeciwników. **Trening** jest bez końca, dźwięków i kontrataków. W trybie **Walka** pokonaj całą grupę, zanim stracisz zdrowie. **Reset** (T) powtarza rundę, a **Fizyka** (F) przełącza silnik tylko na arenie. Zmiana ustawień zaczyna nową rundę.

Wybierz jedną wagę lub skład mieszany. Lekcy są szybcy, ciężcy mają więcej zdrowia i trudniej ich odrzucić. W nowej fizyce naładuj J, żeby posłać przeciwnika na kolejnego. Kierunek wybierasz przez A/D lub drążek, a konkretny cel przez stuknięcie.

Na arenie sprawdź prosty (J), kopnięcie w brzuch (I), podcięcie (S) i wybicie (K). Doskok (L) przerywa zwykłe ataki, ale nie początek naładowanego ciosu ani Meteoru. Na telefonie przesuń palec z ataku w bok, żeby kopnąć, lub w dół, żeby podciąć. Broń, chwyt i ULT są wyłączone tylko w ramach sparingu.

Po uruchomieniu serwera otwórz [test walki](http://127.0.0.1:8000/tests/arena.html). Wynik `OK` oznacza, że próby trafień, kombinacji i sterowania przeszły pomyślnie w trzech trybach.

## Sterowanie

| Klawisz | Ruch |
| --- | --- |
| A / D | Ruch |
| W lub spacja | Skok |
| J | Atak. Przytrzymaj i puść, aby odrzucić przeciwnika |
| ↑ + J / ↓ + J | Wybicie / podcięcie |
| K | Wybicie lub Meteor w powietrzu |
| L | Błysk. Tuż przed trafieniem umożliwia kontrę |
| I / S | Wir / podcięcie |
| E | Podnieś lub zamień broń |
| H | Chwyć, ustaw kierunek i puść, żeby rzucić |
| U | ULT. Wybierz cięcie (J), Meteor (K) lub taran (L) |
| P / Escape | Pauza |

Na telefonie steruj lewym kciukiem. Przesuń palec z przycisku ataku w górę, w bok albo w dół, żeby zmienić cios. Stuknij przeciwnika, żeby go namierzyć. W pauzie można wyłączyć krew.

## Kod

- `index.html` zawiera interfejs, logikę gry i grafikę Canvas 2D. `arena.js` obsługuje fizykę walki i sparing.
- `path.js` obsługuje parowanie, decyzje w walce, techniki oraz Próbę dnia. `highlights.js` zapisuje powtórki w pamięci.
- `narrative.js` obsługuje kampanię, `combat.js` taktykę walki, a `march` w `index.html` grupy przeciwników.
- `tick`, `driveFoe` i `hit` obsługują walkę. `scenery` i `fighter` rysują lokacje i postacie.
- `nightfall.mp3` to autorski motyw walki. Przy bossie muzyka przechodzi do mocniejszej części od 24. sekundy. `hit1.wav`, `hit2.wav` i `hit3.wav` to dźwięki trafień.
