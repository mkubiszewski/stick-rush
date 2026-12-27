# Walka · od zamiaru do decyzji

**Pytanie dla gracza:** ustąpić, wejść w tempo czy zmienić pozycję obu ciał? Nie dodajemy siódmego przycisku. Parametry poniżej to punkty startowe B02, nie nowe reguły już działającej gry.

## Jeden język kontaktu

| Faza | Co czytam | Reguła do strojenia |
|---|---|---|
| Przygotowanie | Ciężar na tylnej nodze, bark lub broń pokazuje tor. | Początkowo 350–500 ms lekki, 600–850 ms ciężki. Przez ostatnie 120 ms bez automatycznego obrotu za graczem. |
| Decyzja | Znak » oznacza dostępną paradę, nie każdy zamach. | Zachować najpierw `windowFor`: 290 ms standardowo, osobny wyjątek szarży i modyfikatory. Czas symulacji różni się od rzeczywistego przez spowolnienie. |
| Kontakt | Punkt na trafionej części, krótki dźwięk, opór. | Zacząć od 22/46/78 ms `impact`. Dla wielu trafień w kroku maksimum, nie suma. Pudło bez pauzy i basu. Zegar wejścia nie gubi puszczenia. |
| Wyhamowanie | Ramię idzie dalej, stopa szuka podparcia. | 90–150 ms po lekkim, 220–340 ms po ciężkim. Ciężkie pudło odsłania, nie da się stale kasować go unikiem. |
| Odpowiedź | Po udanej obronie widać, czy trzeba następnej. | Gdy przeciwnik ustępuje, pozostawić bazowe 720 ms symulacji: bez ataku odejdzie, chwyt rozbroi, atak skontruje. Bez nowego menu. |

**Ważna granica A04:** nie przebijaj blokady stanu, ogłuszenia, trwającego doskoku ani niedostępnej akcji. W dozwolonym stanie wybierz najpierw natychmiastowy pocisk na kursie kolizyjnym, potem najbliższy czasowo gotowy zamach, pościg, przeszkodę, zwykły unik. Remis: stabilne ID. Wskaźnik i wykonanie korzystają z tego samego zapytania; wykonanie ponownie sprawdza bieżący krok. Odczyt nie modyfikuje pocisku. Strzeż odrębnych reguł pojedynku i laboratorium.

## Trzy style z obecnych ruchów

- **Przechwyt:** stój blisko, paruj, oddaj przestrzeń uciekającemu. Zyskujesz broń lub wolną drogę, ale drugi przeciwnik może zająć miejsce. Czekanie bez skutecznej obrony nie rozwiązuje spotkania.
- **Pęd:** bieg → wybicie → zmiana celu → pogoń. Trzy różne potwierdzone trafienia otwierają istniejący przepływ. Brak premii za machanie w pustkę. Pościg może zabrać gracza pod prasę.
- **Dźwignia:** podcięcie ciężkiego, chwyt, kierunek, rzut w odbojnik lub osłonę. Masa ogranicza lot, nie znosi reakcji. Zamiast bonusu do HP nagrodą jest wolna linia ruchu.

Trafienie nogi obniża podporę, tułowia przenosi pęd, głowy przerywa przygotowanie tylko przy przełamaniu gardy. Impuls zależy od prędkości względnej, kierunku i masy. Upadający może przewrócić drugiego; ten sam kontakt nie odbija ich w nieskończoność. Po podniesieniu krótka ochrona przed kolejnym powaleniem, bez darmowego ataku.

**Grupa:** jeden napastnik w krytycznej fazie, drugi flankuje lub ratuje, reszta zmienia dystans. W pierwszym odcinku brak niewidocznego początku ataku; kolejny prowadzący dopiero po czytelnym przekazaniu inicjatywy. Szermierz odpiera frontalny lekki cios, ale traci linię po obejściu lub rozbrojeniu. Ciężki opiera się pchnięciu, przegrywa z utratą podpory lub chybioną szarżą. Adaptacja tylko do potwierdzonych ruchów, nigdy do przyszłej kolejki.

**Eksperyment B02:** dwie postawy × środek, ściana, partner. Stała liczba kroków i początkowe HP. Porównaj J co 180 ms z zapisaną sekwencją obrona → zmiana pozycji → odpowiedź. Najpierw licz rozwiązanych przeciwników (odejście = pokonanie), potem HP. Jeśli spam dominuje, popraw czytelność i koszt pudła, nie dokładaj losowych bloków. [G2](QUALITY_GATES.md)
