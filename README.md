# Stick Rush — Dzwon na moście

[Zagraj w przeglądarce](https://mkubiszewski.github.io/stick-rush/)

Po pierwszym pobraniu gra działa offline. Na Androidzie w Chrome wybierz **⋮ → Dodaj do ekranu głównego → Zainstaluj**, a na iPhonie w Safari **Udostępnij → Do ekranu początkowego**.

Bijatyka 2D na telefon i komputer. W kampanii Ronin rusza za bratem, który negocjuje zniesienie dziedzicznych długów górników. Przed każdym starciem można odłożyć broń. Osobny tryb Pojedynek pozwala od razu walczyć z Vesperem.

## Uruchomienie lokalne

W katalogu repozytorium wykonaj

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Otwórz [localhost:8000](http://127.0.0.1:8000/). Gra nie wymaga instalowania paczek ani kompilacji. Publikuj przez HTTPS wszystkie pliki gry z katalogu głównego, w tym manifest, ikony i `sw.js`. Przy zmianie zasobów zwiększ numer `version` w `sw.js`, żeby odświeżyć kopię offline.

## Kampania — V17–V20

Traf trzema różnymi ciosami w krótkich odstępach, żeby uruchomić **Flow**. Czas zwolni na sekundę. Wskaż stronę klawiszem A lub D albo stuknij następny cel.

Atakuj w biegu, zmień kierunek tuż przed ciosem albo rzuć przeciwnikiem w stronę pobliskiej ściany. Po wybiciu naciśnij L, żeby ruszyć za nim. Przytrzymany J przełamuje gardę.

Przeciwnicy mają osiem stylów walki. Z czasem część z nich ucieka, poddaje się lub pomaga rannym. Ronin opuszcza gardę, a kolejne warstwy akompaniamentu milkną. Odbicie w finale korzysta z kombinacji, które udało ci się wykonać w tej kampanii.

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
- `gates`, `bridges`, `outcomes` i `march` definiują fabułę, wybory i grupy przeciwników.
- `tick`, `driveFoe` i `hit` obsługują walkę. `scenery` i `fighter` rysują lokacje i postacie.
- `lacrimosa.mp3` to muzyka, a `hit1.wav`, `hit2.wav` i `hit3.wav` to dźwięki trafień.
