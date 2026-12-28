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
| `t.say(klucz,kto?)` `t.quiet` | dymek bez zatrzymania gry; `true`, gdy nikt nie mówi |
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
