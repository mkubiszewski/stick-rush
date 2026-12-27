# Budowa

Statyczna strona, zwykłe skrypty, Canvas 2D i DOM. Bez kompilacji i bez zależności poza PeerJS, ładowanym dopiero przy grze online.

| Pliki | Rola |
|---|---|
| `brawl.js` | Cała symulacja: 60 kroków na sekundę, zwykły obiekt JSON, własne ziarno losowości. Nie wie nic o ekranie |
| `brawl-gear.js`, `brawl-maps.js` | Ciosy, wojownicy, broń, karty, areny |
| `brawl-bot.js` | Boty. Widzą to samo co gracz i naciskają te same przyciski |
| `saga*.js` | Kampania na tej samej symulacji, wpięta przez `Brawl.plug`. Szczegóły: [OPEN_WORLD.md](OPEN_WORLD.md) |
| `brawl-view.js`, `brawl-pose.js`, `figure.js`, `brawl-decor.js`, `brawl-impact.js`, `title.js` | Obraz. Czyta stan i zdarzenia `s.fx`, niczego w nim nie zmienia |
| `brawl-sound.js`, `saga-music.js` | Dźwięk z tych samych zdarzeń |
| `brawl-input.js` | Dotyk, klawiatura, mysz i pady zamienione na bity przycisków |
| `brawl-net.js`, `brawl-app.js` | Pokoje online i ekrany. Liczy gospodarz, gość przewiduje swój ruch i odtwarza go po każdym stanie |
| `brawl-road.js`, `brawl-solo.js`, `brawl-replay.js` | Postęp, szkoła i turniej, powtórka |
| `lang.js`, `lang-en.js` | Angielski: słownik nakładany na tekst w chwili pokazania. Polski jest w kodzie |
| `ios/` | Cienka aplikacja z całą grą w środku |

## Szarfa

Pola postaci: `silk` (odpoczynek), `tie` / `tied` (kto na linie i od kiedy), `grip` (lot do celu). Akcje: `scarf` → `leash` → `whirl`. Zmieniając je, sprawdź `tests/scarf.cjs`, także odtwarzanie u gościa.

## Zasady

- Nowe pole postaci dodaj w `person()`, inaczej gość online go nie dostanie.
- Zmiana symulacji lub `pack` wymaga nowego `prefix` w `brawl-net.js`, żeby różne wersje się nie łączyły.
- Zmiana plików gry wymaga nowego numeru `version` w `sw.js`.
- Nowy tekst wpisz po polsku i dodaj linię w `lang-en.js`. Brak wykryje `tests/lang.cjs`.
