# Stick Rush

**[Zagraj w przeglądarce](https://mkubiszewski.github.io/stick-rush/)** · po polsku i po angielsku

Zarzuć szarfę, przyciągnij rywala, zakręć nim nad głową i puść. Bijatyka na telefon i komputer.

- **Kampania**: przygoda w dziewięciu rozdziałach i siedem historii pobocznych. Zachowanie gracza zmienia finał. Dla jednej lub dwóch osób.
- **PvP**: szybka walka z botem, dwie osoby przy jednym ekranie, online z kodem pokoju, turniej i szkoła walki.

Po pierwszym pobraniu gra działa offline. Android: **⋮ → Zainstaluj**. iPhone: **Udostępnij → Do ekranu początkowego**.

## Sterowanie

| | Ruch | Atak | Mocny | Unik / blok | Szarfa | Furia |
|---|---|---|---|---|---|---|
| Sam lub online | WASD, Spacja | J / mysz | K / prawy | L | E | U |
| Gracz 1, wspólna klawiatura | WASD | F | G | H | R | V |
| Gracz 2, wspólna klawiatura | strzałki | K | L | ; | O | M |
| Pad | gałka, A | X | Y | B | RB | LB |

Szarfa: **stuknij**, żeby przyciągnąć. **W stronę rywala**, żeby dolecieć z kopniakiem. **Przytrzymaj**, żeby nim zakręcić, i puść. **W górę i przytrzymaj** pod obręczą, żeby się na niej rozhuśtać. Z bliska chwyta rękami. Szarfa odbija też pociski. Pozostałe ruchy są w pauzie i w Szkole walki.

Układ przycisków na telefonie (pełny, prosty, dla leworęcznych) i ich wielkość: Ustawienia. Po meczu **Zapisz klip** zapisuje klip z decydującą akcją, jeśli przeglądarka to umie.

## Uruchomienie

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Otwórz <http://127.0.0.1:8000/>. Nie ma kompilacji ani paczek. Aplikacja iOS: [ios/README.md](ios/README.md).

## Wersja 2

```sh
cd game && npm ci
npm run dev          # gra pod http://localhost:5173
npm run typecheck && npm test
npm run site && npm run e2e -- --trace off
```

Strona: `npm run site` buduje grę do `play/`, potem zatwierdź ten katalog razem z kodem. Test przeglądarkowy porównuje wszystkie pliki w `dist/` i `play/`, w tym wersję cache. `index.html` w katalogu głównym kieruje do niego tylko pod adresem strony.

Stan i braki: [docs/STATE.md](docs/STATE.md). Android: `npm run build && npx cap sync android`, potem `game/android` w Android Studio. iOS: `STICKRUSH_GAME=2` przy budowaniu.

## Testy

```sh
for t in lang brawl punish trade lock ladder scarf flow stride balance motion rings road saga world toys moments; do node tests/$t.cjs || break; done
export NODE_PATH=$(npm root -g)   # niżej potrzebny Playwright
node tests/sound.cjs; node tests/ui.cjs; node tests/solo.cjs; node tests/brawl-web.cjs; node tests/even.cjs; node tests/smooth.cjs; node tests/brawl-touch.cjs
node tests/ladder.cjs 600       # 19 200 walk: cztery modele ludzi z czterema botami i między sobą
node tests/groups.cjs           # przeciwnicy kampanii na trzech poziomach (GRADE=hard, liczba prób jako argument)
node tests/line.cjs             # sześć łączy; FULL=1 cała tabela 96, około 20 minut. Uruchamiać osobno
node tests/ux.cjs               # dotknięcia, kształty ekranu, kolory, 60/90/120 Hz, przerwanie, powrót
node tests/course.cjs           # bieg przez plac: zegar, duch w linku, wszystkie sztuczki wykonane klawiszami
node tests/run-web.cjs          # ten sam bieg na ekranie telefonu, link od znajomego
node tests/perf.cjs             # pomiar: frames, start, touch, soak [minuty]; każda część osobno
for r in kind rough hands explore; do ROUTE=$r node tests/route.cjs; done   # cała kampania samymi klawiszami
for s in 1 2 3 4 5 6 7; do node tests/side.cjs s$s; done   # historie poboczne
```

## Dokumenty

[Stan i ocena](docs/STATE.md) · [Budowa](docs/ARCHITECTURE.md) · [150 punktów do 10/10](docs/ROADMAP.md) · [Postacie](docs/CHARACTERS.md) · [Rozdziały kampanii](docs/CHAPTERS.md) · [Zasoby i licencje](docs/ASSETS.md) · [App Store](docs/store/LISTING.md) · [Próba z ludźmi](docs/PLAYTEST.md) · [Dziennik](docs/EXECUTION_LOG.md)

Fabuła jest w `tale/`, `saga-after.js` i `docs/spoilers/`. Reszta repozytorium jej nie zdradza.
