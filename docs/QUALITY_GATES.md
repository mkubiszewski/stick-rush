# Bramki jakości

To **cele odbioru**, nie obietnica bieżącej wersji. Karta przechodzi G0 i wskazaną bramkę w zakresie zmienianego zachowania. A01 jest wyjątkiem pomiarowym: ujawnienie kolizji w G1 to dowód, a nie powód blokady A02. Dla każdej regresji zachowaj najmniejszy ślad wejść, warunki, wynik przed/po i SHA. Błąd bazowy oznacz oddzielnie, nie zmieniaj oczekiwań testu pod implementację.

## G0 · każda integracja

Z katalogu głównego:

```sh
git diff --check
git diff --cached --check
for file in *.js; do node --check "$file" || exit 1; done
python3 -m http.server 8000 --bind 127.0.0.1
```

W świeżym profilu otwórz `http://127.0.0.1:8000/`. Nie uruchamiaj z `file:`. Dwie istniejące strony:

| Adres względem serwera | Warunek, który ma sprawdzić przeglądarka |
|---|---|
| `tests/arena.html` | Po załadowaniu `#result` dokładnie `OK` w ≤30 s. Test używa iframe i kroków symulacji, nie zastępuje urządzenia. |
| `tests/audio.html` | Kliknij `#run` w aktywnej karcie. W ≤20 s `#log` kończy się `OK` i zawiera siedem pomiarów. Samo otwarcie nie uruchamia testu. |

Brak repozytoryjnego polecenia CI dla przeglądarki. Użyj dostępnego sterownika lub wykonaj ręcznie; od A01 automatyzuj odczyt wyników, timeout i przechwycenie wyjątków bez narzucania menedżera pakietów. Przy błędzie audio odróżnij politykę odtwarzania od braku pliku. `node --check` nie bada skryptu w HTML.

**Dymny przebieg:** menu → kampania → parada → kontra → pauza → wznowienie → porażka → ponowienie; start pojedynku, laboratorium i próby dnia. Sprawdź konsolę, próbę w starym profilu po aktualizacji i offline po pierwszym pełnym ładowaniu. Nowy nieobsłużony wyjątek, brak obowiązkowego zasobu, zawieszenie lub regresja zapisu blokują integrację. Dla samych dokumentów zamiast uruchamiania gry: ścieżki, odnośniki, unikalność kart, graf zależności, zgodność czasów i brak spoilerów w treści publicznej.

## B01 · ślad kampanii

Przy serwerze G0 uruchom `node tests/trace.cjs` z `playwright-core` dostępnym dla Node i `CHROME` wskazującym plik wykonywalny Chromium. Test porównuje zwykłą kampanię z `/?b01=1`. Ustawienia 30/60/120 Hz oznaczają rysowanie co 4/2/1 kroki symulacji, nie pomiar odświeżania urządzenia. Test zmienia też próbki losowe prezentacji, rysuje podwójnie, pomija rysowanie i pomija odczyt śladu. Porównuje kolejność intencji bez czasu ściennego `atMs`.

Do diagnostyki otwórz `/?b01=1` i rozpocznij kampanię. `combatTrace.read()` zwraca ostatni zakończony krok albo `null` przed pierwszym krokiem. Odczyt po `tick` może pominąć wcześniejsze kroki tej samej klatki; do dokładnego porównania podawaj `tick(1/120)` jak w teście. `contacts` opisuje trafienia, `reactions` m.in. chwyt, paradę i obronę, `cues` sygnały uderzeń. Zredukowane obrażenia bez odrzutu mają kontakt z impulsem 0. Ślad nie jest zapisem całej rozgrywki. Bez parametru diagnostyka jest wyłączona.

## Scenariusze do zbudowania wraz z kartami

| Bramka | Próba i próg |
|---|---|
| G1 · sterowanie i czytelność | 667×375, 844×390, 390×844, 430×932 CSS px, desktop 1280×720 jako kontrola. Sprawdź obie strony wycięcia. Cele dotykowe ≥44×44 CSS px w webowym HUD, w aplikacji sprawdź ≥44×44 pt. Zero kolizji aktywnych obszarów i kluczowych etykiet; kontrast zwykłego tekstu ≥4,5:1, ikon ≥3:1. Pauza, obrót, szybka zmiana palca i anulowanie nie generują akcji. W A tylko zmieniane powierzchnie, w C cały produkt. |
| G2 · walka | Ustaw aktorów i zamiary jak w `tests/arena.html`; 30/60/120 Hz prezentacji, identyczne kroki symulacji. Granice okien ±1 krok, obie strony, pudło, wielokontakt, lot i rzut. Te same cele, HP i rozstrzygnięcia, bez NaN i duplikatów. Czas kontaktu ±1 krok. Próbę powtórz bez audio i bez drgań. |
| G3 · droga i zapis | Każda osiągalna krawędź ma wejście i wyjście. Trzy style × ponowienie × pauza przed/po granicy, jedna nagroda i jeden wynik. Po B08 dodatkowo zabicie procesu, uszkodzony slot, migracja, brak miejsca i sieci. Po przerwaniu wraca ostatnia potwierdzona wersja. |
| G4 · odsłuch | G0 plus [budżet audio](AUDIO_DIRECTION.md). Przejdź przez 10 min zmian, 20 kontaktów w serii i 10 pauz. Zero dźwięku po wyciszeniu, podwójnego wznowienia i obciętych alarmów. Pomiar LUFS/true peak narzędziem zgodnym z BS.1770; bez miernika wynik niezweryfikowany. Oddzielnie głośnik, słuchawki i klip. |
| G5 · rzeczywisty iPhone | Najstarszy planowany model (kandydat SE 2), model z wycięciem i współczesny duży ekran. Zanotuj system, urządzenie, odświeżanie, temperaturę startową, tryb energii, Safari/PWA lub build. 5 min rozgrzewki, 3 × 60 s tłum + pył + powtórka, potem 20 min gry. Cel 60 Hz: p95 odstępu rAF ≤20 ms, p99 ≤34 ms, żadnego zastoju aplikacji >100 ms w walce. Przerwania systemowe oznacz osobno. |
| G6 · wydanie | G1–G5 na kandydacie, pełny przebieg obu języków i ścieżek, [progi bety](RELEASE_STRATEGY.md), komplet praw i danych sklepu. Brak otwartych błędów blokujących i poważnych; właściciel podejmuje decyzję. |

**Dodatkowo G5:** 30 prób na model, wideo szybką kamerą lub znaczniki wejścia i prezentacji; podaj metodę. Cel p95 gest → widoczne potwierdzenie ≤67 ms i gotowa intencja → pierwsza poza ≤50 ms poza celowym zatrzymaniem. `performance.now()` do rAF nie mierzy opóźnienia panelu. Instruments/Web Inspector: po rozgrzaniu i 10 restartach pamięć ustalona ≤110% pierwszego ustalonego pomiaru, brak rosnącej liczby Canvas i utraty procesu. Zapisz peak RSS, nie utożsamiaj go ze stertą JS. Brak sprzętu = **niezweryfikowane**.

**Triage:** blokujący = crash, utrata postępu, brak przejścia lub startu; poważny = powtarzalnie błędna akcja, niewidoczne zagrożenie, zablokowane wznowienie albo przekroczony budżet na wspieranym sprzęcie. Drobny = kosmetyka bez wpływu na decyzję. Dwa pierwsze zatrzymują wydanie; nowa regresja zatrzymuje bieżący przyrost.
