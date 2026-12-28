# Stan · 27.12.2026

Bez spoilerów. Ocena twórcy, nie graczy: nikt z zewnątrz jeszcze nie grał w tę wersję.

## Co jest

- Dwa wejścia: **Kampania** i **PvP**. „Walcz” zaczyna mecz jednym dotknięciem, poziom bota dopasowuje się do wyników.
- **Szarfa**, własna mechanika walki: przyciąganie, lot z kopniakiem, karuzela, węzeł, zaczep o ścianę, przechwycenie broni. Każdy z tych ruchów ma obronę.
- Jeden silnik. Stary, razem z trybami klasycznymi, usunięty (ostatnio w `a7fbf1c`).
- Polski i angielski, wykrywane automatycznie, przełącznik w Ustawieniach.
- Aplikacja iOS w `ios/`, budowana i uruchamiana na symulatorze przez GitHub Actions.

## Ocena

| Obszar | /10 | Uzasadnienie |
|---|---|---|
| Walka | 8 | Szarfa czytelna i głęboka, boty jej używają. Strojenie opiera się na botach, nie na ludziach |
| Pierwsza minuta | 8 | Szarfa w pierwszej walce, podpowiedź znika po udanym ruchu |
| Kampania | 8 | 11 miejsc, wybory, 5 zakończeń; robot przechodzi całość. Tempo niezbadane z graczami |
| PvP | 7 | Bogate lokalnie. Online zależy od publicznego serwera PeerJS i bez serwera TURN część sieci komórkowych się nie połączy |
| Obraz i animacja | 8 | Spójny styl, wszystko rysowane kodem |
| Dźwięk | 6 | Efekty syntezowane, jeden utwór walki. Najsłabszy element, warto zatrudnić kompozytora i dźwiękowca |
| Wydajność | ? | JavaScript ok. 1 ms na klatkę na serwerze bez karty graficznej. Na telefonie nie zmierzono |
| Gotowość sklepowa | 5 | Projekt i materiały są, brakuje podpisu, testu na urządzeniu i decyzji o cenie |

## Co blokuje wydanie

1. Test na prawdziwym iPhonie: płynność, temperatura, dźwięk, haptyka, zasięg kciuków.
2. Konto Apple Developer, podpis, adres kontaktowy w polityce prywatności.
3. Prawa do `nightfall.mp3` i `hit1–3.wav` ([ASSETS.md](ASSETS.md)) oraz sprawdzenie nazwy.
4. Próba z 5–10 obcymi osobami. Pytania: czy po minucie umieją użyć szarfy celowo i czy sami klikają „Rewanż”.
5. Własny serwer sygnałowy i TURN, jeśli online ma być obietnicą sprzedażową. To koszt, więc decyzja właściciela.

## Pomiary

Chromium bez karty graficznej, 844×390, skala 2. Czas kodu, mediana / p95 na klatkę: symulacja 0 / 0,1 ms, rysowanie 0,9 / 1,5 ms (PvP) i 0,6 / 0,8 ms (kampania). Pamięć JavaScript 10 MB, stała przez 8 s. Start z serwera lokalnego 0,7 s. Pakiet gry 2,8 MB. Czas malowania przez GPU nie jest w tym ujęty.

Symulator iPhone'a (GitHub Actions, Xcode 26.6): menu 59 klatek/s, walka 36 klatek/s i 186 z 240 kroków symulacji w 4 s. To wirtualny Mac bez pełnej grafiki, więc liczba nie mówi nic o telefonie, ale pokazuje, że płynność walki trzeba zmierzyć na urządzeniu jako pierwszą. Aplikacja Release: 4,3 MB. iPad: zbudowany, nieuruchomiony.

## Następne

Dźwięk (najpierw uderzenia i muzyka bossów) → próba z graczami → strojenie → TestFlight.
