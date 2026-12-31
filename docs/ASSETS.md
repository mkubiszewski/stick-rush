# Zasoby i licencje

| Zasób | Pochodzenie | Licencja | Do sprawdzenia przed sprzedażą |
|---|---|---|---|
| Grafika, animacje, ikona | Rysowane kodem tej gry | własne | – |
| Efekty dźwiękowe, muzyka kampanii | Syntezowane kodem | własne | – |
| `nightfall.mp3` | Autorski motyw właściciela, według dotychczasowej dokumentacji | brak dokumentu w repozytorium | **Potwierdź prawa do użytku komercyjnego** |
| `hit1.wav`–`hit3.wav` | Dodane przez właściciela | brak dokumentu w repozytorium | **Potwierdź źródło i licencję** |
| Marcellus, Barlow Condensed | Google Fonts | SIL OFL 1.1, `fonts/OFL.txt` | – |
| PeerJS 1.5.5 | peerjs.com | MIT, tekst w `privacy.html` | – |

Nazwa „Stick Rush”: nie sprawdzono znaków towarowych ani zajętości w App Store.

## Wersja 2 (`game/`)

| Zasób | Pochodzenie | Prawa |
|---|---|---|
| Postacie, areny, broń, efekty, ikony, rysunki kart | narysowane w kodzie dla tej gry: `game/tools/art/`, `game/src/ui/` | własne |
| Arena Dojo (`game/public/assets/ash*`) | dostarczona przez właściciela, gałąź `feature/stick_rush_dojo_art` | brak dokumentu licencji w repozytorium, **potwierdź przed sprzedażą** |
| Muzyka i efekty (`game/public/assets/audio/`) | skomponowane i złożone przez `game/tools/audio/render.py` z nagrań [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE) | nagrania CC0, utwory własne |
| Marcellus, Barlow | `game/public/fonts/`, z plikiem `OFL.txt` | SIL OFL 1.1 |
| pixi.js, idb, peerjs, Capacitor, earcut | npm | MIT, ISC, MIT, MIT, ISC |

`nightfall.mp3` i `hit1–3.wav` nie są używane w wersji 2. Trafiają do jej paczki tylko jako część pierwszego wydania w `classic/`, więc przed sprzedażą trzeba wyjaśnić prawa albo tę część usunąć. Materiały z ElevenLabs nie są używane: darmowy plan nie daje licencji komercyjnej.
