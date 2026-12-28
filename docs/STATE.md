# Stan · 28.12.2026

Bez spoilerów. Nikt z zewnątrz jeszcze nie grał w tę wersję.

## Co jest

- Dwa wejścia: **Kampania** i **PvP**. Poziom bota dopasowuje się do wyników.
- **Szarfa**: przyciąganie, lot z kopniakiem, karuzela, węzeł, huśtanie na obręczach, odbijanie pocisków, przechwycenie broni. Każdy z tych ruchów ma obronę.
- **Kampania**: grany wieczór na początku, własna zasada walki w większości krain, pięć granych zakończeń, zapis także w trakcie pierwszego wieczoru.
- **Telefon**: układ pełny, prosty i dla leworęcznych, kamera omija przyciski, szkoła z 11 lekcji, klip z walki do zapisania.
- Polski i angielski, działanie offline, aplikacja iOS w `ios/`.

## Ocena

Oceny wystawiły dwa niezależne przeglądy agentów (28.12.2026) na podstawie działającej gry w emulacji telefonu, **przed** poprawkami z ich list. To nie są opinie graczy, a po poprawkach nikt nie ocenił gry ponownie.

| Obszar | /10 | Co zrobiono po ocenie |
|---|---|---|
| Czucie walki | 6,5 | Dystans ramienia, lżejsze efekty w miejscu trafienia, pełna powtórka |
| Animacja | 6,5 | Lepsze oddzielenie sylwetek |
| Czytelność na telefonie | 5 | Bliższa kamera, kciuk nie zasłania bohatera, napisy poza paskami |
| Wygląd menu | 7,5 | Czytelne ustawienia, lobby na cztery osoby |
| Nauka gry | 5,5 | Uczciwa lekcja parady, bez broni w szkole, nauka obręczy w kampanii |
| Chęć na kolejny mecz | 6 | Krótsze przerwy, pełna powtórka |
| Otwarcie kampanii | 8 | Czynności na dachu zamiast czekania, zapis w połowie |
| Fabuła | 8 | Usunięte powtórzone kwestie |
| Różnorodność miejsc | 5,5 | Zasada krainy, obręcze, mniej zwykłych fal |
| Czytelność kampanii | 6 | Pasek bossa po porażce, mówiący w kadrze |
| Zakończenie | 6,5 | Pięć granych epilogów |

## Co blokuje wydanie

1. Test na prawdziwym iPhonie: płynność, temperatura, dźwięk, haptyka, zasięg kciuków.
2. Konto Apple Developer, podpis, adres kontaktowy w polityce prywatności.
3. Prawa do `nightfall.mp3` i `hit1–3.wav` ([ASSETS.md](ASSETS.md)) oraz sprawdzenie nazwy.
4. Próba z 5–10 obcymi osobami. Pytania: czy po minucie umieją użyć szarfy celowo i czy sami klikają „Rewanż”.
5. Własny serwer sygnałowy i TURN, jeśli online ma być obietnicą sprzedażową. To koszt, więc decyzja właściciela.

## Pomiary

Chromium bez karty graficznej, 844×390, skala 2. Czas kodu na klatkę, mediana / p95: symulacja 0 / 0,2 ms, rysowanie 1,2 / 2,6 ms (poprzednia wersja na tej samej maszynie: 1,0 / 2,0 ms). Pamięć JavaScript 9–12 MB. Malowania przez GPU to nie obejmuje. Na wolnym urządzeniu gra sama obniża rozdzielczość: w tej próbie z 15 do 54 klatek/s.

Zapis kampanii z wersji sprzed przebudowy wczytuje się z miejscem, poziomem i monetami.

Wcześniejszy pomiar z 27.12, symulator iPhone'a (GitHub Actions, Xcode 26.6): menu 59 klatek/s, walka 36 klatek/s i 186 z 240 kroków symulacji w 4 s. To wirtualny Mac bez pełnej grafiki, więc liczba nie mówi nic o telefonie, ale pokazuje, że płynność walki trzeba zmierzyć na urządzeniu jako pierwszą. Aplikacja Release: 4,3 MB. iPad: zbudowany, nieuruchomiony.

## Następne

Dźwięk (najpierw uderzenia i muzyka bossów) → próba z graczami → strojenie → TestFlight.
