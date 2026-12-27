# Stick Rush

[Zagraj w przeglądarce](https://mkubiszewski.github.io/stick-rush/)

Po pierwszym pobraniu gra działa offline. Na Androidzie w Chrome wybierz **⋮ → Dodaj do ekranu głównego → Zainstaluj**, a na iPhonie w Safari **Udostępnij → Do ekranu początkowego**.

Bijatyka 2D na telefon i komputer. Budzisz się w mieście, którego nie pamiętasz. Ktoś wie, jak cię stąd wyprowadzić. Osobny tryb Pojedynek pozwala od razu walczyć z Vesperem.

## Uruchomienie lokalne

W katalogu repozytorium wykonaj

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Otwórz [localhost:8000](http://127.0.0.1:8000/). Gra nie wymaga instalowania paczek ani kompilacji. Publikuj przez HTTPS wszystkie pliki gry z katalogu głównego, w tym manifest, ikony i `sw.js`. Przy zmianie zasobów zwiększ numer `version` w `sw.js`, żeby odświeżyć kopię offline.

## Rozróba · PvP

W menu wybierz **Rozróba**. Gra od 1 do 4 osób, wolne miejsca mogą zająć boty.

- **Jeden ekran:** jedna klawiatura, pady lub oba naraz. Podłączony pad po naciśnięciu przycisku sam zajmuje miejsce klawiatury.
- **Online:** utwórz pokój i wyślij link albo sześcioznakowy kod. Mecz działa bezpośrednio między przeglądarkami, a internet potrzebny jest do połączenia. Po zerwaniu gra czeka i gość wraca sam.
- **Tryby:** Wszystko (co trzecia runda to bomba, korona albo mecz), Tylko walka, Razem na boty.
- **Karty:** przegrany rundy wybiera jedną z trzech. Zostaje do końca meczu.

| Ruch | Sam lub online | Jedna klawiatura, lewy | Jedna klawiatura, prawy | Pad |
| --- | --- | --- | --- | --- |
| Ruch i skok | WASD lub strzałki | WASD | strzałki | gałka, A |
| Atak | J lub lewy przycisk myszy | F | K lub Num1 | X |
| Mocny: wybicie, w powietrzu Meteor, z dołem podcięcie | K lub prawy przycisk | G | L lub Num2 | Y |
| Unik z kierunkiem, bez kierunku blok | L lub Shift | H | ; lub Num3 | B |
| Rzut bronią lub rywalem | E | R | O lub Num5 | wciśnięta prawa gałka |

Różne ciosy w serii biją coraz mocniej, a powtarzany słabnie. Spróbuj: Atak → Mocny → Unik → Atak → Mocny.

Testy: `node tests/brawl.cjs` i `NODE_PATH=$(npm root -g) node tests/brawl-web.cjs` (wymaga Playwright). [Plan trybu](docs/BRAWL_PLAN.md). Klasyczny pojedynek online jest nadal dostępny z ekranu Rozróby.

## Kampania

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
