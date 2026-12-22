# Stick Rush — Dzwon na moście

[Zagraj w przeglądarce](https://stick-rush-ember-84.stellarglobe32.chatgpt.site/?v=1e1059dd)

Bijatyka 2D na telefon i komputer. W kampanii Ronin rusza za bratem, który negocjuje zniesienie dziedzicznych długów górników. Przed każdym starciem można odłożyć broń. Osobny tryb Pojedynek pozwala od razu walczyć z Vesperem.

## Uruchomienie lokalne

W katalogu repozytorium wykonaj

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Otwórz [localhost:8000](http://127.0.0.1:8000/). Gra nie wymaga instalowania paczek ani kompilacji. Przy publikacji na własnym hostingu statycznym umieść HTML i cztery pliki audio w jednym katalogu.

## Sterowanie

| Klawisz | Ruch |
| --- | --- |
| A / D | Ruch |
| W lub spacja | Skok |
| J | Atak. Przytrzymaj i puść, aby odrzucić przeciwnika |
| K | Wybicie lub Meteor w powietrzu |
| L | Błysk. Tuż przed trafieniem umożliwia kontrę |
| I / S | Wir / podcięcie |
| E | Podnieś lub zamień broń |
| H | Chwyć, ustaw kierunek i puść, żeby rzucić |
| U | ULT. Wybierz cięcie (J), Meteor (K) lub taran (L) |
| P / Escape | Pauza |

Na telefonie steruj lewym kciukiem. Przesuń palec z przycisku ataku w górę, w bok albo w dół, żeby zmienić cios. Stuknij przeciwnika, żeby go namierzyć. W pauzie można wyłączyć krew.

## Kod

- `index.html` zawiera HTML, CSS i JavaScript. Grafika jest rysowana na Canvas 2D.
- `gates`, `bridges`, `outcomes` i `march` definiują fabułę, wybory i grupy przeciwników.
- `tick`, `driveFoe` i `hit` obsługują walkę. `scenery` i `fighter` rysują lokacje i postacie.
- `lacrimosa.mp3` to muzyka, a `hit1.wav`, `hit2.wav` i `hit3.wav` to dźwięki trafień.
