# Stick Rush

**[Zagraj w przeglądarce](https://mkubiszewski.github.io/stick-rush/)** · po polsku i po angielsku

Zarzuć szarfę, przyciągnij rywala, zakręć nim nad głową i puść. Bijatyka na telefon i komputer.

- **Kampania**: otwarty świat z fabułą, pięć zakończeń, dla jednej lub dwóch osób.
- **PvP**: szybka walka z botem, dwie osoby przy jednym ekranie, online z kodem pokoju, turniej i szkoła walki.

Po pierwszym pobraniu gra działa offline. Android: **⋮ → Zainstaluj**. iPhone: **Udostępnij → Do ekranu początkowego**.

## Sterowanie

| | Ruch | Atak | Mocny | Unik / blok | Szarfa | Furia |
|---|---|---|---|---|---|---|
| Sam lub online | WASD, Spacja | J / mysz | K / prawy | L | E | U |
| Gracz 1, wspólna klawiatura | WASD | F | G | H | R | V |
| Gracz 2, wspólna klawiatura | strzałki | K | L | ; | O | M |
| Pad | gałka, A | X | Y | B | RB | LB |

Szarfa: **stuknij**, żeby przyciągnąć. **W stronę rywala**, żeby dolecieć z kopniakiem. **Przytrzymaj**, żeby nim zakręcić, i puść. Z bliska chwyta rękami. Pozostałe ruchy są w pauzie i w Szkole walki.

## Uruchomienie

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Otwórz <http://127.0.0.1:8000/>. Nie ma kompilacji ani paczek. Aplikacja iOS: [ios/README.md](ios/README.md).

## Testy

```sh
for t in lang brawl scarf road saga world; do node tests/$t.cjs || break; done
export NODE_PATH=$(npm root -g)   # niżej potrzebny Playwright
node tests/solo.cjs; node tests/brawl-web.cjs; node tests/brawl-touch.cjs
```

## Dokumenty

[Stan i ocena](docs/STATE.md) · [Budowa](docs/ARCHITECTURE.md) · [Otwarty świat](docs/OPEN_WORLD.md) · [Zasoby i licencje](docs/ASSETS.md) · [App Store](docs/store/LISTING.md) · [Dziennik](docs/EXECUTION_LOG.md)

Fabuła jest w `saga-story.js`, `saga-more.js`, `lang-en.js` i `docs/spoilers/`. Reszta repozytorium jej nie zdradza.
