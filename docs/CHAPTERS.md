# Rozdziały: jak się je pisze

Silnik kampanii (`saga.js`) prowadzi rozdział złożony z **kroków** (beats). Rozdział to dwa pliki: `tale/<id>.js` (przebieg, mapy, kwestie; działa też w Node) i `tale/<id>-view.js` (rysunek). Angielskie kwestie: `tale/<id>-en.js`. Bez treści fabuły w tym dokumencie, w testach i w opisach zmian.

## Przebieg
```js
(typeof Saga!=='undefined'?Saga:require('../saga.js')).add({
 id:'ch0', name:'Nazwa', first:'start',
 foes:{...}, people:{klucz:['Imię','#kolor','nakrycie']},
 maps:{a:{sky:'tail',w:3000,solids:[[x,y,w,h,typ]],hooks:[[x,y]],rigs:[{k,x,y}]}},
 lines:{klucz:[['kto','Kwestia do 90 znaków'],...]},
 tips:{klucz:'Krótka podpowiedź'},
 beats:{start:{map:'a',at:300,check:true,set(t){},start(t,b){},step(t,b){}}}
})
```
- `check:true` zapisuje grę po wejściu w krok. Wczytanie, przegrana i `t.fail()` wchodzą w krok **na zimno**: silnik czyści osoby, rzeczy i podłogi, stawia bohaterów w `at`, woła `set(t)` (zbuduj całą scenę), potem `start`. Przejście `t.go('krok')` w trakcie gry woła samo `start` i niczego nie czyści.
- `step` działa 60 razy na sekundę. `b` to pamięć kroku (`b.t` to wiek w klatkach). Cały stan (`b`, rzeczy, podłogi, osoby) to zwykły JSON: liczby, teksty, tablice. Bez funkcji, klas i odwołań do obiektów między klatkami: trzymaj `id`.
- Losuj tylko przez `t.rnd()`. Bez `Math.random`, `Date`, DOM.
- Typy podłóg: S pełna, O jednokierunkowa, B skrzynia, I lód, C krusząca, L parząca. Główna podłoga leży na y=600, wysokość widoku to około 720. Pomost: wysokość 44. Brak podłogi = przepaść (bohater traci część zdrowia i wraca).

## Zestaw `t`
| | |
|---|---|
| `t.p` `t.all` `t.time` `t.s` `t.g` | prowadzący bohater, wszyscy żywi, wiek wizyty, stan, `s.saga` |
| `t.f` `t.hab` | flagi świata (zapisywane) i zwyczaje gracza |
| `t.go(krok)` `t.cut(krok)` `t.fail()` `t.end()` | przejście, przejście przez ściemnienie (wejście na zimno), łagodny powrót do punktu, koniec rozdziału |
| `t.say(klucz,kto?)` `t.quiet` | dymek bez zatrzymania gry (zostaje, aż da się go przeczytać; ponowne pytanie przewija na następny); `true`, gdy nikt nie mówi |
| kwestia z ` —` na końcu | urwana: następna osoba wchodzi w słowo bez czekania na gracza |
| kwestia `…` | cisza: znika ramka tekstu, zostają twarze, po ok. 1,4 s rozmowa idzie dalej |
| `t.talk(klucz)` | rozmowa, która zatrzymuje świat (gracz może pominąć) |
| `t.tip(klucz)` `t.card(tytuł,podtytuł)` | podpowiedź, karta tytułowa |
| `t.foe(rodzaj,x,y?,o?)` `t.foes` `t.wave([...])` | przeciwnik, lista żywych, grupa z obu stron blokady |
| `t.npc(rodzaj,x,y?,o?)` `t.who(rodzaj)` | osoba, której nie można uderzyć; znajdź osobę |
| `t.walk(p,x,v?)` `t.at(p,x)` `t.face(p,d)` `t.pose(p,nazwa)` `t.gone(p)` | idź do x, czy doszła, obrót, poza (`sit`,`wave`,`cheer`,`sleep`,`hold`,`dance`,`flail`,`climb`), usuń |
| `t.fall(rodzaj,x,y,o?)` | ktoś spada. `o.reach` 1: wyciąga ręce do szarfy, -1: w drugą stronę. Zwraca osobę; `p.part.st`: `fall`, `reel`, `safe`, `lost` |
| `t.ladder(rodzaj,x,y,o?)` | ktoś schodzi po drabinie, daje się złapać tak samo; `st`: `climb`,`reel`,`safe`,`down` |
| `t.put(k,x,y,o?)` `t.prop(id)` `t.props(k)` `t.take(id)` | rzecz rysowana przez widok; `o.silk:1` da się ściągnąć szarfą |
| `t.got(id)` | `true` w chwili, gdy szarfa chwyciła rzecz |
| `t.use(x,etykieta,y?,r?)` | miejsce, przy którym ATAK coś robi; `true` w chwili użycia |
| `t.solid(x,y,w,h,typ?,o?)` `t.move(q,x,y)` `t.floor(id)` `t.lift(id)` | ruchoma podłoga (niesie stojących), przesuń, znajdź, usuń |
| `t.hide(i)` `t.show(i)` | chowa i pokazuje podłogę mapy o numerze `i` |
| `t.lock(l,r)` `t.free()` | granice walki, zdjęcie granic |
| `t.cam({x,y,z,k})` `t.cam()` | kamera reżyserowana i powrót |
| `t.cue('tap','hold','spin','go')` `t.cue()` | podpowiedź gestu szarfą |
| `t.tie(a,b,len)` `t.untie()` | dwie osoby na jednej szarfie |
| `t.offer(p)` | ile klatek gracz stoi przy `p` z otwartą dłonią (trzymane SZARFA) |
| `t.give(p,on)` `t.took(p)` | osoba podaje koniec szarfy; `true`, gdy gracz go wziął |
| `t.cone(id,x,y,f,len,half)` `t.seen(id)` `t.uncone(id)` | snop światła, klatki widoczności gracza |
| `t.pulse(bpm)` | `{n,k,on}`: numer uderzenia, faza 0..1, czy teraz jest w rytmie |
| `t.now(typ)` | zdarzenie z tej klatki (`hit`,`snag`,`fling`,`letgo`,`jump`,`land`…) |
| `t.wall({x,v,k})` `t.wall()` | ściana, która goni |
| `t.threat({...})` `t.drop(k,x,warn,dmg)` | zagrożenia z zapowiedzią |
| `t.push(p,vx,vy)` `t.wind(ax)` | pchnięcie, stały wiatr |
| `t.hush(v)` `t.tune(nazwa)` `t.mood(0..2)` | cisza, temat muzyczny, napięcie |
| `t.flag(k,v)` `t.save()` | zapisz flagę |
| `t.emit(typ,x,y,o)` `t.near(p,x,r)` `t.y(x)` `t.rnd()` | zdarzenie dla widoku i dźwięku, bliskość, wysokość podłogi, los |

## Rysunek
```js
SagaView.add('ch0',{sky?(s,b),behind(v,s,b){},front(v,s,b){},screen(v,s,b){},props:{klucz(v,q,s){}}})
```
`behind` rysuje w świecie za postaciami, `front` przed nimi, `screen` na ekranie. `v`: `g,W,H,t,cam,calm,l,r` (widoczny zakres), `rect,poly,disc,line,soft,glow,label,person,hash,mix,ink,cream`, `at(x,y)` (świat → ekran). Rysunek nie zmienia stanu. Wspólne rzeczy są w `saga-props.js`.

## Muzyka
`s.saga.tune` nazwa tematu, `mood` 0 spokój, 1 walka, 2 najwyższe napięcie, `hush` cisza, `bpm` rytm, gdy rozdział go narzuca (uderzenia liczą się od `s.saga.time===0`).

## Zasady jakości
Jeden rozdział = jedna nowa zabawka. Gracz rusza się najdalej po 8 dymkach. Pominięcie rozmów niczego nie psuje. Każda pułapka jest zapowiedziana. Nikt nie czeka na przycisk, o którym nie wie: jeśli gracz nic nie robi, scena i tak pójdzie dalej albo pokaże gest. Najwyżej trzech napastników naraz.

## Uzupełnienia
Zestaw `t`, ciąg dalszy:

| | |
|---|---|
| `t.y(x,od?)` `t.w` | podłoga pod x (od wysokości `od` w dół), zapisany świat |
| `t.goal(x)` `t.goal(null)` | cel: gdy gracz stoi bezczynnie, pojawia się strzałka |
| `t.keys('THROW',...)` `t.keys()` | na dotyku widać tylko te przyciski |
| `t.ask(tytuł,[['Odpowiedź'],...])`, potem `t.answer()` w `step` | pytanie z odpowiedziami; numer wybranej albo `null` |
| `t.mute()` `t.shown(i)` | ucisza dymek; czy podłoga mapy `i` jest widoczna |
| `t.crew(n)` | ilu naraz atakuje (domyślnie 1, najwyżej 3) |
| `t.heal(k)` `t.beat(p)` `t.hurt(p,{dmg,kx,ky})` `t.shake(n)` `t.hold()` | leczenie, pokonaj, uderz, wstrząs, zatrzymaj bohaterów |
| `t.drop1(p,o)` | osoba, która stała, zaczyna spadać |
| `t.cone(id,x,y,kąt,len,half)` | kąt w radianach |
| `t.g.still=1` | gracz nie steruje (tylko krótko) |
| `t.g.l`, `t.g.r` | miękkie granice bez blokady walki |
| `t.g.bare=1` | bez pasków i jedzenia ze skrzyń; `t.g.nosafe=1` nie zapamiętuj miejsca powrotu |

- Osoba (`npc`, `fall`, `ladder`): `tag,pose,hold,luggage,shoes,hide,flat,size,speed,f,wet`. `part.stop=1` zatrzymuje na drabinie. `t.who` szuka po `tag` albo rodzaju.
- Przeciwnik: `meek` (nie atakuje), `sees` (z jakiej odległości), `hp,wait,inv,team,tag,npc,pose,quiet,f`. `team:0` bije po stronie gracza.
- Rzecz: `silk` (da się ściągnąć), `keep` (szarpnięcie, ale zostaje), `high,w,h,front,small,who`.
- Podłoga: `look:'nazwa'` rysuje ją rzecz o tej nazwie, `look:'none'` niewidoczna.
- `b.k` i `b.t` należą do silnika. Numery osób w `b` zaczynaj od -1, bo 0 to bohater.
- Własne ruchy bossa: `moves:{nazwa(t,p,q,foe,faza){...return true, gdy koniec}}`, `q.age` liczy klatki, `q.lock` trzyma kierunek. Wzór: `tale/ch2.js`.
- Dymek musi mieć mówiącego, który stoi na scenie (podaj `by`, gdy jest kilku). Rozdział może mieć `tune`, `notes(w)` → [['tytuł','tekst']] do dziennika, `knot:false` (bez karty po rozdziale), a poboczny `side:1, near:'ch3', open(w)`.

Rysunek, ciąg dalszy: `sky(s,b)` zwraca nazwę albo `{k,night,x}` (`x`: o ile odjechał krajobraz). Pola: `far, behind, front, screen, solid(v,q,s)` (true, gdy sam narysował podłogę mapy), `props, holds, bare, still, noedge, clear, nobars, wall`. Rzecz `haz_<k>` rysuje zagrożenie `k`. `v.stars(n,{wink,which,k,sharp,cols})`, `v.T` czas, `v.calm` (ograniczony ruch: bez migotania). Pozy: `sit,sleep,doze,wave,cheer,dance,flail,climb,carry,hold,kneel,point,bow,arms,lean`. `Props[nazwa](v,q,s)` w `saga-props.js` rysuje gotowe przedmioty z podstawą w (q.x,q.y).

## Praca nad jednym rozdziałem
- Pierwszy wiersz pliku przebiegu i rysunku to `'use strict'`, a całość w `{ … }`. Bez tego funkcje pomocnicze trafiają do całej strony i psują inne skrypty.
- Tylko własne pliki: `tale/<id>.js`, `tale/<id>-view.js`, `tale/<id>-en.js`. `TALE=ch1,<id> node tests/saga.cjs` wczytuje wybrane rozdziały i szuka luźnych końców.
- `tests/play.cjs`: gracz z samych klawiszy. `tests/film.cjs run.cjs arkusz.jpg --every 200`: przechodzi rozdział botem i składa zdjęcia w arkusz.
- Angielski: `Lang.add(String.raw\`…\`)`, w każdym wierszu `polski tekst=>English text`, dokładnie ten sam polski tekst co w grze. Dotyczy kwestii, podpowiedzi, nazw, etykiet, napisów w rysunku (`Lang.t(...)`).

## Zachowania silnika, o których warto wiedzieć
- Upadek w przepaść kosztuje zdrowie tylko w walce. Osoba z imieniem, która spadnie, wraca na ostatnią pewną podłogę. Kto ma `go` na zewnątrz albo znacznik z listy statystów, znika.
- Od czwartego rozdziału przeciwnik po trzech lekkich ciosach z rzędu zasłania się i oddaje. Mocny cios albo szarfa zdejmuje zasłonę.
- `t.g.still=1`: scena tylko do oglądania. Przytrzymany dowolny przycisk przewija ją trzy razy szybciej, więc nie licz w niej na wejście gracza.
- Osoba z `back=1` jest rysowana za rzeczą z `mid:1` (stół, lada), a bohater przed nią.
- Drugi gracz zostawiony daleko w tyle zostaje przyciągnięty. Czekają najwyżej dwa dymki, zmiana sceny czeka na ostatni (do 260 klatek). `t.say(k,kto,1)` wchodzi od razu.
- Wyjątek w rozdziale nie wywraca gry: wraca do ostatniego punktu (najwyżej 5 razy) i zapisuje błąd w konsoli.
