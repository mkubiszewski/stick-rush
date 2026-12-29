# Otwarty świat

> Opis kampanii, której już nie ma w grze (do 28.12.2026).

Bez spoilerów. Treść scen jest tylko w `saga-story.js`.

| Plik | Rola |
|---|---|
| `saga-story.js` | Kwestie, wybory, cele, dziennik. Obok kwestii stoją polecenia (`set`, `coins`, `ask`, `go`, `end` i inne) |
| `saga-data.js` | Przeciwnicy, bossowie, miejsca, przejścia, postacie, strefy walk |
| `saga-more.js` | Dwie krainy, zlecenia, relikwie, towarzysze, zdarzenia na drodze. Dopisuje się do dwóch plików wyżej |
| `saga.js` | Zasady: podróże, rozmowy, sklep, poziomy, fale, zachowanie wrogów, ciosy specjalne, pułapki. Podłącza się przez `Brawl.plug` |
| `saga-paint.js` | Malowany świat: niebo, plany w głębi, grunt, światło, pogoda, pierwszy plan |
| `title.js` | Obraz w menu: ten sam świat i postacie co w grze |
| `look.js`, `look.css` | Kroje, kolory, paski, znaki, mapa |
| `saga-life.js` | Ruch: zwierzęta, przechodnie, flagi, maszyny, woda, trawa pod nogami |
| `figure.js` | Postacie: sylwetki, stroje, peleryny (także w PvP) |
| `saga-view.js`, `saga-music.js`, `saga-ui.js` | Obraz, muzyka na żywo, dialogi, mapa i dziennik |

`s.world` to zapis (miejsce, flagi, monety, poziom, latarnie, pora dnia), a `s.saga` żyje tylko do wyjścia z miejsca. Zwykły JSON, więc ten sam stan trafia do gościa i do `localStorage`. Gość przewiduje tylko ruch, o podróżach i rozmowach decyduje gospodarz.

**Trudność:** każda porażka w tej samej walce lekko osłabia wrogów, do sześciu razy. Żaden boss nie blokuje robota testowego na poziomie łatwym.

**Oceny:** `world.rank` trzyma najlepszą ocenę strefy (S, A, B, C) liczoną z otrzymanych obrażeń. Porażka po drodze ogranicza ją do B. **Nowa gra+:** `Saga.again` zostawia poziom, monety, życie i karty, a `world.plus` wzmacnia wrogów. **Zapis:** `Saga.sound` odrzuca uszkodzone dane, wtedy gra sięga po kopię `brawl.world.spare`.

**Zlecenia:** jeden wpis w `jobs` i dwie sceny `j_<id>`, `j_<id>2`. **Relikwia:** wpis w `relics`, działa przez statystyki gracza, nosi się dwie. **Towarzysz:** wpis w `mates` i `barks`, zmienia się go przy latarni.

**Nowe miejsce:** wpis w `chapters`, przejście w obie strony, punkt w `spots` w `saga-ui.js`, tło w `far` i `near`. `tests/saga.cjs` sprawdza, czy drogi i sceny istnieją.

**Otwarcie (`wieczor`):** grane, bez walki. Kroki są w `steps` w `saga.js`, stan w `s.saga.eve`, kwestia nad postacią w `s.saga.say`, podpowiedź gestu w `s.saga.cue` (`tap`, `hold`, `spin`, `go`). Każdy krok kończy się sam po czasie, a wyjście w lewo pomija całość. Nie widzą go stare zapisy i nowa gra+. Etap zapisuje się w `s.world.eve`, więc wyjście w połowie wraca do tego samego miejsca.

**Krawędź (`szczyt`):** po ostatniej walce polecenie `edge` uruchamia `falls` w `saga.js`. Decyduje przytrzymanie bitu THROW, liczy się każdy żywy gracz, boty tylko bez ludzi. Stan w `s.saga.edge`. Robot testowy ustawia `s.robot`: 0 trzyma, 1 puszcza. Przerwana scena wraca po wczytaniu.

**Ostatnie obrazy (`epilog`):** polecenie `show` zapisuje klucz w `w.f.epi` i przenosi do miejsca `epilog`. Ustawienia są w `acts`, przebieg w `plays` w `saga.js`, stan w `s.saga.last`, rysunek w `stage` w `saga-view.js`. Każdy obraz ma jeden mały gest i kończy się także bez niego.

**Prawo krainy:** `law` w danych miejsca, słupy w `rigs`. Rzucone ciało albo koniec szarfy uruchamia słup (`laws`, `sets`), potem 460 klatek przerwy w `s.saga.law`. Szkoda ma najpierw znak na ziemi i trafia też wrogów. Na dachach zamiast słupów wieje `wind`, tylko na tych, którzy są w powietrzu. Słup musi stać w strefie walki, pilnuje tego `tests/saga.cjs`.

**Skutki:** łaska i gniew wobec bossów decydują, czy ostatni zwykły wróg się podda (`daruj`), czy ucieknie (`strach`). Towarzysz łapie szarfą spadającego (`mam_<id>`).
