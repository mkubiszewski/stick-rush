# Pierwsza noc · maksymalnie 8 godzin

**Cel poranka:** widzę, kto atakuje; jednym Błyskiem robię to, co wskazuje gra; po przerwaniu gestu nie walczę wbrew sobie. Nie zmieniaj kampanii, obrażeń, muzyki, fizyki ani systemu zapisu. Nie zaczynaj B. Szczegóły odbioru: [karty A](MASTER_ROADMAP.md).

| Czas od startu | Zadanie | Punkt kontrolny / plan awaryjny |
|---|---|---|
| 0:00–0:45 | A01 · baza | Zapisz SHA, dwa wyniki, dwa kadry, konsolę i środowisko. Gdy nie da się uruchomić gry, tylko diagnoza i raport, bez edycji runtime. |
| 0:45–2:45 | A02 · widoczność | Porównaj krawędzie w obu orientacjach. Jeśli wymaga przebudowy kamery, zostaw tylko sprawdzone przesunięcie HUD; reszta nie jest DONE. |
| 2:45–4:30 | A03 · gesty | Zacznij od testu dwóch wskaźników. Jeśli błędu nie ma, zachowaj dowód, nie refaktoryzuj profilaktycznie. |
| 4:30–6:15 | A04 · Błysk | Najpierw odtwórz konflikt. Gdy priorytety są już zgodne, tylko test regresji. Nie zmieniaj wszystkich animacji. |
| 6:15–7:00 | A05 · po paradzie | Tylko po zielonych A02 i A04. Przy opóźnieniu pomiń. |
| 7:00–8:00 | Zamrożenie | 25 min regresja i cache, 20 min przywrócenie ostatniej zielonej wersji w razie regresji, 15 min [raport](EXECUTION_LOG.md). Nie rozpoczynaj nowej pracy. |

**Budżet rzeczywisty** = mniejszy z 8 h i dostępnego czasu/kredytów. Dla pełnych 8 h obowiązuje tabela. Przy krótszej sesji zostaw 15% na zamknięcie i zdejmuj całe karty od końca. Przy limicie <3 h wykonaj bazę i co najwyżej jeden kompletny przypadek regresji. Nie czekaj na upływ zegara.

Po każdej karcie: [G0](QUALITY_GATES.md), bramka karty, kontrola różnicy, wpis, zielony SHA. Dwie nieudane poprawki, 20 min bez nowej informacji, koniec slotu lub potrzeba nowej biblioteki → odłóż kartę; A02–A04 są niezależne merytorycznie, ale mają wspólny `index.html`. Przy spadku stabilności przerwij funkcje i wróć do bazy. Bez fizycznego iPhone'a raportuj tylko wynik przeglądarkowy. Nie wysyłaj niczego na produkcję.
