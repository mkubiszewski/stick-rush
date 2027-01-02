# Stan · 02.01.2027

## Wersja 2 (`game/`), kandydat do wydania

Cała gra działa w nowym silniku: TypeScript, PixiJS 8, WebGL. **Od 30.12.2026 strona otwiera wersję 2** z katalogu `play/`, za zgodą właściciela i przed próbą na telefonie. Pierwsze wydanie jest pod `play/classic/`, na tych samych zapisach. Budowa: [ARCHITECTURE.md](ARCHITECTURE.md#wersja-2). Uruchomienie: [README](../README.md#wersja-2).

| Obszar | Stan |
|---|---|
| Walka: pojedynek, rozróba, mieszanka, fale, trening | 25 aren, sześciu wojowników, karty, broń |
| Ruch | nowy sterownik (zasady w wersji 2), osobno chód, rozpęd, odrzut, lot i szarfa. Sprint 01: stopy trzymają ziemię, biodra prowadzą cios, ciało odpowiada na uderzenie i na blok, obrót ma własne rysunki ([pomiary](MOTION.md)). **Czeka na ocenę człowieka i próbę na telefonie** |
| Arena Dojo | nowa grafika Ink & Ash × Emberfall, tylko w tej arenie ([opis i pomiary](ARENA.md)). **Czeka na ocenę człowieka i próbę na telefonie** |
| Szarfa i Byk | [Stroje 02B](FIGHTERS.md) i [ruch 02C](MOTION.md) na wspólnej gałęzi sprintu 02. Dwa nowe atlasy bazowe i po dziewięć wariantów. Do sprawdzenia na urządzeniu przed wydaniem. |
| Fight Feel (Sprint 03) | Autorski HUD tusz/pergamin/złoto, ergonomiczne sterowanie dotykowe i pływający joystick z histerezą, ciężar trafień i hitstop, akcenty kamery, rozpryski tuszu/pył/smugi/wykończenia K.O. oraz optymalizacja pod 60 FPS (draw calls 32,8 → 18,2, [pomiary](FIGHT_FEEL.md), [porównanie sterowania](arena/sprint03.jpg)). **Czeka na próbę na fizycznym telefonie** |
| Kampania (Sprint 04) | dziewięć rozdziałów i siedem historii pobocznych, jedna lub dwie osoby. Spójna oprawa dialogów i HUD-u w stylu tuszu, pergaminu i złota, kadencja odsłaniania kwestii i subtelne głosy postaci, jawne nastroje na wszystkich 1650+ liniach dialogowych (100% pokrycia NPC), kontakt wzrokowy w rozmowach, kontekstowe podpowiedzi po porażce, poprawione doganianie 2P co-op, wpisy dziennika reagujące na wybory, oczyszczony słownik EN (0 osieroconych kluczy) oraz żywe menu po ukończeniu historii. Otwarcie bez znikających podłóg. Zapis z pierwszego wydania jest przejmowany |
| Szkoła, turniej, bieg na czas, stroje, powtórki, film | przeniesione, z postępem z pierwszego wydania |
| Online | pokoje do czterech osób z botami i rewanżem, rollback, protokół 3. **Bez próby przez internet** |
| Dźwięk | nagrane instrumenty (CC0), warstwy zmieniające się z grą. **Nikt go jeszcze nie odsłuchał** |
| Dotyk | układ pełny, prosty i dla leworęcznych |
| Zapisy | IndexedDB, zatwierdzane od razu. Klucze pierwszego wydania zostają na miejscu |
| Offline | rdzeń od razu, stroje i muzyka kampanii przy pierwszym użyciu |
| Android, iOS | projekty gotowe, budowa bez podpisu w CI. **Żadnego telefonu nie było** |

**Nadal do zrobienia:** próba na telefonie, mecz przez internet, odsłuch. Powrót do pierwszego wydania: usuń skrypt z początku `index.html` i podnieś numer w `sw.js`.

**Czego nie przeniesiono:** dowolnego przesuwania przycisków dotykowych (jest rozmiar i trzy układy).

## Pierwsze wydanie

Bez spoilerów. Nikt z zewnątrz jeszcze nie grał w tę wersję.

## Co jest

- Dwa wejścia: **Kampania** i **PvP**. Poziom bota dopasowuje się do wyników.
- **Szarfa**: przyciąganie, lot z kopniakiem, karuzela, węzeł, huśtanie na obręczach, odbijanie pocisków, przechwycenie broni. Każdy z tych ruchów ma obronę.
- **Lot**: rozpęd przechodzi z biegu na obręcz, z obręczy na następną, na ścianę, przez szybę i na odbicie od przeciwnika. **Plac zabaw** w menu PvP służy tylko do tego: ma bieg na czas z duchem, osiem sztuczek i przejście, które można wysłać znajomemu linkiem.
- **Kampania napisana od nowa**: dziewięć rozdziałów, siedem historii pobocznych, sześć zakończeń. Każdy rozdział ma własną czynność, a zachowanie gracza wraca w finale i w menu. Zapis po każdej scenie, jedna lub dwie osoby.
- **Początek**: kampania otwiera się lotem na szarfie, który wykonuje gracz. Bez dotknięcia nic się nie wydarzy, a jeden przycisk wystarczy, by przelecieć całość. Motyw z otwarcia wraca w środku i pod koniec kampanii, za każdym razem z inną rolą gracza. Zapis z trwającą historią zobaczy go dopiero po zaczęciu od nowa.
- **Postacie**: sześciu wojowników, każdy z własną sylwetką, włosami, twarzą i strojem. Dorośli mają kanciaste twarze i mniejsze głowy, dzieci zostały okrągłe. Rozmowy mają kadry i portret mówiącego przy każdej kwestii.
- **Stroje** jako nagrody na drodze poziomów, widoczne w walce. Po meczu widać następny i ile do niego brakuje.
- **Najlepsze akcje**: gra sama wybiera efektowny fragment i pozwala go zapisać lub wysłać.
- **Telefon**: układ pełny, prosty i dla leworęcznych. Kamera omija przyciski, a w scenach do oglądania przyciski bledną.
- Polski i angielski, działanie offline, aplikacja iOS w `ios/`.

Zapis ze starej kampanii nie pasuje do nowej historii. Gra zachowuje go osobno i zaczyna nową od początku.

## Kierunek

Ocena przekazana przez właściciela: wersja 70 dostała 8/10 (69: 7,5, wcześniej 6,5). Wersja 71 odpowiada na trzy z czterech uwag: wyrazistość postaci, sprawczość w otwarciu i fabułę. Nowej oceny jeszcze nie ma. Czwartej uwagi, czyli płynności na telefonie i jakości online, nie da się sprawdzić z komputera. Służy do tego [próba z graczami](PLAYTEST.md).

Po wersji 71 przyszedł audyt z listą piętnastu obszarów. Co z niej jest zrobione, co trzeba sprawdzić na telefonie, a co mogą rozstrzygnąć tylko ludzie: [CHECKLIST.md](CHECKLIST.md).

## Niezależny audyt, cztery pętle

Szczegóły i liczby: [raport](EXECUTION_LOG.md), pętle 1–4. Najważniejsze znaleziska, wszystkie potwierdzone pomiarem przed poprawką:

1. Chwyt wygrywał z 17 z 19 innych ruchów, a serie potrafiły zabrać kontrolę na 14,7 s.
2. Gospodarz meczu online miał o 135–148 ms więcej na reakcję.
3. Obniżenie ostrości zatrzymywało obraz na ćwierć sekundy w środku walki.
4. Co ósma kwestia w kampanii znikała, zanim dało się ją przeczytać.
5. Na dole ch4 gracz mógł odbijać się bez końca.

**Czego nadal nie wiadomo:** czy walka bawi po godzinie, czy historia porusza, jak brzmi miks i jak gra działa na telefonie. Tego nie rozstrzygnie kolejna zmiana bez graczy.

## Droga do 10/10 (wersja 88)

Dokument właściciela ma 150 punktów. Każdy ma stan, dowód i to, czego brakuje: [ROADMAP.md](ROADMAP.md). Najważniejsze, co wyszło po drodze:

1. O wyniku walki decydowało miejsce: lewa strona wygrywała 64–68% równych pojedynków. Teraz 49–51%.
2. Na 17 z 24 aren szarfa nie miała żadnej obręczy.
3. Przeciwnicy w kampanii nie wymagali niczego: sam atak wygrywał na każdym poziomie. Teraz się zasłaniają, obchodzą i uczą powtarzanych serii.
4. Gospodarz meczu online nie ma już wyczuwalnej przewagi do 200 ms, w symulacji.
5. Powrót do kampanii kosztował dwa dotknięcia, kosztuje jedno.

**Nierozwiązane:** modele kompetentny i ekspert wygrywają z botami rzadziej, niż chce dokument, a na trudnym losowe wciskanie radzi sobie z grupami lepiej niż model grający rozsądnie.

## Ocena

Trzej krytycy byli agentami, nie ludźmi. Ocenili grę dwa razy: przed poprawkami i po nich. Po drugiej ocenie wprowadzono niemal wszystkie uwagi z ostatnich list, ale trzeciej oceny nie było.

| Krytyk | Pierwsza /10 | Druga /10 | Najmocniejsze | Najsłabsze |
|---|---|---|---|---|
| Literacki | 7,5 | 8 | humor, głosy postaci, zakończenie (8,5) | ciągłość i angielski (7) |
| Niecierpliwy gracz | 5 | 6 | różnorodność zabaw (9) | walka, tempo, trudność (5) |
| Reżyser gier | 7 | 8 | pomysł jako mechanika (9) | czytelność kadru (6) |

**Długość.** Bot, który pomija rozmowy, przechodzi kampanię w około 28–35 minut, a historie poboczne w około 18. Razem jest około 1650 kwestii do przeczytania. Czasu człowieka nie zmierzono. To na pewno mniej niż 6–12 godzin z założeń: gra nie została wydłużona na siłę.

**Słabe strony, które zostały.** Przed ostatnim zestawem ponad połowa czasu z pominiętymi rozmowami to było chodzenie, czekanie i oglądanie. Przerwy bez zajęcia trwały wtedy 30–90 s, teraz zwykle do 15–20 s. Walka to około jednej piątej czasu i dla wprawnego gracza jest łatwa. Drugi gracz, który celowo idzie w przeciwną stronę, może zatrzymać kilka scen.

## Co blokuje wydanie

1. Test na prawdziwym iPhonie: płynność, temperatura, dźwięk, haptyka, zasięg kciuków.
2. Konto Apple Developer, podpis, adres kontaktowy w polityce prywatności.
3. Prawa do `nightfall.mp3` i `hit1–3.wav` ([ASSETS.md](ASSETS.md)) oraz sprawdzenie nazwy.
4. [Próba z graczami](PLAYTEST.md). Pytania: czy po minucie umieją użyć szarfy celowo i czy sami klikają „Rewanż”.
5. Własny serwer sygnałowy i TURN, jeśli online ma być obietnicą sprzedażową. To koszt, więc decyzja właściciela.

## Pomiary

Pomiar z 28.12, sprzed nowej kampanii. Chromium bez karty graficznej, 844×390, skala 2. Czas kodu na klatkę, mediana / p95: symulacja 0 / 0,2 ms, rysowanie 1,2 / 2,6 ms (poprzednia wersja na tej samej maszynie: 1,0 / 2,0 ms). Pamięć JavaScript 9–12 MB. Malowania przez GPU to nie obejmuje. Na wolnym urządzeniu gra sama obniża rozdzielczość: w tej próbie z 15 do 54 klatek/s.

Nowa kampania, 29.12, ta sama metoda, cztery sceny: czas kodu na klatkę, mediana 1,8–2,9 ms, p95 3–10 ms, pamięć JavaScript 22 MB.

Po zmianie postaci, 29.12, ta sama maszyna, cztery sceny: mediana 3,0–5,2 ms na klatkę, p95 5–10 ms (poprzednia wersja w tym samym teście: 1,9–3,7 ms i 4–6 ms). Budżet to 16,7 ms. Gdy urządzenie nie nadąża, gra sama obniża ostrość obrazu.

Wersja 71, ta sama metoda: mediana 3,2–5,3 ms, p95 5,7–8,5 ms.

Wcześniejszy pomiar z 27.12, symulator iPhone'a (GitHub Actions, Xcode 26.6): menu 59 klatek/s, walka 36 klatek/s i 186 z 240 kroków symulacji w 4 s. To wirtualny Mac bez pełnej grafiki, więc liczba nie mówi nic o telefonie, ale pokazuje, że płynność walki trzeba zmierzyć na urządzeniu jako pierwszą. Aplikacja Release: 4,3 MB. iPad: zbudowany, nieuruchomiony.

## Następne

Pomiar na iPhonie → próba z graczami → strojenie → TestFlight.
