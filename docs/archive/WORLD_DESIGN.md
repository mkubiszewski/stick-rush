# Świat · infrastruktura portu

Port działa w rytmie zmian. Liny przenoszą ruch, światło pokazuje zasilanie, ślady zużycia zdradzają kierunek przejazdu. Nawet bez tekstu gracz ma wiedzieć, dokąd zmierza. Nie wyjaśniaj tajemnicy świata w samouczku.

## Odcinek pokazowy B04–B05

| Minuta orientacyjna | Przestrzeń i napięcie /5 | Kontrola i informacja |
|---|---|---|
| 0–1 | Nabrzeże · 1 | W oddali widać jadącą klatkę. Pierwszy ruch natychmiast, bez planszy. Bezpieczna demonstracja ręki i obrony. |
| 1–3 | Brama · 3 | Pierwszy konflikt. Pracownik próbuje wrócić do stanowiska. Gracz może zatrzymać cios. |
| 3–4 | Korytarz linowy · 1 | Idziesz obok śladów własnej walki. Słychać następną maszynę. Odejście kamery ujawnia wybór wysokości. |
| 4–7 | Galeria **lub** dół maszynowni · 4 | Góra: wąskie przejście, ryzyko utraty pozycji. Dół: prasa i osłona, dłuższa droga. Wynik bramy zmienia obsługę i koszt drogi. |
| 7–8 | Winda serwisowa · 1 | Obie drogi wracają tutaj. Zapis i możliwość zmiany techniki. Można ruszyć od razu lub słuchać portu bez presji. |
| 8–11 | Pomost · 5 → 2 | Trzecie starcie łączy szarżę, ruch platformy i wybór po paradzie. Widać drugi brzeg oraz skutek decyzji, nie ekran statystyk. |

To tempo docelowe, nie czasowe blokady. Kamera wyprzedza ruch o najwyżej 15% szerokości, zawraca z graczem przed progiem; przy ograniczonym ruchu śledzi bez najazdu. Wprowadzenie lokacji podczas sterowania, nie przerywnik. Ładuj tylko sąsiada; przy opóźnieniu pozostaw bezpieczny, grywalny przedsionek. Po przekroczeniu progu potwierdź zmianę raz, bez podwójnego spawnu. Stara brama pozostaje ścieżką poza odcinkiem.

## Gramatyka obiektów

Łącz cechy, nie nazwy poziomów. Obiekt ma trwałe ID w pokoju, bryłę, masę, materiał, dozwolone czynności, podporę i stan `sprawny → naruszony → zużyty`. Maszyna dodaje cykl `spoczynek → ostrzeżenie → ruch → powrót`. Każdy stan zmienia obrys, dźwięk i fizykę z tego samego wyniku.

| Reguła | Możliwości i cena |
|---|---|
| Drewno pochłania impuls do progu | Niską skrzynię przeskocz Błyskiem lub podnieś wolną ręką i rzuć. Rozbita nie osłoni przed pociskiem. |
| Metal zmienia kierunek | Ten sam odbojnik przyjmuje rzut, szarżę i odbicie postaci. Tylko aktywna powierzchnia oddaje pęd. |
| Szkło odsłania | Pęknięcie krótkotrwale dezorientuje w pobliżu i otwiera widok. Nie razi już ustępującej postaci. |
| Podpora i krawędź | Ruchoma podłoga przenosi stojących. Zepchnięcie sprowadza na niższą trasę, nie zawsze zabija. Brak trasy = bariera z czytelnym obrysem. |
| Prasa wymaga zasilania | Wpierw cień i stuk, ≥0,8 s na wyjście. Działa na obie strony. Wyłączenie odcina też windę pomocniczą, nigdy jedyne wyjście. |

**Trzy testy emergencji:** rzut skrzynią → przerwana szarża → utrata osłony; unik przez skrzynię → szarża w metal → wróg w torze prasy; rzut w podporę → upadek na dolne przejście → obejście patrolu. Rozwiązuj zdarzenia kolejno według kroku i ID, jedną parę raz na impuls, maks. cztery przekazania. Po limicie wygaszaj energię, nie twórz nowej nagrody. UI chwytu pokazuje skutek przed puszczeniem; brak samoczynnego zrzutu poza ekran.

**Skala C02:** nabrzeże uczy pędu, magazyny utrudniają widzenie i zmieniają osłony, przeprawa zmienia podparcie. Każde miejsce: czytelny przykład → wariant odwracający przewagę → bezpieczny skrót → finał. Sekret sygnalizuje niespójny ślad użytkowania, nie losowe stukanie ścian.

**Pamięć bez paska moralności:** osobno obecność ludzi, sprawność infrastruktury i zaufanie grupy. Pomoc może uruchomić zarówno windę, jak i alarm. Siła skraca drogę, ale może pozbawić osłony. Obie ścieżki mają własną scenę gry i wracają do wspólnej osi. Nie wymagaj doskonałego stylu. Szczegóły fabularne tylko dla autora w `spoilers/`.
