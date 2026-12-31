# Budowa

Statyczna strona, zwykłe skrypty, Canvas 2D i DOM. Bez kompilacji i bez zależności poza PeerJS, ładowanym dopiero przy grze online.

| Pliki | Rola |
|---|---|
| `brawl.js` | Cała symulacja: 60 kroków na sekundę, zwykły obiekt JSON, własne ziarno losowości. Nie wie nic o ekranie |
| `brawl-gear.js`, `brawl-maps.js` | Ciosy, wojownicy, broń, karty, areny |
| `brawl-bot.js` | Boty. Widzą to samo co gracz i naciskają te same przyciski |
| `saga*.js` | Kampania na tej samej symulacji, wpięta przez `Brawl.plug`. Szczegóły: [CHAPTERS.md](CHAPTERS.md) |
| `tale/` | Rozdziały (`chN`) i historie poboczne (`sN`): po trzy pliki, logika i tekst, obraz (`-view`), angielski (`-en`). Zawiera spoilery |
| `brawl-view.js`, `brawl-pose.js`, `scarf-cloth.js`, `figure.js`, `brawl-decor.js`, `brawl-impact.js`, `brawl-light.js`, `title.js` | Obraz. Czyta stan i zdarzenia `s.fx`, niczego w nim nie zmienia |
| `silk.js`, `logo.js`, `menu-stage.js` | Ekrany: pociągnięcia szarfy jako przyciski i przejścia, znak, żywe postacie w menu |
| `brawl-sound.js`, `saga-music.js` | Dźwięk z tych samych zdarzeń |
| `brawl-input.js` | Dotyk, klawiatura, mysz i pady zamienione na bity przycisków |
| `brawl-net.js`, `brawl-app.js` | Pokoje online i ekrany. Liczy gospodarz, gość przewiduje swój ruch i odtwarza go po każdym stanie. `Even` wyrównuje szanse. Opis niżej, część Sieć |
| `brawl-course.js` | Bieg na czas przez plac zabaw: zegar, medale, duch, sztuczki, przejście zapisane w linku (`#bieg=…`, sprawdzane przy odczycie). Tylko czyta stan walki |
| `brawl-road.js`, `brawl-solo.js`, `brawl-replay.js`, `brawl-clip.js` | Postęp i stroje, szkoła i turniej, powtórka i `Moments` (sam wybiera najlepszą akcję), film do udostępnienia (MediaRecorder z samego canvasu, nic nie wychodzi z urządzenia bez dotknięcia) |
| `lang.js`, `lang-en.js` | Angielski: słownik nakładany na tekst w chwili pokazania. Polski jest w kodzie |
| `ios/` | Cienka aplikacja z całą grą w środku |

## Szarfa

Pola postaci: `silk` (odpoczynek), `tie` / `tied` (kto na linie i od kiedy), `grip` (lot do celu). Akcje: `scarf` → `leash` → `whirl`, a na obręczy `swing`. Obręcze to `hooks` mapy: `[x, y]`, około 208 jednostek nad podłożem. Zmieniając je, sprawdź `tests/scarf.cjs`, także odtwarzanie u gościa.

**Ciało.** `Poses.joints` zwraca 14 punktów. Punkt 13 to pas, przez który `figure.js` prowadzi łuk tułowia. `r.bend`, `r.push` i `r.sink` to bezwładność pleców, klatki i kolan, tylko obraz.

**Lot.** `flow` (dobieg po szybkim lądowaniu), `air` (licznik sztuczek w jednym locie), `steps` (od kogo już się odbito w tym locie), `left` (obręcz, którą właśnie puszczono), `bump` (prędkość przy uderzeniu w ścianę). Obręcz przejmuje całą prędkość, a lina ma 108–155 jednostek zależnie od wysokości. Trzymana szarfa w locie sama łapie następną obręcz (`nextRing`). Skok przy przeciwniku to odbicie (`vault`), a szybkie ciało przebija szybę (poza kampanią). Zdarzenia: `loop`, `vault`, `pane`, `rush`, `flow`. Plac zabaw to mapa z polem `yard`, tryb `lab`. Kontrakt: `tests/flow.cjs`.

**Granice walki.** `woe` liczy klatki bez kontroli, po 170 następny cios uwalnia (`letGo`). `shut` chroni po zakończonej serii, aż ciało znów słucha. `chain.runs`: najwyżej dwa pościgi. Żadna opcja nie może wygrywać z każdą inną. Kontrakty: `tests/lock.cjs`, `tests/trade.cjs`, `tests/ladder.cjs`.

**Wyjście z opresji.** `Brawl.escape` mówi, który przycisk uwalnia w tej chwili: FURIA przy pełnej złości, JUMP w locie po ciosie. Kolejność liczenia graczy zmienia się co krok, żeby miejsce przy stole nic nie dawało. Modele ludzi: `tests/players.cjs`.

**Przeciwnicy w kampanii.** Tabela `wits` w `saga-minds.js` ustala według poziomu i rozdziału, jak często się zasłaniają, obchodzą, ile odpoczywają i po ilu powtórzeniach poznają serię (zdarzenie `known`). Poziom trudności ma zmieniać tę tabelę, a nie obrażenia. Kontrakt: `tests/groups.cjs`.

**Obręcze.** Każda arena ma `hooks` nad tym, co dzieli walczących. Nowa arena bez obręczy nie przejdzie `tests/rings.cjs`.

## Sieć

Liczy gospodarz, gość wysyła przyciski i przewiduje. Od protokołu v22 obie strony czekają tak samo:

1. Wszystkie przyciski gospodarza czekają pół drogi pakietu (`Even.wait`, najwyżej 10 klatek), a gość dostaje je z wyprzedzeniem.
2. Gospodarz widzi stan przewidziany o tyle samo do przodu (`foresee`), więc własna postać odpowiada mu od razu, tak jak gościowi.
3. O trafieniu decyduje jeden stan, u gospodarza. Różnicę obrazu wygładza `soften`.
4. Wiadomości o pokoju mają numery. Kanał nie zachowuje kolejności, a spóźniona wiadomość potrafiła wyrzucić gościa z meczu.

**Czy przejść na pełny rollback.** Dziś to hybryda: opóźnienie wejścia i ponowne przeliczanie do przodu.

| | Teraz | Pełny rollback |
|---|---|---|
| Kto rozstrzyga | gospodarz | obie strony niezależnie |
| Warunek | żaden | identyczne wyniki `Math.sin`, `atan2` i dzielenia w Safari i Chromie; standard tego nie gwarantuje |
| Koszt klatki | przewidywanie 8 kroków: 0,05–0,2 ms | to samo i kopia stanu 0,04 ms na krok |
| Przewaga gospodarza | mediana 0–1 klatki do 200 ms | 0 |
| Oszukiwanie | gospodarz może | trudniej |

Procesor na to pozwala, przeszkodą jest identyczność obliczeń. Decyzja: zostaje hybryda. Wrócić do tematu, gdy próba na dwóch telefonach pokaże przewagę powyżej celu albo gdy powstanie ranking między obcymi. Wtedy pierwszy krok to własne tablice sinusów i porównanie sum kontrolnych stanu.

Kontrakty: `tests/even.cjs`, `tests/line.cjs` (sześć łączy, `FULL=1` 96), `tests/brawl-web.cjs`.

## Ciała i obraz

- Stojący trzymają odległość ramienia: `crowd()` odsuwa tego, kto się nie zatacza. Odległość pilnuje `tests/balance.cjs`.
- Zasady rysowania: [CHARACTERS.md](CHARACTERS.md). Twarze, nastroje i ubrania są w `figure.js`. Trzeci element kwestii w `tale/` to mina. Wojownicy z PvP to wpisy `x…`, wybierane przez `Figure.hero(hat)`.
- `tale/dream.js` i `tale/dream-view.js` to wspólna mapa, sceny i obraz dla rozdziałów 1, 5 i 8. Muszą być wczytane przed rozdziałami. Kto mówi i z jaką miną, ustala `SagaView.voice`, a kamera w `brawl-view.js` kadruje z tego rozmowę. Obraz tylko czyta stan.
- `saga-toys.js`: przedmiot do odbijania w spokojnych odcinkach drogi. Znika przed sceną i walką, niczego nie blokuje.
- `Brawl.offers` mówi, co szarfa złapie w tej chwili. Służy przyciskowi i podświetleniu, zasady z niego nie korzystają.
- Animacja nie wpływa na trafienia. Stopy, ślizganie i ciągłość póz mierzy `tests/motion.cjs`, podgląd: `tests/motion.html`.
- Kamera zostawia miejsce na przyciski i kciuk (`clear` w `brawl-view.js`). W rozmowie kadruje bohatera i mówiącego.
- Gdy klatki przez dłuższy czas trwają ponad 23 ms, `pace()` obniża rozdzielczość obrazu. Nie wraca w trakcie tej samej wizyty.

## Zasady

- Nowe pole postaci dodaj w `person()`, inaczej gość online go nie dostanie.
- Zmiana symulacji lub `pack` wymaga nowego `prefix` w `brawl-net.js`, żeby różne wersje się nie łączyły.
- Zmiana plików gry wymaga nowego numeru `version` w `sw.js`.
- Nowy tekst wpisz po polsku i dodaj linię w `lang-en.js`, a dla rozdziału w jego pliku `-en.js`. Brak wykryje `tests/lang.cjs`.

## Wersja 2

Katalog `game/`. Pierwsze wydanie pozostaje jedynym źródłem zasad walki: `tools/legacy-sim.ts` owija `brawl*.js` przy budowaniu i przerywa budowę, gdy zmieni się ich kształt.

| Katalog | Rola |
|---|---|
| `src/sim/` | Adapter z numerem wersji zasad. 1: ruch z pierwszego wydania, 2: nowy sterownik i Taras Wiatru. Własna trygonometria, żeby obie strony meczu liczyły to samo |
| `src/anim/`, `src/view/` | Obraz. `View.tick` raz na krok symulacji, `View.render` raz na klatkę ekranu. Czyta stan, niczego nie zmienia. Stopy stoją w świecie (`feet.ts`), pomiary i progi w [MOTION.md](MOTION.md). Malowana arena Dojo: [ARENA.md](ARENA.md) |
| `src/audio/` | Web Audio: warstwy muzyki i efekty z tych samych zdarzeń co obraz. Kroki i świst z kontaktów w animacji |
| `src/net/` | `Transport` i `Meeting` to wymienny styk sieci. `HostRoom` i `GuestRoom` trzymają pokój między meczami, `RollbackSession` prowadzi mecz. Każdy łączy się z gospodarzem, a on przekazuje przyciski dalej i gra za boty oraz za tych, którzy wyszli. `Cues` pilnuje, by cofnięcie nie powtórzyło efektu |
| `src/story/` | Kampania na `saga*.js` i `tale/` przez ten sam adapter. Rysunki rozdziałów trafiają na siatki GPU (`paint/`), ludzie to postacie z animacją (`cast.ts`) |
| `src/modes/` | Szkoła, turniej, bieg na czas, stroje. Zasady z `brawl-solo.js`, `brawl-course.js`, `brawl-road.js` |
| `src/game/`, `src/ui/`, `src/input/`, `src/store.ts` | Pętla 60 Hz, ekrany, sterowanie, zapisy |
| `tools/art/`, `tools/audio/` | Zasoby: `npm run assets`, `npm run audio` |
| `tools/release.ts` | Dokłada pierwsze wydanie do `classic/` i tworzy listę plików offline |
| `android/`, `../ios/` | Aplikacje. iOS pakuje wersję 2 tylko z `STICKRUSH_GAME=2` |

- Zniszczenia: `s.blocks` decyduje naraz o kolizji, obrazie, odłamkach i dźwięku. Krucha podłoga najpierw ostrzega.
- Zmiana zasad wymaga nowej `SimVersion`, zmiana wiadomości sieciowych nowego `PROTOCOL` w `src/net/room.ts`.
- Strony wersji 2 mają stare i nowe zapisy pod tym samym adresem. Nie kasuj kluczy `brawl.*`: używa ich `classic/`.
- Zapis zatwierdzaj od razu (`Store.write`). Czekanie na odpowiedź bazy gubi go, gdy strona znika.
- Zależności: `pixi.js`, `peerjs`, `idb` (gra), `earcut` (ISC, wypełnianie rysunków kampanii).
