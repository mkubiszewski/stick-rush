# Dźwięk · usłyszeć rozmiar portu

**Zasada:** muzyka niesie ciężar świata, nie komentuje każdego trafienia. Blisko słychać materiał i oddech, daleko pracę lin i maszyn. Nightfall jest punktem porównania i lekkim wariantem awaryjnym. Gotowego pliku stereo nie traktować jak zestawu niezależnych ścieżek.

## Partytura B07

Przygotować autorskie lub zamówione, równo przycięte warstwy z jednego projektu: niski smyczkowy fundament i puls bębnów z blachą. Startowo 80 BPM, 4/4, takt 3 s. Dwie odmienne frazy po 8 taktów i wariant wyciszony, zmienna kolejność zgodna harmonicznie. Nie powtarzać identycznego pełnego wejścia dwa razy z rzędu. Zmiany poziomu na wspólnym zegarze Web Audio, nie przez wielokrotne `play()` niezależnych MP3.

| Stan | Co zostaje na pierwszym planie | Przejście |
|---|---|---|
| Droga | Wiatr, odległy łańcuch, pojedyncza niska nuta | Następne pomieszczenie słychać przed progiem, przenikanie 1–2 s. |
| Zagrożenie | Kierunkowy oddech lub tarcie buta; wizualny odpowiednik | Sygnał natychmiast, fundament od najbliższej ćwierćnuty. |
| Walka | Puls rośnie przy zobowiązaniu napastnika, nie od liczby kliknięć | Zmiana na takt, min. dwa takty przed zmianą intensywności. Kontakt nigdy nie czeka na takt. |
| Kulminacja | Pełna przestrzeń, rzadsze lecz cięższe akcenty | Zapowiedź na poprzednim progu; bez ciągłego skoku do tej samej sekundy. |
| Ustąpienie / oddech | Wybrzmienie, szelest ubrania, po nim pracująca maszyna | Wycofaj rytm, zostaw 0,5–1,5 s bez nut. Nie wyciszaj ostrzeżeń. |

## Kontakt i miks

- `contactId` wybiera jedno źródło: miękki impakt, broń lub osłona; zniszczenie może dodać krótki ogon materiału. Min. trzy różne nagrania na częsty kontakt, brak bezpośredniego powtórzenia. Ciężar wynika z transjentu i długości, nie z piszczącego zjazdu wysokości. Przy serii lżejszy dźwięk ustępuje ważniejszemu; nie połykać sygnału parady.
- Krok wyłącznie przy podparciu, zależny od drewna/metalu i prędkości. Nie dublować `footwork` i lądowania. Dźwięki prasy i windy powiązać z fazą fizyki. Nagrywać własne materiały lub licencjonować foley; syntezę zostawić dla tła, jeśli przejdzie porównanie w ciemno. Osobno odsłuchać `toll` oraz eksport z `highlights.js`.
- Magistrale muzyka / otoczenie / kontakt / ostrzeżenie → wspólny limiter. Osobne suwaki muzyki i efektów oraz globalne wyciszenie także dla odtwarzania zastępczego i klipu. Przy ciężkim trafieniu obniż muzykę najwyżej o 3 dB na ok. 150 ms. Nie pompuj tła przy każdym J.
- Cel prototypu: miks spacer–walka 90 s w granicach −20 do −16 LUFS-I, szczyt rzeczywisty ≤−1 dBTP po kodowaniu. Maks. 12 aktywnych głosów efektów; odrzucaj daleki pył, nie zagrożenie. Limit 24 MiB zdekodowanych buforów audio. Trzymaj krótkie fragmenty i następny takt, nie całą bibliotekę w PCM. Przy braku budżetu jedna ścieżka strumieniowa i próbki.
- Po geście użytkownika odblokuj wyjście; po przerwaniu zapamiętaj pozycję, zatrzymaj planowanie, wznów raz, bez nadrabiania kolejki. Gdy wyjście niedostępne, jawny stan w ustawieniach i gra bez dźwięku. [G4](QUALITY_GATES.md)

**Prawa przed importem:** dla każdego pliku zapisać ścieżkę, autora, źródło, kopię warunków lub umowy, datę, prawo do modyfikacji, dystrybucji w grze, sklepie, zwiastunach i klipach graczy oraz wymagany podpis. Preferować własne sesje, zamówienie z prawami lub zweryfikowane CC0; CC BY tylko z obsłużoną atrybucją. Brak zgody na komercję, dystrybucję w publicznym repo lub nieznane pochodzenie → nie dodawać. Dokumenty płatności i dane osobowe przechowywać poza repo. „Autorski” w README nie zastępuje ewidencji.
